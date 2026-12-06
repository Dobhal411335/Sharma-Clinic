"use client";

import { useCallback, useEffect, useState } from "react";

import { OurServicesForm } from "@/components/admin/cms/our-services/our-services-form";
import { OurServicesTable } from "@/components/admin/cms/our-services/our-services-table";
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
  toOurServicePayload,
  validateOurServiceForm,
  type OurServiceFormErrors,
} from "@/schemas/our-services-schema";
import { ApiError } from "@/services/api/errors";
import {
  createOurService,
  deleteOurService,
  fetchOurServices,
  patchOurService,
  updateOurService,
} from "@/services/api/our-services";
import type { OurServiceFormValues, OurServiceItem } from "@/types/our-services";

function createEmptyFormValues(): OurServiceFormValues {
  return {
    title: "",
    description: "",
    buttonUrl: "",
    imageUrl: "",
    imagePublicId: "",
    active: true,
    order: "0",
  };
}

function itemToFormValues(item: OurServiceItem): OurServiceFormValues {
  return {
    title: item.title ?? "",
    description: item.description ?? "",
    buttonUrl: item.buttonUrl ?? "",
    imageUrl: item.imageUrl ?? "",
    imagePublicId: item.imagePublicId ?? "",
    active: item.active ?? true,
    order: String(item.order ?? 0),
  };
}

export function OurServicesAdminPage() {
  const [items, setItems] = useState<OurServiceItem[]>([]);
  const [values, setValues] = useState<OurServiceFormValues>(createEmptyFormValues);
  const [errors, setErrors] = useState<OurServiceFormErrors>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<OurServiceItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchOurServices();
      setItems(data);
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Failed to load service cards";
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
    const validation = validateOurServiceForm(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const payload = toOurServicePayload(values);
      if (editingId) {
        const updated = await updateOurService(editingId, payload);
        setItems((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
        showSuccess("Service card updated");
      } else {
        const created = await createOurService(payload);
        setItems((prev) => [...prev, created]);
        showSuccess("Service card created");
      }
      resetForm();
    } catch (error) {
      showError(error instanceof ApiError ? error.message : "Failed to save service card");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (item: OurServiceItem) => {
    setEditingId(item.id);
    setValues(itemToFormValues(item));
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleActive = async (item: OurServiceItem) => {
    try {
      const updated = await patchOurService(item.id, { active: !item.active });
      setItems((prev) => prev.map((row) => (row.id === item.id ? updated : row)));
      showSuccess(updated.active ? "Service card activated" : "Service card hidden");
    } catch (error) {
      showError(error instanceof ApiError ? error.message : "Failed to update status");
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteOurService(pendingDelete.id);
      setItems((prev) => prev.filter((item) => item.id !== pendingDelete.id));
      if (editingId === pendingDelete.id) {
        resetForm();
      }
      showSuccess("Service card deleted");
      setPendingDelete(null);
    } catch (error) {
      showError(error instanceof ApiError ? error.message : "Failed to delete service card");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AdminAppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Our Services
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create and manage the service cards displayed in the landing page grid.
          </p>
        </div>
        {loadError ? (
          <Alert variant="destructive">
            <AlertTitle>Unable to load service cards</AlertTitle>
            <AlertDescription className="flex items-center justify-between gap-4">
              <span>{loadError}</span>
              <Button variant="outline" size="sm" onClick={() => void load()}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        <OurServicesForm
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
            Loading service cards...
          </div>
        ) : (
          <OurServicesTable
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
            <AlertDialogTitle>Delete service card?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {pendingDelete?.title}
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
