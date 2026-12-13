"use client";

import { useState } from "react";
import { CheckCircle2, Clock, Phone } from "lucide-react";
import { useCompanyBasicInfo } from "@/providers/company-basic-info-provider";
import type { DoctorProfile } from "@/types/doctors";

type BookAppointmentSectionProps = {
  doctors?: DoctorProfile[];
  specialities?: string[];
};

const DEFAULT_SPECIALITIES = [
  "Dermatology",
  "Internal Medicine",
  "Psychiatry / Mental Health",
  "Pediatrics",
];

const TIME_SLOTS = [
  "Morning (10:30 AM – 1:00 PM)",
  "Afternoon (1:30 PM – 4:30 PM)",
  "Evening (4:30 PM – 7:00 PM)",
];

export function BookAppointmentSection({
  doctors = [],
  specialities = [],
}: BookAppointmentSectionProps) {
  const company = useCompanyBasicInfo();
  const primaryPhone = company.contactNumbers?.[0] || "+91 98703 20577";

  const specialityOptions =
    specialities.length > 0 ? specialities : DEFAULT_SPECIALITIES;

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [speciality, setSpeciality] = useState("");
  const [doctor, setDoctor] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [reason, setReason] = useState("");

  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [showErrorBanner, setShowErrorBanner] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowErrorBanner(false);
    setIsSubmitted(false);

    const newErrors: Record<string, boolean> = {
      fullName: fullName.trim().length < 2,
      phone: phone.replace(/\D/g, "").length < 10,
      speciality: speciality === "",
      preferredDate: preferredDate === "",
      timeSlot: timeSlot === "",
    };

    setErrors(newErrors);

    if (Object.values(newErrors).some(Boolean)) {
      setShowErrorBanner(true);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFullName("");
      setPhone("");
      setEmail("");
      setSpeciality("");
      setDoctor("");
      setPreferredDate("");
      setTimeSlot("");
      setReason("");
      setErrors({});
    }, 450);
  };

  return (
    <section id="book-appointment" className="bg-warm-cream py-16 lg:py-20">
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-start gap-12 px-6 lg:grid-cols-12">
        {/* Left Info */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div>
            <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              SCHEDULE A CONSULTATION
            </span>
            <h2 className="mt-2 font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
              Book Your Appointment.
            </h2>
            <p className="mt-3 text-[17px] leading-[28px] text-on-surface-muted">
              Take the first step towards better health. Share your details and
              preferred consultation information.
            </p>
          </div>

          <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-6">
            <div className="flex items-start gap-3">
              <Phone
                className="mt-0.5 h-5 w-5 shrink-0 text-secondary"
                aria-hidden="true"
              />
              <div>
                <p className="text-[14px] font-semibold text-on-surface">
                  Clinic Desk Phone
                </p>
                <a
                  href={`tel:${primaryPhone.replace(/\s+/g, "")}`}
                  className="text-[15px] tabular-nums text-on-surface-muted hover:text-primary"
                >
                  {primaryPhone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock
                className="mt-0.5 h-5 w-5 shrink-0 text-secondary"
                aria-hidden="true"
              />
              <div>
                <p className="text-[14px] font-semibold text-on-surface">
                  Clinic Timings
                </p>
                <p className="text-[13px] leading-5 text-on-surface-muted">
                  Mon – Sat: 10:30 AM – 1:00 PM &amp; 1:30 PM – 7:00 PM
                </p>
                <p className="text-[13px] leading-5 text-on-surface-muted">
                  Sunday: Closed
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-border bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://lh3.googleusercontent.com/aida/ALJJyrDk8Hbcc5R4vFTVoggqtIElYxaG87nMy1yHg9b9NVrNz8NA5890_h1Ng8INACfUTKNaKJWA4sstre9xCFhqnQuywgxxNbf37GObFY05nEn5lsbw3I4VnQBZPsbCfDpEuYgtGwd6DXwjUfD4CUz8N1OqVx6HsPIdKnAi2aHoCdV8pTztDSMC2n7hJi0DtQaZulMADd7NP_Ose3dmzvsICb1qmxrCkihCUh9AJ-dlXfE4GaQFYmXX7yi0s6jLT_P6"
              alt="Sharma Multispeciality Clinic reception desk"
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        </div>

        {/* Right Form */}
        <div className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8 lg:col-span-7">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
            {/* Group 1: Patient Information */}
            <fieldset className="flex flex-col gap-4 border-b border-border pb-6">
              <legend className="mb-3 flex items-center gap-2 font-display text-[17px] font-semibold text-primary">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-soft-mint text-[12px] font-semibold text-primary">
                  1
                </span>
                Patient Information
              </legend>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[14px] font-semibold text-on-surface">
                    Full Name <span className="text-error">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((p) => ({ ...p, fullName: false }));
                    }}
                    placeholder="Enter your full name"
                    className={`w-full rounded border bg-surface px-4 py-2.5 text-[15px] text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:ring-2 focus:ring-soft-mint ${
                      errors.fullName
                        ? "border-error"
                        : "border-border focus:border-secondary"
                    }`}
                  />
                  {errors.fullName ? (
                    <span role="alert" className="text-[13px] text-error">
                      Please enter your full name (at least 2 characters).
                    </span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[14px] font-semibold text-on-surface">
                    Mobile Number <span className="text-error">*</span>
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((p) => ({ ...p, phone: false }));
                    }}
                    placeholder="+91 98XXX XXXXX"
                    className={`w-full rounded border bg-surface px-4 py-2.5 text-[15px] text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:ring-2 focus:ring-soft-mint ${
                      errors.phone
                        ? "border-error"
                        : "border-border focus:border-secondary"
                    }`}
                  />
                  {errors.phone ? (
                    <span role="alert" className="text-[13px] text-error">
                      Please enter a valid 10-digit mobile number.
                    </span>
                  ) : null}
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-[14px] font-semibold text-on-surface">
                  Email Address (optional)
                </span>
                <input
                  type="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded border border-border bg-surface px-4 py-2.5 text-[15px] text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:outline-none focus:ring-2 focus:ring-soft-mint"
                />
              </label>
            </fieldset>

            {/* Group 2: Consultation Preferences */}
            <fieldset className="flex flex-col gap-4">
              <legend className="mb-3 flex items-center gap-2 font-display text-[17px] font-semibold text-primary">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-soft-mint text-[12px] font-semibold text-primary">
                  2
                </span>
                Consultation Preferences
              </legend>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[14px] font-semibold text-on-surface">
                    Select Speciality <span className="text-error">*</span>
                  </span>
                  <select
                    required
                    value={speciality}
                    onChange={(e) => {
                      setSpeciality(e.target.value);
                      if (errors.speciality)
                        setErrors((p) => ({ ...p, speciality: false }));
                    }}
                    className={`w-full rounded border bg-surface px-4 py-2.5 text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-soft-mint ${
                      errors.speciality
                        ? "border-error"
                        : "border-border focus:border-secondary"
                    }`}
                  >
                    <option value="">Choose a speciality</option>
                    {specialityOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  {errors.speciality ? (
                    <span role="alert" className="text-[13px] text-error">
                      Please select a medical speciality.
                    </span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[14px] font-semibold text-on-surface">
                    Select Doctor
                  </span>
                  <select
                    value={doctor}
                    onChange={(e) => setDoctor(e.target.value)}
                    className="w-full rounded border border-border bg-surface px-4 py-2.5 text-[15px] text-on-surface focus:border-secondary focus:outline-none focus:ring-2 focus:ring-soft-mint"
                  >
                    <option value="">Any Available Doctor</option>
                    {doctors.map((doc) => (
                      <option key={doc.id} value={doc.name}>
                        {doc.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[14px] font-semibold text-on-surface">
                    Preferred Date <span className="text-error">*</span>
                  </span>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => {
                      setPreferredDate(e.target.value);
                      if (errors.preferredDate)
                        setErrors((p) => ({ ...p, preferredDate: false }));
                    }}
                    className={`w-full rounded border bg-surface px-4 py-2.5 text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-soft-mint ${
                      errors.preferredDate
                        ? "border-error"
                        : "border-border focus:border-secondary"
                    }`}
                  />
                  {errors.preferredDate ? (
                    <span role="alert" className="text-[13px] text-error">
                      Please select a preferred date.
                    </span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[14px] font-semibold text-on-surface">
                    Preferred Time Slot <span className="text-error">*</span>
                  </span>
                  <select
                    required
                    value={timeSlot}
                    onChange={(e) => {
                      setTimeSlot(e.target.value);
                      if (errors.timeSlot)
                        setErrors((p) => ({ ...p, timeSlot: false }));
                    }}
                    className={`w-full rounded border bg-surface px-4 py-2.5 text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-soft-mint ${
                      errors.timeSlot
                        ? "border-error"
                        : "border-border focus:border-secondary"
                    }`}
                  >
                    <option value="">Select slot</option>
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  {errors.timeSlot ? (
                    <span role="alert" className="text-[13px] text-error">
                      Please choose a time slot.
                    </span>
                  ) : null}
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-[14px] font-semibold text-on-surface">
                  Reason for Visit (optional)
                </span>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Briefly describe your symptoms or consultation needs"
                  className="w-full rounded border border-border bg-surface px-4 py-2.5 text-[15px] text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:outline-none focus:ring-2 focus:ring-soft-mint"
                />
              </label>
            </fieldset>

            {showErrorBanner ? (
              <div
                role="alert"
                className="rounded border border-error bg-error/10 p-4 text-[13px] text-error"
              >
                Please complete the highlighted required fields before submitting
                your appointment request.
              </div>
            ) : null}

            {isSubmitted ? (
              <div
                role="status"
                className="rounded-md border border-secondary bg-soft-mint p-5 text-on-soft-mint"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[15px] font-semibold text-primary">
                      Your appointment request has been submitted successfully.
                      Our clinic team will contact you to confirm your
                      appointment.
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded bg-primary px-8 py-3 text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary disabled:opacity-50 sm:w-auto"
              >
                <span>
                  {isSubmitting ? "Submitting Request..." : "Request Appointment"}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
