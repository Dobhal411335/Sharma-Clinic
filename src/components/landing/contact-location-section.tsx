"use client";

import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { useCompanyBasicInfo } from "@/providers/company-basic-info-provider";

function formatPhone(number: string): string {
  const digits = String(number || "").replace(/\D/g, "");
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return number;
}

function phoneHref(number: string): string {
  const digits = String(number || "").replace(/\D/g, "");
  if (digits.length === 10) return `tel:+91${digits}`;
  if (digits.length > 0) return `tel:+${digits}`;
  return `tel:${number.replace(/\s+/g, "")}`;
}

export function ContactLocationSection() {
  const company = useCompanyBasicInfo();

  const addresses =
    company.officeAddresses && company.officeAddresses.filter(Boolean).length > 0
      ? company.officeAddresses.filter(Boolean)
      : [
          "Basement, E-16, Har Gyan Singh Arya Marg, South Extension I, Block E, New Delhi, Delhi 110049",
        ];
  const address = addresses[0]!;

  const phones =
    company.contactNumbers && company.contactNumbers.filter(Boolean).length > 0
      ? company.contactNumbers.filter(Boolean)
      : ["+91 98703 20577"];

  const emails =
    company.emails && company.emails.filter(Boolean).length > 0
      ? company.emails.filter(Boolean)
      : ["sharmamultispecialityclinic@gmail.com"];

  const primaryPhone = phones[0]!;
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
      <div className="mx-auto max-w-[1290px] px-6">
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
                {addresses.length > 1 ? "Clinic Addresses" : "Clinic Address"}
              </h3>
              <div className="flex flex-col gap-2">
                {addresses.map((addr, idx) => (
                  <p
                    key={`${addr}-${idx}`}
                    className="text-[13px] leading-5 text-on-surface-muted"
                  >
                    {addr}
                  </p>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-border bg-warm-cream p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-soft-mint text-primary">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-[17px] font-semibold text-on-surface">
                {phones.length > 1 ? "Phone Numbers" : "Phone Number"}
              </h3>
              <div className="flex flex-col gap-1.5">
                {phones.map((num, idx) => (
                  <a
                    key={`${num}-${idx}`}
                    href={phoneHref(num)}
                    className="text-[15px] tabular-nums text-primary transition-colors hover:text-secondary hover:underline"
                  >
                    {formatPhone(num)}
                  </a>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-border bg-warm-cream p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-soft-mint text-primary">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-[17px] font-semibold text-on-surface">
                {emails.length > 1 ? "Email Addresses" : "Email Address"}
              </h3>
              <div className="flex flex-col gap-1.5">
                {emails.map((em, idx) => (
                  <a
                    key={`${em}-${idx}`}
                    href={`mailto:${em}`}
                    className="break-all text-[13px] text-primary transition-colors hover:text-secondary hover:underline"
                  >
                    {em}
                  </a>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-border bg-warm-cream p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-soft-mint text-primary">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-[17px] font-semibold text-on-surface">
                Clinic Hours :
              </h3>
              <div className="overflow-hidden rounded-md border border-border bg-surface">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-border bg-soft-mint text-primary">
                      <th className="border-r border-border px-3 py-2 font-semibold">
                        Day
                      </th>
                      <th className="px-3 py-2 font-semibold">Timings</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-on-surface">
                    <tr>
                      <td className="border-r border-border px-3 py-2">
                        Mon – Sat
                      </td>
                      <td className="px-3 py-2 tabular-nums">
                        10:30 AM – 1:00 PM
                      </td>
                    </tr>
                    <tr>
                      <td className="border-r border-border px-3 py-2">
                        Mon – Sat
                      </td>
                      <td className="px-3 py-2 tabular-nums">
                        1:30 PM – 7:00 PM
                      </td>
                    </tr>
                    <tr>
                      <td className="border-r border-border px-3 py-2">
                        Sunday
                      </td>
                      <td className="px-3 py-2 text-on-surface-muted">
                        Closed
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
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
                href={phoneHref(primaryPhone)}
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
