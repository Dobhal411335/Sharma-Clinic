"use client";

import { useRef, useState } from "react";
import { ImageIcon, LayoutTemplate, Link2, Trash2, UploadCloud } from "lucide-react";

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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { showError, showSuccess } from "@/lib/toast";
import type { OurServiceFormErrors } from "@/schemas/our-services-schema";
import { ApiError } from "@/services/api/errors";
import { uploadOurServiceImage } from "@/services/api/our-services";
import type { OurServiceFormValues } from "@/types/our-services";

type OurServicesFormProps = {
  values: OurServiceFormValues;
  errors: OurServiceFormErrors;
  isSubmitting: boolean;
  isEditing: boolean;
  onChange: (values: OurServiceFormValues) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
};

export function OurServicesForm({
  values,
  errors,
  isSubmitting,
  isEditing,
  onChange,
  onSubmit,
  onReset,
}: OurServicesFormProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploaded = await uploadOurServiceImage(file);
      onChange({
        ...values,
        imageUrl: uploaded.url,
        imagePublicId: uploaded.publicId,
      });
      showSuccess("Image uploaded successfully");
    } catch (error) {
      showError(error instanceof ApiError ? error.message : "Image upload failed");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <Card className="overflow-hidden border-border bg-card shadow-sm">
      <CardHeader className="border-b border-border/70 pb-5">
        <div className="flex items-center gap-2">
          <LayoutTemplate className="h-5 w-5 text-muted-foreground" />
          <CardTitle className="text-lg font-semibold">
            {isEditing ? "Edit Service Card" : "Add New Service Card"}
          </CardTitle>
        </div>
        <CardDescription>
          Upload a service image, preview it, and set the title, sub description, and Read More URL.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6">
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Image upload + preview section */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold">
                Service Image &amp; Preview <span className="text-destructive">*</span>
              </Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => void handleUpload(event)}
              />

              {!values.imageUrl ? (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-64 w-full flex-col items-center justify-center gap-3 rounded-[14px] border-2 border-dashed border-border bg-muted/30 transition-colors hover:bg-muted/50 disabled:cursor-not-allowed"
                >
                  {uploading ? (
                    <>
                      <div className="size-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                      <p className="text-sm font-medium text-muted-foreground">Uploading...</p>
                    </>
                  ) : (
                    <>
                      <div className="flex size-12 items-center justify-center rounded-full bg-background shadow-sm">
                        <UploadCloud className="size-5 text-primary" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium">Click to upload service image</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          JPG, PNG, or WebP recommended
                        </p>
                      </div>
                    </>
                  )}
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="relative h-64 w-full overflow-hidden rounded-[14px] border border-border bg-muted/20">
                    {/* eslint-disable-next-line @next/next/no-img-element -- remote uploaded image preview */}
                    <img
                      src={values.imageUrl}
                      alt={values.title || "Service preview"}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="gap-2"
                    >
                      <ImageIcon className="size-4" />
                      {uploading ? "Uploading..." : "Change Image"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="gap-2 text-destructive hover:text-destructive"
                      onClick={() => onChange({ ...values, imageUrl: "", imagePublicId: "" })}
                    >
                      <Trash2 className="size-4" />
                      Remove
                    </Button>
                  </div>
                </div>
              )}

              {errors.imageUrl ? (
                <p className="text-xs font-medium text-destructive">{errors.imageUrl}</p>
              ) : null}
            </div>

            {/* Form fields */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="service-title" className="text-sm font-semibold">
                  Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="service-title"
                  value={values.title}
                  onChange={(event) => onChange({ ...values, title: event.target.value })}
                  placeholder="Enter Title"
                />
                {errors.title ? (
                  <p className="text-xs font-medium text-destructive">{errors.title}</p>
                  ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="service-description" className="text-sm font-semibold">
                  Sub Description <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="service-description"
                  rows={4}
                  value={values.description}
                  onChange={(event) => onChange({ ...values, description: event.target.value })}
                  placeholder="Brief description of this service..."
                />
                {errors.description ? (
                  <p className="text-xs font-medium text-destructive">{errors.description}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="service-button-url" className="text-sm font-semibold">
                  Read More Button URL <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <Link2 className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="service-button-url"
                    className="pl-9"
                    value={values.buttonUrl}
                    onChange={(event) => onChange({ ...values, buttonUrl: event.target.value })}
                    placeholder="/services or https://..."
                  />
                </div>
                {errors.buttonUrl ? (
                  <p className="text-xs font-medium text-destructive">{errors.buttonUrl}</p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="service-order" className="text-sm font-semibold">
                    Display Order
                  </Label>
                  <Input
                    id="service-order"
                    type="number"
                    min={0}
                    value={values.order}
                    onChange={(event) => onChange({ ...values, order: event.target.value })}
                    placeholder="0"
                  />
                  {errors.order ? (
                    <p className="text-xs font-medium text-destructive">{errors.order}</p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3 sm:mt-6">
                  <div>
                    <p className="text-sm font-medium">Active</p>
                    <p className="text-xs text-muted-foreground">Show on landing page</p>
                  </div>
                  <Switch
                    checked={values.active}
                    onCheckedChange={(checked) => onChange({ ...values, active: checked })}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border/70 pt-4">
            {isEditing ? (
              <Button type="button" variant="outline" onClick={onReset} disabled={isSubmitting}>
                Cancel Edit
              </Button>
            ) : (
              <Button type="button" variant="ghost" onClick={onReset} disabled={isSubmitting}>
                Reset
              </Button>
            )}
            <Button type="submit" disabled={isSubmitting || uploading}>
              {isSubmitting
                ? isEditing
                  ? "Updating..."
                  : "Saving..."
                : isEditing
                  ? "Update Service Card"
                  : "Save Service Card"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
