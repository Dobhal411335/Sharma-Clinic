"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CalendarDays,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Search,
  Stethoscope,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatTimeRangeAmPm } from "@/lib/doctor-time";
import {
  doctorProfileSlug,
  formatDoctorDisplayName,
  type DoctorProfile,
} from "@/types/doctors";
import type {
  DoctorWeekSchedule,
  DoctorWeekScheduleCell,
} from "@/types/doctors-availability";

type MonthlyAvailabilitySectionProps = {
  doctors: DoctorProfile[];
  specialities: string[];
  schedulesByDoctorId?: Record<string, DoctorWeekSchedule>;
};

type TimePeriod = "morning" | "afternoon" | "evening";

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

const PERIOD_META: Array<{ key: TimePeriod; label: string }> = [
  { key: "morning", label: "Morning" },
  { key: "afternoon", label: "Afternoon" },
  { key: "evening", label: "Evening" },
];

function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function classifyTimePeriod(startTimeLocal: string): TimePeriod {
  const hour = Number(startTimeLocal.split(":")[0] ?? 0);
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

function getDayWindows(
  schedule: DoctorWeekSchedule | undefined,
  dateIso: string,
): DoctorWeekScheduleCell[] {
  if (!schedule) return [];
  return schedule.days.find((d) => d.date === dateIso)?.windows ?? [];
}

function getTotalSlotsLeft(windows: DoctorWeekScheduleCell[]): number {
  return windows.reduce(
    (sum, win) => sum + (win.available && win.href ? win.slotsRemaining : 0),
    0,
  );
}

function SlotWindowCard({ win }: { win: DoctorWeekScheduleCell }) {
  const isAvailable = win.available && Boolean(win.href);
  const label = formatTimeRangeAmPm(win.startTimeLocal, win.endTimeLocal);

  if (!isAvailable) {
    return (
      <div
        aria-disabled="true"
        className="flex flex-col justify-between rounded-lg border border-border bg-warm-cream/70 px-3 py-2.5 text-left opacity-65"
      >
        <span className="text-[12px] font-semibold tabular-nums text-on-surface-muted">
          {label}
        </span>
        <span className="mt-1 text-[11px] font-medium text-error">
          Unavailable
        </span>
      </div>
    );
  }

  return (
    <Link
      href={win.href}
      className="flex flex-col justify-between rounded-lg border border-border bg-warm-cream px-3 py-2.5 text-left transition-colors hover:border-primary hover:bg-soft-mint"
    >
      <span className="text-[12px] font-semibold tabular-nums text-primary">
        {label}
      </span>
      <span className="mt-1 text-[11px] font-semibold text-secondary">
        {win.slotsRemaining} slot{win.slotsRemaining === 1 ? "" : "s"} left
      </span>
    </Link>
  );
}

function DoctorTimeColumns({
  windows,
  selectedTime,
}: {
  windows: DoctorWeekScheduleCell[];
  selectedTime: "all" | TimePeriod;
}) {
  if (windows.length === 0) {
    return (
      <p className="rounded-lg border border-border/70 bg-warm-cream/50 px-3 py-2.5 text-[12px] text-on-surface-muted">
        No consultation slots scheduled for this date.
      </p>
    );
  }

  const periodsToRender =
    selectedTime === "all"
      ? PERIOD_META
      : PERIOD_META.filter((p) => p.key === selectedTime);

  const grouped = {
    morning: windows.filter(
      (w) => classifyTimePeriod(w.startTimeLocal) === "morning",
    ),
    afternoon: windows.filter(
      (w) => classifyTimePeriod(w.startTimeLocal) === "afternoon",
    ),
    evening: windows.filter(
      (w) => classifyTimePeriod(w.startTimeLocal) === "evening",
    ),
  };

  if (selectedTime !== "all") {
    const filtered = grouped[selectedTime];
    if (filtered.length === 0) {
      return (
        <p className="rounded-lg border border-border/70 bg-warm-cream/50 px-3 py-2.5 text-[12px] text-on-surface-muted">
          No {selectedTime} slots available for this date.
        </p>
      );
    }
    return (
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
          {periodsToRender[0]?.label}
        </span>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {filtered.map((win) => (
            <SlotWindowCard
              key={`${win.date}-${win.startTimeLocal}-${win.endTimeLocal}`}
              win={win}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {periodsToRender.map((period) => {
        const periodWindows = grouped[period.key];
        return (
          <div
            key={period.key}
            className="flex flex-col gap-2 rounded-lg border border-border/70 bg-surface p-2.5"
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
              {period.label}
            </span>
            {periodWindows.length === 0 ? (
              <span className="text-[12px] text-on-surface-muted/75">
                No slots
              </span>
            ) : (
              <div className="flex flex-col gap-2">
                {periodWindows.map((win) => (
                  <SlotWindowCard
                    key={`${win.date}-${win.startTimeLocal}-${win.endTimeLocal}`}
                    win={win}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function MonthlyAvailabilitySection({
  doctors,
  specialities,
  schedulesByDoctorId = {},
}: MonthlyAvailabilitySectionProps) {
  const now = useMemo(() => new Date(), []);
  const todayIso = useMemo(
    () =>
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(now),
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

  const isStickyLeft = filteredDoctors.length > 1;

  return (
    <section id="availability" className="bg-surface py-16 lg:py-20">
      <div className="mx-auto flex max-w-[1290px] flex-col gap-8 px-6">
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
              className={`inline-flex items-center gap-1.5 rounded px-4 py-2 text-[12px] font-semibold transition-colors ${
                viewMode === "calendar"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface hover:bg-soft-mint"
              }`}
            >
              <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Calendar View</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "doctor"}
              onClick={() => setViewMode("doctor")}
              className={`inline-flex items-center gap-1.5 rounded px-4 py-2 text-[12px] font-semibold transition-colors ${
                viewMode === "doctor"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface hover:bg-soft-mint"
              }`}
            >
              <Stethoscope className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Doctor View</span>
            </button>
          </div>
        </div>

        {viewMode === "calendar" ? (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Monthly Calendar */}
            <div
              className={`flex flex-col gap-4 rounded-xl border border-border bg-surface p-6 shadow-sm lg:col-span-5 ${
                isStickyLeft ? "lg:sticky lg:top-24" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-[20px] font-semibold text-primary">
                  {MONTH_NAMES[month]} {year}
                </h3>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    onClick={() => handleMonthChange(-1)}
                    aria-label="Previous month"
                    className="bg-warm-cream hover:bg-soft-mint"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    onClick={() => handleMonthChange(1)}
                    aria-label="Next month"
                    className="bg-warm-cream hover:bg-soft-mint"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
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

                  const hasScheduleData = filteredDoctors.some((doc) =>
                    schedulesByDoctorId[doc.id]?.days.some(
                      (d) => d.date === iso,
                    ),
                  );
                  const totalDaySlots = filteredDoctors.reduce((sum, doc) => {
                    const wins = getDayWindows(
                      schedulesByDoctorId[doc.id],
                      iso,
                    );
                    return sum + getTotalSlotsLeft(wins);
                  }, 0);

                  const dotColor = isSelected
                    ? "#FFFFFF"
                    : hasScheduleData
                      ? totalDaySlots === 0
                        ? "#CBD5CE"
                        : totalDaySlots <= 3
                          ? "#D97706"
                          : "#15803D"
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
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-on-surface-muted"
                    aria-hidden="true"
                  />
                  <Input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search doctor..."
                    aria-label="Search doctor"
                    className="h-10 rounded border-border bg-warm-cream pl-9 text-[13px] text-on-surface focus-visible:border-secondary focus-visible:ring-0"
                  />
                </div>

                <Select value={selectedSpec} onValueChange={setSelectedSpec}>
                  <SelectTrigger
                    aria-label="Speciality filter"
                    className="w-full rounded border-border bg-warm-cream py-2 text-[13px] text-on-surface data-[size=default]:h-10"
                  >
                    <SelectValue placeholder="All Specialities" />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectItem value="all">All Specialities</SelectItem>
                    {specialities.map((spec) => (
                      <SelectItem key={spec} value={spec}>
                        {spec}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={selectedTime}
                  onValueChange={(value) =>
                    setSelectedTime(
                      value as "all" | "morning" | "afternoon" | "evening",
                    )
                  }
                >
                  <SelectTrigger
                    aria-label="Time of day filter"
                    className="w-full rounded border-border bg-warm-cream py-2 text-[13px] text-on-surface data-[size=default]:h-10"
                  >
                    <SelectValue placeholder="All Day Timings" />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectItem value="all">
                      Morning / Afternoon / Evening
                    </SelectItem>
                    <SelectItem value="morning">Morning</SelectItem>
                    <SelectItem value="afternoon">Afternoon</SelectItem>
                    <SelectItem value="evening">Evening</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-4">
                {filteredDoctors.length === 0 ? (
                  <p className="rounded-xl border border-border bg-surface p-6 text-center text-[13px] text-on-surface-muted">
                    No doctors match the selected filters.
                  </p>
                ) : (
                  filteredDoctors.map((doc) => {
                    const displayName = formatDoctorDisplayName(doc.name);
                    const slug = doctorProfileSlug(doc.name);
                    const doctorDetailHref = `/doctors/${slug}`;
                    const bookHref = `/book-appointment/${slug}`;

                    const dayWindows = getDayWindows(
                      schedulesByDoctorId[doc.id],
                      selectedDate,
                    );
                    const totalSlotsLeft = getTotalSlotsLeft(dayWindows);

                    return (
                      <div
                        key={doc.id}
                        className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5 shadow-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <Link
                              href={doctorDetailHref}
                              className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-soft-mint"
                            >
                              <Image
                                src={doc.photoUrl}
                                alt={displayName}
                                fill
                                className="object-cover object-top"
                                sizes="56px"
                              />
                            </Link>
                            <div>
                              <span className="text-[12px] font-semibold uppercase text-secondary">
                                {doc.specializations[0] || "Specialist"}
                              </span>
                              <h4 className="font-display text-[17px] font-semibold text-primary">
                                <Link
                                  href={doctorDetailHref}
                                  className="transition-colors hover:text-secondary hover:underline"
                                >
                                  {displayName}
                                </Link>
                              </h4>
                              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[12px] text-on-surface-muted">
                                <span>Selected Date: {selectedDate}</span>
                                <span
                                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold ${
                                    totalSlotsLeft > 0
                                      ? "bg-soft-mint text-primary"
                                      : "bg-warm-cream text-on-surface-muted"
                                  }`}
                                >
                                  <Clock
                                    className="h-3 w-3 text-secondary"
                                    aria-hidden="true"
                                  />
                                  {totalSlotsLeft > 0
                                    ? `${totalSlotsLeft} total slot${totalSlotsLeft === 1 ? "" : "s"} left`
                                    : "No slots left"}
                                </span>
                              </div>
                            </div>
                          </div>

                          <Button
                            asChild
                            size="sm"
                            className="shrink-0 rounded bg-primary px-4 py-2 text-[12px] font-semibold text-on-primary hover:bg-secondary"
                          >
                            <Link href={bookHref} className="inline-flex items-center gap-1.5">
                              <CalendarPlus className="size-3.5 shrink-0" aria-hidden="true" />
                              <span>Book Now</span>
                            </Link>
                          </Button>
                        </div>

                        <div className="border-t border-border pt-3">
                          <DoctorTimeColumns
                            windows={dayWindows}
                            selectedTime={selectedTime}
                          />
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
              <div className="w-full sm:max-w-sm">
                <Select
                  value={activeDoctor?.id ?? ""}
                  onValueChange={setSelectedDoctorId}
                >
                  <SelectTrigger
                    aria-label="Select doctor"
                    className="h-11 w-full rounded border-border bg-warm-cream px-4 py-2 font-display text-[15px] font-semibold text-primary"
                  >
                    <SelectValue placeholder="Select a doctor" />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    {doctors.map((doc) => (
                      <SelectItem key={doc.id} value={doc.id}>
                        {formatDoctorDisplayName(doc.name)}
                        {doc.specializations[0]
                          ? ` — ${doc.specializations[0]}`
                          : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {activeDoctor ? (
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/doctors/${doctorProfileSlug(activeDoctor.name)}`}
                    className="inline-flex items-center gap-1.5 rounded bg-primary px-4 py-2 text-[13px] font-semibold text-on-primary transition-colors hover:bg-secondary"
                  >
                    <UserRound className="size-4 shrink-0" aria-hidden="true" />
                    <span>View Doctor Profile</span>
                  </Link>
                  <Button
                    asChild
                    size="sm"
                    className="rounded bg-primary px-4 py-2 text-[12px] font-semibold text-on-primary hover:bg-secondary"
                  >
                    <Link
                      href={`/book-appointment/${doctorProfileSlug(activeDoctor.name)}`}
                      className="inline-flex items-center gap-1.5"
                    >
                      <CalendarPlus className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>Book Now</span>
                    </Link>
                  </Button>
                </div>
              ) : null}
            </div>

            {activeDoctor ? (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-on-surface-muted">
                  <span>Showing slots for {selectedDate}</span>
                  <span>
                    {getTotalSlotsLeft(
                      getDayWindows(
                        schedulesByDoctorId[activeDoctor.id],
                        selectedDate,
                      ),
                    )}{" "}
                    total slots left
                  </span>
                </div>
                <DoctorTimeColumns
                  windows={getDayWindows(
                    schedulesByDoctorId[activeDoctor.id],
                    selectedDate,
                  )}
                  selectedTime="all"
                />
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
