"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ImageIcon,
  Pencil,
  Plus,
  Star,
  Trash2,
  UserRound,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { CustomerReviewDto } from "@/types/admin/customer-review";

type ReviewFilter = "ALL" | "LANDING" | "DOCTOR" | "PENDING";

type CustomerReviewTableProps = {
  reviews: CustomerReviewDto[];
  onAddNew?: () => void;
  onEdit: (review: CustomerReviewDto) => void;
  onDelete: (review: CustomerReviewDto) => void;
  onToggleActive: (review: CustomerReviewDto) => void;
  onMove: (review: CustomerReviewDto, direction: "up" | "down") => void;
};

export function CustomerReviewTable({
  reviews,
  onAddNew,
  onEdit,
  onDelete,
  onToggleActive,
  onMove,
}: CustomerReviewTableProps) {
  const [filter, setFilter] = useState<ReviewFilter>("ALL");

  const sorted = useMemo(
    () =>
      [...reviews].sort(
        (left, right) => (left.order || 0) - (right.order || 0),
      ),
    [reviews],
  );

  const counts = useMemo(
    () => ({
      ALL: sorted.length,
      LANDING: sorted.filter((r) => (r.targetType ?? "LANDING") === "LANDING")
        .length,
      DOCTOR: sorted.filter((r) => r.targetType === "DOCTOR").length,
      PENDING: sorted.filter((r) => !r.active).length,
    }),
    [sorted],
  );

  const filtered = useMemo(() => {
    if (filter === "ALL") return sorted;
    if (filter === "PENDING") return sorted.filter((r) => !r.active);
    if (filter === "DOCTOR")
      return sorted.filter((r) => r.targetType === "DOCTOR");
    return sorted.filter((r) => (r.targetType ?? "LANDING") === "LANDING");
  }, [sorted, filter]);

  const filterOptions: Array<{ id: ReviewFilter; label: string }> = [
    { id: "ALL", label: "All" },
    { id: "LANDING", label: "Landing Page" },
    { id: "DOCTOR", label: "Doctors" },
    { id: "PENDING", label: "Pending" },
  ];

  return (
    <Card className="overflow-hidden border-border bg-card shadow-sm">
      <CardHeader className="border-b border-border/70 pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <UserRound className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg font-semibold">
                Customer Reviews
              </CardTitle>
            </div>
            <CardDescription className="mt-1">
              Approve pending submissions, reorder, edit, and control where each
              testimonial appears.
            </CardDescription>
          </div>
          {onAddNew ? (
            <Button type="button" onClick={onAddNew} className="shrink-0">
              <Plus className="size-4" aria-hidden />
              Add New Review
            </Button>
          ) : null}
        </div>

        {/* Filter pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {filterOptions.map((option) => {
            const active = filter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setFilter(option.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                )}
              >
                <span>{option.label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                    active
                      ? "bg-white/20 text-primary-foreground"
                      : option.id === "PENDING" && counts.PENDING > 0
                        ? "bg-amber-500/15 text-amber-700"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  {counts[option.id]}
                </span>
              </button>
            );
          })}
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-muted-foreground">
              <tr>
                <th className="w-12 px-4 py-3 text-center font-medium">#</th>
                <th className="w-24 px-3 py-3 text-center font-medium">Photo</th>
                <th className="px-3 py-3 font-medium">Customer</th>
                <th className="w-40 px-3 py-3 font-medium">Review For</th>
                <th className="w-20 px-3 py-3 text-center font-medium">Rating</th>
                <th className="w-24 px-3 py-3 text-center font-medium">Order</th>
                <th className="w-28 px-3 py-3 text-center font-medium">Status</th>
                <th className="w-28 px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((review, index) => {
                  const isDoctor = review.targetType === "DOCTOR";
                  return (
                    <tr
                      key={review.id}
                      className="border-b border-border/70 last:border-0 hover:bg-muted/30"
                    >
                      <td className="px-4 py-4 text-center text-muted-foreground">
                        {index + 1}
                      </td>
                      <td className="px-3 py-4">
                        <div className="relative mx-auto size-12 overflow-hidden rounded-full border border-border bg-muted/40">
                          {review.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary thumbnails
                            <img
                              src={review.imageUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 text-muted-foreground/50" />
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-4">
                        <p className="font-medium">{review.customerName}</p>
                        {review.designation ? (
                          <p className="text-xs text-muted-foreground">
                            {review.designation}
                          </p>
                        ) : null}
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {review.description}
                        </p>
                      </td>
                      <td className="px-3 py-4">
                        <Badge
                          variant={isDoctor ? "outline" : "secondary"}
                          className="max-w-[9.5rem] truncate"
                        >
                          {isDoctor
                            ? review.doctorName || "Doctor"
                            : "Landing Page"}
                        </Badge>
                      </td>
                      <td className="px-3 py-4 text-center">
                        <span className="inline-flex items-center gap-1 text-sm font-medium">
                          <Star className="size-3.5 fill-foreground" />
                          {review.rating}
                        </span>
                      </td>
                      <td className="px-3 py-4 text-center">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-8"
                            disabled={index === 0 || filter !== "ALL"}
                            onClick={() => onMove(review, "up")}
                            aria-label="Move up"
                          >
                            <ArrowUp className="size-4" />
                          </Button>
                          <span className="w-6 text-center">{review.order}</span>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-8"
                            disabled={
                              index === filtered.length - 1 || filter !== "ALL"
                            }
                            onClick={() => onMove(review, "down")}
                            aria-label="Move down"
                          >
                            <ArrowDown className="size-4" />
                          </Button>
                        </div>
                      </td>
                      <td className="px-3 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => onToggleActive(review)}
                          title={
                            review.active
                              ? "Click to hide"
                              : "Click to approve & publish"
                          }
                        >
                          <Badge
                            variant={review.active ? "default" : "secondary"}
                            className={cn(
                              !review.active &&
                                "bg-amber-500/15 text-amber-800 hover:bg-amber-500/25",
                            )}
                          >
                            {review.active ? "Active" : "Pending"}
                          </Badge>
                        </button>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="inline-flex gap-1">
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-8"
                            onClick={() => onEdit(review)}
                            aria-label="Edit review"
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-8 text-destructive"
                            onClick={() => onDelete(review)}
                            aria-label="Delete review"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                  >
                    {filter === "ALL"
                      ? "No customer reviews yet. Click Add New Review to create the first testimonial."
                      : "No reviews match this filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
