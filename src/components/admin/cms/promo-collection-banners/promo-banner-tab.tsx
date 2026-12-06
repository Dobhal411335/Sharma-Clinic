"use client";

import { useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";

import {
  createEmptyPromoItem,
  moveItem,
} from "@/components/admin/cms/promo-collection-banners/promo-collection-form-utils";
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
import { showError, showSuccess } from "@/lib/toast";
import type { PromoBannerFormErrors } from "@/schemas/promo-collection-banners-schema";
import { uploadMedia } from "@/services/api/admin-fetch";
import { ApiError } from "@/services/api/errors";
import type {
  PromoBannerFormValues,
  PromoBannerItemFormValues,
} from "@/types/admin/promo-collection-banners";

type PromoBannerTabProps = {
  values: PromoBannerFormValues;
  errors: PromoBannerFormErrors;
  onChange: (next: PromoBannerFormValues) => void;
  formId?: string;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
};

function updateItem(
  values: PromoBannerFormValues,
  index: number,
  patch: Partial<PromoBannerItemFormValues>,
): PromoBannerFormValues {
  return {
    ...values,
    items: values.items.map((item, i) =>
      i === index ? { ...item, ...patch } : item,
    ),
  };
}

export function PromoBannerTab({
  values,
  errors,
  onChange,
  formId = "promo-banner-form",
  onSubmit,
}: PromoBannerTabProps) {
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleImageUpload = async (
    index: number,
    clientKey: string,
    file: File | undefined,
  ) => {
    if (!file) return;
    setUploadingKey(clientKey);
    try {
      const uploaded = await uploadMedia(file, "single-image");
      onChange(
        updateItem(values, index, {
          image: { url: uploaded.url, publicId: uploaded.publicId },
        }),
      );
      showSuccess("Background image uploaded");
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Failed to upload image",
      );
    } finally {
      setUploadingKey(null);
    }
  };

  return (
    <form id={formId} onSubmit={onSubmit} className="space-y-6">
      <Card className="overflow-hidden border-border bg-card shadow-sm">
        <CardHeader className="border-b border-border/70 pb-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg font-semibold">
                Promo banner row
              </CardTitle>
              <CardDescription className="mt-1">
                Color-led tiles with mini heading, description, heading, and CTA.
                Storefront shows three at a time.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 gap-2"
              onClick={() =>
                onChange({
                  ...values,
                  items: [...values.items, createEmptyPromoItem()],
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add new banner
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          {errors.items ? (
            <p className="text-xs text-destructive">{errors.items}</p>
          ) : null}
          {values.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No promo banners yet. Add headings, descriptions, and an optional
              CTA for the home carousel.
            </p>
          ) : null}

          {values.items.map((item, index) => (
            <div
              key={item.clientKey}
              className="space-y-4 rounded-xl border border-border bg-muted/20 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-foreground">
                  Banner {index + 1}
                </p>
                <div className="flex items-center gap-1">
                  <div className="mr-2 flex items-center gap-2">
                    <Switch
                      checked={item.active}
                      onCheckedChange={(checked) =>
                        onChange(updateItem(values, index, { active: checked }))
                      }
                    />
                    <span className="text-xs text-muted-foreground">Active</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={index === 0}
                    onClick={() =>
                      onChange({
                        ...values,
                        items: moveItem(values.items, index, "up"),
                      })
                    }
                    aria-label="Move banner up"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={index === values.items.length - 1}
                    onClick={() =>
                      onChange({
                        ...values,
                        items: moveItem(values.items, index, "down"),
                      })
                    }
                    aria-label="Move banner down"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      onChange({
                        ...values,
                        items: values.items.filter((_, i) => i !== index),
                      })
                    }
                    aria-label="Remove banner"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
                {/* Background image upload & preview */}
                <div className="space-y-2.5">
                  <Label>Background image &amp; preview</Label>
                  <input
                    ref={(node) => {
                      fileInputRefs.current[item.clientKey] = node;
                    }}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => {
                      void handleImageUpload(
                        index,
                        item.clientKey,
                        event.target.files?.[0],
                      );
                      event.target.value = "";
                    }}
                  />
                  {item.image.url ? (
                    <div className="overflow-hidden rounded-lg border border-border bg-background">
                      {/* eslint-disable-next-line @next/next/no-img-element -- remote uploaded promo image */}
                      <img
                        src={item.image.url}
                        alt={item.heading || `Banner ${index + 1} preview`}
                        className="h-44 w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-44 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-background/60 text-muted-foreground">
                      <ImagePlus className="size-6" />
                      <span className="text-xs">No image uploaded</span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploadingKey === item.clientKey}
                      onClick={() =>
                        fileInputRefs.current[item.clientKey]?.click()
                      }
                    >
                      <Upload className="mr-2 size-4" />
                      {uploadingKey === item.clientKey
                        ? "Uploading..."
                        : item.image.url
                          ? "Change image"
                          : "Upload image"}
                    </Button>
                    {item.image.url ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() =>
                          onChange(
                            updateItem(values, index, {
                              image: { url: "", publicId: "" },
                            }),
                          )
                        }
                      >
                        Remove
                      </Button>
                    ) : null}
                  </div>
                </div>

                <div className="grid gap-4 self-start">
                  <div className="grid gap-2">
                    <Label htmlFor={`promo-mini-heading-${index}`}>
                      Mini heading
                    </Label>
                    <Input
                      id={`promo-mini-heading-${index}`}
                      value={item.miniHeading}
                      onChange={(event) =>
                        onChange(
                          updateItem(values, index, {
                            miniHeading: event.target.value,
                          }),
                        )
                      }
                      placeholder="e.g. New arrival"
                      className="h-11"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`promo-heading-${index}`}>Heading</Label>
                    <Input
                      id={`promo-heading-${index}`}
                      value={item.heading}
                      onChange={(event) =>
                        onChange(
                          updateItem(values, index, {
                            heading: event.target.value,
                          }),
                        )
                      }
                      placeholder="e.g. Barrier essentials"
                      className="h-11"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`promo-description-${index}`}>Description</Label>
                    <Input
                      id={`promo-description-${index}`}
                      value={item.description}
                      onChange={(event) =>
                        onChange(
                          updateItem(values, index, {
                            description: event.target.value,
                          }),
                        )
                      }
                      placeholder="e.g. Gentle dermatological daily care tuned to natural skin pH."
                      className="h-11"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor={`promo-button-label-${index}`}>
                        Button label
                      </Label>
                      <Input
                        id={`promo-button-label-${index}`}
                        value={item.buttonLabel}
                        onChange={(event) =>
                          onChange(
                            updateItem(values, index, {
                              buttonLabel: event.target.value,
                            }),
                          )
                        }
                        placeholder="e.g. Shop now"
                        className="h-11"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor={`promo-url-${index}`}>Button URL</Label>
                      <Input
                        id={`promo-url-${index}`}
                        value={item.buttonUrl}
                        onChange={(event) =>
                          onChange(
                            updateItem(values, index, {
                              buttonUrl: event.target.value,
                            }),
                          )
                        }
                        placeholder="/category/serums or https://…"
                        className="h-11"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </form>
  );
}
