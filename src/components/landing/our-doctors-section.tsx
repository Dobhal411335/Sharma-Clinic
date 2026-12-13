"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useMemo, useState } from "react";

import { DoctorShowcaseCard } from "@/components/doctors/doctor-showcase-card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import type { DoctorProfile } from "@/types/doctors";

type OurDoctorsSectionProps = {
  doctors: DoctorProfile[];
  specialities: string[];
};

export function OurDoctorsSection({ doctors, specialities }: OurDoctorsSectionProps) {
  const [selectedSpeciality, setSelectedSpeciality] = useState<string>("all");
  const [carouselKey, setCarouselKey] = useState(0);

  const filteredDoctors = useMemo(() => {
    if (selectedSpeciality === "all") return doctors;
    return doctors.filter((doctor) =>
      doctor.specializations.some(
        (item) => item.toLowerCase() === selectedSpeciality.toLowerCase(),
      ),
    );
  }, [doctors, selectedSpeciality]);

  if (doctors.length === 0) return null;

  const tabs = ["all", ...specialities];

  return (
    <section
      id="doctors"
      className="border-t border-border bg-surface py-16 lg:py-20"
      aria-labelledby="our-doctors-heading"
    >
      <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex max-w-2xl flex-col gap-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              OUR MEDICAL TEAM
            </span>
            <h2
              id="our-doctors-heading"
              className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]"
            >
              Meet the Doctors Behind Your Care.
            </h2>
            <p className="text-[15px] leading-6 text-on-surface-muted">
              Get to know our medical professionals, explore their specialities
              and choose a doctor for your consultation.
            </p>
          </div>

          <Link
            href="/doctors"
            className="inline-flex items-center gap-2 self-start rounded-lg border border-border bg-warm-cream px-5 py-2.5 text-[12px] font-semibold text-primary transition-colors hover:bg-soft-mint lg:self-end"
          >
            <span>View All Doctors</span>
            <ArrowUpRight className="h-4 w-4 text-secondary" aria-hidden="true" />
          </Link>
        </div>

        {specialities.length > 0 ? (
          <div
            className="flex flex-wrap items-center gap-2.5"
            role="tablist"
            aria-label="Filter doctors by speciality"
          >
            {tabs.map((speciality) => {
              const isActive = selectedSpeciality === speciality;
              const label = speciality === "all" ? "All Doctors" : speciality;
              return (
                <button
                  key={speciality}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setSelectedSpeciality(speciality);
                    setCarouselKey((key) => key + 1);
                  }}
                  className={cn(
                    "rounded px-5 py-2 text-[12px] font-semibold transition-colors",
                    isActive
                      ? "bg-primary text-on-primary"
                      : "border border-border bg-warm-cream text-on-surface hover:bg-soft-mint",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        ) : null}

        {filteredDoctors.length === 0 ? (
          <p className="mt-8 text-center text-sm text-on-surface-muted">
            No doctors found for this speciality.
          </p>
        ) : (
          <div className="relative py-5">
            <Carousel
              key={carouselKey}
              opts={{ align: "start", loop: filteredDoctors.length > 3 }}
              className="w-full"
            >
              <CarouselContent className="-ml-6">
                {filteredDoctors.map((doctor) => (
                  <CarouselItem
                    key={doctor.id}
                    className="basis-[85%] pl-6 sm:basis-1/2 lg:basis-1/3 py-5"
                  >
                    <DoctorShowcaseCard doctor={doctor} />
                  </CarouselItem>
                ))}
              </CarouselContent>

              {filteredDoctors.length > 1 ? (
                <>
                  <CarouselPrevious className="left-0 size-10 border-border bg-surface text-primary shadow-sm hover:bg-warm-cream disabled:hidden md:-left-4" />
                  <CarouselNext className="right-0 size-10 border-border bg-surface text-primary shadow-sm hover:bg-warm-cream disabled:hidden md:-right-4" />
                </>
              ) : null}
            </Carousel>
          </div>
        )}
      </div>
    </section>
  );
}
