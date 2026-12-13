import Link from "next/link";
import { ArrowRight } from "lucide-react";

const FEATURED_SERVICES = [
  {
    eyebrow: "DERMATOLOGY",
    title: "Skin and Dermatology Care",
    description:
      "Receive thorough clinical assessment for acute and chronic skin, hair, and nail concerns with clear treatment plans tailored to your skin type and medical history.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrBdCIwOYhRpMZtlLn3XWbXAXhtjDHzZIlcw2ATraTzo_uParG3uiEQpxdKh4qSUlDcVOUkPOeS4-p-DusyGoRwXgXf5oX7zDlMGZ-kAPWFr2IQ07xr2gFaeR3pRklzpdGqRLLnaAutSHEeGMQzwjSdVKPvkanCMG2C5Nb3KewU46UEzVQ20OYDCg_W1pbswXgO4iOUXgC3zSCbT5elv5-6EXc2tAxjvcwKQmowXpGkZC0qz3Vgt5Zfi8EXHMzZS",
    alt: "Dermatologist examining skin health in a modern clinic",
    href: "/doctors",
    imageFirst: true,
  },
  {
    eyebrow: "INTERNAL MEDICINE",
    title: "General and Internal Medicine",
    description:
      "From seasonal fevers and infections to long-term management of diabetes, hypertension, and thyroid health, our physicians guide your recovery step by step.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrDkxDC-MNxLwcCQgHxXkEuHmXdOySeddnqOJoXdqPxZ558u-acRGgnDDUKd4qBsIJK_7n9gjyGAsLMZfLZpdgT83j9RzhJYddf6nJ6EpNadt6N0D4g8TI6aZiA01Tl-xfulo8S8Z0Z2JO8GFf1lMj-0ACYyjnWI44B-qshSZfW4izzsJ4RadlixuHqhzRl9PkIyy3rsQ0OwQqmJiuuJmFTSBMawvOVYamjAoWWGUCueog1qIqvDXBC4kgj3Co4W26SPr1u6",
    alt: "Internal medicine physician reviewing charts with a patient",
    href: "/doctors",
    imageFirst: false,
  },
  {
    eyebrow: "MENTAL HEALTH",
    title: "Mental Health and Counselling",
    description:
      "Private, empathetic psychiatric evaluation and counselling support designed to help patients navigate stress, anxiety, mood disorders, and life transitions safely.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrBLazVvtESm7pPfQ3IjNYcf7-QKCjzel_x1aCfxVkdFB28xy3YKl1XxoK6AZFz0f7Mqel26Bsz2F5UDfJkhtaeIa0YURxQ5O61qDMA3bfwCJdJltyZBykpc_FMv9yrHfu8GGyx0iU4gmWv74CxUuyFpOTJyk3i6H0QZt41KphUpod6j-QzMJQLAFozL2c4s0-K_KQ7WbciL6FZjFxykXa2mFWUAMkXQKhlfWQAweDYdhDw9ZQ9-Hufq1kJbfdDu9j4",
    alt: "Compassionate mental health consultation in a calm room",
    href: "/doctors",
    imageFirst: true,
  },
] as const;

export function FeaturedServicesSection() {
  return (
    <section
      id="featured-services"
      className="border-t border-border bg-warm-cream py-16 lg:py-20"
    >
      <div className="mx-auto flex max-w-[1240px] flex-col gap-14 px-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
            FEATURED SERVICES
          </span>
          <h2 className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
            Personalised Healthcare for Every Need.
          </h2>
        </div>

        {FEATURED_SERVICES.map((item) => (
          <div
            key={item.title}
            className="grid grid-cols-1 items-center gap-10 rounded-2xl border border-border bg-surface p-6 shadow-sm lg:grid-cols-12 lg:p-8"
          >
            <div
              className={
                item.imageFirst
                  ? "lg:col-span-6"
                  : "order-1 lg:order-2 lg:col-span-6"
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.alt}
                className="h-[340px] w-full rounded-xl object-cover"
              />
            </div>

            <div
              className={
                item.imageFirst
                  ? "flex flex-col items-start gap-4 lg:col-span-6"
                  : "order-2 flex flex-col items-start gap-4 lg:order-1 lg:col-span-6"
              }
            >
              <span className="rounded-sm bg-soft-mint px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
                {item.eyebrow}
              </span>
              <h3 className="font-display text-[26px] font-semibold leading-[34px] tracking-[-0.25px] text-primary">
                {item.title}
              </h3>
              <p className="text-[15px] leading-6 text-on-surface-muted">
                {item.description}
              </p>
              <Link
                href={item.href}
                className="inline-flex items-center gap-2 rounded bg-primary px-5 py-2.5 text-[12px] font-semibold text-on-primary transition-colors hover:bg-secondary"
              >
                <span>Read More</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
