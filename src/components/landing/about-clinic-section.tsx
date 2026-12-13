import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

const HIGHLIGHTS = [
  "Private, comfortable consultation rooms for individuals and families",
  "Clear explanation of diagnoses, prescriptions, and next steps",
  "Continuity of care across routine check-ups and specialist visits",
] as const;

export function AboutClinicSection() {
  return (
    <section id="about" className="bg-warm-cream py-16 lg:py-20">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://lh3.googleusercontent.com/aida/ALJJyrDmCxgXJ0BAgdq2zeyKQakKWRw8URwruUQMZYqjlBe6qZ9EVGODBGmBDZ1wtj1pbe53IRpJQrYeWGLMXBDtCsuXDkVwWjo5vdoaWLj08N_oPr2wlqlbTOQqcrULzYPxuaTTcj1v6spE9U-w6HgTMohnuiLPCHm_adhO4uJEwRmc1PQj9Ak1uDolPjYOIZR_ZXHLbI_OSn_bDBLY9IgeN7jLpq16DIsb6mmnMssoK-k0-wotavCoXKgDsOLemOjq2w"
              alt="Modern reception and waiting area inside Sharma Multispeciality Clinic"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col items-start gap-5 lg:col-span-6">
          <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
            ABOUT SHARMA CLINIC
          </span>
          <h2 className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
            Healthcare Built Around You and Your Family.
          </h2>
          <p className="max-w-prose text-[17px] leading-[28px] text-on-surface-muted">
            Sharma Multispeciality Clinic is committed to providing accessible,
            personalised healthcare in a calm, welcoming outpatient setting—without
            the rush or crowds of large hospitals.
          </p>

          <ul className="flex flex-col gap-3 pt-1">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-soft-mint text-primary">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-[15px] leading-6 text-on-surface">
                  {item}
                </span>
              </li>
            ))}
          </ul>

          <div className="pt-2">
            <Link
              href="/doctors"
              className="inline-flex items-center justify-center gap-2 rounded border border-primary bg-surface px-6 py-3 text-[14px] font-semibold text-primary transition-colors hover:bg-soft-mint"
            >
              <span>Meet Our Doctors</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
