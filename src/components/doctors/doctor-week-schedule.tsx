"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarCheck, ChevronLeft, ChevronRight, Clock } from "lucide-react";

import { formatTimeRangeAmPm } from "@/lib/doctor-time";
import type { DoctorProfile } from "@/types/doctors";
import type { DoctorWeekSchedule } from "@/types/doctors-availability";
import { WEEKDAY_VALUES } from "@/types/doctors-availability";

type DoctorWeekScheduleSectionProps = {
  doctor: DoctorProfile;
  schedule: DoctorWeekSchedule;
};

const WEEKDAY_SHORT_LABELS: Record<(typeof WEEKDAY_VALUES)[number], string> = {
  MONDAY: "MON",
  TUESDAY: "TUE",
  WEDNESDAY: "WED",
  THURSDAY: "THU",
  FRIDAY: "FRI",
  SATURDAY: "SAT",
  SUNDAY: "SUN",
};

function formatDayNumber(isoDate: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(`${isoDate}T12:00:00+05:30`));
}

function formatDayMonth(isoDate: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(`${isoDate}T12:00:00+05:30`));
}

function formatFullDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(`${isoDate}T12:00:00+05:30`));
}

function daySlotsLeft(day: DoctorWeekSchedule["days"][number]): number {
  return day.windows.reduce(
    (sum, win) => sum + (win.available && win.href ? win.slotsRemaining : 0),
    0,
  );
}

function dayHasAvailability(
  day: DoctorWeekSchedule["days"][number],
): boolean {
  return daySlotsLeft(day) > 0;
}

