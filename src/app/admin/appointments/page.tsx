import type { Metadata } from "next";
import { Suspense } from "react";
import type { AppointmentStatus } from "@prisma/client";

import { BookingOrderPage } from "@/components/admin/bookings/booking-order-page";
import { listAdminBookings } from "@/features/appointments/admin-bookings.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Doctor Appointments" };

const VALID_STATUSES = new Set<string>([
  "ALL",
  "PENDING_PAYMENT",
  "PENDING",
  "ACCEPTED",
  "DECLINED",
  "CANCELLED",
  "COMPLETED",
  "NO_SHOW",
  "EXPIRED",
]);

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const initialStatus =
    status && VALID_STATUSES.has(status)
      ? (status as AppointmentStatus | "ALL")
      : "ALL";

  const initialData = await listAdminBookings({
    status: initialStatus,
    offset: 0,
    limit: 25,
  });

  return (
    <Suspense fallback={null}>
      <BookingOrderPage initialData={initialData} />
    </Suspense>
  );
}
