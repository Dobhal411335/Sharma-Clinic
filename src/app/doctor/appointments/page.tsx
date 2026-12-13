import type { Metadata } from "next";
import { Suspense } from "react";
import type { AppointmentStatus } from "@prisma/client";

import { auth } from "@/auth";
import { DoctorBookingOrderPage } from "@/components/doctor/bookings/doctor-booking-order-page";
import { listDoctorBookings } from "@/features/appointments/admin-bookings.service";
import { resolveDoctorIdForUser } from "@/features/doctors/doctor-availability.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Appointments" };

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
  const session = await auth();
  const doctorId =
    session?.user?.doctorId ??
    (session?.user?.id ? await resolveDoctorIdForUser(session.user.id) : null);

  if (!doctorId) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 font-body text-sm text-on-surface-muted shadow-xs">
        Your account is not linked to a doctor profile yet. Contact the clinic admin.
      </div>
    );
  }

  const { status } = await searchParams;
  const initialStatus =
    status && VALID_STATUSES.has(status)
      ? (status as AppointmentStatus | "ALL")
      : "ALL";

  const initialData = await listDoctorBookings(doctorId, {
    status: initialStatus,
    offset: 0,
    limit: 25,
  });

  return (
    <Suspense fallback={null}>
      <DoctorBookingOrderPage initialData={initialData} />
    </Suspense>
  );
}
