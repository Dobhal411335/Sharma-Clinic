import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { BookAppointmentWizard } from "@/components/doctors/book-appointment-wizard";
import { pageSeo } from "@/data/site";
import {
  getDoctorBySlug,
  getDoctorProfiles,
} from "@/features/doctors/doctors.service";
import {
  doctorProfileSlug,
  formatDoctorDisplayName,
} from "@/types/doctors";

/** Need live searchParams (`date`, `start`) from the doctor schedule deep-link. */
export const dynamic = "force-dynamic";

type BookAppointmentPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ date?: string; start?: string }>;
};

export async function generateStaticParams() {
  const doctors = await getDoctorProfiles();
  return doctors
    .filter((doctor) => Boolean(doctor.staffDoctorId))
    .map((doctor) => ({
      slug: doctorProfileSlug(doctor.name),
    }));
}

export async function generateMetadata({
  params,
}: BookAppointmentPageProps): Promise<Metadata> {
  const { slug } = await params;
  const doctor = await getDoctorBySlug(slug);
  if (!doctor) {
    return { title: pageSeo.doctorNotFound.title };
  }

  const name = formatDoctorDisplayName(doctor.name);
  return {
    title: `Book appointment · ${name}`,
    description: `Book an appointment with ${name} at Sharma Clinic.`,
  };
}

export default async function BookAppointmentPage({
  params,
  searchParams,
}: BookAppointmentPageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const doctor = await getDoctorBySlug(slug);

  if (!doctor) {
    notFound();
  }

  const initialDate =
    typeof query.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(query.date)
      ? query.date
      : undefined;
  const initialStart =
    typeof query.start === "string" &&
      /^([01]\d|2[0-3]):([0-5]\d)$/.test(query.start.trim())
      ? query.start.trim().slice(0, 5)
      : undefined;

  return (
    <div className="min-h-screen bg-warm-cream">
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1400px] px-6 py-12 text-sm text-on-surface-muted">
            Loading booking form…
          </div>
        }
      >
        <BookAppointmentWizard
          doctor={doctor}
          initialDate={initialDate}
          initialStart={initialStart}
        />
      </Suspense>
    </div>
  );
}
