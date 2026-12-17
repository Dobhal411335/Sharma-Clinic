"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Calendar,
  MapPin,
  Stethoscope,
  UserRound,
  X,
} from "lucide-react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { HtmlBlock } from "@/features/webpages/utils/html-block";
import { isFilledText } from "@/features/webpages/utils/is-filled-text";
import {
  doctorProfileSlug,
  formatDoctorDisplayName,
  type DoctorProfile,
} from "@/types/doctors";

type DoctorQuickViewModalProps = {
  doctor: DoctorProfile | null;
  open?: boolean;
  onClose: () => void;
};

function formatFee(paise?: number): string {
  if (!paise || paise <= 0) return "Clinic Desk";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

export function DoctorQuickViewModal({
  doctor,
  open,
  onClose,
}: DoctorQuickViewModalProps) {
  if (!doctor) return null;

  const isOpen = open ?? true;
  const displayName = formatDoctorDisplayName(doctor.name);
  const slug = doctorProfileSlug(doctor.name);
  const profileHref = `/doctors/${slug}`;
  const bookingHref = `/book-appointment/${slug}`;
  const primarySpec = doctor.specializations[0]?.trim() || "Specialist";
  const experienceText =
    doctor.experienceYears > 0
      ? `${doctor.experienceYears}+ Years Experience`
      : "Experienced Specialist";
  const locationText =
    doctor.location.trim() ||
    [doctor.city, doctor.state].filter(Boolean).join(", ") ||
    "Basement, E-16, Har Gyan Singh Arya Marg, South Extension I, New Delhi 110049";
  const canBook = Boolean(doctor.staffDoctorId);

  return (
    <Dialog open={isOpen} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="z-[100] flex max-h-[85vh] w-full max-w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-surface p-0 shadow-2xl duration-200 sm:max-w-[720px]"
      >
        {/* Top Bar */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border bg-warm-cream px-6 py-3.5">
          <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
            Doctor Quick View
          </span>
          <DialogClose asChild>
            <button
              type="button"
              aria-label="Close doctor quick view"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-on-surface transition-colors hover:bg-soft-mint hover:text-primary"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </DialogClose>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 items-start gap-6 sm:grid-cols-12">
            {/* Left: Portrait + Speciality Badge */}
            <div className="flex flex-col gap-3 sm:col-span-5">
              <div className="rounded-xl border border-border bg-warm-cream p-1.5">
                {doctor.photoUrl ? (
                  <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-soft-mint">
                    <Image
                      src={doctor.photoUrl}
                      alt={displayName}
                      fill
                      className="object-cover object-top"
                      sizes="(max-width: 640px) 85vw, 280px"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-lg bg-soft-mint text-primary">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-surface">
                      <UserRound
                        className="h-8 w-8 text-secondary"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="text-[12px] font-semibold uppercase text-primary">
                      Photo Unavailable
                    </span>
                  </div>
                )}
              </div>

              <span className="inline-flex items-center gap-1.5 self-start rounded-sm bg-soft-mint px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
                <Stethoscope
                  className="h-3.5 w-3.5 text-secondary"
                  aria-hidden="true"
                />
                <span>{primarySpec}</span>
              </span>
            </div>

            {/* Right: Doctor Details */}
            <div className="flex flex-col gap-4 sm:col-span-7">
              <div className="flex flex-col gap-1">
                <DialogTitle className="font-display text-[26px] font-semibold leading-[34px] tracking-[-0.25px] text-primary">
                  {displayName}
                </DialogTitle>
                {doctor.specializations.length > 0 ? (
                  <p className="text-[13px] leading-5 text-on-surface-muted">
                    {doctor.specializations.join(" · ")}
                  </p>
                ) : null}
              </div>

              {/* Experience & Consultation Fee */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-warm-cream p-3">
                  <span className="text-[12px] font-semibold uppercase text-on-surface-muted">
                    Experience
                  </span>
                  <span className="text-[13px] font-medium text-on-surface">
                    {experienceText}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-warm-cream p-3">
                  <span className="text-[12px] font-semibold uppercase text-on-surface-muted">
                    Consultation Fee
                  </span>
                  <span className="text-[13px] font-medium text-on-surface">
                    {formatFee(doctor.consultationFeePaise)}
                  </span>
                </div>
              </div>

              {/* About the Doctor */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                  About the Doctor
                </span>
                {isFilledText(doctor.about) ? (
                  <HtmlBlock
                    html={doctor.about}
                    className="line-clamp-6 text-[14px] leading-6 text-on-surface"
                  />
                ) : (
                  <p className="text-[14px] leading-6 text-on-surface-muted">
                    {displayName} consults in {primarySpec} at Sharma
                    Multispeciality Clinic, providing attentive evaluation and
                    continuity of care.
                  </p>
                )}
              </div>

              {/* Clinic Location */}
              <div className="flex items-start gap-2.5 rounded-lg border border-border bg-soft-mint p-3.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="text-[12px] font-semibold uppercase text-primary">
                    Clinic Location
                  </span>
                  <span className="text-[13px] leading-5 text-on-soft-mint">
                    {locationText}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex shrink-0 flex-wrap items-center justify-start md:justify-end gap-3 border-t border-border bg-warm-cream px-6 py-4">
          <Link
            href={profileHref}
            onClick={onClose}
            className="inline-flex w-60 items-center justify-center gap-2 rounded border border-border bg-surface px-5 py-2.5 text-[14px] font-semibold text-primary transition-colors hover:bg-soft-mint"
          >
            <span>View Full Profile</span>
            <ArrowUpRight
              className="h-4 w-4 text-secondary"
              aria-hidden="true"
            />
          </Link>
          {canBook ? (
            <Link
              href={bookingHref}
              onClick={onClose}
              className="inline-flex w-full md:w-fit items-center justify-center gap-2 rounded bg-primary px-6 py-2.5 text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Book Appointment</span>
            </Link>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
