"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AppWindow, Save } from "lucide-react";

import { RichTextEditor } from "@/components/admin/cms/editor/rich-text-editor";
import { AdminAppShell } from "@/components/layout/admin-app-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { showError, showSuccess } from "@/lib/toast";
import { uploadMedia } from "@/services/api/admin-fetch";
import {
  fetchCornerPopupConfig,
  upsertCornerPopupConfig,
} from "@/services/api/corner-popup";
import { ApiError } from "@/services/api/errors";
import type { CornerPopupFormValues } from "@/types/admin/corner-popup";

const EMPTY_VALUES: CornerPopupFormValues = {
  active: true,
  title: "",
  description: "",
  bodyHtml: "",
  footerTitle: "",
  buttonLabel: "",
  buttonUrl: "",
};

export function CornerPopupAdminPage() {
  const [values, setValues] = useState<CornerPopupFormValues>(EMPTY_VALUES);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const dto = await fetchCornerPopupConfig();
      setValues({
        active: Boolean(dto.active),
        title: dto.title ?? "",
        description: dto.description ?? "",
        bodyHtml: dto.bodyHtml ?? "",
        footerTitle: dto.footerTitle ?? "",
        buttonLabel: dto.buttonLabel ?? "",
        buttonUrl: dto.buttonUrl ?? "",
      });
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Failed to load corner popup";
      setLoadError(message);
      showError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleUploadImage = async (file: File) => {
    const uploaded = await uploadMedia(file, "single-image");
    return uploaded.url;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (values.active && !values.title.trim()) {
      showError("Title is required when the corner popup is active");
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = await upsertCornerPopupConfig(values);
      setValues({
        active: Boolean(saved.active),
        title: saved.title ?? "",
        description: saved.description ?? "",
        bodyHtml: saved.bodyHtml ?? "",
        footerTitle: saved.footerTitle ?? "",
        buttonLabel: saved.buttonLabel ?? "",
        buttonUrl: saved.buttonUrl ?? "",
      });
      showSuccess("Corner popup saved");
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Failed to save corner popup",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminAppShell>
      <div className="mx-auto w-full max-w-3xl space-y-6">
        {loadError ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load corner popup</AlertTitle>
            <AlertDescription>{loadError}</AlertDescription>
          </Alert>
        ) : null}

        {isLoading ? (
          <Card className="border-border bg-card shadow-sm">
            <CardHeader className="space-y-2 border-b border-border/70">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-72" />
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
            <Card className="border-border bg-card shadow-sm">
              <CardHeader className="border-b border-border/70">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base font-semibold">
                      <AppWindow className="size-4" />
                      Landing Corner Popup
                    </CardTitle>
                    <CardDescription>
                      Shown at the bottom-left corner after the landing page finishes loading.
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/40 px-3 py-1.5">
                    <Label htmlFor="corner-popup-active" className="text-sm font-medium">
                      {values.active ? "Visible on landing page" : "Hidden (enable to show)"}
                    </Label>
                    <Switch
                      id="corner-popup-active"
                      checked={values.active}
                      onCheckedChange={(checked) =>
                        setValues((prev) => ({ ...prev, active: checked }))
                      }
                    />
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-5 pt-6">
                <div className="space-y-2">
                  <Label htmlFor="corner-popup-title">Title</Label>
                  <Input
                    id="corner-popup-title"
                    value={values.title}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="e.g. Important Clinic Update"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="corner-popup-description">Description</Label>
                  <Textarea
                    id="corner-popup-description"
                    rows={3}
                    value={values.description}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="Short intro paragraph shown below the title…"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Highlights / Content (Text Editor)</Label>
                  <RichTextEditor
                    value={values.bodyHtml}
                    onChange={(html) =>
                      setValues((prev) => ({ ...prev, bodyHtml: html }))
                    }
                    onUploadImage={handleUploadImage}
                    placeholder="Add bullet points, headings, or notes shown inside the highlighted box…"
                  />
                </div>

                <div className="space-y-2 border-t border-border/70 pt-5">
                  <Label htmlFor="corner-popup-footer-title">Bottom Title Line</Label>
                  <Input
                    id="corner-popup-footer-title"
                    value={values.footerTitle}
                    onChange={(e) =>
                      setValues((prev) => ({
                        ...prev,
                        footerTitle: e.target.value,
                      }))
                    }
                    placeholder="e.g. Interested in a consultation? Book your visit online."
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="corner-popup-btn-label">Button Label</Label>
                    <Input
                      id="corner-popup-btn-label"
                      value={values.buttonLabel}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          buttonLabel: e.target.value,
                        }))
                      }
                      placeholder="e.g. Visit Website"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="corner-popup-btn-url">Button URL</Label>
                    <Input
                      id="corner-popup-btn-url"
                      value={values.buttonUrl}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          buttonUrl: e.target.value,
                        }))
                      }
                      placeholder="https://... or /book-appointment"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting}>
                <Save className="mr-2 size-4" />
                {isSubmitting ? "Saving…" : "Save Corner Popup"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </AdminAppShell>
  );
}
