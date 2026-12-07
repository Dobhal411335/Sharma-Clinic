"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

import { formatTimeRangeAmPm } from "@/lib/doctor-time";
import type { DoctorProfile } from "@/types/doctors";
import type { DoctorWeekSchedule } from "@/types/doctors-availability";
import { WEEKDAY_VALUES } from "@/types/doctors-availability";

type DoctorWeekScheduleSectionProps = {
  doctor: DoctorProfile;
  schedule: DoctorWeekSchedule;
};

const WEEKDAY_LABELS: Record<(typeof WEEKDAY_VALUES)[number], string> = {
  MONDAY: "Monday",
  TUESDAY: "Tuesday",
  WEDNESDAY: "Wednesday",
  THURSDAY: "Thursday",
  FRIDAY: "Friday",
  SATURDAY: "Saturday",
  SUNDAY: "Sunday",
};

const WEEKDAY_SHORT_LABELS: Record<(typeof WEEKDAY_VALUES)[number], string> = {
  MONDAY: "Mon",
  TUESDAY: "Tue",
  WEDNESDAY: "Wed",
  THURSDAY: "Thu",
  FRIDAY: "Fri",
  SATURDAY: "Sat",
  SUNDAY: "Sun",
};

function formatDayMonth(isoDate: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(`${isoDate}T12:00:00+05:30`));
}

function dayHasAvailability(
  day: DoctorWeekSchedule["days"][number],
): boolean {
  return day.windows.some((window) => window.available && Boolean(window.href));
}

