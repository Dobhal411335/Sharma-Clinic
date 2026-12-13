"use client";

import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { useCompanyBasicInfo } from "@/providers/company-basic-info-provider";

export function ContactLocationSection() {
  const company = useCompanyBasicInfo();

  const address =
    company.officeAddresses?.[0] ||
    "Basement, E-16, Har Gyan Singh Arya Marg, South Extension I, Block E, New Delhi, Delhi 110049";
  const phone = company.contactNumbers?.[0] || "+91 98703 20577";
  const email =
    company.emails?.[0] || "sharmamultispecialityclinic@gmail.com";
  const mapUrl =
    company.googleMapLink?.trim() ||
    company.googleUrl?.trim() ||
    "https://www.google.com/maps/search/?api=1&query=E-16+Har+Gyan+Singh+Arya+Marg+South+Extension+I+New+Delhi+110049";
  const isEmbedUrl = /google\.com\/maps\/embed/i.test(
    company.googleMapLink || "",
  );
  const embedUrl = isEmbedUrl
    ? company.googleMapLink!.trim()
    : `https://maps.google.com/maps?q=${encodeURIComponent(
      `Sharma Multispeciality Clinic, ${address}`,
    )}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  return (
    <section id="contact" className="bg-surface py-16 lg:py-20">
      <div className="mx-auto max-w-[1400px] px-6">
        <div className="mb-12 max-w-2xl">
          <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
            VISIT OR REACH OUT
          </span>
          <h2 className="mt-2 font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
            We&apos;re Here to Help You.
          </h2>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left Contact Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-warm-cream p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-soft-mint text-primary">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-[17px] font-semibold text-on-surface">
                Clinic Address
              </h3>
              <p className="text-[13px] leading-5 text-on-surface-muted">
                {address}
              </p>
            </div>

            <a
              href={`tel:${phone.replace(/\s+/g, "")}`}
              className="flex flex-col gap-3 rounded-lg border border-border bg-warm-cream p-6 transition-colors hover:border-secondary"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-soft-mint text-primary">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-[17px] font-semibold text-on-surface">
                Phone Number
              </h3>
              <p className="text-[15px] tabular-nums text-primary">{phone}</p>
            </a>

            <a
              href={`mailto:${email}`}
              className="flex flex-col gap-3 rounded-lg border border-border bg-warm-cream p-6 transition-colors hover:border-secondary"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-soft-mint text-primary">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-[17px] font-semibold text-on-surface">
                Email Address
              </h3>
              <p className="break-all text-[13px] text-primary">{email}</p>
            </a>

            <div className="flex flex-col gap-3 rounded-lg border border-border bg-warm-cream p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-soft-mint text-primary">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-[17px] font-semibold text-on-surface">
                Opening Hours
              </h3>
              <p className="text-[13px] leading-5 text-on-surface-muted">
                Mon – Sat: 10:30 AM – 1:00 PM &amp; 1:30 PM – 7:00 PM
              </p>
              <p className="text-[13px] leading-5 text-on-surface-muted">
                Sunday: Closed
              </p>
            </div>
          </div>

          {/* Right Live Google Map of South Extension I */}
          <div className="flex flex-col justify-between gap-5 rounded-xl border border-border bg-soft-mint p-6 lg:col-span-6">
            <div className="relative min-h-[340px] flex-1 overflow-hidden rounded-lg border border-border bg-warm-cream">
              <iframe
                title="Sharma Multispeciality Clinic location on Google Maps"
                src={embedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="block h-full min-h-[340px] w-full border-0"
              />

              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-4 rounded-lg border border-border bg-surface/95 px-4 py-3 shadow-sm backdrop-blur-sm sm:right-auto">
                <div>
                  <p className="font-display text-[17px] font-semibold leading-tight text-primary">
                    {company.companyName?.trim() || "Sharma Multispeciality Clinic"}
                  </p>
                  <p className="mt-0.5 line-clamp-1 max-w-[260px] text-[13px] text-on-surface-muted">
                    {address}
                  </p>
                </div>
                <span className="shrink-0 rounded bg-soft-mint px-2.5 py-1 text-[12px] font-semibold text-primary">
                  Open Mon–Sat
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded bg-primary px-6 py-3 text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                <span>Get Directions</span>
              </a>
              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="inline-flex items-center justify-center gap-2 rounded border border-primary bg-surface px-6 py-3 text-[14px] font-semibold text-primary transition-colors hover:bg-warm-cream"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call Clinic</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
