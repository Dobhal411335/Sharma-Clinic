"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import type { StorefrontAboutUsBanner, StorefrontService } from "@/types/about-us-banner";

type OurServicesProps = Pick<
  StorefrontAboutUsBanner,
  "servicesHeading" | "servicesViewAll" | "services"
>;

function ServiceImage({ service }: { service: StorefrontService }) {
  return service.image.src ? (
    <div className="relative min-h-72 overflow-hidden rounded-2xl bg-muted sm:min-h-96 lg:min-h-[28rem]">
      <Image
        src={service.image.src}
        alt={service.image.alt}
        fill
        className="object-cover hover:scale-105 transition-transform duration-300 ease-out"
        sizes="(max-width: 1024px) 100vw, 38vw"
      />
    </div>
  ) : (
    <div className="min-h-72 rounded-2xl bg-muted sm:min-h-96 lg:min-h-[28rem]" />
  );
}

export function OurServices({ servicesHeading, servicesViewAll, services }: OurServicesProps) {
  const [selected, setSelected] = useState(0);

  if (services.length === 0) return null;
  const service = services[selected % services.length]!;

  return (
    <section
      className="bg-warm-cream py-16 lg:py-20"
      aria-labelledby="our-services-heading"
    >
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] lg:items-center lg:gap-16">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              Our Services
            </p>
            <h2
              id="our-services-heading"
              className="mt-2 max-w-xl font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]"
            >
              {servicesHeading}
            </h2>
            <div className="mt-4 h-1 w-20 rounded-full bg-secondary" />

            <div className="mt-8 space-y-2.5">
              {services.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(index)}
                  className={`flex w-full items-center justify-between rounded-lg border px-6 py-4 text-left text-[15px] font-semibold transition-colors ${
                    index === selected
                      ? "border-primary bg-primary text-on-primary"
                      : "border-border bg-surface text-on-surface hover:border-secondary hover:bg-soft-mint"
                  }`}
                  aria-pressed={index === selected}
                >
                  <span>{item.buttonLabel}</span>
                  <ArrowUpRight className="size-5" />
                </button>
              ))}
            </div>
            <Link
              href={servicesViewAll.href}
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-secondary hover:underline"
            >
              {servicesViewAll.label}
              <ArrowUpRight className="size-4" />
            </Link>
          </div>

          <article className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-7">
            <div className="grid gap-6 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] sm:items-center">
              <ServiceImage service={service} />
              <div className="flex flex-col justify-between gap-5">
                <div>
                  <h3 className="font-display text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
                    {service.heading}
                  </h3>
                  <p className="mt-4 text-[17px] leading-[28px] text-on-surface-muted">
                    {service.description}
                  </p>
                </div>
                <ul className="mt-6 space-y-3 text-sm text-[#46617a]">
                  {service.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-center gap-2">
                      <CheckCircle2 className="size-5 text-primary" />
                      {highlight}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {service.doctor.image.src ? (
                      <Image
                        src={service.doctor.image.src}
                        alt={service.doctor.image.alt}
                        width={48}
                        height={48}
                        className="size-12 rounded-full object-cover"
                      />
                    ) : null}
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#1d2b3f]">{service.doctor.name}</p>
                      <p className="truncate text-xs text-primary">{service.doctor.designation}</p>
                    </div>
                  </div>
                  <Button asChild size="icon" className="size-12 shrink-0 rounded-full">
                    <Link href={service.doctor.cta.href} aria-label={service.doctor.cta.label}>
                      <ArrowUpRight className="size-5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
