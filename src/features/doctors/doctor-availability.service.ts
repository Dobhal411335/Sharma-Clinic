import "server-only";

import type { AvailabilityScope, Weekday } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type {
  AvailabilityScopeValue,
  DoctorAvailabilityApplyMode,
  DoctorAvailabilityDto,
  DoctorAvailabilityDtoWindow,
  DoctorAvailabilityPayload,
  DoctorAvailabilityWindow,
  DoctorCalendarBookingSummary,
  DoctorCalendarDay,
  DoctorCalendarDayWindow,
  DoctorMonthCalendarDto,
  DoctorWeekSchedule,
  ToggleAvailabilityExceptionPayload,
  WeekdayValue,
} from "@/types/doctors-availability";
import { WEEKDAY_VALUES } from "@/types/doctors-availability";

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

const ACTIVE_BOOKING_STATUSES = [
  "PENDING_PAYMENT",
  "PENDING",
  "ACCEPTED",
] as const;

const SCOPE_PRIORITY: Record<AvailabilityScopeValue, number> = {
  CUSTOM: 3,
  TEMPORARY: 2,
  FIXED: 1,
};

function toMinutes(hhmm: string): number {
  const [, h, m] = TIME_RE.exec(hhmm) ?? [];
  return Number(h) * 60 + Number(m);
}

function assertValidWindow(window: DoctorAvailabilityWindow, index: number): void {
  if (!WEEKDAY_VALUES.includes(window.weekday)) {
    throw new Error(`Window ${index + 1}: invalid weekday.`);
  }
  if (!TIME_RE.test(window.startTimeLocal) || !TIME_RE.test(window.endTimeLocal)) {
    throw new Error(`Window ${index + 1}: use HH:mm times (24-hour).`);
  }
  if (toMinutes(window.endTimeLocal) <= toMinutes(window.startTimeLocal)) {
    throw new Error(`Window ${index + 1}: end time must be after start time.`);
  }
  if (
    !Number.isInteger(window.slotDurationMinutes) ||
    window.slotDurationMinutes < 5 ||
    window.slotDurationMinutes > 240
  ) {
    throw new Error(`Window ${index + 1}: slot duration must be 5–240 minutes.`);
  }
  const span = toMinutes(window.endTimeLocal) - toMinutes(window.startTimeLocal);
  if (window.slotDurationMinutes > span) {
    throw new Error(
      `Window ${index + 1}: slot duration cannot exceed the time window.`,
    );
  }
}

function assertNoOverlap(windows: DoctorAvailabilityWindow[]): void {
  const byDay = new Map<WeekdayValue, DoctorAvailabilityWindow[]>();
  for (const window of windows) {
    const list = byDay.get(window.weekday) ?? [];
    list.push(window);
    byDay.set(window.weekday, list);
  }

  for (const [day, list] of byDay) {
    const sorted = [...list].sort(
      (a, b) => toMinutes(a.startTimeLocal) - toMinutes(b.startTimeLocal),
    );
    for (let i = 1; i < sorted.length; i += 1) {
      const prev = sorted[i - 1]!;
      const curr = sorted[i]!;
      if (toMinutes(curr.startTimeLocal) < toMinutes(prev.endTimeLocal)) {
        throw new Error(`${day}: overlapping time windows are not allowed.`);
      }
    }
  }
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

function endOfLocalDay(date: Date): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    23,
    59,
    59,
    999,
  );
}

function parseIsoDate(value: string, label: string): Date {
  if (!DATE_RE.test(value)) {
    throw new Error(`${label} must be YYYY-MM-DD.`);
  }
  const [y, m, d] = value.split("-").map(Number);
  return startOfLocalDay(new Date(y, m - 1, d));
}

