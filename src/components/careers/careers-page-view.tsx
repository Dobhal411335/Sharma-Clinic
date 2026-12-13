import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import { CareerApplicationForm } from "@/components/careers/career-application-form";
import { careersPage } from "@/data/careers";

function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function CareersPageView({
  name,
  emails,
  phones,
  addresses,
}: {
  name: string;
  emails: string[];
  phones: string[];
  addresses: string[];
}) {
  return (
    <>
      <section
        className="bg-primary text-on-primary"
        aria-label="Careers banner"
      >
        <div className="container-page flex min-h-[16rem] flex-col justify-end py-12 sm:min-h-[20rem] sm:py-16">
          <nav className="font-body text-sm text-soft-mint/80" aria-label="Breadcrumb">
            <Link href="/" className="transition-colors hover:text-on-primary">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="font-medium text-on-primary">Careers</span>
          </nav>
          <span className="mt-8 inline-block self-start rounded-sm bg-secondary/30 px-3 py-1 font-label text-xs font-semibold tracking-[0.75px] text-soft-mint uppercase">
            Careers
          </span>
          <p className="mt-4 max-w-3xl font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl lg:text-5xl">
            {careersPage.bannerLine}
          </p>
          <div className="mt-6 h-1 w-20 rounded bg-secondary" />
        </div>
      </section>

      <section className="bg-warm-cream" aria-labelledby="careers-heading">
        <div className="container-page section-space py-12 sm:py-16 lg:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.15fr)]">
            <div>
              <h1
                id="careers-heading"
                className="font-display text-3xl leading-tight font-bold tracking-tight text-primary sm:text-4xl"
              >
                {careersPage.titleLead} {name}.
              </h1>
              <p className="mt-5 font-body text-base leading-relaxed text-on-surface-muted sm:text-[1.05rem]">
                {careersPage.body}
              </p>

              <div className="mt-8 space-y-4">
                <article className="rounded-xl border border-border bg-surface p-7 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex size-11 items-center justify-center rounded-lg bg-soft-mint text-primary">
                    <Mail className="size-5 text-secondary" aria-hidden />
                  </div>
                  <h2 className="mt-5 font-title text-lg font-semibold text-primary">
                    Send Your CV / Resume
                  </h2>
                  <ul className="mt-4 space-y-2">
                    {emails.map((email) => (
                      <li key={email}>
                        <a
                          href={`mailto:${email}`}
                          className="font-body text-sm font-medium text-secondary underline-offset-4 hover:underline"
                        >
                          {email}
                        </a>
                      </li>
                    ))}
                  </ul>
                </article>

                <article className="rounded-xl border border-border bg-surface p-7 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex size-11 items-center justify-center rounded-lg bg-soft-mint text-primary">
                    <Phone className="size-5 text-secondary" aria-hidden />
                  </div>
                  <h2 className="mt-5 font-title text-lg font-semibold text-primary">Inquiries</h2>
                  <ul className="mt-4 space-y-2">
                    {phones.map((phone) => (
                      <li key={phone}>
                        <a
                          href={phoneHref(phone)}
                          className="font-body text-sm font-medium text-on-surface transition-colors hover:text-secondary"
                        >
                          {phone}
                        </a>
                      </li>
                    ))}
                  </ul>
                </article>

                <article className="rounded-xl border border-border bg-surface p-7 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex size-11 items-center justify-center rounded-lg bg-soft-mint text-primary">
                    <MapPin className="size-5 text-secondary" aria-hidden />
                  </div>
                  <h2 className="mt-5 font-title text-lg font-semibold text-primary">Work Locations</h2>
                  <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                    {addresses.map((address) => (
                      <li key={address}>
                        <p className="font-body text-sm leading-relaxed text-on-surface-muted">{address}</p>
                      </li>
                    ))}
                  </ul>
                </article>
              </div>
            </div>

            <CareerApplicationForm />
          </div>
        </div>
      </section>
    </>
  );
}
