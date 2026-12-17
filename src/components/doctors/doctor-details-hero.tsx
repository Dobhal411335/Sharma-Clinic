import Image from "next/image";
import Link from "next/link";
import {
  Award,
  CalendarCheck,
  CalendarDays,
  ChevronRight,
  Clock,
  Info,
  Mail,
  MapPin,
  Phone,
  Stethoscope,
  Wallet,
} from "lucide-react";

import { HtmlBlock } from "@/features/webpages/utils/html-block";
import { isFilledText } from "@/features/webpages/utils/is-filled-text";
import { formatPaiseToInr } from "@/lib/utils";
import {
  doctorProfileSlug,
  formatDoctorDisplayName,
  type DoctorProfile,
} from "@/types/doctors";

function doctorGivenName(rawName: string): string {
  const display = formatDoctorDisplayName(rawName);
  const withoutTitle = display
    .replace(
      /^(Prof\.\s*Dr\.|Assoc\.\s*Prof\.\s*Dr\.|Assoc\.\s*Prof\.|Prof\.|Surgeon\.|MD\.|Dr\.)\s+/i,
      "",
    )
    .trim();
  return withoutTitle.split(/\s+/).join(" ") || display;
}

type DoctorDetailsHeroProps = {
  doctor: DoctorProfile;
};

