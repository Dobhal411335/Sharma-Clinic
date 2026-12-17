"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Check,
  ChevronRight,
  FileUp,
  Home,
  Loader2,
  Lock,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Wallet,
} from "lucide-react";

import { AppointmentDateTimePicker } from "@/components/doctors/appointment-datetime-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  createAppointmentPaymentOrder,
  createDoctorAppointment,
  fetchDoctorSlots,
  uploadDoctorMedicalHistoryImage,
  verifyAppointmentPayment,
} from "@/features/doctors/create-doctor-appointment";
import { toApiError } from "@/lib/api/client";
import { showError } from "@/lib/toast";
import { useCompanyBasicInfo } from "@/providers/company-basic-info-provider";
import {
  doctorProfileSlug,
  formatDoctorDisplayName,
  type DoctorProfile,
} from "@/types/doctors";
import Image from "next/image";

type BookAppointmentWizardProps = {
  doctor: DoctorProfile;
  /** Prefill from doctor schedule deep-link (`?date=&start=`). */
  initialDate?: string;
  initialStart?: string;
};

type FormErrors = Partial<
  Record<
    "patientName" | "email" | "phone" | "scheduledAt" | "medicalHistory",
    string
  >
>;

const ERROR_FIELD_IDS: Record<keyof FormErrors, string> = {
  patientName: "book-name",
  email: "book-email",
  phone: "book-phone",
  scheduledAt: "book-slot",
  medicalHistory: "book-medical-history",
};

function scrollToFirstErrorField(nextErrors: FormErrors) {
  const firstKey = (Object.keys(ERROR_FIELD_IDS) as Array<keyof FormErrors>).find(
    (key) => Boolean(nextErrors[key]),
  );
  if (!firstKey) return;
  const element = document.getElementById(ERROR_FIELD_IDS[firstKey]);
  if (!element) return;
  element.scrollIntoView({ behavior: "smooth", block: "center" });
  if (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLButtonElement
  ) {
    element.focus({ preventScroll: true });
  }
}

type Step = 1 | 2 | 3;

type BookingResult = {
  appointmentId: string;
  bookingReference: string;
  accessToken: string;
  feeSnapshotPaise: number;
  requiresPayment: boolean;
  doctorName: string;
  startsAt: string;
  endsAt: string;
};

const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const PHONE_COUNTRY_CODE = "+91";

const STEPS = [
  { id: 1 as const, stepText: "Step 1", title: "Patient Details" },
  { id: 2 as const, stepText: "Step 2", title: "Review & Secure Payment" },
  { id: 3 as const, stepText: "Step 3", title: "Appointment Confirmation" },
];

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (response: unknown) => void) => void;
    };
  }
}

