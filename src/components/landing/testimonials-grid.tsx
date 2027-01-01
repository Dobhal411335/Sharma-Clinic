"use client";

import { ArrowUpRight, MessageSquarePlus, Pause, Play, Quote, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import {
  WRITE_REVIEW_HASH,
  WriteReviewModal,
  setWriteReviewHash,
  type ReviewDoctorOption,
} from "@/components/reviews/write-review-modal";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { useCarouselAutoplay } from "@/hooks/useCarouselAutoplay";
import { cn } from "@/lib/utils";
import type { CustomerReview } from "@/types/customer-reviews";

const HOME_TESTIMONIAL_LIMIT = 15;

type TestimonialsGridProps = {
  reviews?: CustomerReview[];
  doctors?: ReviewDoctorOption[];
};

function ReviewCard({ review }: { review: CustomerReview }) {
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
          <div className="flex items-center gap-0.5 text-secondary" aria-label={`${rating} out of 5 stars`}>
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

        <blockquote className="line-clamp-5 text-[17px] leading-[28px] text-on-surface">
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
          <p className="truncate font-display text-[17px] font-semibold text-on-surface">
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

export function TestimonialsGrid({
  reviews = [],
  doctors = [],
}: TestimonialsGridProps) {
  const visibleReviews = reviews.slice(0, HOME_TESTIMONIAL_LIMIT);
  const [api, setApi] = useState<CarouselApi>();
  const [isPaused, setIsPaused] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  useEffect(() => {
    if (window.location.hash === WRITE_REVIEW_HASH) {
      setReviewModalOpen(true);
    }
    const handleHashChange = () => {
      if (window.location.hash === WRITE_REVIEW_HASH) {
        setReviewModalOpen(true);
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const handleReviewModalOpenChange = (open: boolean) => {
    setReviewModalOpen(open);
    setWriteReviewHash(open);
  };

  useCarouselAutoplay(api, {
    enabled: visibleReviews.length > 1,
    paused: isPaused,
    intervalMs: 5000,
  });

  return (
    <section
      id="reviews"
      className="overflow-hidden bg-surface py-16 lg:py-20"
      aria-labelledby="testimonials-heading"
    >
      <div className="mx-auto max-w-[1290px] px-6">
        {visibleReviews.length > 0 ? (
          <Carousel setApi={setApi} opts={{ align: "start", loop: true }} className="w-full">
            <div className="relative mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                  PATIENT EXPERIENCES
                </span>
                <h2
                  id="testimonials-heading"
                  className="mt-2 font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]"
                >
                  What Our Patients Say.
                </h2>
                <p className="mt-2 text-[13px] text-on-surface-muted">
                  Patient feedback shared from existing clinic records.
                </p>
              </div>

              {visibleReviews.length > 3 ? (
                <div className="z-10 flex shrink-0 items-end justify-end gap-2">
                  <CarouselPrevious className="static inset-auto size-10 translate-y-0 border-border bg-surface text-primary shadow-sm hover:bg-soft-mint" />
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="size-10 rounded-full border-border bg-surface text-primary shadow-sm hover:bg-soft-mint"
                    onClick={() => setIsPaused((prev) => !prev)}
                    aria-label={
                      isPaused ? "Play testimonials carousel" : "Pause testimonials carousel"
                    }
                  >
                    {isPaused ? (
                      <Play className="size-3.5 fill-current" aria-hidden />
                    ) : (
                      <Pause className="size-3.5 fill-current" aria-hidden />
                    )}
                  </Button>
                  <CarouselNext className="static inset-auto size-10 translate-y-0 border-border bg-surface text-primary shadow-sm hover:bg-soft-mint" />
                </div>
              ) : null}
            </div>

            <CarouselContent className="-ml-6 py-1">
              {visibleReviews.map((review) => (
                <CarouselItem
                  key={review.id}
                  className="flex basis-full pl-6 md:basis-1/2 lg:basis-1/3"
                >
                  <ReviewCard review={review} />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        ) : (
          <div className="mb-8 text-center">
            <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              PATIENT EXPERIENCES
            </span>
            <h2
              id="testimonials-heading"
              className="mt-2 font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]"
            >
              What Our Patients Say.
            </h2>
            <p className="mt-2 text-[14px] text-on-surface-muted">
              Have you visited Sharma Clinic? Share your experience with us.
            </p>
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleReviewModalOpenChange(true)}
            className="inline-flex h-auto w-fit shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border-primary px-6 py-3 text-[13px] font-semibold text-primary shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-soft-mint hover:text-primary hover:shadow-md active:scale-[0.98]"
          >
            <MessageSquarePlus className="size-4 shrink-0" aria-hidden="true" />
            <span>Write a Review</span>
          </Button>

          {visibleReviews.length > 0 ? (
            <Link
              href="/testimonials"
              className="group inline-flex w-fit shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-primary bg-primary px-6 py-3 text-[13px] font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-secondary hover:bg-secondary hover:shadow-md focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none active:scale-[0.98]"
            >
              <span>View All Testimonials</span>
              <ArrowUpRight
                className="size-4 shrink-0 text-white transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          ) : null}
        </div>
      </div>

      <WriteReviewModal
        open={reviewModalOpen}
        onOpenChange={handleReviewModalOpenChange}
        doctors={doctors}
      />
    </section>
  );
}