/** Convert clinic-local `YYYY-MM-DD` to a UTC midnight `Date` matching PostgreSQL `@db.Date`. */
export function isoDateToDbDate(isoDate: string): Date {
  if (!DATE_RE.test(isoDate)) {
    throw new Error("date must be YYYY-MM-DD.");
  }
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function dbDateToIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Clinic-local wall clock (Asia/Kolkata +05:30) → UTC instant. */
function clinicLocalToUtc(isoDate: string, hhmm: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  const [hour, minute] = hhmm.split(":").map(Number);
  const offsetMinutes = 5 * 60 + 30;
  return new Date(
    Date.UTC(year, month - 1, day, hour, minute, 0) - offsetMinutes * 60 * 1000,
  );
}

function clinicLocalDateFromInstant(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function clinicTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + days));
  return utc.toISOString().slice(0, 10);
}

function weekdayFromIsoDate(isoDate: string): WeekdayValue {
  const [y, m, d] = isoDate.split("-").map(Number);
  const utcDay = new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
  const map: WeekdayValue[] = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
  ];
  return map[utcDay]!;
}

function mondayOfWeekContaining(isoDate: string): string {
  const weekday = weekdayFromIsoDate(isoDate);
  const index = WEEKDAY_VALUES.indexOf(weekday);
  return addDaysIso(isoDate, -index);
}

function resolveEffectiveRange(input: {
  scope: AvailabilityScopeValue;
  applyMode: DoctorAvailabilityApplyMode;
  repeatCount?: number;
  untilDate?: string;
  rangeStart?: string;
  rangeEnd?: string;
}): {
  effectiveFrom: Date | null;
  effectiveUntil: Date | null;
} {
  const now = new Date();
  const today = startOfLocalDay(now);

  if (input.scope === "FIXED") {
    // Open-ended lifetime pattern: covers any calendar date until deactivated.
    return { effectiveFrom: null, effectiveUntil: null };
  }

  if (input.scope === "CUSTOM" || input.applyMode === "DATE_RANGE") {
    const start = parseIsoDate(input.rangeStart ?? "", "rangeStart");
    const end = parseIsoDate(input.rangeEnd ?? "", "rangeEnd");
    if (end < start) {
      throw new Error("Custom range end must be on or after the start date.");
    }
    return { effectiveFrom: start, effectiveUntil: endOfLocalDay(end) };
  }

  if (input.applyMode === "MONTH") {
    const from = new Date(now.getFullYear(), now.getMonth(), 1);
    const until = endOfLocalDay(new Date(now.getFullYear(), now.getMonth() + 1, 0));
    return { effectiveFrom: startOfLocalDay(from), effectiveUntil: until };
  }

  if (input.applyMode === "WEEK") {
    const weekStart = mondayOfWeekContaining(clinicTodayIso());
    const weekEnd = addDaysIso(weekStart, 6);
    return {
      effectiveFrom: parseIsoDate(weekStart, "weekStart"),
      effectiveUntil: endOfLocalDay(parseIsoDate(weekEnd, "weekEnd")),
    };
  }

  if (input.applyMode === "NEXT_WEEKS") {
    const count = Number(input.repeatCount);
    if (!Number.isInteger(count) || count < 1 || count > 52) {
      throw new Error("repeatCount must be between 1 and 52 weeks.");
    }
    const weekStart = mondayOfWeekContaining(clinicTodayIso());
    const weekEnd = addDaysIso(weekStart, count * 7 - 1);
    return {
      effectiveFrom: parseIsoDate(weekStart, "weekStart"),
      effectiveUntil: endOfLocalDay(parseIsoDate(weekEnd, "weekEnd")),
    };
  }

  if (input.applyMode === "NEXT_MONTHS") {
    const count = Number(input.repeatCount);
    if (!Number.isInteger(count) || count < 1 || count > 24) {
      throw new Error("repeatCount must be between 1 and 24 months.");
    }
    const from = startOfLocalDay(new Date(now.getFullYear(), now.getMonth(), 1));
    const until = endOfLocalDay(
      new Date(now.getFullYear(), now.getMonth() + count, 0),
    );
    return { effectiveFrom: from, effectiveUntil: until };
  }

  if (input.applyMode === "UNTIL_DATE") {
    const until = parseIsoDate(input.untilDate ?? "", "untilDate");
    if (until < today) {
      throw new Error("untilDate must be today or later.");
    }
    return { effectiveFrom: today, effectiveUntil: endOfLocalDay(until) };
  }

  throw new Error("Unsupported schedule apply mode.");
}

