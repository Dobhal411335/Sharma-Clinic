import { adminData, jsonBody } from "@/services/api/admin-fetch";
import type {
  DoctorAvailabilityDto,
  DoctorAvailabilityPayload,
  DoctorCalendarDay,
  DoctorMonthCalendarDto,
  ToggleAvailabilityExceptionPayload,
} from "@/types/doctors-availability";

export function fetchAdminDoctorAvailability(userId: string) {
  return adminData<DoctorAvailabilityDto>(
    `/api/admin/doctors/accounts/${encodeURIComponent(userId)}/availability`,
  );
}

export function saveAdminDoctorAvailability(
  userId: string,
  body: DoctorAvailabilityPayload,
) {
  return adminData<DoctorAvailabilityDto>(
    `/api/admin/doctors/accounts/${encodeURIComponent(userId)}/availability`,
    jsonBody("PUT", body),
  );
}

export function fetchAdminDoctorMonthCalendar(userId: string, month: string) {
  return adminData<DoctorMonthCalendarDto>(
    `/api/admin/doctors/accounts/${encodeURIComponent(userId)}/availability/calendar?month=${encodeURIComponent(month)}`,
  );
}

export function toggleAdminDoctorAvailabilityException(
  userId: string,
  body: ToggleAvailabilityExceptionPayload,
) {
  return adminData<DoctorCalendarDay>(
    `/api/admin/doctors/accounts/${encodeURIComponent(userId)}/availability/exceptions`,
    jsonBody("POST", body),
  );
}

export function fetchDoctorSelfAvailability() {
  return adminData<DoctorAvailabilityDto>("/api/doctor/availability");
}

export function saveDoctorSelfAvailability(body: DoctorAvailabilityPayload) {
  return adminData<DoctorAvailabilityDto>(
    "/api/doctor/availability",
    jsonBody("PUT", body),
  );
}

export function fetchDoctorSelfMonthCalendar(month: string) {
  return adminData<DoctorMonthCalendarDto>(
    `/api/doctor/availability/calendar?month=${encodeURIComponent(month)}`,
  );
}

export function toggleDoctorSelfAvailabilityException(
  body: ToggleAvailabilityExceptionPayload,
) {
  return adminData<DoctorCalendarDay>(
    "/api/doctor/availability/exceptions",
    jsonBody("POST", body),
  );
}
