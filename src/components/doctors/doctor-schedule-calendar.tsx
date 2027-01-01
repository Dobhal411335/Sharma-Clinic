"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarPlus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Loader2,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { formatTimeAmPm, formatTimeRangeAmPm } from "@/lib/doctor-time";
import { showError, showSuccess } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { ApiError } from "@/services/api/errors";
import type {
  AvailabilityScopeValue,
  DoctorCalendarDay,
  DoctorCalendarDayWindow,
  DoctorMonthCalendarDto,
  ToggleAvailabilityExceptionPayload,
} from "@/types/doctors-availability";

const WEEKDAY_HEADERS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const SCOPE_LABELS: Record<AvailabilityScopeValue, string> = {
  FIXED: "Fixed",
  TEMPORARY: "Temporary",
  CUSTOM: "Custom",
};

const BOOKING_STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PENDING: "Pending",
  ACCEPTED: "Confirmed",
};

type DoctorScheduleCalendarProps = {
  fetchMonthCalendar: (month: string) => Promise<DoctorMonthCalendarDto>;
  toggleException: (
    payload: ToggleAvailabilityExceptionPayload,
  ) => Promise<DoctorCalendarDay>;
  onAddSchedule: () => void;
};

function currentClinicMonth(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).format(new Date());
}

function currentClinicToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1 + delta, 1));
  const nextY = date.getUTCFullYear();
  const nextM = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${nextY}-${nextM}`;
}

function formatMonthTitle(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, 1)));
}

function formatFullDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(`${isoDate}T12:00:00+05:30`));
}

function formatInstantTime(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
}

function monthStartOffset(month: string): number {
  const [y, m] = month.split("-").map(Number);
  const utcDay = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  return (utcDay + 6) % 7;
}

function windowKey(win: DoctorCalendarDayWindow): string {
  return `${win.startTimeLocal}-${win.endTimeLocal}`;
}

export function DoctorScheduleCalendar({
  fetchMonthCalendar,
  toggleException,
  onAddSchedule,
}: DoctorScheduleCalendarProps) {
  const todayIso = useMemo(() => currentClinicToday(), []);
  const [month, setMonth] = useState<string>(() => currentClinicMonth());
  const [calendar, setCalendar] = useState<DoctorMonthCalendarDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [savingKeys, setSavingKeys] = useState<Record<string, boolean>>({});
  const [expandedWindowKey, setExpandedWindowKey] = useState<string | null>(
    null,
  );

  const loadMonth = useCallback(
    async (targetMonth: string) => {
      setLoading(true);
      setLoadError(null);
      try {
        const data = await fetchMonthCalendar(targetMonth);
        setCalendar(data);
      } catch (error) {
        setLoadError(
          error instanceof ApiError
            ? error.message
            : "Could not load monthly schedule.",
        );
      } finally {
        setLoading(false);
      }
    },
    [fetchMonthCalendar],
  );

  useEffect(() => {
    void loadMonth(month);
  }, [month, loadMonth]);

  const offset = useMemo(() => monthStartOffset(month), [month]);

  const selectedDay = useMemo(() => {
    if (!selectedDate || !calendar) return null;
    return calendar.days.find((day) => day.date === selectedDate) ?? null;
  }, [calendar, selectedDate]);

  const patchDay = useCallback((updatedDay: DoctorCalendarDay) => {
    setCalendar((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        days: prev.days.map((day) =>
          day.date === updatedDay.date ? updatedDay : day,
        ),
      };
    });
  }, []);

  const handleToggleFullDay = async (day: DoctorCalendarDay, nextActive: boolean) => {
    const busyKey = `${day.date}:full`;
    if (savingKeys[busyKey]) return;

    setSavingKeys((prev) => ({ ...prev, [busyKey]: true }));
    try {
      const updated = await toggleException({
        date: day.date,
        startTimeLocal: null,
        endTimeLocal: null,
        isActive: nextActive,
      });
      patchDay(updated);
      showSuccess(
        nextActive
          ? "Day marked active and saved."
          : "Day marked off and hidden from patients.",
      );
    } catch (error) {
      showError(
        error instanceof ApiError
          ? error.message
          : "Could not update this date.",
      );
    } finally {
      setSavingKeys((prev) => {
        const next = { ...prev };
        delete next[busyKey];
        return next;
      });
    }
  };

  const handleToggleWindow = async (
    day: DoctorCalendarDay,
    win: DoctorCalendarDayWindow,
    nextActive: boolean,
  ) => {
    const busyKey = `${day.date}:${windowKey(win)}`;
    if (savingKeys[busyKey]) return;

    setSavingKeys((prev) => ({ ...prev, [busyKey]: true }));
    try {
      const updated = await toggleException({
        date: day.date,
        startTimeLocal: win.startTimeLocal,
        endTimeLocal: win.endTimeLocal,
        isActive: nextActive,
      });
      patchDay(updated);
      const label = formatTimeRangeAmPm(win.startTimeLocal, win.endTimeLocal);
      showSuccess(
        nextActive
          ? `${label} is now active.`
          : `${label} marked inactive for this day.`,
      );
    } catch (error) {
      showError(
        error instanceof ApiError
          ? error.message
          : "Could not update this time window.",
      );
    } finally {
      setSavingKeys((prev) => {
        const next = { ...prev };
        delete next[busyKey];
        return next;
      });
    }
  };

  const fullDayBusy = selectedDay
    ? Boolean(savingKeys[`${selectedDay.date}:full`])
    : false;

  return (
    <>
      <Card className="border-border shadow-sm">
        <CardHeader className="border-b">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="text-lg">Schedule calendar</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Click any date to view bookings or mark a time window or full
                day off. Changes save automatically.
              </p>
            </div>
            <Button type="button" onClick={onAddSchedule} className="shrink-0">
              <CalendarPlus className="size-4" aria-hidden />
              Add Schedule
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-5">
          {/* Month Controls & Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Previous month"
                onClick={() => setMonth((m) => shiftMonth(m, -1))}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <h3 className="min-w-[10.5rem] text-center text-base font-semibold text-foreground">
                {formatMonthTitle(month)}
              </h3>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Next month"
                onClick={() => setMonth((m) => shiftMonth(m, 1))}
              >
                <ChevronRight className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setMonth(currentClinicMonth())}
                className="ml-1 text-xs"
              >
                Today
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-primary/70" />
                Active
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-amber-500" />
                Partially off
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-destructive/75" />
                Day off
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-3.5 text-primary" aria-hidden />
                Bookings
              </span>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[16rem] items-center justify-center gap-2 rounded-xl border border-border bg-muted/20 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Loading monthly calendar…
            </div>
          ) : loadError ? (
            <div className="flex min-h-[14rem] flex-col items-center justify-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
              <p className="text-sm text-destructive">{loadError}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void loadMonth(month)}
              >
                Retry
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[680px]">
                {/* Weekday headers */}
                <div className="mb-1.5 grid grid-cols-7 gap-1.5">
                  {WEEKDAY_HEADERS.map((label) => (
                    <div
                      key={label}
                      className="px-2 py-1.5 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                    >
                      {label}
                    </div>
                  ))}
                </div>

                {/* Day cells */}
                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: offset }).map((_, index) => (
                    <div
                      key={`pad-${index}`}
                      className="min-h-[6.75rem] rounded-lg border border-transparent bg-muted/15"
                    />
                  ))}

                  {(calendar?.days ?? []).map((day) => {
                    const dayNum = Number(day.date.slice(8, 10));
                    const isToday = day.date === todayIso;
                    const isPast = day.date < todayIso;
                    const hasWindows = day.windows.length > 0;
                    const inactiveCount = day.windows.filter(
                      (win) => win.isInactive,
                    ).length;
                    const isPartiallyOff =
                      !day.isFullDayOff &&
                      inactiveCount > 0 &&
                      inactiveCount < day.windows.length;
                    const allWindowsOff =
                      hasWindows &&
                      (day.isFullDayOff || inactiveCount === day.windows.length);

                    return (
                      <button
                        key={day.date}
                        type="button"
                        onClick={() => {
                          setSelectedDate(day.date);
                          setExpandedWindowKey(null);
                        }}
                        className={cn(
                          "group flex min-h-[6.75rem] flex-col rounded-lg border p-2 text-left transition-colors hover:border-primary/60 hover:bg-muted/30 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
                          allWindowsOff
                            ? "border-destructive/30 bg-destructive/[0.03]"
                            : isPartiallyOff
                              ? "border-amber-400/60 bg-amber-50/40 dark:bg-amber-950/10"
                              : "border-border bg-card",
                          isToday && "ring-2 ring-primary/40",
                          isPast && "opacity-75",
                        )}
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-1">
                          <span
                            className={cn(
                              "inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                              isToday
                                ? "bg-primary text-primary-foreground"
                                : "text-foreground",
                            )}
                          >
                            {dayNum}
                          </span>
                          {day.totalBookings > 0 ? (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary tabular-nums">
                              {day.totalBookings}
                            </span>
                          ) : null}
                        </div>

                        {!hasWindows ? (
                          <span className="mt-auto text-[11px] text-muted-foreground/70">
                            No schedule
                          </span>
                        ) : day.isFullDayOff ? (
                          <div className="mt-auto space-y-1">
                            <span className="inline-block rounded bg-destructive/10 px-1.5 py-0.5 text-[10px] font-semibold text-destructive">
                              Day off
                            </span>
                            {day.totalBookings > 0 ? (
                              <p className="text-[10px] font-medium text-amber-700 dark:text-amber-400">
                                {day.totalBookings} booked
                              </p>
                            ) : null}
                          </div>
                        ) : (
                          <div className="flex flex-col gap-1">
                            {day.windows.slice(0, 3).map((win) => (
                              <div
                                key={windowKey(win)}
                                className={cn(
                                  "truncate rounded px-1.5 py-0.5 text-[10px] font-medium tabular-nums",
                                  win.isInactive
                                    ? "bg-muted text-muted-foreground line-through"
                                    : "bg-primary/10 text-primary",
                                )}
                              >
                                {formatTimeAmPm(win.startTimeLocal)}–
                                {formatTimeAmPm(win.endTimeLocal)}
                              </div>
                            ))}
                            {day.windows.length > 3 ? (
                              <span className="text-[10px] font-medium text-muted-foreground">
                                +{day.windows.length - 3} more
                              </span>
                            ) : null}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Date Detail Popup */}
      <Dialog
        open={Boolean(selectedDay)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedDate(null);
            setExpandedWindowKey(null);
          }
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          {selectedDay ? (
            <>
              <DialogHeader>
                <DialogTitle>{formatFullDate(selectedDay.date)}</DialogTitle>
                <DialogDescription>
                  {selectedDay.windows.length === 0
                    ? "No consultation hours are scheduled for this day."
                    : `${selectedDay.windows.length} time window${selectedDay.windows.length === 1 ? "" : "s"} · ${selectedDay.totalBookings} booking${selectedDay.totalBookings === 1 ? "" : "s"}. Toggle any switch to auto-save.`}
                </DialogDescription>
              </DialogHeader>

              {selectedDay.windows.length > 0 ? (
                <div className="space-y-4 pt-2">
                  {/* Full-day toggle */}
                  <div
                    className={cn(
                      "flex items-center justify-between gap-4 rounded-xl border p-4",
                      selectedDay.isFullDayOff
                        ? "border-destructive/35 bg-destructive/[0.04]"
                        : "border-border bg-muted/25",
                    )}
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-foreground">
                        Entire day availability
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {selectedDay.isFullDayOff
                          ? "Marked off — hidden from patients on the website."
                          : "Turn off to take the whole day off."}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {fullDayBusy ? (
                        <Loader2
                          className="size-4 animate-spin text-muted-foreground"
                          aria-hidden
                        />
                      ) : null}
                      <Switch
                        checked={!selectedDay.isFullDayOff}
                        disabled={fullDayBusy}
                        aria-label="Toggle entire day availability"
                        onCheckedChange={(checked) =>
                          void handleToggleFullDay(selectedDay, checked)
                        }
                      />
                    </div>
                  </div>

                  {selectedDay.isFullDayOff && selectedDay.totalBookings > 0 ? (
                    <div className="flex items-start gap-2 rounded-lg border border-orange-600 bg-orange-500 p-3 text-sm text-white">
                      <AlertTriangle
                        className="mt-0.5 size-4 shrink-0"
                        aria-hidden
                      />
                      <p>
                        This day has{" "}
                        <strong>
                          {selectedDay.totalBookings} existing booking
                          {selectedDay.totalBookings === 1 ? "" : "s"}
                        </strong>
                        . Existing appointments stay intact for manual
                        reschedule or cancellation.
                      </p>
                    </div>
                  ) : null}

                  {/* Per-window rows */}
                  <div className="space-y-3">
                    {selectedDay.windows.map((win) => {
                      const key = windowKey(win);
                      const busy = Boolean(
                        savingKeys[`${selectedDay.date}:${key}`],
                      );
                      const expanded = expandedWindowKey === key;

                      return (
                        <div
                          key={key}
                          className={cn(
                            "rounded-xl border p-4 transition-colors",
                            win.isInactive
                              ? "border-border bg-muted/30"
                              : "border-border bg-card",
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums",
                                    win.isInactive
                                      ? "text-muted-foreground line-through"
                                      : "text-foreground",
                                  )}
                                >
                                  <Clock className="size-3.5" aria-hidden />
                                  {formatTimeRangeAmPm(
                                    win.startTimeLocal,
                                    win.endTimeLocal,
                                  )}
                                </span>
                                <Badge variant="outline" className="text-[10px]">
                                  {SCOPE_LABELS[win.scope]}
                                </Badge>
                                <Badge
                                  variant={
                                    win.isInactive ? "destructive" : "secondary"
                                  }
                                  className="text-[10px]"
                                >
                                  {win.isInactive ? "Inactive" : "Active"}
                                </Badge>
                              </div>

                              <p className="text-xs text-muted-foreground">
                                {win.slotDurationMinutes} min / patient ·{" "}
                                {win.bookedCount} / {win.capacity} booked
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              {busy ? (
                                <Loader2
                                  className="size-4 animate-spin text-muted-foreground"
                                  aria-hidden
                                />
                              ) : null}
                              <Switch
                                checked={!win.isInactive}
                                disabled={selectedDay.isFullDayOff || busy}
                                aria-label={`Toggle ${formatTimeRangeAmPm(win.startTimeLocal, win.endTimeLocal)}`}
                                onCheckedChange={(checked) =>
                                  void handleToggleWindow(
                                    selectedDay,
                                    win,
                                    checked,
                                  )
                                }
                              />
                            </div>
                          </div>

                          {win.isInactive && win.bookedCount > 0 ? (
                            <div className="mt-3 flex items-start gap-2 rounded-lg border border-orange-600 bg-orange-500 px-3 py-2 text-xs text-white">
                              <AlertTriangle
                                className="mt-0.5 size-3.5 shrink-0"
                                aria-hidden
                              />
                              <span>
                                {win.bookedCount} existing booking
                                {win.bookedCount === 1 ? "" : "s"} in this
                                window remain intact for manual reschedule or
                                cancel.
                              </span>
                            </div>
                          ) : null}

                          {win.bookings.length > 0 ? (
                            <div className="mt-3 border-t border-border pt-2.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedWindowKey(expanded ? null : key)
                                }
                                className="inline-flex w-full items-center justify-between text-xs font-medium text-primary hover:underline"
                              >
                                <span className="inline-flex items-center gap-1.5">
                                  <Users className="size-3.5" aria-hidden />
                                  View {win.bookings.length} booked patient
                                  {win.bookings.length === 1 ? "" : "s"}
                                </span>
                                {expanded ? (
                                  <ChevronUp className="size-3.5" />
                                ) : (
                                  <ChevronDown className="size-3.5" />
                                )}
                              </button>

                              {expanded ? (
                                <ul className="mt-2 space-y-1.5">
                                  {win.bookings.map((booking) => (
                                    <li
                                      key={booking.id}
                                      className="flex items-center justify-between gap-2 rounded-md bg-muted/40 px-2.5 py-1.5 text-xs"
                                    >
                                      <div className="min-w-0">
                                        <p className="truncate font-medium text-foreground">
                                          {booking.patientName}
                                        </p>
                                        <p className="text-[11px] text-muted-foreground tabular-nums">
                                          {formatInstantTime(booking.startsAt)}{" "}
                                          – {formatInstantTime(booking.endsAt)}
                                        </p>
                                      </div>
                                      <Badge
                                        variant="outline"
                                        className="shrink-0 text-[10px]"
                                      >
                                        {BOOKING_STATUS_LABELS[
                                          booking.status
                                        ] ?? booking.status}
                                      </Badge>
                                    </li>
                                  ))}
                                </ul>
                              ) : null}
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    No recurring schedule applies to this date.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedDate(null);
                      onAddSchedule();
                    }}
                  >
                    <CalendarPlus className="size-4" aria-hidden />
                    Add Schedule
                  </Button>
                </div>
              )}
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