function mapWindow(row: {
  id: string;
  weekday: Weekday;
  startTimeLocal: string;
  endTimeLocal: string;
  slotDurationMinutes: number;
  scope: AvailabilityScope;
  effectiveFrom: Date | null;
  effectiveUntil: Date | null;
  isActive: boolean;
}): DoctorAvailabilityDtoWindow {
  return {
    id: row.id,
    weekday: row.weekday as WeekdayValue,
    startTimeLocal: row.startTimeLocal,
    endTimeLocal: row.endTimeLocal,
    slotDurationMinutes: row.slotDurationMinutes,
    scope: row.scope as AvailabilityScopeValue,
    effectiveFrom: row.effectiveFrom?.toISOString() ?? null,
    effectiveUntil: row.effectiveUntil?.toISOString() ?? null,
    isActive: row.isActive,
  };
}

function coversDate(
  row: {
    effectiveFrom: Date | null;
    effectiveUntil: Date | null;
  },
  dayStart: Date,
  dayEnd: Date,
): boolean {
  if (row.effectiveFrom && row.effectiveFrom > dayEnd) return false;
  if (row.effectiveUntil && row.effectiveUntil < dayStart) return false;
  return true;
}

function pickWinningScope(
  rows: Array<{ scope: AvailabilityScope }>,
): AvailabilityScopeValue | null {
  let winner: AvailabilityScopeValue | null = null;
  let best = 0;
  for (const row of rows) {
    const scope = row.scope as AvailabilityScopeValue;
    const score = SCOPE_PRIORITY[scope] ?? 0;
    if (score > best) {
      best = score;
      winner = scope;
    }
  }
  return winner;
}

export async function getDoctorAvailability(
  doctorId: string,
): Promise<DoctorAvailabilityDto> {
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
    select: { id: true },
  });
  if (!doctor) throw new Error("Doctor not found.");

  const rows = await prisma.weeklyAvailability.findMany({
    where: { doctorId, isActive: true },
    orderBy: [{ scope: "asc" }, { weekday: "asc" }, { startTimeLocal: "asc" }],
  });

  return {
    doctorId,
    windows: rows.map(mapWindow),
  };
}

export async function replaceDoctorAvailability(
  doctorId: string,
  payload: DoctorAvailabilityPayload,
): Promise<DoctorAvailabilityDto> {
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
    select: { id: true },
  });
  if (!doctor) throw new Error("Doctor not found.");

  const scope = payload.scope ?? "FIXED";
  const windows = payload.windows ?? [];
  if (windows.length === 0) {
    throw new Error("Add at least one schedule window.");
  }

  windows.forEach(assertValidWindow);
  assertNoOverlap(windows);

  const applyWeekdays = new Set<WeekdayValue>(
    (payload.applyWeekdays?.length
      ? payload.applyWeekdays
      : windows.map((window) => window.weekday)
    ).filter((day) => WEEKDAY_VALUES.includes(day)),
  );
  if (applyWeekdays.size === 0) {
    throw new Error("Select at least one weekday to apply.");
  }

  const filtered = windows.filter((window) => applyWeekdays.has(window.weekday));
  if (filtered.length === 0) {
    throw new Error("No schedule windows match the selected weekdays.");
  }

  const applyMode: DoctorAvailabilityApplyMode =
    scope === "FIXED"
      ? "WEEK"
      : scope === "CUSTOM"
        ? "DATE_RANGE"
        : payload.applyMode;

  const { effectiveFrom, effectiveUntil } = resolveEffectiveRange({
    scope,
    applyMode,
    repeatCount: payload.repeatCount,
    untilDate: payload.untilDate,
    rangeStart: payload.rangeStart,
    rangeEnd: payload.rangeEnd,
  });

  await prisma.$transaction(async (tx) => {
    await tx.weeklyAvailability.updateMany({
      where: { doctorId, isActive: true, scope },
      data: { isActive: false },
    });

    await tx.weeklyAvailability.createMany({
      data: filtered.map((window) => ({
        doctorId,
        weekday: window.weekday as Weekday,
        startTimeLocal: window.startTimeLocal,
        endTimeLocal: window.endTimeLocal,
        slotDurationMinutes: window.slotDurationMinutes,
        scope,
        effectiveFrom,
        effectiveUntil,
        isActive: true,
      })),
    });
  });

  return getDoctorAvailability(doctorId);
}

