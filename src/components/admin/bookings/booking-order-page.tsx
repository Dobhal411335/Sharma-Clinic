"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useSearchParams } from "next/navigation";

import { AdminAppShell } from "@/components/layout/admin-app-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { showError, showSuccess } from "@/lib/toast";
import {
  fetchAdminBooking,
  fetchAdminBookings,
  patchAdminBookingStatus,
} from "@/services/api/admin-bookings";
import { ApiError } from "@/services/api/errors";
import type {
  BookingOrderDetail,
  BookingOrderListResult,
  BookingOrderSummary,
  BookingStatusUpdate,
} from "@/types/admin/booking-order";
import Image from "next/image";

function clinicTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function formatInr(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

function formatWhen(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatPhoneDisplay(phone: string | null): string {
  if (!phone) return "—";
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return phone;
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-3 text-sm sm:grid-cols-[10rem_minmax(0,1fr)]">
      <dt className="text-on-surface-muted">{label}</dt>
      <dd className="min-w-0 break-words font-medium text-primary">{value}</dd>
    </div>
  );
}

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-warm-cream p-4">
      <h3 className="mb-3 text-xs font-semibold tracking-wide text-on-surface-muted uppercase">
        {title}
      </h3>
      <dl className="space-y-2.5">{children}</dl>
    </section>
  );
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case "ACCEPTED":
    case "PAID":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "PENDING":
    case "PENDING_PAYMENT":
    case "ORDER_CREATED":
    case "CREATED":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "DECLINED":
    case "FAILED":
    case "CANCELLED":
    case "EXPIRED":
    case "NO_SHOW":
      return "border-rose-200 bg-rose-50 text-rose-800";
    case "COMPLETED":
      return "border-sky-200 bg-sky-50 text-sky-800";
    default:
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
}

function statusSelectClass(status: string): string {
  switch (status) {
    case "ACCEPTED":
      return "!border-emerald-300 !bg-emerald-100 !text-emerald-900";
    case "PENDING":
      return "!border-amber-300 !bg-amber-100 !text-amber-900";
    case "DECLINED":
      return "!border-rose-300 !bg-rose-100 !text-rose-900";
    case "COMPLETED":
      return "!border-sky-300 !bg-sky-100 !text-sky-900";
    case "NO_SHOW":
      return "!border-purple-300 !bg-purple-100 !text-purple-900";
    default:
      return "!border-slate-300 !bg-slate-100 !text-slate-800";
  }
}

function statusSuccessMessage(status: BookingStatusUpdate): string {
  switch (status) {
    case "ACCEPTED":
      return "Appointment accepted";
    case "DECLINED":
      return "Appointment declined";
    case "COMPLETED":
      return "Appointment marked completed";
    case "NO_SHOW":
      return "Appointment marked as no show";
    default:
      return "Status updated";
  }
}

const UPDATABLE_STATUSES = new Set<string>([
  "PENDING",
  "ACCEPTED",
  "DECLINED",
  "COMPLETED",
  "NO_SHOW",
]);

const emptySummary: BookingOrderSummary = {
  todayCount: 0,
  paidCount: 0,
  pendingAcceptanceCount: 0,
  declinedCount: 0,
  pendingPaymentCount: 0,
};

const VALID_STATUS_FILTERS = new Set([
  "ALL",
  "PENDING_PAYMENT",
  "PENDING",
  "ACCEPTED",
  "DECLINED",
  "COMPLETED",
  "NO_SHOW",
  "CANCELLED",
  "EXPIRED",
]);

const PAGE_SIZE = 25;