export function DoctorDetailsHero({ doctor }: DoctorDetailsHeroProps) {
  const displayName = formatDoctorDisplayName(doctor.name);
  const givenName = doctorGivenName(doctor.name);
  const specialty = doctor.specializations.map((item) => item.trim()).filter(Boolean);
  const phone = doctor.phone.trim();
  const email = doctor.email.trim();
  const location =
    doctor.location.trim() ||
    [doctor.city, doctor.state].filter(Boolean).join(", ");
  const about = doctor.about.trim();
  const qualificationTitle =
    doctor.qualificationTitle.trim() || "Qualifications & Experience";
  const qualificationCards = (doctor.qualificationCards ?? []).filter(
    (card) =>
      card.heading.trim() ||
      card.descriptions.some((description) => isFilledText(description)),
  );
  const canBook = Boolean(doctor.staffDoctorId);
  const bookingHref = `/book-appointment/${doctorProfileSlug(doctor.name)}`;

  return (
    <>
      {/* Breadcrumb + Doctor Profile Hero */}
      <section
        className="border-b border-border bg-warm-cream py-10 lg:py-14"
        aria-labelledby="doctor-details-heading"
      >
        <div className="mx-auto max-w-[1290px] px-6">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex items-center gap-2 text-[13px] text-on-surface-muted"
          >
            <Link href="/" className="transition-colors hover:text-primary">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link href="/doctors" className="transition-colors hover:text-primary">
              Doctors
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium text-primary">{displayName}</span>
          </nav>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Framed Doctor Portrait */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border bg-surface p-2.5 shadow-md">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-soft-mint">
                  <Image
                    src={doctor.photoUrl}
                    alt={displayName}
                    fill
                    priority
                    className="object-cover object-top"
                    sizes="(max-width: 1024px) 92vw, 38vw"
                  />
                </div>
              </div>
            </div>

            {/* Right: Key Profile Details */}
            <div className="flex flex-col items-start gap-5 lg:col-span-7">
              {specialty.length > 0 ? (
                <span className="rounded-sm bg-soft-mint px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
                  {specialty[0]}
                </span>
              ) : null}

              <h1
                id="doctor-details-heading"
                className="font-display text-[32px] font-bold leading-[38px] tracking-[-0.5px] text-primary sm:text-[48px] sm:leading-[56px] sm:tracking-[-1px]"
              >
                {displayName}
              </h1>

              {/* 2x2 Key Information Card */}
              <div className="grid w-full grid-cols-1 gap-4 rounded-xl border border-border bg-surface p-5 sm:grid-cols-2">
                {specialty.length > 0 ? (
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-soft-mint text-primary">
                      <Stethoscope className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.75px] text-on-surface-muted">
                        Specialisation
                      </p>
                      <p className="mt-0.5 text-[15px] leading-6 text-on-surface">
                        {specialty.join(" · ")}
                      </p>
                    </div>
                  </div>
                ) : null}

                {phone ? (
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-soft-mint text-primary">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.75px] text-on-surface-muted">
                        Clinic Appointment Desk
                      </p>
                      <a
                        href={`tel:${phone.replace(/\s/g, "")}`}
                        className="mt-0.5 inline-block text-[15px] tabular-nums text-primary transition-colors hover:text-secondary"
                      >
                        {phone}
                      </a>
                    </div>
                  </div>
                ) : null}

                {email ? (
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-soft-mint text-primary">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold uppercase tracking-[0.75px] text-on-surface-muted">
                        Email
                      </p>
                      <a
                        href={`mailto:${email}`}
                        className="mt-0.5 block truncate text-[15px] text-primary transition-colors hover:text-secondary"
                      >
                        {email}
                      </a>
                    </div>
                  </div>
                ) : null}

                {location ? (
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-soft-mint text-primary">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.75px] text-on-surface-muted">
                        Clinic Location
                      </p>
                      <p className="mt-0.5 text-[15px] leading-6 text-on-surface">
                        {location}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Action Buttons -> Direct link to Appointment Page */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                {canBook ? (
                  <Link
                    href={bookingHref}
                    className="inline-flex items-center justify-center gap-2 rounded bg-primary px-6 py-3 text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Book Appointment</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded bg-primary/50 px-6 py-3 text-[14px] font-semibold text-on-primary"
                  >
                    <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Book Appointment</span>
                  </button>
                )}

                {phone ? (
                  <a
                    href={`tel:${phone.replace(/\s/g, "")}`}
                    className="inline-flex items-center justify-center gap-2 rounded border border-primary bg-surface px-6 py-3 text-[14px] font-semibold text-primary transition-colors hover:bg-soft-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>Call Clinic</span>
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: About the Doctor + Consultation Information (Split Layout) */}
      <section className="border-b border-border bg-surface py-14 lg:py-16">
        <div className="mx-auto grid max-w-[1290px] grid-cols-1 items-start gap-10 px-6 lg:grid-cols-12">
          {/* Left 7 cols: About & Qualifications */}
          <div className="flex flex-col gap-10 lg:col-span-7">
            <div className="flex flex-col gap-4">
              <span className="font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                ABOUT THE DOCTOR
              </span>
              <h2 className="font-display text-[28px] leading-[34px] font-bold tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
                {isFilledText(about) ? `About ${givenName}` : "Clinical Background & Approach."}
              </h2>

              {isFilledText(about) ? (
                <HtmlBlock
                  html={about}
                  className="max-w-prose text-justify font-body text-[16px] leading-7 text-on-surface-muted"
                />
              ) : (
                <p className="max-w-prose font-body text-[16px] leading-7 text-on-surface-muted">
                  At Sharma Multispeciality Clinic, consultations focus on unhurried evaluation, clear explanation of diagnostic findings, and practical follow-up plans tailored to each patient.
                </p>
              )}

              {specialty.length > 0 ? (
                <div className="pt-2">
                  <h3 className="mb-3 font-title text-[17px] font-semibold text-on-surface">
                    Department Focus Areas
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    {specialty.map((area) => (
                      <span
                        key={area}
                        className="rounded border border-border bg-warm-cream px-3.5 py-2 font-body text-[13px] text-on-surface"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {qualificationCards.length > 0 ? (
              <div className="flex flex-col gap-4">
                <h2 className="font-display text-[26px] leading-[34px] font-semibold tracking-[-0.25px] text-primary">
                  {qualificationTitle}
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {qualificationCards.map((card) => (
                    <div
                      key={card.id}
                      className="flex flex-col gap-2 rounded-lg border border-border bg-warm-cream p-5"
                    >
                      {card.heading.trim() ? (
                        <div className="flex items-center gap-2.5 text-primary">
                          <Award
                            className="h-4 w-4 shrink-0 text-secondary"
                            aria-hidden="true"
                          />
                          <h3 className="font-title text-[17px] font-semibold">
                            {card.heading.trim()}
                          </h3>
                        </div>
                      ) : null}
                      <div className="space-y-2">
                        {card.descriptions
                          .filter((description) => isFilledText(description))
                          .map((description, descriptionIndex) => (
                            <HtmlBlock
                              key={`${card.id}-${descriptionIndex}`}
                              html={description}
                              className="text-[13px] leading-5 text-on-surface-muted"
                            />
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Right 5 cols: Consultation Information Card */}
          <aside className="flex flex-col gap-6 rounded-xl border border-border bg-soft-mint p-4 lg:sticky lg:top-24 lg:col-span-5 lg:self-start lg:p-8">
            <div>
              <span className="font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
                CONSULTATION INFORMATION
              </span>
              <h2 className="mt-1 font-display text-[26px] leading-[34px] font-semibold tracking-[-0.25px] text-primary">
                Clinic Visit Details
              </h2>
            </div>

            <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
                <div>
                  <p className="font-title text-[16px] font-semibold text-on-surface">
                    Clinic Location
                  </p>
                  <p className="mt-0.5 font-body text-[13px] leading-5 text-on-surface-muted">
                    {location || "Basement, E-16, Har Gyan Singh Arya Marg, South Extension I, Block E, New Delhi 110049"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-border pt-3">
                <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
                <div>
                  <p className="font-title text-[16px] font-semibold text-on-surface">
                    Consultation Days
                  </p>
                  <p className="mt-0.5 font-body text-[13px] leading-5 text-on-surface-muted">
                    Monday – Saturday (Sunday: Closed)
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-border pt-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
                <div>
                  <p className="font-title text-[16px] font-semibold text-on-surface">
                    Working Hours
                  </p>
                  <p className="mt-0.5 font-body text-[13px] leading-5 text-on-surface-muted">
                    10:30 AM – 1:00 PM &amp; 1:30 PM – 7:00 PM
                  </p>
                </div>
              </div>

              {doctor.consultationFeePaise ? (
                <div className="flex items-start gap-3 border-t border-border pt-3">
                  <Wallet className="mt-0.5 h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
                  <div>
                    <p className="font-title text-[16px] font-semibold text-on-surface">
                      Consultation Fee
                    </p>
                    <p className="mt-0.5 font-body text-[13px] font-semibold text-primary">
                      {formatPaiseToInr(doctor.consultationFeePaise)}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-border bg-surface p-5">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
              <div>
                <h3 className="font-title text-[16px] font-semibold text-primary">
                  Patient Instructions
                </h3>
                <p className="mt-1 font-body text-[13px] leading-5 text-on-surface-muted">
                  Please bring recent prescriptions, diagnostic lab reports, and a list of current medications for your consultation.
                </p>
              </div>
            </div>

            <a
              href="#doctor-availability"
              className="inline-flex w-full items-center justify-center gap-2 rounded bg-primary px-6 py-3 font-label text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              <span>View Available Dates</span>
            </a>
          </aside>
        </div>
      </section>
    </>
  );
}