/** Active windows currently in force (any scope still covering now). */
export async function listPublicDoctorAvailability(
  doctorId: string,
): Promise<DoctorAvailabilityDtoWindow[]> {
  const now = new Date();
  const rows = await prisma.weeklyAvailability.findMany({
    where: {
      doctorId,
      isActive: true,
      AND: [
        { OR: [{ effectiveFrom: null }, { effectiveFrom: { lte: now } }] },
        { OR: [{ effectiveUntil: null }, { effectiveUntil: { gte: now } }] },
      ],
    },
    orderBy: [{ weekday: "asc" }, { startTimeLocal: "asc" }],
  });
  return rows.map(mapWindow);
}

/**
 * Windows that apply to a specific clinic-local date, after scope priority
 * (Custom > Temporary > Fixed). Excludes `UNAVAILABLE` exceptions by default
 * so public pages and booking validation only see active windows.
 */
export async function listWindowsForDate(input: {
  doctorId: string;
  /** YYYY-MM-DD clinic-local */
  date: string;
  /** Set true only when callers need to inspect inactive windows as well. */
  includeExceptions?: boolean;
}): Promise<DoctorAvailabilityDtoWindow[]> {
  if (!DATE_RE.test(input.date)) {
    throw new Error("date must be YYYY-MM-DD.");
  }
  const dayStart = parseIsoDate(input.date, "date");
  const dayEnd = endOfLocalDay(dayStart);
  const weekday = weekdayFromIsoDate(input.date);

  const [rows, exceptions] = await Promise.all([
    prisma.weeklyAvailability.findMany({
      where: {
        doctorId: input.doctorId,
        weekday: weekday as Weekday,
        isActive: true,
      },
      orderBy: { startTimeLocal: "asc" },
    }),
    input.includeExceptions
      ? Promise.resolve([])
      : prisma.availabilityException.findMany({
          where: {
            doctorId: input.doctorId,
            date: isoDateToDbDate(input.date),
            type: "UNAVAILABLE",
          },
          select: { startTimeLocal: true, endTimeLocal: true },
        }),
  ]);

  const covering = rows.filter((row) => coversDate(row, dayStart, dayEnd));
  const winner = pickWinningScope(covering);
  if (!winner) return [];

  const winningRows = covering.filter((row) => row.scope === winner);

  if (input.includeExceptions) {
    return winningRows.map(mapWindow);
  }

  const isFullDayOff = exceptions.some(
    (item) => !item.startTimeLocal && !item.endTimeLocal,
  );
  if (isFullDayOff) return [];

  const offKeys = new Set(
    exceptions
      .filter((item) => item.startTimeLocal && item.endTimeLocal)
      .map((item) => `${item.startTimeLocal}-${item.endTimeLocal}`),
  );

  return winningRows
    .filter((row) => !offKeys.has(`${row.startTimeLocal}-${row.endTimeLocal}`))
    .map(mapWindow);
}

