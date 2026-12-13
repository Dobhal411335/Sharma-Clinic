import type { AppointmentStatus, PaymentStatus } from "@prisma/client";
import type { ReactNode } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  CalendarClock,
  CircleCheck,
  CircleX,
  IndianRupee,
  Stethoscope,
  UserRound,
} from "lucide-react";
import Link from "next/link";

import type { AdminDashboardSummary } from "@/features/reports/admin-dashboard-summary";
import { formatPaiseToInr } from "@/lib/utils";

const APPOINTMENT_LABELS: Record<AppointmentStatus, string> = {
  PENDING_PAYMENT: "Pending payment",
  PENDING: "Pending acceptance",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No show",
  EXPIRED: "Expired",
};

const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  CREATED: "Created",
  ORDER_CREATED: "Order created",
  PENDING: "Pending",
  PAID: "Paid",
  FAILED: "Failed",
  EXPIRED: "Expired",
  PARTIALLY_REFUNDED: "Partially refunded",
  REFUNDED: "Refunded",
};

const cardClass =
  "block rounded-xl border border-border bg-surface p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-secondary/40 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary";

function MetricCard({
  href,
  label,
  value,
  hint,
  icon,
}: {
  href: string;
  label: string;
  value: string;
  hint: string;
  icon: ReactNode;
}) {
  return (
    <Link href={href} className={cardClass}>
      <div className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-1.5 font-title text-sm font-medium text-primary">
          {label}
          <ArrowUpRight aria-hidden className="size-3.5 text-on-surface-muted" strokeWidth={1.5} />
        </p>
        <span className="flex size-8 items-center justify-center rounded-lg bg-soft-mint text-secondary">{icon}</span>
      </div>
      <p className="mt-4 font-display text-[1.75rem] leading-none font-bold text-primary tabular-nums">
        {value}
      </p>
      <p className="mt-2 font-body text-sm text-on-surface-muted">{hint}</p>
    </Link>
  );
}

function Panel({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <section className="min-h-44 rounded-xl border border-border bg-surface p-5 shadow-xs">
      <h2 className="font-title text-base font-semibold text-primary">{title}</h2>
      <p className="mt-1 font-body text-sm text-on-surface-muted">{hint}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}

const iconProps = { className: "size-4", strokeWidth: 1.5 } as const;

export function AdminDashboard({ summary }: { summary: AdminDashboardSummary }) {
  const appointmentRows = summary.appointmentsByStatus
    .filter((row) => row.count > 0)
    .map((row) => ({
      label: APPOINTMENT_LABELS[row.status],
      count: row.count,
    }));
  const paymentRows = summary.paymentsByStatus
    .filter((row) => row.count > 0)
    .map((row) => ({
      label: PAYMENT_LABELS[row.status],
      count: row.count,
    }));
  const appointmentTotal = summary.totalAppointments;
  const paymentTotal = summary.paymentsByStatus.reduce((sum, row) => sum + row.count, 0);
  const leading = appointmentRows.reduce(
    (best, row) => (row.count > best ? row.count : best),
    0,
  );

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Clinic totals">
        <MetricCard
          href="/admin/appointments"
          label="Appointments"
          value={String(summary.totalAppointments)}
          hint="Booked in this range"
          icon={<CalendarCheck {...iconProps} />}
        />
        <MetricCard
          href="/admin/appointments"
          label="Collected"
          value={formatPaiseToInr(summary.paidAmountPaise)}
          hint="Completed payments only"
          icon={<IndianRupee {...iconProps} />}
        />
        <MetricCard
          href="/admin/appointments?status=ACCEPTED"
          label="Confirmed"
          value={String(summary.confirmedAppointments)}
          hint="Ready for the day"
          icon={<CircleCheck {...iconProps} />}
        />
        <MetricCard
          href="/admin/appointments?status=PENDING_PAYMENT"
          label="Pending payment"
          value={String(summary.pendingAppointments)}
          hint="Awaiting payment"
          icon={<CalendarClock {...iconProps} />}
        />
        <MetricCard
          href="/admin/appointments?status=COMPLETED"
          label="Completed"
          value={String(summary.completedAppointments)}
          hint="Visits finished"
          icon={<Stethoscope {...iconProps} />}
        />
        <MetricCard
          href="/admin/doctors/profiles"
          label="Doctors"
          value={String(summary.totalDoctors)}
          hint="Active doctor profiles"
          icon={<UserRound {...iconProps} />}
        />
        <MetricCard
          href="/admin/appointments"
          label="Failed payments"
          value={String(summary.failedPaymentCount)}
          hint="Failed in this range"
          icon={<CircleX {...iconProps} />}
        />
        <MetricCard
          href="/admin/appointments"
          label="Paid payments"
          value={String(summary.paidPaymentCount)}
          hint="Paid in this range"
          icon={<BadgeCheck {...iconProps} />}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Panel title="Appointments by status" hint="Booked in this range">
          {appointmentTotal === 0 ? (
            <p className="font-body text-sm text-on-surface-muted">No appointments in this range</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {appointmentRows.map((row) => {
                const width = Math.max(4, Math.round((row.count / appointmentTotal) * 100));
                const accent = row.count === leading;
                return (
                  <li key={row.label}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-body text-on-surface">{row.label}</span>
                      <span className="font-semibold text-primary tabular-nums">{row.count}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-sm bg-soft-mint">
                      <div
                        className={accent ? "h-full bg-primary" : "h-full bg-secondary/55"}
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
        <Panel title="Payments" hint="Collected in this range">
          <p className="font-display text-[1.75rem] leading-none font-bold text-primary tabular-nums">
            {formatPaiseToInr(summary.paidAmountPaise)}
          </p>
          <p className="mt-2 font-body text-sm text-on-surface-muted">
            {summary.paidPaymentCount} paid · {summary.failedPaymentCount} failed
          </p>
          {paymentTotal === 0 ? (
            <p className="mt-4 font-body text-sm text-on-surface-muted">No payments in this range</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {paymentRows.map((row) => {
                const width = Math.max(4, Math.round((row.count / paymentTotal) * 100));
                return (
                  <li key={row.label}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-body text-on-surface">{row.label}</span>
                      <span className="font-medium text-primary tabular-nums">{row.count}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-sm bg-soft-mint">
                      <div className="h-full bg-secondary/65" style={{ width: `${width}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </section>
    </div>
  );
}
