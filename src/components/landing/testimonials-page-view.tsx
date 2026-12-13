import Link from "next/link";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { CustomerReview } from "@/types/customer-reviews";

type TestimonialsPageViewProps = {
  reviews: CustomerReview[];
};

function QuoteMark() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 48"
      className="h-9 w-9 text-secondary transition-transform duration-300 ease-out group-hover:scale-110"
    >
      <path
        fill="currentColor"
        d="M0 48V29.6C0 12.8 8.5 3.2 25.6 0l3.2 6.4C19.2 8.8 14.4 15.2 13.6 24H27.2V48H0Zm33.6 0V29.6C33.6 12.8 42.1 3.2 59.2 0L62.4 6.4C52.8 8.8 48 15.2 47.2 24H60.8V48H33.6Z"
      />
    </svg>
  );
}

function TestimonialCard({ review }: { review: CustomerReview }) {
  const initials = review.customerName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <figure className="group flex h-full flex-col rounded-xl border border-border bg-surface p-7 shadow-sm transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-md sm:p-8">
      <QuoteMark />
      <blockquote className="mt-6 flex-1 font-body text-base leading-relaxed text-on-surface sm:text-[1.05rem]">
        “{review.description}”
      </blockquote>
      <figcaption className="mt-8 flex items-center gap-3 border-t border-border pt-5">
        <Avatar size="lg" className="overflow-hidden ring-2 ring-soft-mint transition-transform duration-300 ease-out group-hover:scale-105">
          <AvatarImage src={review.imageUrl} alt={review.customerName} />
          <AvatarFallback className="bg-soft-mint text-xs font-semibold text-primary">
            {initials || "CU"}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-label text-sm font-bold tracking-[0.06em] text-primary uppercase">
            {review.customerName}
          </p>
          {review.designation ? (
            <p className="truncate font-body text-sm text-on-surface-muted">{review.designation}</p>
          ) : null}
        </div>
      </figcaption>
    </figure>
  );
}

export function TestimonialsPageView({ reviews }: TestimonialsPageViewProps) {
  return (
    <section className="bg-warm-cream" aria-labelledby="all-testimonials-heading">
      <div className="container-page section-space py-12 sm:py-16 lg:py-20">
        <nav className="mb-8 font-body text-sm text-on-surface-muted" aria-label="Breadcrumb">
          <Link href="/" className="transition-colors hover:text-primary">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-primary">Testimonials</span>
        </nav>

        <div className="max-w-2xl">
          <span className="inline-block rounded-sm bg-soft-mint px-3 py-1 font-label text-xs font-semibold tracking-[0.75px] text-primary uppercase">
            Community voices
          </span>
          <h1
            id="all-testimonials-heading"
            className="mt-4 font-display text-4xl leading-[1.05] font-bold tracking-tight text-primary sm:text-5xl"
          >
            What our patients say
          </h1>
          <div className="mt-5 h-1 w-20 rounded bg-primary" />
        </div>

        {reviews.length === 0 ? (
          <p className="mt-12 font-body text-base text-on-surface-muted">No testimonials to show yet.</p>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <TestimonialCard key={review.id} review={review} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
