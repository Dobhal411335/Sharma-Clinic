import { adminData, jsonBody } from "@/services/api/admin-fetch";
import type {
  BookingOrderDetail,
  BookingOrderListResult,
  BookingStatusUpdate,
} from "@/types/admin/booking-order";

const base = "/api/admin/bookings";

export function fetchAdminBookings(params: {
  status?: string;
  doctorId?: string;
  date?: string;
  offset?: number;
  limit?: number;
}) {
  const search = new URLSearchParams();
  if (params.status) search.set("status", params.status);
  if (params.doctorId) search.set("doctorId", params.doctorId);
  if (params.date) search.set("date", params.date);
  if (typeof params.offset === "number") search.set("offset", String(params.offset));
  if (typeof params.limit === "number") search.set("limit", String(params.limit));
  const qs = search.toString();
  return adminData<BookingOrderListResult>(`${base}${qs ? `?${qs}` : ""}`);
}

export function fetchAdminBooking(id: string) {
  return adminData<BookingOrderDetail>(`${base}/${encodeURIComponent(id)}`);
}

export function patchAdminBookingStatus(
  id: string,
  body: { status: BookingStatusUpdate; reason?: string },
) {
  return adminData<BookingOrderDetail>(
    `${base}/${encodeURIComponent(id)}`,
    jsonBody("PATCH", body),
  );
}
