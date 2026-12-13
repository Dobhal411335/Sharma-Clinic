"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  doctorProfileSlug,
  formatDoctorDisplayName,
  type DoctorProfile,
} from "@/types/doctors";

type MonthlyAvailabilitySectionProps = {
  doctors: DoctorProfile[];
  specialities: string[];
};

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const DEFAULT_MORNING = ["10:30 AM", "11:30 AM"];
const DEFAULT_AFTERNOON = ["02:00 PM", "03:30 PM"];
const DEFAULT_EVENING = ["05:30 PM", "06:15 PM"];

function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function MonthlyAvailabilitySection({
  doctors,
  specialities,
}: MonthlyAvailabilitySectionProps) {
  const now = useMemo(() => new Date(), []);
  const todayIso = useMemo(
    () => toIsoDate(now.getFullYear(), now.getMonth(), now.getDate()),
    [now],
  );

  const [viewMode, setViewMode] = useState<"calendar" | "doctor">("calendar");
  const [year, setYear] = useState(() => now.getFullYear());
  const [month, setMonth] = useState(() => now.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayIso);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpec, setSelectedSpec] = useState("all");
  const [selectedTime, setSelectedTime] = useState<
    "all" | "morning" | "afternoon" | "evening"
  >("all");
  const [selectedDoctorId, setSelectedDoctorId] = useState(
    () => doctors[0]?.id ?? "",
  );

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const offset = (firstDay + 6) % 7;
    const totalDays = new Date(year, month + 1, 0).getDate();
    return { offset, totalDays };
  }, [year, month]);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return doctors.filter((doc) => {
      const nameMatch = !q || doc.name.toLowerCase().includes(q);
      const specMatch =
        selectedSpec === "all" ||
        doc.specializations.some(
          (s) => s.toLowerCase() === selectedSpec.toLowerCase(),
        );
      return nameMatch && specMatch;
    });
  }, [doctors, searchQuery, selectedSpec]);

  const activeDoctor = useMemo(
    () => doctors.find((d) => d.id === selectedDoctorId) ?? doctors[0],
    [doctors, selectedDoctorId],
  );

  if (doctors.length === 0) return null;

  const handleMonthChange = (delta: number) => {
    let nextMonth = month + delta;
    let nextYear = year;
    if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    } else if (nextMonth < 0) {
      nextMonth = 11;
      nextYear -= 1;
    }
    setMonth(nextMonth);
    setYear(nextYear);
  };

  return (
    <section
      id="availability"
      className="border-t border-border bg-warm-cream py-16 lg:py-20"
    >
      <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex max-w-2xl flex-col gap-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              DOCTOR AVAILABILITY
            </span>
            <h2 className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
              Find a Doctor. Choose Your Time.
            </h2>
            <p className="text-[15px] leading-6 text-on-surface-muted">
              Explore our monthly consultation schedule and find available
              appointment slots with your preferred doctor.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Availability view mode"
            className="inline-flex items-center gap-1 self-start rounded-lg border border-border bg-surface p-1 lg:self-end"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "calendar"}
              onClick={() => setViewMode("calendar")}
              className={`rounded px-4 py-2 text-[12px] font-semibold transition-colors ${
                viewMode === "calendar"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface hover:bg-soft-mint"
              }`}
            >
              Calendar View
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "doctor"}
              onClick={() => setViewMode("doctor")}
              className={`rounded px-4 py-2 text-[12px] font-semibold transition-colors ${
                viewMode === "doctor"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface hover:bg-soft-mint"
              }`}
            >
              Doctor View
            </button>
          </div>
        </div>

        {viewMode === "calendar" ? (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Monthly Calendar */}
            <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6 shadow-sm lg:col-span-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-[20px] font-semibold text-primary">
                  {MONTH_NAMES[month]} {year}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleMonthChange(-1)}
                    aria-label="Previous month"
                    className="flex h-8 w-8 items-center justify-center rounded border border-border bg-warm-cream hover:bg-soft-mint"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMonthChange(1)}
                    aria-label="Next month"
                    className="flex h-8 w-8 items-center justify-center rounded border border-border bg-warm-cream hover:bg-soft-mint"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-[12px] font-semibold text-on-surface-muted">
                {WEEKDAYS.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: calendarDays.offset }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {Array.from({ length: calendarDays.totalDays }).map((_, i) => {
                  const day = i + 1;
                  const iso = toIsoDate(year, month, day);
                  const isPast = iso < todayIso;
                  const isSunday = new Date(year, month, day).getDay() === 0;
                  const isSelected = selectedDate === iso;

                  if (isPast) {
                    return (
                      <button
                        key={iso}
                        type="button"
                        disabled
                        className="rounded-lg bg-warm-cream p-2 text-[13px] text-on-surface-muted/60"
                      >
                        {day}
                      </button>
                    );
                  }

                  const dotColor = isSelected
                    ? "#FFFFFF"
                    : isSunday
                      ? "#CBD5CE"
                      : day % 5 === 0
                        ? "#D97706"
                        : "#15803D";

                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setSelectedDate(iso)}
                      className={`flex flex-col items-center gap-1 rounded-lg p-2 text-[12px] font-semibold transition-colors ${
                        isSelected
                          ? "bg-primary text-on-primary"
                          : "border border-border bg-surface text-on-surface hover:bg-soft-mint"
                      }`}
                    >
                      <span>{day}</span>
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: dotColor }}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[13px]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#15803D]" />
                  Available
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" />
                  Limited
                </span>
                <span className="inline-flex items-center gap-1.5 text-on-surface-muted">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5CE]" />
                  Unavailable
                </span>
              </div>
            </div>

            {/* Filters + Doctor Slot Cards */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-3">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search doctor..."
                  className="rounded border border-border bg-warm-cream px-3 py-2 text-[13px] text-on-surface focus:border-secondary focus:outline-none"
                />
                <select
                  value={selectedSpec}
                  onChange={(e) => setSelectedSpec(e.target.value)}
                  aria-label="Speciality filter"
                  className="rounded border border-border bg-warm-cream px-3 py-2 text-[13px] text-on-surface focus:border-secondary focus:outline-none"
                >
                  <option value="all">All Specialities</option>
                  {specialities.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedTime}
                  onChange={(e) =>
                    setSelectedTime(
                      e.target.value as
                        | "all"
                        | "morning"
                        | "afternoon"
                        | "evening",
                    )
                  }
                  aria-label="Time of day filter"
                  className="rounded border border-border bg-warm-cream px-3 py-2 text-[13px] text-on-surface focus:border-secondary focus:outline-none"
                >
                  <option value="all">Morning / Afternoon / Evening</option>
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                </select>
              </div>

              <div className="flex flex-col gap-4">
                {filteredDoctors.length === 0 ? (
                  <p className="rounded-xl border border-border bg-surface p-6 text-center text-[13px] text-on-surface-muted">
                    No doctors match the selected filters.
                  </p>
                ) : (
                  filteredDoctors.slice(0, 3).map((doc) => {
                    const displayName = formatDoctorDisplayName(doc.name);
                    const bookHref = `/book-appointment/${doctorProfileSlug(doc.name)}`;
                    const slots =
                      selectedTime === "morning"
                        ? DEFAULT_MORNING
                        : selectedTime === "afternoon"
                          ? DEFAULT_AFTERNOON
                          : selectedTime === "evening"
                            ? DEFAULT_EVENING
                            : [
                                ...DEFAULT_MORNING,
                                ...DEFAULT_AFTERNOON,
                                ...DEFAULT_EVENING.slice(0, 1),
                              ];

                    return (
                      <div
                        key={doc.id}
                        className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-soft-mint">
                              <Image
                                src={doc.photoUrl}
                                alt={displayName}
                                fill
                                className="object-cover object-top"
                                sizes="56px"
                              />
                            </div>
                            <div>
                              <span className="text-[12px] font-semibold uppercase text-secondary">
                                {doc.specializations[0] || "Specialist"}
                              </span>
                              <h4 className="font-display text-[17px] font-semibold text-primary">
                                {displayName}
                              </h4>
                              <span className="text-[13px] text-on-surface-muted">
                                Selected Date: {selectedDate}
                              </span>
                            </div>
                          </div>

                          <Link
                            href={bookHref}
                            className="shrink-0 rounded bg-primary px-4 py-2 text-[12px] font-semibold text-on-primary transition-colors hover:bg-secondary"
                          >
                            Book This Slot
                          </Link>
                        </div>

                        <div className="flex flex-wrap gap-2 border-t border-border pt-2">
                          {slots.map((slot) => (
                            <Link
                              key={slot}
                              href={bookHref}
                              className="rounded border border-border bg-warm-cream px-3 py-1.5 text-[12px] font-semibold tabular-nums text-on-surface transition-colors hover:border-primary"
                            >
                              {slot}
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
              <select
                value={activeDoctor?.id ?? ""}
                onChange={(e) => setSelectedDoctorId(e.target.value)}
                aria-label="Select doctor"
                className="rounded border border-border bg-warm-cream px-4 py-2.5 font-display text-[17px] font-semibold text-primary focus:border-secondary focus:outline-none"
              >
                {doctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {formatDoctorDisplayName(doc.name)}
                    {doc.specializations[0]
                      ? ` — ${doc.specializations[0]}`
                      : ""}
                  </option>
                ))}
              </select>
              <span className="text-[13px] text-on-surface-muted">
                Live slot availability confirmed on the booking page
              </span>
            </div>

            {activeDoctor ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {[
                  { label: "Morning", slots: DEFAULT_MORNING },
                  { label: "Afternoon", slots: DEFAULT_AFTERNOON },
                  { label: "Evening", slots: DEFAULT_EVENING },
                ].map((group) => (
                  <div
                    key={group.label}
                    className="flex flex-col gap-2 rounded-xl border border-border bg-warm-cream p-4"
                  >
                    <span className="text-[12px] font-semibold uppercase text-secondary">
                      {group.label}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {group.slots.map((slot) => (
                        <Link
                          key={slot}
                          href={`/book-appointment/${doctorProfileSlug(activeDoctor.name)}`}
                          className="rounded border border-border bg-surface px-3 py-1.5 text-[12px] font-semibold tabular-nums text-on-surface transition-colors hover:border-primary"
                        >
                          {slot}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
