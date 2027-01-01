"use client";

import { useCallback, useEffect, useState } from "react";

import { CustomerReviewForm } from "@/components/admin/cms/customer-review/customer-review-form";
import { CustomerReviewTable } from "@/components/admin/cms/customer-review/customer-review-table";
import { AdminAppShell } from "@/components/layout/admin-app-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { showError, showSuccess } from "@/lib/toast";
import {
  toCustomerReviewPayload,
  validateCustomerReviewForm,
  type CustomerReviewFormErrors,
} from "@/schemas/customer-review-schema";
import {
  createCustomerReview,
  deleteCustomerReview,
  fetchCustomerReviews,
  patchCustomerReview,
  updateCustomerReview,
} from "@/services/api/customer-review";
import { fetchDoctorAccounts } from "@/services/api/doctor-accounts";
import { ApiError } from "@/services/api/errors";
import type {
  CustomerReviewDto,
  CustomerReviewFormValues,
} from "@/types/admin/customer-review";

function createEmptyFormValues(): CustomerReviewFormValues {
  return {
    customerName: "",
    designation: "",
    description: "",
    rating: 5,
    imageUrl: "",
    imagePublicId: "",
    active: true,
    order: "",
    targetType: "LANDING",
    doctorId: "",
    doctorName: "",
  };
}

function dtoToFormValues(review: CustomerReviewDto): CustomerReviewFormValues {
  return {
    customerName: review.customerName,
    designation: review.designation,
    description: review.description,
    rating: review.rating,
    imageUrl: review.imageUrl,
    imagePublicId: review.imagePublicId,
    active: review.active,
    order: String(review.order ?? ""),
    targetType: review.targetType ?? "LANDING",
    doctorId: review.doctorId ?? "",
    doctorName: review.doctorName ?? "",
  };
}

export function CustomerReviewPage() {
  const [reviews, setReviews] = useState<CustomerReviewDto[]>([]);
  const [doctors, setDoctors] = useState<Array<{ id: string; name: string }>>([]);
  const [values, setValues] = useState<CustomerReviewFormValues>(createEmptyFormValues);
  const [errors, setErrors] = useState<CustomerReviewFormErrors>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<CustomerReviewDto | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [reviewData, doctorAccounts] = await Promise.all([
        fetchCustomerReviews(),
        fetchDoctorAccounts("APPROVED").catch(() => []),
      ]);
      setReviews(reviewData);
      setDoctors(
        doctorAccounts.map((doc) => ({
          id: doc.doctorId || doc.cmsProfileId || doc.id,
          name: doc.name,
        })),
      );
    } catch (error) {
      setLoadError(
        error instanceof ApiError ? error.message : "Failed to load customer reviews",
      );
      showError(
        error instanceof ApiError ? error.message : "Failed to load customer reviews",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Intentional data-fetch for the selected site customer reviews.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- customer reviews fetch
    void load();
  }, [load]);

  const resetForm = () => {
    setValues(createEmptyFormValues());
    setEditingId(null);
    setErrors({});
    setShowForm(false);
  };

  const handleAddNew = () => {
    setValues(createEmptyFormValues());
    setEditingId(null);
    setErrors({});
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateCustomerReviewForm(values);
    if (!validation.success) {
      setErrors(validation.errors);
      const firstError = Object.values(validation.errors).find(Boolean);
      if (firstError) showError(firstError);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const payload = toCustomerReviewPayload(validation.data, reviews.length + 1);
      if (editingId) {
        await updateCustomerReview(editingId, payload);
        showSuccess("Customer review updated");
      } else {
        await createCustomerReview(payload);
        showSuccess("Customer review added");
      }
      resetForm();
      await load();
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Failed to save customer review",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (review: CustomerReviewDto) => {
    setEditingId(review.id);
    setValues(dtoToFormValues(review));
    setErrors({});
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (review: CustomerReviewDto) => {
    setIsDeleting(true);
    try {
      await deleteCustomerReview(review.id);
      showSuccess("Customer review deleted");
      if (editingId === review.id) {
        resetForm();
      }
      setPendingDelete(null);
      await load();
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Failed to delete customer review",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleActive = async (review: CustomerReviewDto) => {
    try {
      await patchCustomerReview(review.id, { active: !review.active });
      await load();
    } catch (error) {
      showError(
        error instanceof ApiError
          ? error.message
          : "Failed to update review visibility",
      );
    }
  };

  const handleMove = async (review: CustomerReviewDto, direction: "up" | "down") => {
    const sorted = [...reviews].sort(
      (left, right) => (left.order || 0) - (right.order || 0),
    );
    const index = sorted.findIndex((item) => item.id === review.id);
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (index < 0 || swapIndex < 0 || swapIndex >= sorted.length) return;

    const other = sorted[swapIndex]!;
    try {
      await Promise.all([
        patchCustomerReview(review.id, { order: other.order }),
        patchCustomerReview(other.id, { order: review.order }),
      ]);
      await load();
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Failed to reorder reviews",
      );
    }
  };

  return (
    <AdminAppShell>
      <div className="mx-auto w-full max-w-[1290px] space-y-6">
        {loadError ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load customer reviews</AlertTitle>
            <AlertDescription className="flex items-center justify-between gap-3">
              <span>{loadError}</span>
              <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        <div className="space-y-8">
          {showForm ? (
            <CustomerReviewForm
              values={values}
              errors={errors}
              doctors={doctors}
              isSubmitting={isSubmitting}
              isEditing={Boolean(editingId)}
              editingId={editingId}
              onChange={setValues}
              onSubmit={(event) => void handleSubmit(event)}
              onReset={resetForm}
            />
          ) : null}

          {isLoading ? (
            <div className="h-80 animate-pulse rounded-xl border border-border bg-muted/40" />
          ) : (
            <CustomerReviewTable
              reviews={reviews}
              onAddNew={showForm ? undefined : handleAddNew}
              onEdit={handleEdit}
              onDelete={(review) => setPendingDelete(review)}
              onToggleActive={(review) => void handleToggleActive(review)}
              onMove={(review, direction) => void handleMove(review, direction)}
            />
          )}
        </div>
      </div>

      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setPendingDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete review?</AlertDialogTitle>
            <AlertDialogDescription>
              Delete the review from {pendingDelete?.customerName}? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting}
              onClick={(event) => {
                event.preventDefault();
                if (pendingDelete) {
                  void handleDelete(pendingDelete);
                }
              }}
            >
              {isDeleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminAppShell>
  );
}
