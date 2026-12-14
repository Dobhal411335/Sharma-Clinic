import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MapPin, Phone } from "lucide-react";

import { DoctorsAboutSection } from "@/components/doctors/doctors-about-section";
import { DoctorsDirectory } from "@/components/doctors/doctors-directory";
import { DoctorsServicesSection } from "@/components/doctors/doctors-services-section";
import { pageSeo } from "@/data/site";
import { buildDoctorWeekSchedule } from "@/features/doctors/doctor-availability.service";
import {
  getDoctorPageConfig,
  getDoctorProfileFacets,
  getDoctorProfiles,
} from "@/features/doctors/doctors.service";
import { doctorProfileSlug } from "@/types/doctors";
import type { DoctorWeekSchedule } from "@/types/doctors-availability";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: pageSeo.doctors.title,
  description: pageSeo.doctors.description,
};

export default async function DoctorsPage() {
  const [pageConfig, doctors, facets] = await Promise.all([
    getDoctorPageConfig(),
    getDoctorProfiles(),
    getDoctorProfileFacets(),
  ]);

  const scheduleEntries = await Promise.all(
    doctors
      .filter((doc) => Boolean(doc.staffDoctorId))
      .map(async (doc) => {
        const schedule = await buildDoctorWeekSchedule({
          doctorId: doc.staffDoctorId!,
          doctorSlug: doctorProfileSlug(doc.name),
          daysCount: 7,
        }).catch(() => null);
        return [doc.id, schedule] as const;
      }),
  );

  const schedulesByDoctorId: Record<string, DoctorWeekSchedule> =
    Object.fromEntries(
      scheduleEntries.filter(
        (entry): entry is readonly [string, DoctorWeekSchedule] =>
          entry[1] !== null,
      ),
    );

  return (
    <div className="bg-surface">
      <DoctorsAboutSection config={pageConfig} />

      <Suspense fallback={null}>
        <DoctorsDirectory
          doctors={doctors}
          facets={facets}
          schedulesByDoctorId={schedulesByDoctorId}
        />
      </Suspense>

      <DoctorsServicesSection config={pageConfig} />

      {/* Final Clinic Assistance CTA */}
      <section
        id="clinic-cta"
        className="border-t border-border bg-soft-mint py-16"
      >
        <div className="mx-auto max-w-[1290px] px-6">
          <div className="flex flex-col items-start justify-between gap-8 rounded-xl border border-border bg-surface p-8 shadow-sm lg:flex-row lg:items-center lg:p-10">
            <div className="max-w-2xl">
              <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                NEED GUIDANCE?
              </span>
              <h2 className="mt-2 font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
                Cannot find the right specialist?
              </h2>
              <p className="mt-2 text-[17px] leading-[28px] text-on-surface-muted">
                Contact our clinic desk and our team will help connect you with
                the appropriate department or consultation slot.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-4">
              <a
                href="tel:+919870320577"
                className="inline-flex items-center justify-center gap-2 rounded bg-primary px-6 py-3 text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call Clinic</span>
              </a>
              <Link
                href="/contact-us-sharma-multispeciality-clinic-south-extension-i-new-delhi"
                className="inline-flex items-center justify-center gap-2 rounded border border-primary bg-surface px-6 py-3 text-[14px] font-semibold text-primary transition-colors hover:bg-warm-cream"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>Contact Our Clinic</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