export function DoctorWeekScheduleSection({
  doctor,
  schedule,
}: DoctorWeekScheduleSectionProps) {
  const specialty = doctor.specializations[0]?.trim() || "Consultation";

  const stripRef = useRef<HTMLDivElement>(null);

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

  const scrollStrip = (direction: "left" | "right") => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };

  const rangeStartLabel = formatDayMonth(schedule.weekStart);
  const rangeEndLabel = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(`${schedule.weekEnd}T12:00:00+05:30`));

  const scheduleTitle =
    schedule.days.length > 7 ? "Monthly schedule" : "Weekly schedule";

  return (
    <section
      className="bg-background pb-14 sm:pb-16 lg:pb-20"
      aria-label={scheduleTitle}
    >
      <div className="container-page">
        <div className="mb-5">
          <h2 className="text-2xl font-bold tracking-tight text-secondary sm:text-3xl">
            {scheduleTitle}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            {specialty} · Next {schedule.days.length} days ({rangeStartLabel} –{" "}
            {rangeEndLabel}). Pick a date or tap an available slot to book.
          </p>
        </div>

        {/* Full-Width 30-Day Interactive Date Strip */}
        <div className="mb-5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollStrip("left")}
            aria-label="Scroll dates left"
            className="hidden size-10 shrink-0 items-center justify-center rounded-xl border border-[#e5e9ef] bg-white text-secondary transition-colors hover:bg-[#f3f5f8] sm:inline-flex"
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>

          <div
            ref={stripRef}
            className="flex w-full gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#cbd5e1] hover:[&::-webkit-scrollbar-thumb]:bg-[#94a3b8] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:h-1.5"
          >
            {schedule.days.map((day) => {
              const isSelected = day.date === activeDay?.date;
              const hasSlots = dayHasAvailability(day);
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDate(day.date)}
                  className={
                    isSelected
                      ? "flex min-w-[84px] shrink-0 flex-col items-center rounded-xl border border-secondary bg-secondary px-3.5 py-2.5 text-white shadow-xs transition-colors sm:min-w-[92px]"
                      : "flex min-w-[84px] shrink-0 flex-col items-center rounded-xl border border-[#e5e9ef] bg-white px-3.5 py-2.5 text-secondary transition-colors hover:border-[#cbd5e1] hover:bg-[#f8fafc] sm:min-w-[92px]"
                  }
                >
                  <span
                    className={
                      isSelected
                        ? "text-[11px] font-semibold uppercase tracking-wide text-white/80"
                        : "text-[11px] font-semibold uppercase tracking-wide text-[#6b7280]"
                    }
                  >
                    {WEEKDAY_SHORT_LABELS[day.weekday]}
                  </span>
                  <span className="mt-0.5 text-sm font-bold whitespace-nowrap">
                    {formatDayMonth(day.date)}
                  </span>
                  <span
                    className={
                      hasSlots
                        ? "mt-1.5 size-2 rounded-full bg-emerald-400"
                        : "mt-1.5 size-2 rounded-full bg-red-400"
                    }
                    title={hasSlots ? "Slots available" : "Unavailable"}
                    aria-label={hasSlots ? "Slots available" : "Unavailable"}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollStrip("right")}
            aria-label="Scroll dates right"
            className="hidden size-10 shrink-0 items-center justify-center rounded-xl border border-[#e5e9ef] bg-white text-secondary transition-colors hover:bg-[#f3f5f8] sm:inline-flex"
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>

        {/* 7-Day Table synced with selected date (mobile & desktop) */}
        <div className="overflow-hidden rounded border border-[#e5e9ef] bg-white">
          <div className="overflow-x-auto [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#cbd5e1] hover:[&::-webkit-scrollbar-thumb]:bg-[#94a3b8] [&::-webkit-scrollbar-track]:bg-[#f3f5f8] [&::-webkit-scrollbar]:h-2">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-[#f3f5f8]">
                  <th className="min-w-[140px] border-b border-[#e5e9ef] px-4 py-3.5 text-xs font-bold tracking-wide text-[#5b6470] uppercase sm:w-44 sm:min-w-[170px] sm:px-5 sm:py-4 sm:text-sm">
                    Time
                  </th>
                  {currentWeekDays.map((day) => {
                    const hasSlots = dayHasAvailability(day);
                    const isSelectedColumn = day.date === activeDay?.date;
                    return (
                      <th
                        key={day.date}
                        className={
                          isSelectedColumn
                            ? "min-w-[130px] border-b border-l border-[#e5e9ef] bg-[#e9eff6] px-4 py-4 text-sm font-bold tracking-wide text-secondary uppercase"
                            : "min-w-[130px] border-b border-l border-[#e5e9ef] px-4 py-4 text-sm font-bold tracking-wide text-[#5b6470] uppercase"
                        }
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span>{WEEKDAY_LABELS[day.weekday]}</span>
                          <span
                            className={
                              hasSlots
                                ? "size-2.5 shrink-0 rounded-full bg-emerald-500"
                                : "size-2.5 shrink-0 rounded-full bg-red-400"
                            }
                            title={hasSlots ? "Available" : "Unavailable"}
                          />
                        </div>
                        <span className="mt-0.5 block text-sm font-medium normal-case tracking-normal text-[#6b7280]">
                          {formatDayMonth(day.date)}
                        </span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {schedule.timeRows.map((row) => {
                  const [start, end] = row.split("-");
                  return (
                    <tr key={row}>
                      <th className="border-b whitespace-nowrap border-[#e5e9ef] bg-white px-5 py-4 align-middle text-base font-semibold text-[#374151]">
                        {formatTimeRangeAmPm(start!, end!)}
                      </th>
                      {currentWeekDays.map((day) => {
                        const cell = day.windows.find(
                          (window) =>
                            window.startTimeLocal === start &&
                            window.endTimeLocal === end,
                        );
                        const isSelectedColumn = day.date === activeDay?.date;
                        return (
                          <td
                            key={`${day.date}-${row}`}
                            className={
                              isSelectedColumn
                                ? "border-b border-l border-[#e5e9ef] bg-[#f8fafc] p-2.5 align-middle"
                                : "border-b border-l border-[#e5e9ef] p-2.5 align-middle"
                            }
                          >
                            {cell && cell.available && cell.href ? (
                              <Link
                                href={cell.href}
                                className="group flex min-h-[96px] flex-col justify-between rounded-lg border border-[#cde8e6] bg-[#f2fbfb] px-3.5 py-3.5 transition-colors hover:border-primary/40 hover:bg-[#e4f5f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                              >
                                <p className="text-base font-bold text-secondary">
                                  {cell.slotsRemaining} slot
                                  {cell.slotsRemaining === 1 ? "" : "s"} left
                                </p>
                                <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                                  Book now
                                  <ArrowRight
                                    className="size-4 transition-transform group-hover:translate-x-0.5"
                                    aria-hidden
                                  />
                                </span>
                              </Link>
                            ) : (
                              <div
                                className="flex min-h-[96px] items-center justify-center rounded-lg border border-red-200/80 bg-red-50/75 px-3 py-3"
                                aria-disabled="true"
                              >
                                <span className="inline-flex items-center rounded-md bg-red-100/90 px-2.5 py-1 text-sm font-semibold text-red-700">
                                  Unavailable
                                </span>
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
