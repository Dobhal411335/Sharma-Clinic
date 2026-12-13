"use client";

import { RotateCcw, UserX } from "lucide-react";

import {
  DoctorShowcaseCard,
  DoctorShowcaseCardSkeleton,
} from "@/components/doctors/doctor-showcase-card";
import type { DoctorProfile } from "@/types/doctors";

type DoctorsGridSectionProps = {
  doctors: DoctorProfile[];
  isLoading?: boolean;
  hasActiveFilter?: boolean;
  searchQuery?: string;
  onResetFilter?: () => void;
};

export function DoctorsGridSection({
  doctors,
  isLoading = false,
  hasActiveFilter = false,
  searchQuery = "",
  onResetFilter,
}: DoctorsGridSectionProps) {
  if (!isLoading && !hasActiveFilter && doctors.length === 0) {
    return null;
  }

  return (
    <section
      className="bg-surface pt-4 pb-16"
      aria-labelledby="doctors-grid-heading"
      aria-busy={isLoading}
    >
      <div className="mx-auto max-w-[1400px] px-6">
        <h2 id="doctors-grid-heading" className="sr-only">
          Doctors Directory
        </h2>

        {isLoading ? (
          <div
            className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading doctors"
          >
            {Array.from({ length: 3 }, (_, index) => (
              <DoctorShowcaseCardSkeleton key={index} />
            ))}
          </div>
        ) : doctors.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-xl border border-border bg-warm-cream p-12 text-center">
            <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-soft-mint text-primary">
              <UserX className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="font-display text-[20px] font-semibold text-primary">
              No Doctors Match Your Search
            </h3>
            <p className="mt-2 text-[15px] leading-6 text-on-surface-muted">
              {searchQuery.trim()
                ? `No doctor matched “${searchQuery.trim()}”. `
                : ""}
              Try adjusting the doctor name, speciality, or location filter, or
              clear all filters to view our full medical team.
            </p>
            {onResetFilter ? (
              <button
                type="button"
                onClick={onResetFilter}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded bg-primary px-6 py-3 text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear Filters</span>
              </button>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <DoctorShowcaseCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
