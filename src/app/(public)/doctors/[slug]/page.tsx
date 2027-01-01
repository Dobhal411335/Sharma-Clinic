import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DoctorDetailsHero } from "@/components/doctors/doctor-details-hero";
import { DoctorReviewsSection } from "@/components/doctors/doctor-reviews-section";
import { DoctorWeekScheduleSection } from "@/components/doctors/doctor-week-schedule";
import { OtherDoctorsSection } from "@/components/doctors/other-doctors-section";
import { pageSeo } from "@/data/site";
import { getDoctorCustomerReviews } from "@/features/customer-reviews/customer-reviews.service";
import { buildDoctorWeekSchedule } from "@/features/doctors/doctor-availability.service";
import {
  getDoctorBySlug,
  getDoctorProfiles,
} from "@/features/doctors/doctors.service";
import { plainTextForShare } from "@/lib/share-text";
import {
  doctorProfileSlug,
  formatDoctorDisplayName,
} from "@/types/doctors";

/** Week schedule must use the live clinic calendar, not a stale static build. */
export const dynamic = "force-dynamic";

type DoctorDetailsPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const doctors = await getDoctorProfiles();
  return doctors.map((doctor) => ({
    slug: doctorProfileSlug(doctor.name),
  }));
}

export async function generateMetadata({
  params,
}: DoctorDetailsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const doctor = await getDoctorBySlug(slug);
  if (!doctor) {
    return { title: pageSeo.doctorNotFound.title };
  }

  const name = formatDoctorDisplayName(doctor.name);
  const specialty = doctor.specializations[0]?.trim();
  const aboutText = plainTextForShare(doctor.about, 160);
  const description =
    aboutText || (specialty ? `${name} — ${specialty}` : name);

  return {
    title: name,
    description,
  };
}

export default async function DoctorDetailsPage({
  params,
}: DoctorDetailsPageProps) {
  const { slug } = await params;
  const [doctor, allDoctors] = await Promise.all([
    getDoctorBySlug(slug),
    getDoctorProfiles(),
  ]);

  if (!doctor) {
    notFound();
  }

  const otherDoctors = allDoctors.filter((item) => item.id !== doctor.id);

  const [weekSchedule, doctorReviews] = await Promise.all([
    doctor.staffDoctorId
      ? buildDoctorWeekSchedule({
          doctorId: doctor.staffDoctorId,
          doctorSlug: doctorProfileSlug(doctor.name),
          daysCount: 30,
        })
      : Promise.resolve(null),
    getDoctorCustomerReviews(
      [doctor.staffDoctorId ?? "", doctor.id].filter(Boolean),
    ),
  ]);

  const displayName = formatDoctorDisplayName(doctor.name);

  return (
    <div className="bg-background">
      <DoctorDetailsHero doctor={doctor} />

      {weekSchedule ? (
        <DoctorWeekScheduleSection doctor={doctor} schedule={weekSchedule} />
      ) : null}

      <DoctorReviewsSection
        doctorId={doctor.staffDoctorId || doctor.id}
        doctorName={displayName}
        reviews={doctorReviews}
      />

      <OtherDoctorsSection doctors={otherDoctors} />
    </div>
  );
}
