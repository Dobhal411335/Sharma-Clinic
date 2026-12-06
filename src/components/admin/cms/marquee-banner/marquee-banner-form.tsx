"use client";

import { Link2, Megaphone } from "lucide-react";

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
import type { MarqueeBannerFormErrors } from "@/schemas/marquee-banner-schema";
import type { MarqueeBannerFormValues } from "@/types/marquee-banner";

type MarqueeBannerFormProps = {
  values: MarqueeBannerFormValues;
  errors: MarqueeBannerFormErrors;
  isSubmitting: boolean;
  isEditing: boolean;
  onChange: (values: MarqueeBannerFormValues) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
};

export function MarqueeBannerForm({
  values,
  errors,
  isSubmitting,
  isEditing,
  onChange,
  onSubmit,
  onReset,
}: MarqueeBannerFormProps) {
  return (
    <Card className="overflow-hidden border-border bg-card shadow-sm">
      <CardHeader className="border-b border-border/70 pb-5">
        <div className="flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-muted-foreground" />
          <CardTitle className="text-lg font-semibold">
            {isEditing ? "Edit Marquee Item" : "Add Marquee Item"}
          </CardTitle>
        </div>
        <CardDescription>
          Add a name and optional URL link to display in the scrolling marquee banner.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6">
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="marquee-name" className="text-sm font-semibold">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="marquee-name"
                value={values.name}
                onChange={(event) => onChange({ ...values, name: event.target.value })}
                placeholder="e.g. Same-Day Appointments Available"
              />
              {errors.name ? (
                <p className="text-xs font-medium text-destructive">{errors.name}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="marquee-url" className="text-sm font-semibold">
                URL Link
              </Label>
              <div className="relative">
                <Link2 className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="marquee-url"
                  className="pl-9"
                  value={values.url}
                  onChange={(event) => onChange({ ...values, url: event.target.value })}
                  placeholder="/doctors or https://..."
                />
              </div>
              {errors.url ? (
                <p className="text-xs font-medium text-destructive">{errors.url}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="marquee-order" className="text-sm font-semibold">
                Display Order
              </Label>
              <Input
                id="marquee-order"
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

            <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3 md:mt-6">
              <div>
                <p className="text-sm font-medium">Active</p>
                <p className="text-xs text-muted-foreground">Show in marquee banner</p>
              </div>
              <Switch
                checked={values.active}
                onCheckedChange={(checked) => onChange({ ...values, active: checked })}
              />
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
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? isEditing
                  ? "Updating..."
                  : "Saving..."
                : isEditing
                  ? "Update Marquee Item"
                  : "Save Marquee Item"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
