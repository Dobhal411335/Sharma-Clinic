"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FileText,
  Loader2,
  Pill,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { showError, showSuccess } from "@/lib/toast";
import {
  MEDICINE_PRESCRIPTION_ALLOWED_MIME_TYPES,
  MEDICINE_PRESCRIPTION_MAX_BYTES,
  medicineRequestFormSchema,
} from "@/types/medicine-request";

type FieldErrors = Partial<
  Record<
    | "firstName"
    | "lastName"
    | "contactNumber"
    | "email"
    | "contactAddress"
    | "requiredMedicine"
    | "additionalInfo"
    | "prescription",
    string
  >
>;

const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "pdf"]);

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MedicineRequestForm() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [email, setEmail] = useState("");
  const [contactAddress, setContactAddress] = useState("");
  const [requiredMedicine, setRequiredMedicine] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (!prescriptionFile || !prescriptionFile.type.startsWith("image/")) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(prescriptionFile);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [prescriptionFile]);

  function clearError(field: keyof FieldErrors) {
    if (!errors[field]) return;
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validateFile(file: File): string | null {
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const mimeAllowed =
      !file.type ||
      (MEDICINE_PRESCRIPTION_ALLOWED_MIME_TYPES as readonly string[]).includes(
        file.type.toLowerCase(),
      );
    if (!ALLOWED_EXTENSIONS.has(ext) || !mimeAllowed) {
      return "Please upload a JPG, PNG, or PDF file.";
    }
    if (file.size > MEDICINE_PRESCRIPTION_MAX_BYTES) {
      return "File size must be 5 MB or less.";
    }
    return null;
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateFile(file);
    if (validationError) {
      setErrors((prev) => ({ ...prev, prescription: validationError }));
      showError(validationError);
      event.target.value = "";
      return;
    }

    setPrescriptionFile(file);
    clearError("prescription");
  }

  function handleRemoveFile() {
    setPrescriptionFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function resetForm() {
    setFirstName("");
    setLastName("");
    setContactNumber("");
    setEmail("");
    setContactAddress("");
    setRequiredMedicine("");
    setAdditionalInfo("");
    setWebsite("");
    handleRemoveFile();
    setErrors({});
    setSubmittedRef(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const parsed = medicineRequestFormSchema.safeParse({
      firstName,
      lastName,
      contactNumber,
      email,
      contactAddress,
      requiredMedicine,
      additionalInfo,
    });

    const nextErrors: FieldErrors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
    }

    if (!prescriptionFile) {
      nextErrors.prescription = "Please attach a clear image or PDF of your doctor's prescription.";
    } else {
      const fileErr = validateFile(prescriptionFile);
      if (fileErr) nextErrors.prescription = fileErr;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showError("Please check the highlighted fields and try again.");
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("firstName", firstName.trim());
      formData.append("lastName", lastName.trim());
      formData.append("contactNumber", contactNumber.trim());
      formData.append("email", email.trim());
      formData.append("contactAddress", contactAddress.trim());
      formData.append("requiredMedicine", requiredMedicine.trim());
      formData.append("additionalInfo", additionalInfo.trim());
      formData.append("website", website);
      if (prescriptionFile) {
        formData.append("prescription", prescriptionFile);
      }

      const response = await fetch("/api/public/medicine-requests", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json().catch(() => null)) as
        | {
            success?: boolean;
            data?: { id?: string };
            error?: { message?: string } | string;
            message?: string;
          }
        | null;

      if (!response.ok || payload?.success === false) {
        const message =
          (typeof payload?.error === "object" && payload.error?.message) ||
          (typeof payload?.error === "string" && payload.error) ||
          payload?.message ||
          "Could not submit your medicine request.";
        throw new Error(message);
      }

      setSubmittedRef(payload?.data?.id ?? "submitted");
      showSuccess("Medicine request submitted successfully.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not submit your medicine request. Please try again.";
      showError(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedRef) {
    return (
      <Card className="border-border bg-surface shadow-sm">
        <CardContent className="flex flex-col items-center px-6 py-12 text-center sm:px-10">
          <div className="flex size-14 items-center justify-center rounded-full bg-soft-mint text-primary">
            <CheckCircle2 className="size-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-title text-2xl font-semibold text-primary sm:text-3xl">
            Request Received
          </h1>
          <p className="mt-2 max-w-md font-body text-sm leading-relaxed text-on-surface-muted sm:text-base">
            Thank you for submitting your medicine requirement. Our support team will
            review your prescription and contact you shortly with the next steps.
          </p>
          {submittedRef !== "submitted" ? (
            <p className="mt-4 rounded-md border border-border bg-warm-cream px-3 py-1.5 font-mono text-xs text-primary">
              Reference ID: {submittedRef}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" variant="outline" onClick={resetForm}>
              Submit Another Request
            </Button>
            <Button asChild className="bg-primary text-on-primary hover:bg-primary-hover">
              <Link href="/">Back to Home</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center sm:text-left">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-soft-mint px-3 py-1 text-xs font-semibold text-primary">
          <Pill className="size-3.5 text-secondary" aria-hidden="true" />
          <span>Medicine Support</span>
        </div>
        <h1 className="mt-3 font-title text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
          Medicine Requirement &amp; Support Request
        </h1>
        <p className="mt-2 font-body text-sm leading-relaxed text-on-surface-muted sm:text-base">
          Submit your medicine requirements and our support team will assist you with the
          next steps.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Honeypot field */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        {/* 1. Personal Information */}
        <Card className="border-border bg-surface shadow-sm">
          <CardHeader className="border-b border-border/70 pb-4">
            <CardTitle className="font-title text-lg font-semibold text-primary">
              1. Personal Information
            </CardTitle>
            <CardDescription className="text-on-surface-muted">
              Provide accurate contact details so our team can reach you quickly.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-5 pt-6 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="firstName" className="text-primary">
                First Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  clearError("firstName");
                }}
                placeholder="Enter first name"
                className="rounded-lg bg-background"
                aria-invalid={Boolean(errors.firstName)}
                required
              />
              <p className="text-xs text-on-surface-muted">
                Please enter your legal or preferred first name.
              </p>
              {errors.firstName ? (
                <p className="text-xs font-medium text-destructive">{errors.firstName}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lastName" className="text-primary">
                Last Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  clearError("lastName");
                }}
                placeholder="Enter last name"
                className="rounded-lg bg-background"
                aria-invalid={Boolean(errors.lastName)}
                required
              />
              <p className="text-xs text-on-surface-muted">
                Enter your family name or surname.
              </p>
              {errors.lastName ? (
                <p className="text-xs font-medium text-destructive">{errors.lastName}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contactNumber" className="text-primary">
                Contact Number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="contactNumber"
                type="tel"
                value={contactNumber}
                onChange={(e) => {
                  setContactNumber(e.target.value);
                  clearError("contactNumber");
                }}
                placeholder="+91 98765 43210"
                className="rounded-lg bg-background"
                aria-invalid={Boolean(errors.contactNumber)}
                required
              />
              <p className="text-xs text-on-surface-muted">
                Provide an active number so our team can contact you.
              </p>
              {errors.contactNumber ? (
                <p className="text-xs font-medium text-destructive">
                  {errors.contactNumber}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-primary">
                Email Address <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError("email");
                }}
                placeholder="you@example.com"
                className="rounded-lg bg-background"
                aria-invalid={Boolean(errors.email)}
                required
              />
              <p className="text-xs text-on-surface-muted">
                We may use this email to send your request updates.
              </p>
              {errors.email ? (
                <p className="text-xs font-medium text-destructive">{errors.email}</p>
              ) : null}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="contactAddress" className="text-primary">
                Contact Address <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="contactAddress"
                value={contactAddress}
                onChange={(e) => {
                  setContactAddress(e.target.value);
                  clearError("contactAddress");
                }}
                placeholder="House number, street, city and PIN code"
                rows={3}
                className="rounded-lg bg-background"
                aria-invalid={Boolean(errors.contactAddress)}
                required
              />
              <p className="text-xs text-on-surface-muted">
                Include your house number, street, city and PIN code.
              </p>
              {errors.contactAddress ? (
                <p className="text-xs font-medium text-destructive">
                  {errors.contactAddress}
                </p>
              ) : null}
            </div>
          </CardContent>
        </Card>

        {/* 2. Medicine Requirement */}
        <Card className="border-border bg-surface shadow-sm">
          <CardHeader className="border-b border-border/70 pb-4">
            <CardTitle className="font-title text-lg font-semibold text-primary">
              2. Medicine Requirement
            </CardTitle>
            <CardDescription className="text-on-surface-muted">
              Let us know which medicines you need and any helpful notes.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 pt-6">
            <div className="space-y-1.5">
              <Label htmlFor="requiredMedicine" className="text-primary">
                Required Medicine <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="requiredMedicine"
                value={requiredMedicine}
                onChange={(e) => {
                  setRequiredMedicine(e.target.value);
                  clearError("requiredMedicine");
                }}
                placeholder="Example: Paracetamol 500mg — 2 strips, Amoxicillin 250mg — 1 strip"
                rows={4}
                className="rounded-lg bg-background"
                aria-invalid={Boolean(errors.requiredMedicine)}
                required
              />
              <p className="text-xs text-on-surface-muted">
                Mention the medicine name, strength, quantity and any relevant details.
              </p>
              {errors.requiredMedicine ? (
                <p className="text-xs font-medium text-destructive">
                  {errors.requiredMedicine}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="additionalInfo" className="text-primary">
                Additional Information
              </Label>
              <Textarea
                id="additionalInfo"
                value={additionalInfo}
                onChange={(e) => {
                  setAdditionalInfo(e.target.value);
                  clearError("additionalInfo");
                }}
                placeholder="Preferred brand, urgency, delivery timing, or allergies (optional)"
                rows={3}
                className="rounded-lg bg-background"
              />
              <p className="text-xs text-on-surface-muted">
                Share any other information that may help us process your request.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 3. Upload Doctor's Prescription */}
        <Card className="border-border bg-surface shadow-sm">
          <CardHeader className="border-b border-border/70 pb-4">
            <CardTitle className="font-title text-lg font-semibold text-primary">
              3. Upload Doctor&apos;s Prescription
            </CardTitle>
            <CardDescription className="text-on-surface-muted">
              Upload Medical Prescription — attach a clear image or PDF of your
              doctor&apos;s prescription.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <input
              ref={fileInputRef}
              id="prescription"
              type="file"
              accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
              onChange={handleFileChange}
              className="sr-only"
            />

            {!prescriptionFile ? (
              <label
                htmlFor="prescription"
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-9 text-center transition-colors hover:border-primary hover:bg-soft-mint/40 ${
                  errors.prescription
                    ? "border-destructive bg-destructive/5"
                    : "border-border bg-background"
                }`}
              >
                <div className="flex size-12 items-center justify-center rounded-full bg-soft-mint text-primary">
                  <Upload className="size-5" aria-hidden="true" />
                </div>
                <span className="mt-3 font-label text-sm font-semibold text-primary">
                  Upload Prescription
                </span>
                <span className="mt-1 text-xs text-on-surface-muted">
                  Accepted formats: JPG, PNG, PDF (max 5 MB)
                </span>
              </label>
            ) : (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-warm-cream/60 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  {previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt="Prescription preview"
                      className="size-14 shrink-0 rounded-lg border border-border object-cover"
                    />
                  ) : (
                    <div className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-border bg-soft-mint text-primary">
                      <FileText className="size-6" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-label text-sm font-semibold text-primary">
                      {prescriptionFile.name}
                    </p>
                    <p className="text-xs text-on-surface-muted">
                      {formatBytes(prescriptionFile.size)}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handleRemoveFile}
                  aria-label="Remove prescription"
                  className="shrink-0 text-on-surface-muted hover:text-destructive"
                >
                  <X className="size-4" />
                </Button>
              </div>
            )}

            {errors.prescription ? (
              <p className="text-xs font-medium text-destructive">
                {errors.prescription}
              </p>
            ) : null}

            <div className="flex items-start gap-2.5 rounded-lg border border-border/70 bg-soft-mint/40 px-3.5 py-2.5 text-xs text-on-surface-muted">
              <ShieldCheck
                className="mt-0.5 size-4 shrink-0 text-secondary"
                aria-hidden="true"
              />
              <p>
                Your prescription and personal details are handled securely and accessed
                only by authorized support staff.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex flex-col items-center gap-2 pt-2">
          <Button
            type="submit"
            disabled={submitting}
            className="h-11 w-full rounded-lg bg-primary px-8 font-label text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-hover sm:w-auto sm:min-w-[260px]"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                Submitting Request...
              </>
            ) : (
              "Submit Medicine Request"
            )}
          </Button>
          <p className="text-center text-xs text-on-surface-muted">
            Our team will review your request and contact you for assistance.
          </p>
        </div>
      </form>
    </div>
  );
}
