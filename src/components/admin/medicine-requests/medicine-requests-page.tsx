"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Eye, FileText, Filter, Pill } from "lucide-react";

import { AdminAppShell } from "@/components/layout/admin-app-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { showError, showSuccess } from "@/lib/toast";
import {
  MEDICINE_REQUEST_STATUSES,
  type MedicineRequestDto,
  type MedicineRequestStatus,
} from "@/types/medicine-request";

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function statusLabel(status: MedicineRequestStatus): string {
  switch (status) {
    case "NEW":
      return "New";
    case "IN_REVIEW":
      return "In Review";
    case "COMPLETED":
      return "Completed";
    case "CLOSED":
      return "Closed";
    default:
      return status;
  }
}

function statusVariant(
  status: MedicineRequestStatus,
): "default" | "secondary" | "outline" | "destructive" {
  if (status === "NEW") return "default";
  if (status === "IN_REVIEW") return "secondary";
  return "outline";
}

function truncate(value: string, max = 60): string {
  const trimmed = value.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1)}…`;
}

function isImageMime(mimeType: string, fileName: string): boolean {
  if (mimeType.toLowerCase().startsWith("image/")) return true;
  return /\.(jpe?g|png)$/i.test(fileName);
}

async function parseApiJson<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => null)) as
    | {
        success?: boolean;
        data?: T;
        error?: { message?: string } | string;
        message?: string;
      }
    | null;

  if (!response.ok || payload?.success === false) {
    const msg =
      (typeof payload?.error === "object" && payload.error?.message) ||
      (typeof payload?.error === "string" && payload.error) ||
      payload?.message ||
      "Request failed";
    throw new Error(msg);
  }

  return (payload?.data ?? payload) as T;
}

export function MedicineRequestsPage() {
  const [requests, setRequests] = useState<MedicineRequestDto[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [debouncedName, setDebouncedName] = useState("");
  const [debouncedEmail, setDebouncedEmail] = useState("");
  const [debouncedPhone, setDebouncedPhone] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<MedicineRequestDto | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedName(name.trim());
      setDebouncedEmail(email.trim());
      setDebouncedPhone(phone.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [name, email, phone]);

  const loadRequests = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const params = new URLSearchParams();
      if (debouncedName) params.set("name", debouncedName);
      if (debouncedEmail) params.set("email", debouncedEmail);
      if (debouncedPhone) params.set("phone", debouncedPhone);
      if (statusFilter && statusFilter !== "ALL") params.set("status", statusFilter);
      if (from) params.set("from", new Date(`${from}T00:00:00`).toISOString());
      if (to) params.set("to", new Date(`${to}T23:59:59.999`).toISOString());

      const qs = params.toString();
      const response = await fetch(
        `/api/admin/medicine-requests${qs ? `?${qs}` : ""}`,
        { cache: "no-store" },
      );
      const data = await parseApiJson<MedicineRequestDto[]>(response);
      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Failed to load medicine requests.";
      setLoadError(msg);
      showError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedName, debouncedEmail, debouncedPhone, statusFilter, from, to]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const handleStatusChange = async (
    id: string,
    nextStatus: MedicineRequestStatus,
  ) => {
    setUpdatingStatusId(id);
    try {
      const response = await fetch(`/api/admin/medicine-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const updated = await parseApiJson<MedicineRequestDto>(response);
      setRequests((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      setSelected((prev) => (prev?.id === updated.id ? updated : prev));
      showSuccess("Request status updated.");
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Failed to update request status.";
      showError(msg);
    } finally {
      setUpdatingStatusId((prev) => (prev === id ? null : prev));
    }
  };

  const resetFilters = () => {
    setName("");
    setEmail("");
    setPhone("");
    setStatusFilter("ALL");
    setFrom("");
    setTo("");
  };

  const hasFilters = Boolean(
    name.trim() ||
      email.trim() ||
      phone.trim() ||
      (statusFilter && statusFilter !== "ALL") ||
      from ||
      to,
  );

  return (
    <AdminAppShell>
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Filter className="size-4 text-muted-foreground" />
                  Filters
                </CardTitle>
                <CardDescription>
                  Search by patient name, email, phone number, status, or date.
                </CardDescription>
              </div>
              {hasFilters ? (
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Clear filters
                </Button>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="mr-filter-name">Patient Name</Label>
              <Input
                id="mr-filter-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Search first or last name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mr-filter-email">Email</Label>
              <Input
                id="mr-filter-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Search email"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mr-filter-phone">Phone</Label>
              <Input
                id="mr-filter-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Search contact number"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mr-filter-status">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger id="mr-filter-status">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All statuses</SelectItem>
                  {MEDICINE_REQUEST_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {statusLabel(s)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mr-filter-from">From Date</Label>
              <Input
                id="mr-filter-from"
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mr-filter-to">To Date</Label>
              <Input
                id="mr-filter-to"
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {loadError ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load requests</AlertTitle>
            <AlertDescription>{loadError}</AlertDescription>
          </Alert>
        ) : null}

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Pill className="size-4 text-primary" />
                  Submitted Requests
                </CardTitle>
                <CardDescription>
                  {isLoading
                    ? "Loading medicine requests…"
                    : `${requests.length} request${requests.length === 1 ? "" : "s"} found.`}
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void loadRequests()}
                disabled={isLoading}
              >
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient Name</TableHead>
                    <TableHead>Contact Number</TableHead>
                    <TableHead>Required Medicine</TableHead>
                    <TableHead>Prescription</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="py-10 text-center text-sm text-muted-foreground"
                      >
                        Loading medicine requests…
                      </TableCell>
                    </TableRow>
                  ) : requests.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="py-10 text-center text-sm text-muted-foreground"
                      >
                        No medicine requests found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    requests.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium whitespace-nowrap">
                          {item.firstName} {item.lastName}
                        </TableCell>
                        <TableCell className="whitespace-nowrap tabular-nums">
                          {item.contactNumber}
                        </TableCell>
                        <TableCell className="max-w-[260px] text-sm text-muted-foreground">
                          {truncate(item.requiredMedicine, 60)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <Badge variant="outline" className="gap-1">
                            <FileText className="size-3" />
                            {isImageMime(
                              item.prescriptionMimeType,
                              item.prescriptionFileName,
                            )
                              ? "Image"
                              : "PDF"}
                          </Badge>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <Select
                            value={item.status}
                            disabled={updatingStatusId === item.id}
                            onValueChange={(value) => {
                              if (value === item.status) return;
                              void handleStatusChange(
                                item.id,
                                value as MedicineRequestStatus,
                              );
                            }}
                          >
                            <SelectTrigger
                              className="h-8 w-[140px] bg-background text-xs"
                              aria-label={`Status for ${item.firstName} ${item.lastName}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {MEDICINE_REQUEST_STATUSES.map((s) => (
                                <SelectItem key={s} value={s} className="text-xs">
                                  {statusLabel(s)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                          {formatDateTime(item.createdAt)}
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelected(item)}
                          >
                            <Eye className="mr-1.5 size-3.5" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Section-by-section View Modal */}
      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-h-[90vh] w-full max-w-[calc(100%-2rem)] overflow-y-auto sm:max-w-4xl">
          {selected ? (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-start justify-between gap-2 pr-6">
                  <div>
                    <DialogTitle>
                      {selected.firstName} {selected.lastName}
                    </DialogTitle>
                    <DialogDescription>
                      Submitted on {formatDateTime(selected.createdAt)}
                    </DialogDescription>
                  </div>
                  <Badge variant={statusVariant(selected.status)}>
                    {statusLabel(selected.status)}
                  </Badge>
                </div>
              </DialogHeader>

              <div className="space-y-5 pt-2">
                {/* Status Control */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium">Request Status</p>
                    <p className="text-xs text-muted-foreground">
                      Update progress as your team reviews this request.
                    </p>
                  </div>
                  <Select
                    value={selected.status}
                    disabled={updatingStatusId === selected.id}
                    onValueChange={(value) => {
                      if (value === selected.status) return;
                      void handleStatusChange(
                        selected.id,
                        value as MedicineRequestStatus,
                      );
                    }}
                  >
                    <SelectTrigger className="w-[160px] bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MEDICINE_REQUEST_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {statusLabel(s)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Section 1: Personal Information */}
                <section className="space-y-3 rounded-lg border p-4">
                  <h3 className="text-sm font-semibold text-primary">
                    1. Personal Information
                  </h3>
                  <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-muted-foreground">First Name</p>
                      <p className="font-medium">{selected.firstName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Last Name</p>
                      <p className="font-medium">{selected.lastName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Contact Number
                      </p>
                      <p className="font-medium tabular-nums">
                        {selected.contactNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Email Address
                      </p>
                      <p className="break-all font-medium">{selected.email}</p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-xs text-muted-foreground">
                        Contact Address
                      </p>
                      <p className="whitespace-pre-wrap font-medium">
                        {selected.contactAddress}
                      </p>
                    </div>
                  </div>
                </section>

                {/* Section 2: Medicine Requirement */}
                <section className="space-y-3 rounded-lg border p-4">
                  <h3 className="text-sm font-semibold text-primary">
                    2. Medicine Requirement
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Required Medicine
                      </p>
                      <p className="mt-0.5 whitespace-pre-wrap rounded-md bg-muted/40 p-3 font-medium">
                        {selected.requiredMedicine}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Additional Information
                      </p>
                      <p className="mt-0.5 whitespace-pre-wrap text-foreground">
                        {selected.additionalInfo?.trim()
                          ? selected.additionalInfo
                          : "—"}
                      </p>
                    </div>
                  </div>
                </section>

                {/* Section 3: Doctor's Prescription */}
                <section className="space-y-3 rounded-lg border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-primary">
                      3. Doctor&apos;s Prescription
                    </h3>
                    <Button asChild variant="outline" size="sm">
                      <a
                        href={selected.prescriptionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="mr-1.5 size-3.5" />
                        Open Full File
                      </a>
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    File: {selected.prescriptionFileName}
                  </p>
                  {isImageMime(
                    selected.prescriptionMimeType,
                    selected.prescriptionFileName,
                  ) ? (
                    <div className="overflow-hidden rounded-lg border bg-muted/20">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selected.prescriptionUrl}
                        alt={`Prescription uploaded by ${selected.firstName} ${selected.lastName}`}
                        className="max-h-[380px] w-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-4">
                      <FileText className="size-8 shrink-0 text-primary" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {selected.prescriptionFileName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          PDF document — click &quot;Open Full File&quot; to view or
                          download.
                        </p>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </AdminAppShell>
  );
}