function buildCalendarDay(input: {
  isoDate: string;
  weeklyRows: Array<{
    id: string;
    weekday: Weekday;
    startTimeLocal: string;
    endTimeLocal: string;
    slotDurationMinutes: number;
    scope: AvailabilityScope;
    effectiveFrom: Date | null;
    effectiveUntil: Date | null;
    isActive: boolean;
  }>;
  dayExceptions: Array<{
    startTimeLocal: string | null;
    endTimeLocal: string | null;
  }>;
  dayBookings: Array<{
    id: string;
    bookingReference: string;
    patientName: string;
    startsAt: Date;
    endsAt: Date;
    status: string;
  }>;
}): DoctorCalendarDay {
  const dayStart = parseIsoDate(input.isoDate, "date");
  const dayEnd = endOfLocalDay(dayStart);
  const weekday = weekdayFromIsoDate(input.isoDate);

  const weekdayRows = input.weeklyRows.filter(
    (row) =>
      row.weekday === weekday && coversDate(row, dayStart, dayEnd),
  );
  const winner = pickWinningScope(weekdayRows);
  const winningRows = winner
    ? weekdayRows
        .filter((row) => row.scope === winner)
        .sort((a, b) => toMinutes(a.startTimeLocal) - toMinutes(b.startTimeLocal))
    : [];

  const isFullDayOff = input.dayExceptions.some(
    (item) => !item.startTimeLocal && !item.endTimeLocal,
  );
  const offKeys = new Set(
    input.dayExceptions
      .filter((item) => item.startTimeLocal && item.endTimeLocal)
      .map((item) => `${item.startTimeLocal}-${item.endTimeLocal}`),
  );

  const windows: DoctorCalendarDayWindow[] = winningRows.map((row) => {
    const winStart = clinicLocalToUtc(input.isoDate, row.startTimeLocal);
    const winEnd = clinicLocalToUtc(input.isoDate, row.endTimeLocal);
    const matchingBookings: DoctorCalendarBookingSummary[] = input.dayBookings
      .filter((booking) => booking.startsAt < winEnd && booking.endsAt > winStart)
      .map((booking) => ({
        id: booking.id,
        bookingReference: booking.bookingReference,
        patientName: booking.patientName,
        startsAt: booking.startsAt.toISOString(),
        endsAt: booking.endsAt.toISOString(),
        status: booking.status,
      }));
    const span = toMinutes(row.endTimeLocal) - toMinutes(row.startTimeLocal);
    const capacity =
      row.slotDurationMinutes > 0 && span > 0
        ? Math.floor(span / row.slotDurationMinutes)
        : 0;
    const isInactive =
      isFullDayOff || offKeys.has(`${row.startTimeLocal}-${row.endTimeLocal}`);

    return {
      startTimeLocal: row.startTimeLocal,
      endTimeLocal: row.endTimeLocal,
      slotDurationMinutes: row.slotDurationMinutes,
      scope: row.scope as AvailabilityScopeValue,
      isInactive,
      capacity,
      bookedCount: matchingBookings.length,
      bookings: matchingBookings,
    };
  });

  const totalCapacity = windows.reduce(
    (sum, win) => sum + (win.isInactive ? 0 : win.capacity),
    0,
  );

  return {
    date: input.isoDate,
    weekday,
    isFullDayOff,
    totalBookings: input.dayBookings.length,
    totalCapacity,
    windows,
  };
}

/**
 * Full-month schedule calendar for a doctor with per-window active/inactive
 * exception state and active appointment counts.
 */
