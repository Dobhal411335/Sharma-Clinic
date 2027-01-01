"use client";

import { useEffect, useState } from "react";
import { MessageSquarePlus, Quote, Star } from "lucide-react";

import {
  WRITE_REVIEW_HASH,
  WriteReviewModal,
  setWriteReviewHash,
} from "@/components/reviews/write-review-modal";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CustomerReview } from "@/types/customer-reviews";

type DoctorReviewsSectionProps = {
  doctorId: string;
  doctorName: string;
  reviews: CustomerReview[];
};

function DoctorReviewCard({ review }: { review: CustomerReview }) {
  const rating = Math.min(5, Math.max(1, Math.round(review.rating)));
  const initials = review.customerName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <figure className="flex h-full w-full flex-col justify-between gap-5 rounded-lg border border-border bg-surface p-6 text-left shadow-sm">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-soft-mint text-primary">
            <Quote className="h-4 w-4" aria-hidden />
          </span>
          <div
            className="flex items-center gap-0.5 text-secondary"
            aria-label={`${rating} out of 5 stars`}
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "h-4 w-4",
                  i < rating ? "fill-current" : "opacity-30",
                )}
                aria-hidden
              />
            ))}
          </div>
        </div>

        <blockquote className="text-[16px] leading-[26px] text-on-surface">
          &ldquo;{review.description}&rdquo;
        </blockquote>
      </div>

      <figcaption className="flex items-center gap-3 border-t border-border pt-4">
        <Avatar size="default">
          {review.imageUrl ? (
            <AvatarImage src={review.imageUrl} alt={review.customerName} />
          ) : null}
          <AvatarFallback className="bg-soft-mint text-xs font-semibold text-primary">
            {initials || "PT"}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-display text-[16px] font-semibold text-on-surface">
            {review.customerName}
          </p>
          {review.designation ? (
            <p className="truncate text-[13px] text-on-surface-muted">
              {review.designation}
            </p>
          ) : null}
        </div>
      </figcaption>
    </figure>
  );
}

export function DoctorReviewsSection({
  doctorId,
  doctorName,
  reviews,
}: DoctorReviewsSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (window.location.hash === WRITE_REVIEW_HASH) {
      setModalOpen(true);
    }
    const handleHashChange = () => {
      if (window.location.hash === WRITE_REVIEW_HASH) {
        setModalOpen(true);
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const handleOpenChange = (open: boolean) => {
    setModalOpen(open);
    setWriteReviewHash(open);
  };

  return (
    <section
      id="doctor-reviews"
      className="bg-surface py-16 lg:py-20"
      aria-labelledby="doctor-reviews-heading"
    >
      <div className="mx-auto max-w-[1290px] px-6">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              PATIENT FEEDBACK
            </span>
            <h2
              id="doctor-reviews-heading"
              className="mt-2 font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[36px] sm:leading-[44px]"
            >
              Reviews for {doctorName}
            </h2>
            <p className="mt-2 text-[14px] text-on-surface-muted">
              Verified patient experiences shared for {doctorName}.
            </p>
          </div>

          <Button
            type="button"
            onClick={() => handleOpenChange(true)}
            className="w-fit shrink-0 gap-2 rounded-lg bg-primary px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-secondary"
          >
            <MessageSquarePlus className="size-4" aria-hidden />
            Write a Review
          </Button>
        </div>

        {reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-warm-cream/40 px-6 py-12 text-center">
            <p className="text-[15px] text-on-surface-muted">
              No reviews for {doctorName} yet. Be the first to share your
              experience!
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(true)}
              className="gap-2"
            >
              <MessageSquarePlus className="size-4" aria-hidden />
              Write a Review
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <DoctorReviewCard key={review.id} review={review} />
            ))}
          </div>
        )}
      </div>

      <WriteReviewModal
        open={modalOpen}
        onOpenChange={handleOpenChange}
        lockedDoctor={{ id: doctorId, name: doctorName }}
      />
    </section>
  );
}
