import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { DoctorShowcaseCard } from "@/components/doctors/doctor-showcase-card";
import type { DoctorProfile } from "@/types/doctors";

type OtherDoctorsSectionProps = {
  doctors: DoctorProfile[];
};

export function OtherDoctorsSection({ doctors }: OtherDoctorsSectionProps) {
  if (doctors.length === 0) return null;

  return (
    <section
      className="border-t border-border bg-warm-cream py-16"
      aria-labelledby="other-doctors-heading"
    >
      <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex max-w-2xl flex-col gap-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              OUR MEDICAL TEAM
            </span>
            <h2
              id="other-doctors-heading"
              className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]"
            >
              Meet Our Other Specialists.
            </h2>
            <p className="text-[15px] leading-6 text-on-surface-muted">
              Explore other experienced doctors consulting at Sharma
              Multispeciality Clinic.
            </p>
          </div>

          <Link
            href="/doctors"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-border bg-surface px-5 py-2.5 text-[12px] font-semibold text-primary transition-colors hover:bg-soft-mint sm:self-end"
          >
            <span>View All Doctors</span>
            <ArrowRight className="h-4 w-4 text-secondary" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-2 lg:grid-cols-3">
          {doctors.slice(0, 3).map((doc) => (
            <DoctorShowcaseCard key={doc.id} doctor={doc} />
          ))}
        </div>
      </div>
    </section>
  );
}
