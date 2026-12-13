import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  doctorProfileSlug,
  formatDoctorDisplayName,
  type DoctorProfile,
} from "@/types/doctors";

type OtherDoctorsSectionProps = {
  doctors: DoctorProfile[];
};

export function OtherDoctorsSection({ doctors }: OtherDoctorsSectionProps) {
  if (doctors.length === 0) return null;

  return (
    <section
      className="bg-surface py-16"
      aria-labelledby="other-doctors-heading"
    >
      <div className="mx-auto flex max-w-[1290px] flex-col gap-8 px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              OTHER SPECIALISTS
            </span>
            <h2
              id="other-doctors-heading"
              className="mt-1.5 font-display text-[28px] leading-[34px] font-bold tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]"
            >
              Related Doctors at Sharma Clinic.
            </h2>
          </div>

          <Link
            href="/doctors"
            className="inline-flex shrink-0 items-center gap-1.5 self-start font-label text-sm font-semibold text-primary transition-colors hover:text-secondary sm:self-end"
          >
            <span>View All Doctors</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
          {doctors.slice(0, 4).map((doc) => {
            const displayName = formatDoctorDisplayName(doc.name);
            const slug = doctorProfileSlug(doc.name);
            const specialty = doc.specializations[0]?.trim() || "Specialist";
            const summary =
              doc.qualificationCards[0]?.heading?.trim() ||
              doc.specializations.join(" · ") ||
              "Experienced Specialist";

            return (
              <article
                key={doc.id}
                className="group flex flex-col items-center gap-5 rounded-xl border border-border bg-warm-cream p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:flex-row"
              >
                <div className="relative size-28 shrink-0 overflow-hidden rounded-lg border border-border bg-surface">
                  <Image
                    src={doc.photoUrl}
                    alt={displayName}
                    fill
                    className="object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    sizes="112px"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2 text-center sm:text-left">
                  <span className="self-center rounded-sm bg-soft-mint px-2.5 py-0.5 font-label text-[11px] font-semibold uppercase tracking-wider text-primary sm:self-start">
                    {specialty}
                  </span>
                  <h3 className="font-title text-[20px] leading-[28px] font-semibold text-on-surface">
                    {displayName}
                  </h3>
                  <p className="line-clamp-1 font-body text-[13px] text-on-surface-muted">
                    {summary}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2 sm:justify-start">
                    <Link
                      href={`/doctors/${slug}`}
                      className="rounded border border-border bg-surface px-4 py-2 font-label text-xs font-semibold text-primary transition-colors hover:bg-soft-mint"
                    >
                      View Profile
                    </Link>
                    {doc.staffDoctorId ? (
                      <Link
                        href={`/book-appointment/${slug}`}
                        className="rounded bg-primary px-4 py-2 font-label text-xs font-semibold text-on-primary transition-colors hover:bg-secondary"
                      >
                        Book Appointment
                      </Link>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
