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

  return (
    <section id="contact" className="bg-surface py-16 lg:py-20">
      <div className="mx-auto max-w-[1240px] px-6">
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

          {/* Right Architectural Street Map of South Extension I */}
          <div className="flex flex-col justify-between gap-5 rounded-xl border border-border bg-soft-mint p-6 lg:col-span-6">
            <div className="relative min-h-[300px] flex-1 overflow-hidden rounded-lg border border-border bg-warm-cream">
              <svg
                viewBox="0 0 600 360"
                className="block h-full w-full object-cover"
                role="img"
                aria-label="Street map of Sharma Multispeciality Clinic at E-16, Har Gyan Singh Arya Marg, South Extension I, New Delhi"
              >
                <rect width="600" height="360" fill="#F8F6EF" />
                <rect
                  x="42"
                  y="34"
                  width="110"
                  height="72"
                  rx="8"
                  fill="#E7F2ED"
                  stroke="#D5E3DC"
                  strokeWidth="1.5"
                />
                <rect
                  x="428"
                  y="218"
                  width="128"
                  height="92"
                  rx="8"
                  fill="#E7F2ED"
                  stroke="#D5E3DC"
                  strokeWidth="1.5"
                />
                <rect
                  x="195"
                  y="42"
                  width="145"
                  height="68"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#E5EAE6"
                  strokeWidth="1.5"
                />
                <rect
                  x="372"
                  y="42"
                  width="170"
                  height="68"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#E5EAE6"
                  strokeWidth="1.5"
                />
                <rect
                  x="42"
                  y="148"
                  width="120"
                  height="90"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#E5EAE6"
                  strokeWidth="1.5"
                />
                <rect
                  x="195"
                  y="148"
                  width="198"
                  height="106"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#E5EAE6"
                  strokeWidth="1.5"
                />
                <rect
                  x="42"
                  y="268"
                  width="350"
                  height="58"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#E5EAE6"
                  strokeWidth="1.5"
                />
                <path d="M0 128 H600" stroke="#E5EAE6" strokeWidth="18" />
                <path d="M0 128 H600" stroke="#FFFFFF" strokeWidth="12" />
                <path d="M178 0 V360" stroke="#E5EAE6" strokeWidth="16" />
                <path d="M178 0 V360" stroke="#FFFFFF" strokeWidth="10" />
                <path d="M408 0 V360" stroke="#E5EAE6" strokeWidth="14" />
                <path d="M408 0 V360" stroke="#FFFFFF" strokeWidth="8" />
                <path d="M0 264 H600" stroke="#E5EAE6" strokeWidth="12" />
                <path d="M0 264 H600" stroke="#FFFFFF" strokeWidth="7" />
                <text
                  x="295"
                  y="132"
                  textAnchor="middle"
                  fill="#65716D"
                  fontFamily="Inter, sans-serif"
                  fontSize="11"
                  fontWeight="600"
                  letterSpacing="0.06em"
                >
                  HAR GYAN SINGH ARYA MARG
                </text>
                <text
                  x="178"
                  y="210"
                  textAnchor="middle"
                  transform="rotate(-90 178 210)"
                  fill="#65716D"
                  fontFamily="Inter, sans-serif"
                  fontSize="10"
                  fontWeight="600"
                  letterSpacing="0.06em"
                >
                  SOUTH EX I BLOCK E
                </text>
                <text
                  x="115"
                  y="268"
                  textAnchor="middle"
                  fill="#65716D"
                  fontFamily="Inter, sans-serif"
                  fontSize="10"
                  fontWeight="600"
                >
                  RING ROAD (MAHATMA GANDHI MARG)
                </text>
                <circle cx="96" cy="264" r="6" fill="#237C70" />
                <text
                  x="108"
                  y="253"
                  fill="#173F38"
                  fontFamily="Inter, sans-serif"
                  fontSize="10"
                  fontWeight="600"
                >
                  South Extension Metro
                </text>
                <text
                  x="97"
                  y="74"
                  textAnchor="middle"
                  fill="#237C70"
                  fontFamily="Inter, sans-serif"
                  fontSize="10"
                  fontWeight="600"
                >
                  Block E Park
                </text>
                <circle
                  cx="294"
                  cy="186"
                  r="24"
                  fill="#237C70"
                  fillOpacity="0.16"
                />
                <path
                  d="M294 152 C280 152 270 162 270 175 C270 192 294 214 294 214 C294 214 318 192 318 175 C318 162 308 152 294 152 Z"
                  fill="#173F38"
                />
                <circle cx="294" cy="175" r="7" fill="#FFFFFF" />
              </svg>

              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-4 rounded-lg border border-border bg-surface/95 px-4 py-3 shadow-sm backdrop-blur-sm sm:right-auto">
                <div>
                  <p className="font-display text-[17px] font-semibold leading-tight text-primary">
                    Sharma Multispeciality Clinic
                  </p>
                  <p className="mt-0.5 text-[13px] text-on-surface-muted">
                    E-16, South Extension I, New Delhi 110049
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
