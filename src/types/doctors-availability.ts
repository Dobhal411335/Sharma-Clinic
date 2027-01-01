export const WEEKDAY_VALUES = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
] as const;

export type WeekdayValue = (typeof WEEKDAY_VALUES)[number];

export const AVAILABILITY_SCOPE_VALUES = [
  "FIXED",
  "TEMPORARY",
  "CUSTOM",
] as const;

export type AvailabilityScopeValue = (typeof AVAILABILITY_SCOPE_VALUES)[number];

export type DoctorAvailabilityWindow = {
  id?: string;
  weekday: WeekdayValue;
  startTimeLocal: string;
  endTimeLocal: string;
  slotDurationMinutes: number;
};

/** How Temporary / Custom duration is computed. Fixed ignores this (open-ended). */
export type DoctorAvailabilityApplyMode =
  | "WEEK"
  | "MONTH"
  | "NEXT_WEEKS"
  | "NEXT_MONTHS"
  | "UNTIL_DATE"
  | "DATE_RANGE";

export type DoctorAvailabilityPayload = {
  windows: DoctorAvailabilityWindow[];
  scope: AvailabilityScopeValue;
  applyMode: DoctorAvailabilityApplyMode;
  /** Weekdays included when applying; defaults to weekdays present in windows. */
  applyWeekdays?: WeekdayValue[];
  /** Used with NEXT_WEEKS / NEXT_MONTHS. */
  repeatCount?: number;
  /** Used with UNTIL_DATE (YYYY-MM-DD). */
  untilDate?: string;
  /** Used with DATE_RANGE / CUSTOM (YYYY-MM-DD). */
  rangeStart?: string;
  rangeEnd?: string;
};

export type DoctorAvailabilityDtoWindow = DoctorAvailabilityWindow & {
  id: string;
  scope: AvailabilityScopeValue;
  effectiveFrom: string | null;
  effectiveUntil: string | null;
  isActive: boolean;
};

export type DoctorAvailabilityDto = {
  doctorId: string;
  windows: DoctorAvailabilityDtoWindow[];
};

export type DoctorWeekScheduleCell = {
  date: string;
  weekday: WeekdayValue;
  startTimeLocal: string;
  endTimeLocal: string;
  scope: AvailabilityScopeValue;
  /** Remaining bookable patient slots inside this window. */
  slotsRemaining: number;
  /** First free slot start (`HH:mm`), used for booking deep-link. */
  nextSlotStart: string | null;
  /** Empty when unavailable (fully booked / past). */
  href: string;
  available: boolean;
};

export type DoctorWeekSchedule = {
  weekStart: string;
  weekEnd: string;
  days: Array<{
    date: string;
    weekday: WeekdayValue;
    label: string;
    windows: DoctorWeekScheduleCell[];
  }>;
  timeRows: string[];
};

export type DoctorCalendarBookingSummary = {
  id: string;
  bookingReference: string;
  patientName: string;
  startsAt: string;
  endsAt: string;
  status: string;
};

export type DoctorCalendarDayWindow = {
  startTimeLocal: string;
  endTimeLocal: string;
  slotDurationMinutes: number;
  scope: AvailabilityScopeValue;
  isInactive: boolean;
  capacity: number;
  bookedCount: number;
  bookings: DoctorCalendarBookingSummary[];
};

export type DoctorCalendarDay = {
  date: string;
  weekday: WeekdayValue;
  isFullDayOff: boolean;
  totalBookings: number;
  totalCapacity: number;
  windows: DoctorCalendarDayWindow[];
};

export type DoctorMonthCalendarDto = {
  doctorId: string;
  /** YYYY-MM */
  month: string;
  days: DoctorCalendarDay[];
};

export type ToggleAvailabilityExceptionPayload = {
  /** YYYY-MM-DD clinic-local */
  date: string;
  /** Omit or null with endTimeLocal to toggle the entire day. */
  startTimeLocal?: string | null;
  endTimeLocal?: string | null;
  /** true = active (bookable), false = inactive (off / hidden). */
  isActive: boolean;
  reason?: string;
};
