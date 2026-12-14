"use client";

import { RotateCcw, Search } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DoctorProfileFacets } from "@/types/doctors";

export const DOCTOR_FILTER_ALL = "__all__";

/** Keep name input and select triggers visually aligned. */
const FILTER_CONTROL_CLASS =
  "h-11 min-h-11 rounded border border-border bg-surface px-3.5 py-2.5 text-[15px] text-on-surface shadow-none focus-visible:border-secondary focus-visible:ring-2 focus-visible:ring-primary/20 data-[size=default]:h-11 data-[size=default]:min-h-11";

export type DoctorTimingFilter = "" | "morning" | "afternoon" | "evening";

export type DoctorSearchFilters = {
  name: string;
  speciality: string;
  state: string;
  city: string;
  timing: DoctorTimingFilter;
};

type DoctorsAppointmentBarProps = {
  filters: DoctorSearchFilters;
  facets: DoctorProfileFacets;
  resultCount: number;
  onFiltersChange: (filters: DoctorSearchFilters) => void;
  onReset: () => void;
  hasActiveFilter: boolean;
  isSearching: boolean;
  selectKey: number;
};

/**
 * Doctor search bar — name, specialization, timing, state, and city filters.
 * Options come from the doctor profiles currently shown on the page.
 */
export function DoctorsAppointmentBar({
  filters,
  facets,
  resultCount,
  onFiltersChange,
  onReset,
  hasActiveFilter,
  isSearching,
  selectKey,
}: DoctorsAppointmentBarProps) {
  const patch = (partial: Partial<DoctorSearchFilters>) => {
    onFiltersChange({ ...filters, ...partial });
  };

  return (
    <section
      id="doctors-directory"
      className="bg-surface pt-12 pb-6 lg:pt-16 lg:pb-8"
      aria-labelledby="find-doctor-heading"
    >
      <div className="mx-auto max-w-[1290px] px-6">
        <div className="rounded-xl border border-border bg-warm-cream p-6">
          <h2 id="find-doctor-heading" className="sr-only">
            Find a Doctor
          </h2>

          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
            }}
          >
            <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-12">
              {/* Search by Doctor Name */}
              <label className="flex flex-col gap-1.5 md:col-span-4">
                <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
                  Search by Doctor Name
                </span>
                <span className="relative block">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-on-surface-muted"
                    aria-hidden
                  />
                  <input
                    type="search"
                    name="doctor-name"
                    value={filters.name}
                    onChange={(event) => patch({ name: event.target.value })}
                    placeholder="Search doctor name..."
                    autoComplete="off"
                    className={`${FILTER_CONTROL_CLASS} w-full pr-4 pl-10 outline-none placeholder:text-on-surface-muted`}
                  />
                </span>
              </label>

              {/* Speciality Dropdown */}
              <div className="flex flex-col gap-1.5 md:col-span-3">
                <p className="text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
                  Speciality
                </p>
                <Select
                  key={`speciality-${selectKey}`}
                  value={filters.speciality || DOCTOR_FILTER_ALL}
                  onValueChange={(value) =>
                    patch({
                      speciality: value === DOCTOR_FILTER_ALL ? "" : value,
                    })
                  }
                >
                  <SelectTrigger
                    id="doctor-speciality"
                    aria-label="Specialization"
                    className={`${FILTER_CONTROL_CLASS} w-full`}
                  >
                    <SelectValue placeholder="All Specialities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={DOCTOR_FILTER_ALL}>
                      All Specialities
                    </SelectItem>
                    {facets.specialities.map((speciality) => (
                      <SelectItem key={speciality} value={speciality}>
                        {speciality}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Select by Timing */}
              <div className="flex flex-col gap-1.5 md:col-span-3">
                <p className="text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
                  Select by Timing
                </p>
                <Select
                  key={`timing-${selectKey}`}
                  value={filters.timing || DOCTOR_FILTER_ALL}
                  onValueChange={(value) =>
                    patch({
                      timing:
                        value === DOCTOR_FILTER_ALL
                          ? ""
                          : (value as Exclude<DoctorTimingFilter, "">),
                    })
                  }
                >
                  <SelectTrigger
                    id="doctor-timing"
                    aria-label="Select by timing"
                    className={`${FILTER_CONTROL_CLASS} w-full`}
                  >
                    <SelectValue placeholder="Morning / Afternoon / Evening" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={DOCTOR_FILTER_ALL}>
                      Morning / Afternoon / Evening
                    </SelectItem>
                    <SelectItem value="morning">Morning</SelectItem>
                    <SelectItem value="afternoon">Afternoon</SelectItem>
                    <SelectItem value="evening">Evening</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Clear Filters Button */}
              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={onReset}
                  disabled={!hasActiveFilter || isSearching}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded border border-border bg-surface px-4 text-[14px] font-semibold text-primary transition-colors hover:bg-soft-mint disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {/* Speciality Filter Chips & Results Count */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter by speciality"
              >
                <button
                  type="button"
                  onClick={() => patch({ speciality: "" })}
                  className={`rounded px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${!filters.speciality
                    ? "bg-primary text-on-primary"
                    : "border border-border bg-surface text-on-surface hover:bg-soft-mint"
                    }`}
                >
                  All Doctors
                </button>
                {facets.specialities.map((spec) => {
                  const isActive =
                    filters.speciality.toLowerCase() === spec.toLowerCase();
                  return (
                    <button
                      key={spec}
                      type="button"
                      onClick={() =>
                        patch({ speciality: isActive ? "" : spec })
                      }
                      className={`rounded px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${isActive
                        ? "bg-primary text-on-primary"
                        : "border border-border bg-surface text-on-surface hover:bg-soft-mint"
                        }`}
                    >
                      {spec}
                    </button>
                  );
                })}
              </div>

              <p
                className="text-[13px] tabular-nums text-on-surface-muted"
                aria-live="polite"
              >
                {isSearching
                  ? "Searching…"
                  : `Showing ${resultCount} doctor${resultCount === 1 ? "" : "s"}`}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