export function BookingOrderPage({
  initialData,
}: {
  initialData?: BookingOrderListResult;
}) {
  const searchParams = useSearchParams();
  const initialStatusParam = searchParams.get("status") ?? "ALL";
  const initialStatus = VALID_STATUS_FILTERS.has(initialStatusParam)
    ? initialStatusParam
    : "ALL";

  // Empty date = all bookings. Defaulting to "today" hid future appointments
  // (e.g. booked for tomorrow) and looked like missing data.
  const [date, setDate] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const [doctorId, setDoctorId] = useState("ALL");
  const [items, setItems] = useState<BookingOrderDetail[]>(
    () => initialData?.items ?? [],
  );
  const [summary, setSummary] = useState<BookingOrderSummary>(
    () => initialData?.summary ?? emptySummary,
  );
  const [doctors, setDoctors] = useState<Array<{ id: string; name: string }>>(
    () => initialData?.doctors ?? [],
  );
  const [hasMore, setHasMore] = useState<boolean>(
    () => Boolean(initialData?.hasMore),
  );
  const [isLoading, setIsLoading] = useState(!initialData);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const skipFirstFetchRef = useRef(Boolean(initialData));
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const [viewItem, setViewItem] = useState<BookingOrderDetail | null>(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [actionStatus, setActionStatus] =
    useState<BookingStatusUpdate>("PENDING");
  const [declineReason, setDeclineReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [updatingRowId, setUpdatingRowId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchAdminBookings({
        date: date || undefined,
        status,
        doctorId: doctorId === "ALL" ? undefined : doctorId,
        offset: 0,
        limit: PAGE_SIZE,
      });
      setItems(data.items);
      setSummary(data.summary);
      setDoctors(data.doctors);
      setHasMore(Boolean(data.hasMore));
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Failed to load bookings";
      setLoadError(message);
      showError(message);
    } finally {
      setIsLoading(false);
    }
  }, [date, status, doctorId]);

  const loadMore = useCallback(async () => {
    if (isLoading || isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    try {
      const data = await fetchAdminBookings({
        date: date || undefined,
        status,
        doctorId: doctorId === "ALL" ? undefined : doctorId,
        offset: items.length,
        limit: PAGE_SIZE,
      });
      setItems((prev) => {
        const seen = new Set(prev.map((row) => row.id));
        const next = data.items.filter((row) => !seen.has(row.id));
        return [...prev, ...next];
      });
      setHasMore(Boolean(data.hasMore));
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Failed to load more bookings",
      );
    } finally {
      setIsLoadingMore(false);
    }
  }, [date, status, doctorId, items.length, isLoading, isLoadingMore, hasMore]);

  useEffect(() => {
    if (skipFirstFetchRef.current) {
      skipFirstFetchRef.current = false;
      return;
    }
    void load();
  }, [load]);

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  const cards = useMemo(
    () => [
      {
        label: date
          ? date === clinicTodayIso()
            ? "Today’s bookings"
            : "Bookings on date"
          : "Total bookings",
        value: summary.todayCount,
      },
      { label: "Paid", value: summary.paidCount },
      { label: "Pending acceptance", value: summary.pendingAcceptanceCount },
      { label: "Declined", value: summary.declinedCount },
      { label: "Pending payment", value: summary.pendingPaymentCount },
    ],
    [summary, date],
  );

  const openView = async (itemOrId: BookingOrderDetail | string) => {
    if (typeof itemOrId !== "string") {
      setViewItem(itemOrId);
      const nextStatus: BookingStatusUpdate =
        itemOrId.appointmentStatus === "ACCEPTED" ||
        itemOrId.appointmentStatus === "DECLINED" ||
        itemOrId.appointmentStatus === "PENDING" ||
        itemOrId.appointmentStatus === "COMPLETED" ||
        itemOrId.appointmentStatus === "NO_SHOW"
          ? itemOrId.appointmentStatus
          : "PENDING";
      setActionStatus(nextStatus);
      setDeclineReason(itemOrId.cancellationReason ?? "");
      return;
    }

    setViewLoading(true);
    try {
      const detail = await fetchAdminBooking(itemOrId);
      setViewItem(detail);
      const nextStatus: BookingStatusUpdate =
        detail.appointmentStatus === "ACCEPTED" ||
        detail.appointmentStatus === "DECLINED" ||
        detail.appointmentStatus === "PENDING" ||
        detail.appointmentStatus === "COMPLETED" ||
        detail.appointmentStatus === "NO_SHOW"
          ? detail.appointmentStatus
          : "PENDING";
      setActionStatus(nextStatus);
      setDeclineReason(detail.cancellationReason ?? "");
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Failed to load booking",
      );
    } finally {
      setViewLoading(false);
    }
  };

  const saveStatus = async () => {
    if (!viewItem) return;
    setSaving(true);
    try {
      const updated = await patchAdminBookingStatus(viewItem.id, {
        status: actionStatus,
        reason:
          actionStatus === "DECLINED" ? declineReason.trim() || undefined : undefined,
      });
      setViewItem(updated);
      showSuccess(statusSuccessMessage(actionStatus));
      await load();
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Failed to update status",
      );
    } finally {
      setSaving(false);
    }
  };

  const updateRowStatus = async (id: string, nextStatus: BookingStatusUpdate) => {
    setUpdatingRowId(id);
    try {
      await patchAdminBookingStatus(id, { status: nextStatus });
      showSuccess(statusSuccessMessage(nextStatus));
      await load();
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Failed to update status",
      );
    } finally {
      setUpdatingRowId(null);
    }
  };

  return (
    <AdminAppShell>
      <div className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {cards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl bg-white px-4 py-3 ring-1 ring-border"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-on-surface-muted">
                {card.label}
              </p>
              <p className="mt-1 text-2xl font-semibold text-primary">
                {card.value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-3 rounded-xl bg-white p-4 ring-1 ring-border">
          <div className="space-y-1.5">
            <Label htmlFor="booking-date">Date</Label>
            <div className="flex items-center gap-2">
              <Input
                id="booking-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-[160px]"
              />
              {date ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setDate("")}
                >
                  All dates
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setDate(clinicTodayIso())}
                >
                  Today
                </Button>
              )}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All</SelectItem>
                <SelectItem value="PENDING_PAYMENT">Pending payment</SelectItem>
                <SelectItem value="PENDING">Pending acceptance</SelectItem>
                <SelectItem value="ACCEPTED">Accepted</SelectItem>
                <SelectItem value="DECLINED">Declined</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="NO_SHOW">No show</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
                <SelectItem value="EXPIRED">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Doctor</Label>
            <Select value={doctorId} onValueChange={setDoctorId}>
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="Doctor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All doctors</SelectItem>
                {doctors.map((doctor) => (
                  <SelectItem key={doctor.id} value={doctor.id}>
                    {doctor.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="button" variant="outline" onClick={() => void load()}>
            Refresh
          </Button>
        </div>

        {loadError ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load bookings</AlertTitle>
            <AlertDescription>{loadError}</AlertDescription>
          </Alert>
        ) : null}

        <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-border">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-border bg-warm-cream text-xs uppercase tracking-wide text-on-surface-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Patient</th>
                <th className="px-4 py-3 font-medium">Doctor</th>
                <th className="px-4 py-3 font-medium">Slot</th>
                <th className="px-4 py-3 font-medium">Fee</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-on-surface-muted">
                    Loading bookings…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-on-surface-muted">
                    No bookings for these filters.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <div className="font-medium text-primary">
                        {item.patientName}
                      </div>
                      <div className="text-xs text-on-surface-muted">
                        {item.patientEmail}
                        {item.patientPhone ? ` · ${item.patientPhone}` : ""}
                      </div>
                    </td>
                    <td className="px-4 py-3">{item.doctorName}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {formatWhen(item.startsAt)}
                    </td>
                    <td className="px-4 py-3">
                      {formatInr(item.feeSnapshotPaise)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={statusBadgeClass(item.paymentStatus)}
                      >
                        {item.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {UPDATABLE_STATUSES.has(item.appointmentStatus) ? (
                        <Select
                          value={item.appointmentStatus}
                          disabled={updatingRowId === item.id}
                          onValueChange={(value) =>
                            void updateRowStatus(
                              item.id,
                              value as BookingStatusUpdate,
                            )
                          }
                        >
                          <SelectTrigger
                            className={`h-8 w-[150px] text-xs font-semibold shadow-none ${statusSelectClass(item.appointmentStatus)}`}
                            aria-label={`Update status for ${item.patientName}`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PENDING">
                              <span className="inline-flex items-center gap-2 font-medium text-amber-800">
                                <span className="size-2 rounded-full bg-amber-500" />
                                Pending
                              </span>
                            </SelectItem>
                            <SelectItem value="ACCEPTED">
                              <span className="inline-flex items-center gap-2 font-medium text-emerald-800">
                                <span className="size-2 rounded-full bg-emerald-500" />
                                Accepted
                              </span>
                            </SelectItem>
                            <SelectItem value="DECLINED">
                              <span className="inline-flex items-center gap-2 font-medium text-rose-800">
                                <span className="size-2 rounded-full bg-rose-500" />
                                Declined
                              </span>
                            </SelectItem>
                            <SelectItem value="COMPLETED">
                              <span className="inline-flex items-center gap-2 font-medium text-sky-800">
                                <span className="size-2 rounded-full bg-sky-500" />
                                Completed
                              </span>
                            </SelectItem>
                            <SelectItem value="NO_SHOW">
                              <span className="inline-flex items-center gap-2 font-medium text-purple-800">
                                <span className="size-2 rounded-full bg-purple-500" />
                                No show
                              </span>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge
                          variant="outline"
                          className={statusBadgeClass(item.appointmentStatus)}
                        >
                          {item.appointmentStatus}
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={viewLoading}
                        onClick={() => void openView(item)}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div
          ref={loadMoreRef}
          className="flex flex-col items-center justify-center gap-2 py-2 text-xs text-on-surface-muted"
        >
          {isLoadingMore ? (
            <span>Loading more bookings…</span>
          ) : hasMore ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void loadMore()}
            >
              Load more bookings
            </Button>
          ) : items.length > 0 ? (
            <span>Showing all {items.length} bookings</span>
          ) : null}
        </div>
      </div>

      <Dialog
        open={Boolean(viewItem)}
        onOpenChange={(open) => {
          if (!open) setViewItem(null);
        }}
      >
        <DialogContent className="flex max-h-[92vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b border-border px-6 py-4 text-left">
            <DialogTitle>Booking details</DialogTitle>
            <DialogDescription>
              {viewItem
                ? `Reference ${viewItem.bookingReference}`
                : "Appointment details"}
            </DialogDescription>
          </DialogHeader>

          {viewItem ? (
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5">
              <DetailSection title="Booking">
                <DetailRow label="Reference" value={viewItem.bookingReference} />
                <DetailRow
                  label="Status"
                  value={
                    <Badge
                      variant="link"
                      className={`text-sm rounded border border-black px-2 py-1 ${statusBadgeClass(viewItem.appointmentStatus)}`}
                    >
                      {viewItem.appointmentStatus}
                    </Badge>
                  }
                />
                <DetailRow
                  label="Created"
                  value={formatWhen(viewItem.createdAt)}
                />
                <DetailRow
                  label="Updated"
                  value={formatWhen(viewItem.updatedAt)}
                />
                {viewItem.confirmedAt ? (
                  <DetailRow
                    label="Confirmed"
                    value={formatWhen(viewItem.confirmedAt)}
                  />
                ) : null}
                {viewItem.cancelledAt ? (
                  <DetailRow
                    label="Cancelled"
                    value={formatWhen(viewItem.cancelledAt)}
                  />
                ) : null}
                {viewItem.completedAt ? (
                  <DetailRow
                    label="Completed"
                    value={formatWhen(viewItem.completedAt)}
                  />
                ) : null}
                {viewItem.cancellationReason ? (
                  <DetailRow
                    label="Cancel reason"
                    value={viewItem.cancellationReason}
                  />
                ) : null}
              </DetailSection>

              <DetailSection title="Patient">
                <DetailRow label="Name" value={viewItem.patientName} />
                <DetailRow label="Email" value={viewItem.patientEmail} />
                <DetailRow
                  label="Phone"
                  value={formatPhoneDisplay(viewItem.patientPhone)}
                />
              </DetailSection>

              <DetailSection title="Doctor & schedule">
                <DetailRow label="Doctor" value={viewItem.doctorName} />
                <DetailRow
                  label="Starts"
                  value={formatWhen(viewItem.startsAt)}
                />
                <DetailRow label="Ends" value={formatWhen(viewItem.endsAt)} />
                <DetailRow
                  label="Reason"
                  value={viewItem.reason?.trim() || "—"}
                />
              </DetailSection>

              <DetailSection title="Medical history image">
                {viewItem.medicalHistoryImageUrl ? (
                  <div className="space-y-3">
                    <a
                      href={viewItem.medicalHistoryImageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block overflow-hidden rounded-lg border border-[#e4e7eb] bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Image
                        width={100}
                        height={100}
                        src={viewItem.medicalHistoryImageUrl}
                        alt="Medical history"
                        className="max-h-64 w-full object-contain"
                        priority
                      />
                    </a>
                    <DetailRow
                      label="Open"
                      value={
                        <a
                          href={viewItem.medicalHistoryImageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-secondary underline-offset-2 hover:underline"
                        >
                          View full image
                        </a>
                      }
                    />
                  </div>
                ) : (
                  <p className="text-sm text-on-surface-muted">
                    No medical history image uploaded.
                  </p>
                )}
              </DetailSection>

              <DetailSection title="Payment">
                <DetailRow
                  label="Fee"
                  value={formatInr(viewItem.feeSnapshotPaise)}
                />
                <DetailRow label="Currency" value={viewItem.currency} />
                <DetailRow
                  label="Status"
                  value={
                    <Badge
                      variant="outline"
                      className={statusBadgeClass(viewItem.paymentStatus)}
                    >
                      {viewItem.paymentStatus}
                    </Badge>
                  }
                />
                {viewItem.payment ? (
                  <>
                    <DetailRow
                      label="Amount"
                      value={formatInr(viewItem.payment.amountPaise)}
                    />
                    <DetailRow
                      label="Order ID"
                      value={viewItem.payment.providerOrderId || "—"}
                    />
                    <DetailRow
                      label="Payment ID"
                      value={viewItem.payment.providerPaymentId || "—"}
                    />
                    <DetailRow
                      label="Paid at"
                      value={
                        viewItem.payment.paidAt
                          ? formatWhen(viewItem.payment.paidAt)
                          : "—"
                      }
                    />
                  </>
                ) : (
                  <DetailRow label="Payment record" value="None" />
                )}
              </DetailSection>

              <section className="rounded-xl border border-border bg-white p-4">
                <h3 className="mb-3 text-xs font-semibold tracking-wide text-on-surface-muted uppercase">
                  Action
                </h3>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label>Appointment status</Label>
                    <Select
                      value={actionStatus}
                      onValueChange={(value) =>
                        setActionStatus(value as BookingStatusUpdate)
                      }
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">Pending</SelectItem>
                        <SelectItem value="ACCEPTED">Accepted</SelectItem>
                        <SelectItem value="DECLINED">Declined</SelectItem>
                        <SelectItem value="COMPLETED">Completed</SelectItem>
                        <SelectItem value="NO_SHOW">No show</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {actionStatus === "DECLINED" ? (
                    <div className="space-y-1.5">
                      <Label htmlFor="decline-reason">Decline reason</Label>
                      <Textarea
                        id="decline-reason"
                        value={declineReason}
                        onChange={(e) => setDeclineReason(e.target.value)}
                        rows={3}
                        placeholder="Optional note sent to the patient"
                      />
                    </div>
                  ) : null}
                </div>
              </section>
            </div>
          ) : null}

          <DialogFooter className="border-t border-border mb-1 px-6 py-4 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setViewItem(null)}
            >
              Close
            </Button>
            <Button
              type="button"
              disabled={saving || !viewItem}
              onClick={() => void saveStatus()}
            >
              {saving ? "Saving…" : "Save status"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminAppShell>
  );
}
