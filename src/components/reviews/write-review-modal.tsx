"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";

import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import { showError } from "@/lib/toast";
import { cn } from "@/lib/utils";
import {
  submitPublicReview,
  uploadPublicReviewImage,
} from "@/services/api/customer-review";
import type { ReviewTargetType } from "@/types/customer-reviews";

export type ReviewDoctorOption = {
  id: string;
  name: string;
};

type WriteReviewModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Doctors selectable when writing a review from the landing page. */
  doctors?: ReviewDoctorOption[];
  /** When set, locks the review target to this doctor (doctor details page). */
  lockedDoctor?: ReviewDoctorOption;
};

export const WRITE_REVIEW_HASH = "#write-review";

/** Sync `#write-review` hash in URL without scrolling the page. */
export function setWriteReviewHash(visible: boolean) {
  if (typeof window === "undefined") return;
  const { pathname, search, hash } = window.location;
  if (visible && hash !== WRITE_REVIEW_HASH) {
    window.history.replaceState(null, "", `${pathname}${search}${WRITE_REVIEW_HASH}`);
  } else if (!visible && hash === WRITE_REVIEW_HASH) {
    window.history.replaceState(null, "", `${pathname}${search}`);
  }
}

export function WriteReviewModal({
  open,
  onOpenChange,
  doctors = [],
  lockedDoctor,
}: WriteReviewModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [targetType, setTargetType] = useState<ReviewTargetType>(
    lockedDoctor ? "DOCTOR" : "LANDING",
  );
  const [doctorId, setDoctorId] = useState(lockedDoctor?.id ?? "");
  const [customerName, setCustomerName] = useState("");
  const [designation, setDesignation] = useState("");
  const [rating, setRating] = useState(5);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imagePublicId, setImagePublicId] = useState("");
  const [website, setWebsite] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTargetType(lockedDoctor ? "DOCTOR" : "LANDING");
      setDoctorId(lockedDoctor?.id ?? "");
      setSubmitted(false);
      setFormError(null);
    }
  }, [open, lockedDoctor]);

  const resetForm = () => {
    setTargetType(lockedDoctor ? "DOCTOR" : "LANDING");
    setDoctorId(lockedDoctor?.id ?? "");
    setCustomerName("");
    setDesignation("");
    setRating(5);
    setDescription("");
    setImageUrl("");
    setImagePublicId("");
    setWebsite("");
    setFormError(null);
  };

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSubmitted(false);
      setFormError(null);
    }
    onOpenChange(nextOpen);
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploaded = await uploadPublicReviewImage(file);
      setImageUrl(uploaded.url);
      setImagePublicId(uploaded.publicId);
    } catch (error) {
      showError(
        error instanceof Error ? error.message : "Could not upload image.",
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!customerName.trim()) {
      setFormError("Please enter your name.");
      return;
    }
    if (targetType === "DOCTOR" && !doctorId.trim()) {
      setFormError("Please select a doctor.");
      return;
    }
    if (description.trim().length < 5) {
      setFormError("Please share a short review (at least 5 characters).");
      return;
    }

    setSubmitting(true);
    try {
      await submitPublicReview({
        customerName: customerName.trim(),
        designation: designation.trim(),
        description: description.trim(),
        rating,
        imageUrl,
        imagePublicId,
        targetType: lockedDoctor ? "DOCTOR" : targetType,
        doctorId: lockedDoctor ? lockedDoctor.id : targetType === "DOCTOR" ? doctorId : "",
        website,
      });
      setSubmitted(true);
      resetForm();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Could not submit review.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {submitted ? (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-soft-mint text-primary">
              <CheckCircle2 className="size-8" aria-hidden />
            </span>
            <DialogHeader className="items-center text-center">
              <DialogTitle>Thank you for your review!</DialogTitle>
              <DialogDescription className="max-w-sm">
                Your feedback has been submitted and will appear on the website
                after approval by our team.
              </DialogDescription>
            </DialogHeader>
            <Button type="button" onClick={() => handleClose(false)}>
              Close
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Write a Review</DialogTitle>
              <DialogDescription>
                {lockedDoctor
                  ? `Share your experience with ${lockedDoctor.name}. Reviews appear after admin approval.`
                  : "Share your experience with Sharma Clinic or a specific doctor. Reviews appear after admin approval."}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4 pt-2">
              {/* Honeypot field for bots */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              {/* Review Target */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold">Review For</Label>
                {lockedDoctor ? (
                  <div className="rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-sm font-medium text-foreground">
                    {lockedDoctor.name}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTargetType("LANDING");
                          setDoctorId("");
                        }}
                        className={cn(
                          "rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                          targetType === "LANDING"
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-background text-muted-foreground hover:bg-muted/40",
                        )}
                      >
                        Clinic / Website
                      </button>
                      <button
                        type="button"
                        onClick={() => setTargetType("DOCTOR")}
                        className={cn(
                          "rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                          targetType === "DOCTOR"
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-background text-muted-foreground hover:bg-muted/40",
                        )}
                      >
                        Specific Doctor
                      </button>
                    </div>

                    {targetType === "DOCTOR" ? (
                      <Select value={doctorId} onValueChange={setDoctorId}>
                        <SelectTrigger className="w-full data-[size=default]:h-10">
                          <SelectValue placeholder="Select a doctor" />
                        </SelectTrigger>
                        <SelectContent position="popper">
                          {doctors.map((doc) => (
                            <SelectItem key={doc.id} value={doc.id}>
                              {doc.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : null}
                  </div>
                )}
              </div>

              {/* Optional Photo Upload */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold">
                  Your Photo <span className="font-normal text-muted-foreground">(optional)</span>
                </Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(event) => void handleUpload(event)}
                />
                {!imageUrl ? (
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/25 px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-muted/45 disabled:cursor-not-allowed"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="size-4 animate-spin" aria-hidden />
                        Uploading photo…
                      </>
                    ) : (
                      <>
                        <UploadCloud className="size-4 text-primary" aria-hidden />
                        Upload photo (JPG, PNG, WebP · max 5 MB)
                      </>
                    )}
                  </button>
                ) : (
                  <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/20 p-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary preview */}
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="size-12 rounded-full border border-border object-cover"
                    />
                    <span className="flex-1 truncate text-xs text-muted-foreground">
                      Photo uploaded
                    </span>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      className="text-destructive"
                      aria-label="Remove photo"
                      onClick={() => {
                        setImageUrl("");
                        setImagePublicId("");
                      }}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="review-customer-name" className="text-sm font-semibold">
                    Your Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="review-customer-name"
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    placeholder="e.g., Priya Sharma"
                    className="h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="review-designation" className="text-sm font-semibold">
                    Designation / City{" "}
                    <span className="font-normal text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="review-designation"
                    value={designation}
                    onChange={(event) => setDesignation(event.target.value)}
                    placeholder="e.g., Patient · New Delhi"
                    className="h-10"
                  />
                </div>
              </div>

              {/* Rating */}
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">
                  Rating <span className="text-destructive">*</span>
                </Label>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, index) => {
                    const value = index + 1;
                    const selected = rating >= value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        className="rounded p-1 transition-colors hover:bg-muted"
                        aria-label={`Rate ${value} out of 5 stars`}
                      >
                        <Star
                          className={cn(
                            "size-6",
                            selected
                              ? "fill-secondary text-secondary"
                              : "text-muted-foreground/40",
                          )}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 text-xs font-medium text-muted-foreground">
                    {rating} / 5
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label htmlFor="review-description" className="text-sm font-semibold">
                  Your Review <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="review-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Tell others about your consultation or experience…"
                  rows={4}
                />
              </div>

              {formError ? (
                <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {formError}
                </p>
              ) : null}

              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleClose(false)}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting || uploading}>
                  {submitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                      Submitting…
                    </>
                  ) : (
                    "Submit Review"
                  )}
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
