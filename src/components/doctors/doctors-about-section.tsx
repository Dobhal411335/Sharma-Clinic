"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Clock, MapPin } from "lucide-react";

import type { DoctorPageConfig } from "@/types/doctors";

type DoctorsAboutSectionProps = {
  config: DoctorPageConfig;
};

const FALLBACK_TEAM_IMAGE =
  "https://lh3.googleusercontent.com/aida/ALJJyrCxc0ioOFvz75NUSU27I0dLLCODKl21qYkk5xAj3ksdo-jtPWabflv4RFTbSZ7y8RXzjXtcUgB4Hc7x5GuULrwv12HLkiv6Tqzv7qv6pUJ7AbGirVDezzyQwSejoQr72g0Jea2Ox2Kke5PUfDIFeYHhK9xWrcx3EEcmbo_sCHxekv_cgIJx5FvQdpgh8o0v9ttESV0WRCCEHgr7N8JAmOvPGNJwjO0F_7bGLjUavslZrRCClA";

export function DoctorsAboutSection({ config }: DoctorsAboutSectionProps) {
  const heading =
    config.aboutHeading?.trim() || "Meet Our Experienced Doctors.";
  const description =
    config.aboutDescription?.trim() ||
    "Find dedicated specialists across our outpatient departments, review their clinical focus areas, and book an appointment at Sharma Multispeciality Clinic.";
  const highlights = config.aboutHighlights.filter(Boolean);
  const heroImg = config.aboutImageUrl?.trim() || FALLBACK_TEAM_IMAGE;

  return (
    <section
      className="border-b border-border bg-warm-cream py-12 lg:py-16"
      aria-labelledby="doctors-about-heading"
    >
      <div className="mx-auto max-w-[1400px] px-6">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex items-center gap-2 text-[13px] text-on-surface-muted"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-medium text-primary">Doctors</span>
        </nav>

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-soft-mint px-3 py-1">
              <span
                className="h-2 w-2 rounded-full bg-secondary"
                aria-hidden="true"
              />
              <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
                OUR MEDICAL TEAM
              </span>
            </div>

            <h1
              id="doctors-about-heading"
              className="font-display text-[32px] font-bold leading-[38px] tracking-[-0.5px] text-primary sm:text-[52px] sm:leading-[60px] sm:tracking-[-1px]"
            >
              {heading}
            </h1>

            <p className="max-w-prose text-[17px] leading-[28px] text-on-surface-muted">
              {description}
            </p>

            {highlights.length > 0 ? (
              <ul className="grid w-full gap-x-6 gap-y-2.5 pt-1 sm:grid-cols-2">
                {highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2.5 text-[14px] font-medium text-on-surface"
                  >
                    <span
                      className="inline-block h-2 w-2 shrink-0 rounded-full bg-secondary"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="flex flex-wrap items-center gap-6 pt-2 text-[13px] text-on-surface-muted">
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-secondary" aria-hidden="true" />
                <span>Mon – Sat · 10:30 AM – 7:00 PM</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
                <span>South Extension I, New Delhi</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-border bg-surface p-2.5 shadow-md">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-soft-mint">
                {config.aboutImageUrl?.trim() ? (
                  <Image
                    src={heroImg}
                    alt="Medical team collaborating at Sharma Multispeciality Clinic"
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 1024px) 92vw, 40vw"
                  />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={heroImg}
                    alt="Medical team collaborating at Sharma Multispeciality Clinic"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