export async function getDoctorMonthCalendar(input: {
  doctorId: string;
  /** YYYY-MM */
  month: string;
}): Promise<DoctorMonthCalendarDto> {
  if (!MONTH_RE.test(input.month)) {
    throw new Error("month must be YYYY-MM.");
  }

  const doctor = await prisma.doctor.findUnique({
    where: { id: input.doctorId },
    select: { id: true },
  });
  if (!doctor) throw new Error("Doctor not found.");

  const [year, monthNum] = input.month.split("-").map(Number);
  const totalDays = new Date(Date.UTC(year, monthNum, 0)).getUTCDate();
  const firstIso = `${input.month}-01`;
  const lastIso = `${input.month}-${String(totalDays).padStart(2, "0")}`;

  const [weeklyRows, exceptions, appointments] = await Promise.all([
    prisma.weeklyAvailability.findMany({
      where: { doctorId: input.doctorId, isActive: true },
      orderBy: [{ weekday: "asc" }, { startTimeLocal: "asc" }],
    }),
    prisma.availabilityException.findMany({
      where: {
        doctorId: input.doctorId,
        type: "UNAVAILABLE",
        date: {
          gte: isoDateToDbDate(firstIso),
          lte: isoDateToDbDate(lastIso),
        },
      },
      select: {
        date: true,
        startTimeLocal: true,
        endTimeLocal: true,
      },
    }),
    prisma.appointment.findMany({
      where: {
        doctorId: input.doctorId,
        status: { in: [...ACTIVE_BOOKING_STATUSES] },
        startsAt: { lt: clinicLocalToUtc(lastIso, "23:59") },
        endsAt: { gt: clinicLocalToUtc(firstIso, "00:00") },
      },
      orderBy: { startsAt: "asc" },
      select: {
        id: true,
        bookingReference: true,
        patientName: true,
        startsAt: true,
        endsAt: true,
        status: true,
      },
    }),
  ]);

  const exceptionsByDate = new Map<
    string,
    Array<{ startTimeLocal: string | null; endTimeLocal: string | null }>
  >();
  for (const row of exceptions) {
    const key = dbDateToIso(row.date);
    const list = exceptionsByDate.get(key) ?? [];
    list.push({
      startTimeLocal: row.startTimeLocal,
      endTimeLocal: row.endTimeLocal,
    });
    exceptionsByDate.set(key, list);
  }

  const bookingsByDate = new Map<string, typeof appointments>();
  for (const appt of appointments) {
    const key = clinicLocalDateFromInstant(appt.startsAt);
    const list = bookingsByDate.get(key) ?? [];
    list.push(appt);
    bookingsByDate.set(key, list);
  }

  const days: DoctorCalendarDay[] = Array.from({ length: totalDays }, (_, i) => {
    const isoDate = `${input.month}-${String(i + 1).padStart(2, "0")}`;
    return buildCalendarDay({
      isoDate,
      weeklyRows,
      dayExceptions: exceptionsByDate.get(isoDate) ?? [],
      dayBookings: bookingsByDate.get(isoDate) ?? [],
    });
  });

  return {
    doctorId: input.doctorId,
    month: input.month,
    days,
  };
}

/**
 * Toggle a single date (full day) or single time window active/inactive
 * via `AvailabilityException` (`type: UNAVAILABLE`).
 */
export async function setDoctorDateAvailabilityException(input: {
  doctorId: string;
  payload: ToggleAvailabilityExceptionPayload;
}): Promise<DoctorCalendarDay> {
  const { doctorId, payload } = input;
  if (!DATE_RE.test(payload.date)) {
    throw new Error("date must be YYYY-MM-DD.");
  }

  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
    select: { id: true },
  });
  if (!doctor) throw new Error("Doctor not found.");

  const startTimeLocal = payload.startTimeLocal?.trim() || null;
  const endTimeLocal = payload.endTimeLocal?.trim() || null;
  if (Boolean(startTimeLocal) !== Boolean(endTimeLocal)) {
    throw new Error("Provide both start and end time, or neither for a full day.");
  }

  const dbDate = isoDateToDbDate(payload.date);

  if (payload.isActive) {
    await prisma.availabilityException.deleteMany({
      where: {
        doctorId,
        date: dbDate,
        type: "UNAVAILABLE",
        startTimeLocal,
        endTimeLocal,
      },
    });
  } else {
    const existing = await prisma.availabilityException.findFirst({
      where: {
        doctorId,
        date: dbDate,
        type: "UNAVAILABLE",
        startTimeLocal,
        endTimeLocal,
      },
      select: { id: true },
    });
    if (!existing) {
      await prisma.availabilityException.create({
        data: {
          doctorId,
          date: dbDate,
          type: "UNAVAILABLE",
          startTimeLocal,
          endTimeLocal,
          reason: payload.reason?.trim() || null,
        },
      });
    }
  }

  const weekday = weekdayFromIsoDate(payload.date);
  const [weeklyRows, dayExceptions, dayBookings] = await Promise.all([
    prisma.weeklyAvailability.findMany({
      where: { doctorId, weekday: weekday as Weekday, isActive: true },
      orderBy: { startTimeLocal: "asc" },
    }),
    prisma.availabilityException.findMany({
      where: { doctorId, date: dbDate, type: "UNAVAILABLE" },
      select: { startTimeLocal: true, endTimeLocal: true },
    }),
    prisma.appointment.findMany({
      where: {
        doctorId,
        status: { in: [...ACTIVE_BOOKING_STATUSES] },
        startsAt: { lt: clinicLocalToUtc(payload.date, "23:59") },
        endsAt: { gt: clinicLocalToUtc(payload.date, "00:00") },
      },
      orderBy: { startsAt: "asc" },
      select: {
        id: true,
        bookingReference: true,
        patientName: true,
        startsAt: true,
        endsAt: true,
        status: true,
      },
    }),
  ]);

  return buildCalendarDay({
    isoDate: payload.date,
    weeklyRows,
    dayExceptions,
    dayBookings,
  });
}