export function DoctorWeekScheduleSection({
  doctor,
  schedule,
}: DoctorWeekScheduleSectionProps) {
  const specialty = doctor.specializations[0]?.trim() || "Consultation";

  const weeks = useMemo(() => {
    const chunks: Array<DoctorWeekSchedule["days"]> = [];
    for (let i = 0; i < schedule.days.length; i += 7) {
      chunks.push(schedule.days.slice(i, i + 7));
    }
    return chunks;
  }, [schedule.days]);

  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const firstAvailable = schedule.days.find(dayHasAvailability);
    return (firstAvailable ?? schedule.days[0])?.date ?? "";
  });

  const [selectedWindowKey, setSelectedWindowKey] = useState<string>("");

  if (schedule.timeRows.length === 0 || weeks.length === 0) {
    return null;
  }

  const selectedDayIndex = Math.max(
    0,
    schedule.days.findIndex((day) => day.date === selectedDate),
  );
  const safeWeekIndex = Math.floor(selectedDayIndex / 7);
  const currentWeekDays = weeks[safeWeekIndex] ?? [];
  const activeDay = schedule.days[selectedDayIndex] ?? currentWeekDays[0];

  const weekStartLabel = currentWeekDays[0]
    ? formatDayMonth(currentWeekDays[0].date)
    : formatDayMonth(schedule.weekStart);
  const weekEndLabel = currentWeekDays[currentWeekDays.length - 1]
    ? formatFullDate(currentWeekDays[currentWeekDays.length - 1]!.date)
    : formatFullDate(schedule.weekEnd);

  const activeDaySlotsLeft = activeDay ? daySlotsLeft(activeDay) : 0;
  const activeWindows = activeDay?.windows ?? [];
  const selectedWindow =
    activeWindows.find(
      (win) =>
        `${win.startTimeLocal}-${win.endTimeLocal}` === selectedWindowKey &&
        win.available &&
        Boolean(win.href),
    ) ??
    activeWindows.find((win) => win.available && Boolean(win.href)) ??
    null;

  const goToWeek = (nextWeekIndex: number) => {
    const clamped = Math.max(0, Math.min(weeks.length - 1, nextWeekIndex));
    const targetWeek = weeks[clamped] ?? [];
    const firstAvail = targetWeek.find(dayHasAvailability) ?? targetWeek[0];
    if (firstAvail) {
      setSelectedDate(firstAvail.date);
      setSelectedWindowKey("");
    }
  };

  return (
    <section
      id="doctor-availability"
      className="border-y border-border bg-warm-cream py-16"
      aria-label="Doctor Availability"
    >
      <div className="mx-auto max-w-[1290px] px-6">
        <div className="mb-8 max-w-2xl">
          <span className="font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
            SCHEDULE A VISIT
          </span>
          <h2 className="mt-2 font-display text-[28px] leading-[34px] font-bold tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
            Doctor Availability.
          </h2>
          <p className="mt-2 font-body text-[15px] leading-6 text-on-surface-muted">
            {specialty} · Select an available date below to view consultation hours, remaining slots, and book your preferred time window.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6 shadow-sm lg:p-8">
          {/* Week Navigation Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
            <div>
              <h3 className="font-title text-[20px] leading-[28px] font-semibold text-primary">
                Week of {weekStartLabel} – {weekEndLabel}
              </h3>
              <p className="mt-0.5 font-body text-[13px] text-on-surface-muted">
                Showing {currentWeekDays.length} days · Total {currentWeekDays.reduce((sum, d) => sum + daySlotsLeft(d), 0)} slots left this week
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToWeek(safeWeekIndex - 1)}
                disabled={safeWeekIndex === 0}
                aria-label="Previous week"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-border bg-surface px-3.5 py-2 font-label text-xs font-semibold text-on-surface transition-colors hover:bg-warm-cream disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => goToWeek(safeWeekIndex + 1)}
                disabled={safeWeekIndex >= weeks.length - 1}
                aria-label="Next week"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-border bg-surface px-3.5 py-2 font-label text-xs font-semibold text-on-surface transition-colors hover:bg-warm-cream disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 7-Day Horizontal Date Selector */}
          <div
            className="grid grid-cols-2 gap-3 py-6 sm:grid-cols-4 lg:grid-cols-7"
            role="listbox"
            aria-label="Select consultation date"
          >
            {currentWeekDays.map((day) => {
              const isSelected = day.date === activeDay?.date;
              const slotsLeft = daySlotsLeft(day);
              const hasSlots = slotsLeft > 0;

              return (
                <button
                  key={day.date}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedDate(day.date);
                    setSelectedWindowKey("");
                  }}
                  className={
                    isSelected
                      ? "flex cursor-pointer flex-col items-center justify-center rounded-lg border border-primary bg-primary px-3 py-3.5 text-on-primary shadow-sm transition-colors"
                      : hasSlots
                        ? "flex cursor-pointer flex-col items-center justify-center rounded-lg border border-secondary/40 bg-soft-mint px-3 py-3.5 text-primary transition-colors hover:border-primary"
                        : "flex cursor-pointer flex-col items-center justify-center rounded-lg border border-border bg-warm-cream px-3 py-3.5 text-on-surface-muted opacity-75 transition-colors hover:opacity-100"
                  }
                >
                  <span
                    className={
                      isSelected
                        ? "font-label text-[11px] font-semibold tracking-wider text-soft-mint uppercase"
                        : "font-label text-[11px] font-semibold tracking-wider text-on-surface-muted uppercase"
                    }
                  >
                    {WEEKDAY_SHORT_LABELS[day.weekday]}
                  </span>
                  <span className="mt-1 font-display text-xl font-bold tabular-nums">
                    {formatDayNumber(day.date)}
                  </span>
                  <span
                    className={
                      isSelected
                        ? "mt-1 font-label text-[11px] font-semibold text-soft-mint"
                        : hasSlots
                          ? "mt-1 font-label text-[11px] font-semibold text-secondary"
                          : "mt-1 font-label text-[11px] font-medium text-on-surface-muted"
                    }
                  >
                    {hasSlots
                      ? `${slotsLeft} slot${slotsLeft === 1 ? "" : "s"} left`
                      : "Unavailable"}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-6 border-b border-border pb-6 text-on-surface-muted">
            <span className="inline-flex items-center gap-2 font-body text-[13px]">
              <span className="inline-block size-3 rounded-sm bg-primary" aria-hidden="true" />
              Selected Date
            </span>
            <span className="inline-flex items-center gap-2 font-body text-[13px]">
              <span className="inline-block size-3 rounded-sm border border-secondary bg-soft-mint" aria-hidden="true" />
              Available Clinic Day
            </span>
            <span className="inline-flex items-center gap-2 font-body text-[13px]">
              <span className="inline-block size-3 rounded-sm border border-border bg-warm-cream" aria-hidden="true" />
              Unavailable / Closed
            </span>
          </div>

          {/* Time Windows for Selected Date */}
          <div className="pt-6">
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                    CLINIC CONSULTATION WINDOWS
                  </p>
                  <h4 className="mt-0.5 font-title text-[17px] font-semibold text-primary">
                    {activeDay ? `${formatFullDate(activeDay.date)} — Select a Time Window` : "Available Time Windows"}
                  </h4>
                </div>
                <span
                  className={
                    activeDaySlotsLeft > 0
                      ? "inline-flex items-center gap-1.5 rounded bg-soft-mint px-3 py-1.5 font-label text-xs font-semibold text-primary"
                      : "inline-flex items-center gap-1.5 rounded bg-warm-cream px-3 py-1.5 font-label text-xs font-semibold text-on-surface-muted"
                  }
                >
                  <Clock className="size-3.5 text-secondary" aria-hidden="true" />
                  <span>
                    {activeDaySlotsLeft > 0
                      ? `${activeDaySlotsLeft} total slot${activeDaySlotsLeft === 1 ? "" : "s"} left`
                      : "No slots left"}
                  </span>
                </span>
              </div>

              {activeDaySlotsLeft === 0 ? (
                <div className="rounded-lg border border-border bg-warm-cream p-6 text-center">
                  <p className="font-body text-[15px] text-on-surface-muted">
                    No consultation slots are available on {activeDay ? formatFullDate(activeDay.date) : "this date"}. Please choose another available date above.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {activeWindows.map((win) => {
                    const key = `${win.startTimeLocal}-${win.endTimeLocal}`;
                    const isAvailable = win.available && Boolean(win.href);
                    const isWindowSelected =
                      isAvailable &&
                      selectedWindow &&
                      `${selectedWindow.startTimeLocal}-${selectedWindow.endTimeLocal}` === key;

                    if (!isAvailable) {
                      return (
                        <div
                          key={key}
                          aria-disabled="true"
                          className="flex flex-col justify-between rounded-lg border border-border bg-warm-cream/70 p-4 text-left opacity-70"
                        >
                          <span className="font-label text-[14px] font-semibold text-on-surface-muted">
                            {formatTimeRangeAmPm(win.startTimeLocal, win.endTimeLocal)}
                          </span>
                          <span className="mt-1.5 inline-block font-body text-[12px] font-medium text-error">
                            Unavailable
                          </span>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedWindowKey(key)}
                        className={
                          isWindowSelected
                            ? "flex cursor-pointer flex-col justify-between rounded-lg border border-primary bg-soft-mint p-4 text-left ring-1 ring-primary transition-colors"
                            : "flex cursor-pointer flex-col justify-between rounded-lg border border-border bg-surface p-4 text-left transition-colors hover:border-secondary hover:bg-warm-cream/50"
                        }
                      >
                        <span className="font-label text-[14px] font-semibold text-primary tabular-nums">
                          {formatTimeRangeAmPm(win.startTimeLocal, win.endTimeLocal)}
                        </span>
                        <span className="mt-1.5 font-label text-[12px] font-semibold text-secondary">
                          {win.slotsRemaining} slot{win.slotsRemaining === 1 ? "" : "s"} left
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="font-body text-[13px] text-on-surface-muted">
                  {selectedWindow && activeDay
                    ? `Selected: ${formatFullDate(activeDay.date)} · ${formatTimeRangeAmPm(selectedWindow.startTimeLocal, selectedWindow.endTimeLocal)} (${selectedWindow.slotsRemaining} slot${selectedWindow.slotsRemaining === 1 ? "" : "s"} left)`
                    : "Choose an available date and time window to continue."}
                </p>

                {selectedWindow?.href ? (
                  <Link
                    href={selectedWindow.href}
                    className="inline-flex items-center justify-center gap-2 rounded bg-primary px-6 py-3 font-label text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                  >
                    <CalendarCheck className="size-4" aria-hidden="true" />
                    <span>Book Appointment</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded bg-primary/50 px-6 py-3 font-label text-[14px] font-semibold text-on-primary"
                  >
                    <CalendarCheck className="size-4" aria-hidden="true" />
                    <span>Book Appointment</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
