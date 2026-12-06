"use client";

import { useCallback, useEffect, useState } from "react";

import { MarqueeBannerForm } from "@/components/admin/cms/marquee-banner/marquee-banner-form";
import { MarqueeBannerTable } from "@/components/admin/cms/marquee-banner/marquee-banner-table";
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
  toMarqueeBannerPayload,
  validateMarqueeBannerForm,
  type MarqueeBannerFormErrors,
} from "@/schemas/marquee-banner-schema";
import { ApiError } from "@/services/api/errors";
import {
  createMarqueeItem,
  deleteMarqueeItem,
  fetchMarqueeItems,
  patchMarqueeItem,
  updateMarqueeItem,
} from "@/services/api/marquee-banner";
import type {
  MarqueeBannerFormValues,
  MarqueeBannerItem,
} from "@/types/marquee-banner";

function createEmptyFormValues(): MarqueeBannerFormValues {
  return {
    name: "",
    url: "",
    active: true,
    order: "0",
  };
}

function itemToFormValues(item: MarqueeBannerItem): MarqueeBannerFormValues {
  return {
    name: item.name ?? "",
    url: item.url ?? "",
    active: item.active ?? true,
    order: String(item.order ?? 0),
  };
}

export function MarqueeBannerAdminPage() {
  const [items, setItems] = useState<MarqueeBannerItem[]>([]);
  const [values, setValues] = useState<MarqueeBannerFormValues>(createEmptyFormValues);
  const [errors, setErrors] = useState<MarqueeBannerFormErrors>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<MarqueeBannerItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchMarqueeItems();
      setItems(data);
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Failed to load marquee items";
      setLoadError(message);
      showError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const resetForm = () => {
    setValues(createEmptyFormValues());
    setEditingId(null);
    setErrors({});
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateMarqueeBannerForm(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const payload = toMarqueeBannerPayload(values);
      if (editingId) {
        const updated = await updateMarqueeItem(editingId, payload);
        setItems((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
        showSuccess("Marquee item updated");
      } else {
        const created = await createMarqueeItem(payload);
        setItems((prev) => [...prev, created]);
        showSuccess("Marquee item created");
      }
      resetForm();
    } catch (error) {
      showError(error instanceof ApiError ? error.message : "Failed to save marquee item");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (item: MarqueeBannerItem) => {
    setEditingId(item.id);
    setValues(itemToFormValues(item));
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleActive = async (item: MarqueeBannerItem) => {
    try {
      const updated = await patchMarqueeItem(item.id, { active: !item.active });
      setItems((prev) => prev.map((row) => (row.id === item.id ? updated : row)));
      showSuccess(updated.active ? "Marquee item activated" : "Marquee item hidden");
    } catch (error) {
      showError(error instanceof ApiError ? error.message : "Failed to update status");
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteMarqueeItem(pendingDelete.id);
      setItems((prev) => prev.filter((item) => item.id !== pendingDelete.id));
      if (editingId === pendingDelete.id) {
        resetForm();
      }
      showSuccess("Marquee item deleted");
      setPendingDelete(null);
    } catch (error) {
      showError(error instanceof ApiError ? error.message : "Failed to delete marquee item");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AdminAppShell>
      <div className="space-y-6">
          {loadError ? (
          <Alert variant="destructive">
            <AlertTitle>Unable to load marquee items</AlertTitle>
            <AlertDescription className="flex items-center justify-between gap-4">
              <span>{loadError}</span>
              <Button variant="outline" size="sm" onClick={() => void load()}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        <MarqueeBannerForm
          values={values}
          errors={errors}
          isSubmitting={isSubmitting}
          isEditing={Boolean(editingId)}
          onChange={setValues}
          onSubmit={(event) => void handleSubmit(event)}
          onReset={resetForm}
        />

        {isLoading ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            Loading marquee items...
          </div>
        ) : (
          <MarqueeBannerTable
            items={items}
            onEdit={handleEdit}
            onDelete={(item) => setPendingDelete(item)}
            onToggleActive={(item) => void handleToggleActive(item)}
          />
        )}
      </div>

      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setPendingDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete marquee item?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {pendingDelete?.name}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void handleConfirmDelete()}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminAppShell>
  );
}