function clinicLocalHmmFromIso(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  }).formatToParts(new Date(iso));
  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  return `${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`;
}

export async function buildDoctorWeekSchedule(input: {
  doctorId: string;
  doctorSlug: string;
  /** Optional YYYY-MM-DD start; defaults to clinic today. */
  weekStart?: string;
  /** Number of days to include; defaults to 7. */
  daysCount?: number;
}): Promise<DoctorWeekSchedule> {
  // Dynamic import avoids circular dependency with bookable-slots.service.
  const { listBookableSlots } = await import(
    "@/features/doctors/bookable-slots.service"
  );

  const today = clinicTodayIso();
  const totalDays =
    input.daysCount && Number.isInteger(input.daysCount) && input.daysCount > 0
      ? Math.min(input.daysCount, 62)
      : 7;
  // Rolling next N days from today (e.g. 7 days or 30 days for a month).
  const weekStart =
    input.weekStart && DATE_RE.test(input.weekStart) && input.weekStart >= today
      ? input.weekStart
      : today;
  const weekEnd = addDaysIso(weekStart, totalDays - 1);

  const days = Array.from({ length: totalDays }, (_, index) => {
    const date = addDaysIso(weekStart, index);
    const weekday = weekdayFromIsoDate(date);
    return {
      date,
      weekday,
      label: weekday.slice(0, 3),
    };
  });

  const dayWindows = await Promise.all(
    days.map(async (day) => {
      const [windows, slots] = await Promise.all([
        listWindowsForDate({
          doctorId: input.doctorId,
          date: day.date,
        }),
        listBookableSlots({
          doctorId: input.doctorId,
          date: day.date,
        }).catch(() => []),
      ]);

      return {
        ...day,
        windows: windows.map((window) => {
          const windowStart = toMinutes(window.startTimeLocal);
          const windowEnd = toMinutes(window.endTimeLocal);
          const freeInWindow = slots.filter((slot) => {
            const start = toMinutes(clinicLocalHmmFromIso(slot.startsAt));
            const end = toMinutes(clinicLocalHmmFromIso(slot.endsAt));
            return start >= windowStart && end <= windowEnd;
          });
          const nextSlotStart =
            freeInWindow.length > 0
              ? clinicLocalHmmFromIso(freeInWindow[0]!.startsAt)
              : null;
          const available = freeInWindow.length > 0 && Boolean(nextSlotStart);

          return {
            date: day.date,
            weekday: day.weekday,
            startTimeLocal: window.startTimeLocal,
            endTimeLocal: window.endTimeLocal,
            scope: window.scope,
            slotsRemaining: freeInWindow.length,
            nextSlotStart,
            available,
            // Deep-link the first free patient slot (not just the window open time).
            href: available
              ? `/book-appointment/${input.doctorSlug}?date=${encodeURIComponent(day.date)}&start=${encodeURIComponent(nextSlotStart!)}`
              : "",
          };
        }),
      };
    }),
  );

  const timeRowSet = new Set<string>();
  for (const day of dayWindows) {
    for (const window of day.windows) {
      timeRowSet.add(`${window.startTimeLocal}-${window.endTimeLocal}`);
    }
  }
  const timeRows = [...timeRowSet].sort((a, b) => {
    const [aStart] = a.split("-");
    const [bStart] = b.split("-");
    return toMinutes(aStart!) - toMinutes(bStart!);
  });

  return {
    weekStart,
    weekEnd,
    days: dayWindows,
    timeRows,
  };
}

export async function resolveDoctorIdForUser(userId: string): Promise<string | null> {
  const doctor = await prisma.doctor.findUnique({
    where: { userId },
    select: { id: true },
  });
  return doctor?.id ?? null;
}
