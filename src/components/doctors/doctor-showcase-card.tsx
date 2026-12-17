"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CalendarPlus, Eye, UserRound } from "lucide-react";

import { DoctorQuickViewModal } from "@/components/doctors/doctor-quick-view-modal";
import {
  doctorProfileSlug,
  formatDoctorDisplayName,
  type DoctorProfile,
} from "@/types/doctors";

type DoctorShowcaseCardProps = {
  doctor: DoctorProfile;
};

function doctorTitle(doctor: DoctorProfile): string {
  return doctor.specializations[0] ?? "";
}

function doctorCategory(doctor: DoctorProfile): string {
  return (doctor.specializations[0] ?? "").trim();
}

export function DoctorShowcaseCard({ doctor }: DoctorShowcaseCardProps) {
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const title = doctorTitle(doctor);
  const category = doctorCategory(doctor);
  const displayName = formatDoctorDisplayName(doctor.name);
  const href = `/doctors/${doctorProfileSlug(doctor.name)}`;
  const bookHref = `/book-appointment/${doctorProfileSlug(doctor.name)}`;

  return (
    <>
      <article className="group/card flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface text-on-surface shadow-sm transition-shadow hover:shadow-md">
        <div className="relative overflow-hidden bg-warm-cream">
          <Link
            href={href}
            className="relative block aspect-square w-full overflow-hidden"
            aria-label={`View profile for ${displayName}`}
          >
            <Image
              src={doctor.photoUrl}
              alt={displayName}
              fill
              className="object-cover object-top transition-transform duration-500 ease-out group-hover/card:scale-[1.03]"
              sizes="(max-width: 640px) 85vw, (max-width: 1024px) 45vw, 25vw"
            />
          </Link>

          <div className="pointer-events-auto absolute inset-x-3 bottom-2.5 z-10 flex justify-center transition-all duration-300 ease-out md:pointer-events-none md:translate-y-14 md:opacity-0 md:group-hover/card:pointer-events-auto md:group-hover/card:translate-y-0 md:group-hover/card:opacity-100 md:group-focus-within/card:pointer-events-auto md:group-focus-within/card:translate-y-0 md:group-focus-within/card:opacity-100">
            <button
              type="button"
              onClick={() => setQuickViewOpen(true)}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-border bg-surface/95 px-4 py-2 text-[12px] font-semibold text-primary shadow-md backdrop-blur-sm transition-colors hover:bg-soft-mint"
            >
              <Eye className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              <span>Quick View</span>
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-5 p-6">
          <div>
            {category ? (
              <span className="mb-3 inline-block rounded-sm bg-soft-mint px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
                {category}
              </span>
            ) : null}
            <Link
              href={href}
              className="block font-display text-[20px] font-semibold leading-7 text-on-surface transition-colors hover:text-secondary"
            >
              {displayName}
            </Link>
            {title ? (
              <p className="mt-1 text-[13px] leading-5 text-on-surface-muted">
                {title}
              </p>
            ) : null}
          </div>

          <footer className="grid grid-cols-2 gap-2.5 border-t border-border pt-4">
            <Link
              href={href}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded border border-border px-3 py-2.5 text-[12px] font-semibold text-on-surface transition-colors hover:bg-warm-cream"
            >
              <UserRound className="size-3.5 shrink-0 text-secondary" aria-hidden="true" />
              <span>View Profile</span>
            </Link>
            <Link
              href={bookHref}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded bg-primary px-3 py-2.5 text-[12px] font-semibold text-on-primary transition-colors hover:bg-secondary"
            >
              <CalendarPlus className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Book Now</span>
            </Link>
          </footer>
        </div>
      </article>

      <DoctorQuickViewModal
        doctor={doctor}
        open={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
      />
    </>
  );
}

export function DoctorShowcaseCardSkeleton() {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-[#e7e5e0] bg-white shadow-[0_10px_28px_rgba(18,61,103,0.06)]">
      <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
      <div className="space-y-3 px-5 py-5 sm:px-6 sm:py-6">
        <div className="h-3 w-20 animate-pulse rounded bg-muted" />
        <div className="h-7 w-44 animate-pulse rounded bg-muted" />
        <div className="h-px w-full bg-muted" />
        <div className="h-4 w-36 animate-pulse rounded bg-muted" />
        <div className="pt-2">
          <div className="h-10 w-full animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    </article>
  );
}