function formatInr(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

function formatWhen(startsAt: string, endsAt?: string): string {
  try {
    const start = new Date(startsAt);
    const dateLabel = new Intl.DateTimeFormat("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }).format(start);
    const timeFmt = new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
    const startLabel = timeFmt.format(start);
    if (!endsAt) return `${dateLabel} · ${startLabel}`;
    const endLabel = timeFmt.format(new Date(endsAt));
    return `${dateLabel} · ${startLabel} – ${endLabel}`;
  } catch {
    return startsAt;
  }
}

function phoneDigitsOnly(value: string): string {
  return value.replace(/\D/g, "").slice(0, 10);
}

function phoneWithCountryCode(value: string): string {
  return `${PHONE_COUNTRY_CODE}${phoneDigitsOnly(value)}`;
}

async function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (window.Razorpay) return true;
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function BookingProgressBar({ current }: { current: Step }) {
  return (
    <div className="mt-8 border-t border-border pt-6">
      <ol
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        aria-label="Booking progress"
      >
        {STEPS.map((s) => {
          const isDone = current > s.id;
          const isActive = current === s.id;
          return (
            <li
              key={s.id}
              aria-current={isActive ? "step" : undefined}
              className={`flex items-center gap-3 rounded-xl border p-3.5 transition-colors ${isActive
                ? "border-secondary bg-soft-mint"
                : isDone
                  ? "border-border bg-soft-mint/60"
                  : "border-border bg-surface"
                }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[14px] font-semibold tabular-nums ${isActive || isDone
                  ? "bg-primary text-on-primary"
                  : "border border-border bg-warm-cream text-on-surface"
                  }`}
              >
                {isDone ? (
                  <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                ) : (
                  s.id
                )}
              </span>
              <div className="flex flex-col">
                <span
                  className={`text-[12px] font-semibold uppercase tracking-[0.75px] ${isActive || isDone
                    ? "text-primary"
                    : "text-on-surface-muted"
                    }`}
                >
                  {s.stepText}
                </span>
                <span
                  className={`font-display text-[15px] font-semibold sm:text-[17px] ${isActive || isDone ? "text-primary" : "text-on-surface"
                    }`}
                >
                  {s.title}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function DoctorSummarySidebar({
  doctor,
  displayName,
  feePaise,
  slot,
  clinicLocation,
  clinicPhone,
}: {
  doctor: DoctorProfile;
  displayName: string;
  feePaise: number;
  slot: { startsAt: string; endsAt: string } | null;
  clinicLocation: string;
  clinicPhone: string;
}) {
  return (
    <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:col-span-4">
      <div className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-4 md:p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-soft-mint">
            {doctor.photoUrl ? (
              <Image
                src={doctor.photoUrl}
                alt={displayName}
                fill
                className="object-cover object-top"
                sizes="80px"
                priority
              />
            ) : null}
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            {doctor.specializations[0] ? (
              <span className="inline-block self-start rounded-sm bg-soft-mint px-2.5 py-0.5 text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
                {doctor.specializations[0]}
              </span>
            ) : null}
            <h2 className="font-display text-[20px] font-semibold leading-7 text-primary">
              {displayName}
            </h2>
            {doctor.specializations.length > 1 ? (
              <p className="text-[13px] text-on-surface-muted">
                {doctor.specializations.join(" · ")}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-3.5 border-t border-border pt-4">
          <div className="flex items-start gap-3">
            <Wallet
              className="mt-1 h-4 w-4 shrink-0 text-secondary"
              aria-hidden="true"
            />
            <div className="flex flex-col">
              <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-on-surface-muted">
                Consultation Fee
              </span>
              <span className="text-[15px] font-medium text-on-surface">
                {feePaise > 0 ? formatInr(feePaise) : "Free / Clinic Desk"}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin
              className="mt-1 h-4 w-4 shrink-0 text-secondary"
              aria-hidden="true"
            />
            <div className="flex flex-col">
              <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-on-surface-muted">
                Clinic Location
              </span>
              <span className="text-[13px] leading-5 text-on-surface">
                {clinicLocation}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-lg border border-border bg-soft-mint p-3.5">
            <CalendarClock
              className="mt-1 h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
                Selected Date &amp; Time
              </span>
              <span className="text-[14px] font-medium text-primary">
                {slot ? formatWhen(slot.startsAt, slot.endsAt) : "Select date & time slot"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
          <span className="text-[13px] text-on-surface-muted">
            Need help booking?
          </span>
          <a
            href={`tel:${clinicPhone.replace(/\s+/g, "")}`}
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold tabular-nums text-secondary transition-colors hover:text-primary"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{clinicPhone}</span>
          </a>
        </div>
      </div>
    </aside>
  );
}

function clinicLocalStartHmm(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  }).formatToParts(new Date(iso));
  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  return `${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`;
}

function normalizeHmm(value: string): string {
  const match = /^(\d{1,2}):([0-5]\d)$/.exec(value.trim());
  if (!match) return value.trim().slice(0, 5);
  return `${match[1]!.padStart(2, "0")}:${match[2]}`;
}

export function BookAppointmentWizard({
  doctor,
  initialDate,
  initialStart,
}: BookAppointmentWizardProps) {
  const company = useCompanyBasicInfo();
  const searchParams = useSearchParams();
  const staffDoctorId = doctor.staffDoctorId?.trim() || "";
  const feePaise = doctor.consultationFeePaise ?? 0;
  const displayName = useMemo(
    () => formatDoctorDisplayName(doctor.name),
    [doctor.name],
  );
  const doctorHref = `/doctors/${doctorProfileSlug(doctor.name)}`;
  const clinicPhone = company.contactNumbers?.[0] || "+91 98703 20577";
  const clinicLocation =
    doctor.location.trim() ||
    company.officeAddresses?.[0] ||
    "Basement, E-16, Har Gyan Singh Arya Marg, South Extension I, New Delhi 110049";

  const queryDate = searchParams.get("date")?.trim() || "";
  const queryStart = searchParams.get("start")?.trim() || "";
  const prefillDate =
    initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate)
      ? initialDate
      : /^\d{4}-\d{2}-\d{2}$/.test(queryDate)
        ? queryDate
        : "";
  const prefillStart =
    initialStart && /^([01]\d|2[0-3]):([0-5]\d)$/.test(normalizeHmm(initialStart))
      ? normalizeHmm(initialStart)
      : /^([01]\d|2[0-3]):([0-5]\d)$/.test(normalizeHmm(queryStart))
        ? normalizeHmm(queryStart)
        : "";

  const [step, setStep] = useState<Step>(1);
  const formTopRef = useRef<HTMLDivElement>(null);
  const prevStepRef = useRef<Step>(step);

  useEffect(() => {
    if (prevStepRef.current === step) return;
    prevStepRef.current = step;
    formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);
  const [patientName, setPatientName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [slot, setSlot] = useState<{ startsAt: string; endsAt: string } | null>(
    null,
  );
  const [slotPrefillLoading, setSlotPrefillLoading] = useState(
    Boolean(prefillDate && prefillStart && staffDoctorId),
  );
  const [problem, setProblem] = useState("");
  const [medicalHistoryPreview, setMedicalHistoryPreview] = useState<
    string | null
  >(null);
  const [medicalHistoryUrl, setMedicalHistoryUrl] = useState("");
  const [medicalHistoryPublicId, setMedicalHistoryPublicId] = useState("");
  const [medicalHistoryFileName, setMedicalHistoryFileName] = useState<
    string | null
  >(null);
  const [medicalHistoryUploading, setMedicalHistoryUploading] = useState(false);
  const medicalHistoryInputRef = useRef<HTMLInputElement | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState<BookingResult | null>(null);

  useEffect(() => {
    if (!staffDoctorId || !prefillDate || !prefillStart) {
      return;
    }

    let cancelled = false;
    (async () => {
      setSlotPrefillLoading(true);
      try {
        const slots = await fetchDoctorSlots(staffDoctorId, prefillDate);
        if (cancelled) return;
        if (slots.length === 0) {
          setSlot(null);
          showError(
            "That schedule slot is no longer available. Please choose another date and time.",
          );
          return;
        }
        const exact = slots.find(
          (item) => clinicLocalStartHmm(item.startsAt) === prefillStart,
        );
        const inWindow =
          exact ??
          slots.find((item) => clinicLocalStartHmm(item.startsAt) >= prefillStart);
        setSlot(inWindow ?? slots[0] ?? null);
      } catch {
        if (!cancelled) {
          setSlot(null);
          showError("Could not load the selected schedule time.");
        }
      } finally {
        if (!cancelled) setSlotPrefillLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [staffDoctorId, prefillDate, prefillStart]);

  const clearMedicalHistory = () => {
    setMedicalHistoryPreview(null);
    setMedicalHistoryUrl("");
    setMedicalHistoryPublicId("");
    setMedicalHistoryFileName(null);
    if (medicalHistoryInputRef.current) {
      medicalHistoryInputRef.current.value = "";
    }
  };

  const handleMedicalHistoryChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
      setErrors((current) => ({
        ...current,
        medicalHistory: "Upload a JPG, PNG, or WebP image",
      }));
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((current) => ({
        ...current,
        medicalHistory: "Image must be 10MB or smaller",
      }));
      event.target.value = "";
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setMedicalHistoryPreview(localPreview);
    setMedicalHistoryFileName(file.name);
    setMedicalHistoryUploading(true);

    try {
      const uploaded = await uploadDoctorMedicalHistoryImage(file);
      setMedicalHistoryUrl(uploaded.url);
      setMedicalHistoryPublicId(uploaded.publicId);
      setMedicalHistoryPreview(uploaded.url);
      URL.revokeObjectURL(localPreview);
    } catch (error) {
      URL.revokeObjectURL(localPreview);
      clearMedicalHistory();
      showError(toApiError(error).message || "Failed to upload image");
    } finally {
      setMedicalHistoryUploading(false);
    }
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!patientName.trim()) next.patientName = "Name is required";
    if (!email.trim()) next.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter a valid email";
    }
    const digits = phoneDigitsOnly(phone);
    if (!digits) next.phone = "Phone number is required";
    else if (digits.length !== 10) {
      next.phone = "Enter a 10-digit mobile number";
    } else if (!/^[6-9]\d{9}$/.test(digits)) {
      next.phone = "Enter a valid Indian mobile number";
    }
    if (!slot) next.scheduledAt = "Choose an available date and time";
    if (medicalHistoryUploading) {
      next.medicalHistory = "Wait for the image upload to finish";
    }
    if (!staffDoctorId) {
      next.scheduledAt = "This doctor is not available for online booking yet.";
    }
    setErrors(next);
    return next;
  };

  const openCheckout = async (created: BookingResult) => {
    const ready = await loadRazorpayScript();
    if (!ready || !window.Razorpay) {
      throw new Error("Could not load Razorpay Checkout.");
    }
    const order = await createAppointmentPaymentOrder(created.appointmentId);
    const digits = phoneDigitsOnly(phone);

    await new Promise<void>((resolve, reject) => {
      const rzp = new window.Razorpay!({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Sharma Clinic",
        description: `Consultation with ${created.doctorName}`,
        order_id: order.orderId,
        prefill: {
          name: patientName.trim(),
          email: email.trim(),
          contact: phoneWithCountryCode(digits),
        },
        handler: async (response: unknown) => {
          try {
            const payload = response as {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            };
            await verifyAppointmentPayment(payload);
            resolve();
          } catch (error) {
            reject(error);
          }
        },
        modal: {
          ondismiss: () =>
            reject(new Error("Payment was cancelled. You can try again.")),
        },
      });
      rzp.open();
    });
  };

  const goToReview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    const firstError = Object.values(nextErrors)[0];
    if (firstError || !slot || !staffDoctorId) {
      showError(firstError || "Please fill in all required details");
      scrollToFirstErrorField(nextErrors);
      return;
    }
    setStep(2);
  };

  const confirmAndPay = async () => {
    const nextErrors = validate();
    const firstError = Object.values(nextErrors)[0];
    if (firstError || !slot || !staffDoctorId) {
      showError(firstError || "Please fill in all required details");
      setStep(1);
      requestAnimationFrame(() => scrollToFirstErrorField(nextErrors));
      return;
    }

    setSubmitting(true);
    try {
      let created = booking;
      if (!created) {
        created = await createDoctorAppointment({
          doctorId: staffDoctorId,
          patientName: patientName.trim(),
          email: email.trim(),
          phone: phoneWithCountryCode(phone),
          startsAt: slot.startsAt,
          endsAt: slot.endsAt,
          problem: problem.trim() || undefined,
          ...(medicalHistoryUrl && medicalHistoryPublicId
            ? {
              medicalHistoryImageUrl: medicalHistoryUrl,
              medicalHistoryImagePublicId: medicalHistoryPublicId,
            }
            : {}),
        });
        setBooking(created);
      }

      if (created.requiresPayment) {
        await openCheckout(created);
      }

      setStep(3);
    } catch (error) {
      showError(toApiError(error).message || "Could not complete booking");
    } finally {
      setSubmitting(false);
    }
  };

  if (!staffDoctorId) {
    return (
      <div className="mx-auto max-w-[1290px] px-6 py-16">
        <div className="rounded-xl border border-border bg-surface p-8 text-center shadow-sm">
          <h2 className="font-display text-[26px] font-semibold text-primary">
            Online booking unavailable
          </h2>
          <p className="mt-2 text-[15px] text-on-surface-muted">
            This doctor is not linked for online appointments yet.
          </p>
          <Link
            href={doctorHref}
            className="mt-6 inline-flex items-center gap-2 rounded bg-primary px-6 py-3 text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary"
          >
            Back to doctor profile
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main id="booking-flow">
      {/* SECTION 2: Page Header & Booking Progress Indicator */}
      <section className="border-b border-border bg-surface py-10">
        <div className="mx-auto max-w-[1290px] px-6">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 text-[13px] text-on-surface-muted"
          >
            <Link href="/" className="transition-colors hover:text-primary">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link
              href="/doctors"
              className="transition-colors hover:text-primary"
            >
              Doctors
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link
              href={doctorHref}
              className="transition-colors hover:text-primary"
            >
              {displayName}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium text-primary">Book Appointment</span>
          </nav>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="flex max-w-2xl flex-col gap-2">
              <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                APPOINTMENT BOOKING
              </span>
              <h1 className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
                Schedule Your Clinic Visit
              </h1>
              <p className="text-[15px] leading-6 text-on-surface-muted">
                Complete the simple three-step request below. Our clinic desk
                will verify slot availability and confirm your appointment.
              </p>
            </div>
          </div>

          <BookingProgressBar current={step} />
        </div>
      </section>

      {/* SECTION 3: Main Two-Column Booking Workspace */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto grid max-w-[1290px] grid-cols-1 items-start gap-8 px-4 lg:grid-cols-12">
          <DoctorSummarySidebar
            doctor={doctor}
            displayName={displayName}
            feePaise={feePaise}
            slot={slot}
            clinicLocation={clinicLocation}
            clinicPhone={clinicPhone}
          />

          <div ref={formTopRef} className="flex scroll-mt-24 flex-col gap-6 lg:col-span-8">
            {/* STEP 1: PATIENT DETAILS & SLOT SELECTION */}
            {step === 1 ? (
              <section
                aria-labelledby="step-1-heading"
                className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-4 shadow-sm lg:p-8"
              >
                <div className="flex flex-col gap-1 border-b border-border pb-4">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                    Step 1 of 3
                  </span>
                  <h2
                    id="step-1-heading"
                    className="font-display text-[26px] font-semibold leading-[34px] tracking-[-0.25px] text-primary"
                  >
                    Patient Details &amp; Preferred Time
                  </h2>
                  <p className="text-[13px] leading-5 text-on-surface-muted">
                    Please enter your contact details and choose an appointment
                    date and time slot.
                  </p>
                </div>

                <form onSubmit={goToReview} noValidate className="flex flex-col gap-6">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div id="book-slot" className="flex flex-col gap-1.5">
                      <label
                        htmlFor="book-name"
                        className="text-[14px] font-semibold text-on-surface"
                      >
                        Full Name <span className="text-error">*</span>
                      </label>
                      <Input
                        id="book-name"
                        value={patientName}
                        onChange={(event) => setPatientName(event.target.value)}
                        placeholder="Enter patient's full name"
                        className="h-12 rounded border-border bg-surface px-4 text-[15px] text-on-surface focus-visible:border-secondary focus-visible:ring-primary"
                        required
                      />
                      {errors.patientName ? (
                        <p className="text-[13px] text-error">
                          {errors.patientName}
                        </p>
                      ) : null}
                    </div>

                    <div id="book-slot" className="flex flex-col gap-1.5">
                      <label
                        htmlFor="book-email"
                        className="text-[14px] font-semibold text-on-surface"
                      >
                        Email Address <span className="text-error">*</span>
                      </label>
                      <Input
                        id="book-email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="name@domain.com"
                        className="h-12 rounded border-border bg-surface px-4 text-[15px] text-on-surface focus-visible:border-secondary focus-visible:ring-primary"
                        required
                      />
                      {errors.email ? (
                        <p className="text-[13px] text-error">{errors.email}</p>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div id="book-slot" className="flex flex-col gap-1.5">
                      <label
                        htmlFor="book-phone"
                        className="text-[14px] font-semibold text-on-surface"
                      >
                        Mobile Number <span className="text-error">*</span>
                      </label>
                      <div className="flex items-stretch gap-2">
                        <span className="flex shrink-0 items-center rounded border border-border bg-warm-cream px-3 text-[14px] font-semibold text-on-surface">
                          +91 (IN)
                        </span>
                        <Input
                          id="book-phone"
                          type="tel"
                          inputMode="numeric"
                          value={phone}
                          onChange={(event) =>
                            setPhone(phoneDigitsOnly(event.target.value))
                          }
                          placeholder="98XXX XXXXX"
                          maxLength={10}
                          className="h-12 w-full rounded border-border bg-surface px-4 text-[15px] tabular-nums text-on-surface focus-visible:border-secondary focus-visible:ring-primary"
                          required
                        />
                      </div>
                      {errors.phone ? (
                        <p className="text-[13px] text-error">{errors.phone}</p>
                      ) : null}
                    </div>

                    <div id="book-slot" className="flex flex-col gap-1.5">
                      <label className="text-[14px] font-semibold text-on-surface">
                        Date &amp; Time <span className="text-error">*</span>
                      </label>
                      {slotPrefillLoading ? (
                        <div className="flex h-12 items-center gap-2 rounded border border-border bg-warm-cream px-3 text-[13px] text-on-surface-muted">
                          <Loader2
                            className="h-4 w-4 animate-spin text-secondary"
                            aria-hidden
                          />
                          Loading selected schedule…
                        </div>
                      ) : (
                        <AppointmentDateTimePicker
                          doctorId={staffDoctorId}
                          value={slot}
                          onChange={setSlot}
                        />
                      )}
                      {slot && prefillDate && prefillStart ? (
                        <p className="text-[12px] text-on-surface-muted">
                          Prefill from doctor schedule. You can change it if needed.
                        </p>
                      ) : null}
                      {errors.scheduledAt ? (
                        <p className="text-[13px] text-error">
                          {errors.scheduledAt}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="book-problem"
                      className="text-[14px] font-semibold text-on-surface"
                    >
                      Reason for Visit{" "}
                      <span className="text-[13px] font-normal text-on-surface-muted">
                        (Optional)
                      </span>
                    </label>
                    <Textarea
                      id="book-problem"
                      rows={2}
                      value={problem}
                      onChange={(event) => setProblem(event.target.value)}
                      className="rounded border-border bg-surface px-4 py-3 text-[15px] text-on-surface focus-visible:border-secondary focus-visible:ring-primary"
                      placeholder="Briefly mention your consultation purpose (e.g., routine check-up, follow-up)"
                    />
                  </div>

                  <div
                    id="book-medical-history"
                    className="flex flex-col gap-3 rounded-xl border border-border bg-soft-mint p-5"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="text-[14px] font-semibold text-primary">
                        Medical History / Report Upload{" "}
                        <span className="text-[13px] font-normal text-on-soft-mint">
                          (Optional)
                        </span>
                      </span>
                      <p className="text-[13px] leading-5 text-on-soft-mint/90">
                        Attach a recent prescription or lab report (JPG, PNG, or
                        WebP up to 10 MB). Optional reports are shared only with
                        your consulting doctor to prepare for your visit.
                      </p>
                    </div>
                    <input
                      ref={medicalHistoryInputRef}
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(event) =>
                        void handleMedicalHistoryChange(event)
                      }
                    />
                    {medicalHistoryPreview ? (
                      <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={medicalHistoryPreview}
                          alt="Uploaded medical history preview"
                          className="h-14 w-14 rounded-md object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-medium text-primary">
                            {medicalHistoryFileName}
                          </p>
                          {medicalHistoryUploading ? (
                            <p className="text-[12px] text-on-surface-muted">
                              Uploading…
                            </p>
                          ) : null}
                        </div>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={clearMedicalHistory}
                          aria-label="Remove uploaded image"
                        >
                          <Trash2 className="h-4 w-4 text-error" />
                        </Button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => medicalHistoryInputRef.current?.click()}
                        className="flex items-center justify-between gap-4 rounded-lg border border-dashed border-secondary bg-surface px-4 py-3 text-left transition-colors hover:bg-warm-cream"
                      >
                        <span className="inline-flex items-center gap-2.5 text-primary">
                          <FileUp
                            className="h-5 w-5 text-secondary"
                            aria-hidden="true"
                          />
                          <span className="text-[15px]">
                            Choose a file or skip this step
                          </span>
                        </span>
                        <span className="rounded bg-soft-mint px-3 py-1 text-[12px] font-semibold text-primary">
                          Browse
                        </span>
                      </button>
                    )}
                    {errors.medicalHistory ? (
                      <p className="text-[13px] text-error">
                        {errors.medicalHistory}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
                    <Link
                      href={doctorHref}
                      className="inline-flex text-nowrap items-center gap-2 rounded border border-border bg-surface px-5 py-3 text-[14px] font-semibold text-on-surface transition-colors hover:bg-warm-cream"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Back</span>
                    </Link>
                    <button
                      type="submit"
                      disabled={medicalHistoryUploading}
                      className="inline-flex text-nowrap items-center justify-center gap-2 rounded bg-primary px-5 py-3.5 text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary disabled:opacity-50"
                    >
                      <span>Continue to Review</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              </section>
            ) : null}

            {/* STEP 2: REVIEW & SECURE ONLINE PAYMENT */}
            {step === 2 ? (
              <section
                aria-labelledby="step-2-heading"
                className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-4 shadow-sm lg:p-8"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                      Step 2 of 3
                    </span>
                    <h2
                      id="step-2-heading"
                      className="font-display text-[26px] font-semibold leading-[34px] tracking-[-0.25px] text-primary"
                    >
                      Review &amp; Secure Online Payment
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="flex flex-col gap-3 rounded-xl border border-border bg-warm-cream p-5">
                    <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                      Doctor &amp; Schedule
                    </span>
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-soft-mint">
                        {doctor.photoUrl ? (
                          <Image
                            src={doctor.photoUrl}
                            alt={displayName}
                            fill
                            className="object-cover object-top"
                            sizes="56px"
                          />
                        ) : null}
                      </div>
                      <div>
                        <p className="font-display text-[17px] font-semibold text-primary">
                          {displayName}
                        </p>
                        <p className="text-[13px] text-on-surface-muted">
                          {doctor.specializations.join(" · ")}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5 border-t border-border pt-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] text-on-surface-muted">
                          When
                        </span>
                        <span className="text-right text-[12px] font-semibold tabular-nums text-on-surface">
                          {slot ? formatWhen(slot.startsAt, slot.endsAt) : "—"}
                        </span>
                      </div>
                      {problem.trim() ? (
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[13px] text-on-surface-muted">
                            Reason
                          </span>
                          <span className="max-w-[65%] text-right text-[13px] text-on-surface">
                            {problem.trim()}
                          </span>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 rounded-xl border border-border bg-warm-cream p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                        Patient Details
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-[12px] font-semibold text-secondary underline hover:text-primary"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] text-on-surface-muted">
                          Name
                        </span>
                        <span className="text-[12px] font-semibold text-on-surface">
                          {patientName.trim()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] text-on-surface-muted">
                          Email
                        </span>
                        <span className="truncate text-[13px] text-on-surface">
                          {email.trim()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] text-on-surface-muted">
                          Mobile
                        </span>
                        <span className="text-[12px] font-semibold tabular-nums text-on-surface">
                          {PHONE_COUNTRY_CODE} {phoneDigitsOnly(phone)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] text-on-surface-muted">
                          Report
                        </span>
                        <span className="truncate text-[13px] text-on-surface">
                          {medicalHistoryFileName || "No file attached"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-warm-cream p-5">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                    Fee Breakdown
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="text-[15px] text-on-surface-muted">
                      Consultation Fee
                    </span>
                    <span className="text-[15px] text-on-surface">
                      {formatInr(booking?.feeSnapshotPaise ?? feePaise)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <span className="font-display text-[17px] font-semibold text-primary">
                      Final Payable Amount
                    </span>
                    <span className="font-display text-[20px] font-semibold text-primary">
                      {formatInr(booking?.feeSnapshotPaise ?? feePaise)}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-lg border border-border bg-soft-mint p-3.5">
                  <Lock
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <p className="text-[13px] text-on-soft-mint">
                    {feePaise > 0
                      ? "Clicking Pay Now opens Razorpay secure checkout (UPI, Cards, Net Banking, Wallets). Your appointment is confirmed after payment verification."
                      : "Your appointment request will be sent directly to the clinic desk for confirmation."}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setStep(1)}
                    className="inline-flex text-nowrap  items-center gap-2 rounded border border-border bg-surface px-4 py-3 text-[14px] font-semibold text-on-surface transition-colors hover:bg-warm-cream disabled:opacity-50"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void confirmAndPay()}
                    className="inline-flex text-nowrap items-center justify-center gap-2 rounded bg-primary px-4 py-3.5 text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>
                          {feePaise > 0 ? "Opening Razorpay…" : "Confirming…"}
                        </span>
                      </>
                    ) : feePaise > 0 ? (
                      <>
                        <Lock className="h-4 w-4" aria-hidden="true" />
                        <span>Pay Now ({formatInr(feePaise)})</span>
                      </>
                    ) : (
                      <span>Confirm Booking</span>
                    )}
                  </button>
                </div>
              </section>
            ) : null}

            {/* STEP 3: APPOINTMENT CONFIRMATION */}
            {step === 3 && booking ? (
              <section
                aria-labelledby="step-3-heading"
                className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-4 shadow-sm lg:p-8"
              >
                <div className="flex flex-col justify-between gap-4 rounded-xl border border-secondary bg-soft-mint p-6 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
                      <BadgeCheck className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col gap-1">
                      <span className="inline-block self-start rounded-sm border border-secondary bg-surface px-2.5 py-0.5 text-[12px] font-semibold uppercase text-primary">
                        Confirmed{booking.requiresPayment ? " · Payment Verified" : ""}
                      </span>
                      <h2
                        id="step-3-heading"
                        className="font-display text-[26px] font-semibold leading-[34px] tracking-[-0.25px] text-primary"
                      >
                        Appointment Confirmed
                      </h2>
                      <p className="text-[13px] leading-5 text-on-soft-mint">
                        Your appointment request has been received
                        {booking.requiresPayment
                          ? " and payment is verified"
                          : ""}
                        . A confirmation email will follow shortly.
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col sm:items-end">
                    <span className="text-[12px] font-semibold uppercase text-on-soft-mint">
                      Booking Reference
                    </span>
                    <span className="font-display text-[15px] md:text-[20px] font-semibold tabular-nums text-primary">
                      {booking.bookingReference}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1 rounded-xl border border-border bg-warm-cream p-4">
                    <span className="text-[12px] font-semibold uppercase text-on-surface-muted">
                      Doctor Information
                    </span>
                    <span className="font-display text-[17px] font-semibold text-primary">
                      {booking.doctorName}
                    </span>
                    <span className="text-[13px] text-on-surface-muted">
                      {doctor.specializations.join(" · ")}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 rounded-xl border border-border bg-warm-cream p-4">
                    <span className="text-[12px] font-semibold uppercase text-on-surface-muted">
                      Appointment Date &amp; Time
                    </span>
                    <span className="font-display text-[17px] font-semibold tabular-nums text-primary">
                      {formatWhen(
                        slot?.startsAt ?? booking.startsAt,
                        slot?.endsAt ?? booking.endsAt,
                      )}
                    </span>
                    <span className="text-[13px] text-on-surface-muted">
                      {clinicLocation}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 rounded-xl border border-border bg-warm-cream p-4">
                    <span className="text-[12px] font-semibold uppercase text-on-surface-muted">
                      Patient Details
                    </span>
                    <span className="font-display text-[17px] font-semibold text-primary">
                      {patientName.trim()}
                    </span>
                    <span className="text-[13px] tabular-nums text-on-surface-muted">
                      {PHONE_COUNTRY_CODE} {phoneDigitsOnly(phone)}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 rounded-xl border border-border bg-warm-cream p-4">
                    <span className="text-[12px] font-semibold uppercase text-on-surface-muted">
                      Consultation Fee
                    </span>
                    <span className="font-display text-[17px] font-semibold text-primary">
                      {formatInr(booking.feeSnapshotPaise)}
                    </span>
                    <span className="text-[13px] text-on-surface-muted">
                      {booking.requiresPayment ? "Paid Online" : "Pay at Clinic"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                  <Link
                    href={doctorHref}
                    className="inline-flex text-nowrap items-center gap-2 rounded border border-border bg-surface px-5 py-3 text-[14px] font-semibold text-primary transition-colors hover:bg-soft-mint"
                  >
                    <Stethoscope className="size-4 shrink-0 text-secondary" aria-hidden="true" />
                    <span>Back to Doctor</span>
                  </Link>
                  <Link
                    href="/"
                    className="inline-flex text-nowrap items-center gap-2 rounded bg-primary px-6 py-3 text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary"
                  >
                    <Home className="size-4 shrink-0" aria-hidden="true" />
                    <span>Go to Home</span>
                  </Link>
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
