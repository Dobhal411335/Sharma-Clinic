import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getDoctorServiceIcon } from "@/features/doctors/doctor-service-icons";
import type { DoctorPageConfig } from "@/types/doctors";

type DoctorsServicesSectionProps = {
  config: DoctorPageConfig;
};

export function DoctorsServicesSection({ config }: DoctorsServicesSectionProps) {
  const services = config.services.filter((service) => service.active);
  if (
    !config.servicesHeading &&
    !config.servicesSubheading &&
    services.length === 0
  ) {
    return null;
  }

  return (
    <section
      className="border-t border-border bg-warm-cream py-14 md:py-16"
      aria-labelledby="doctors-services-heading"
    >
      <div className="mx-auto max-w-[1290px] px-6">
        <div className="mb-10 flex flex-col gap-4 lg:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              OUR SERVICES
            </span>
            {config.servicesHeading ? (
              <h2
                id="doctors-services-heading"
                className="mt-2 font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]"
              >
                {config.servicesHeading}
              </h2>
            ) : null}
          </div>
          {config.servicesSubheading ? (
            <p className="max-w-md text-[15px] leading-6 text-justify text-on-surface-muted">
              {config.servicesSubheading}
            </p>
          ) : null}
        </div>

        {services.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {services.map((service) => {
              const Icon = getDoctorServiceIcon(service.iconKey);
              const href = service.readMoreUrl?.trim() || "#";

              return (
                <article
                  key={service.id}
                  className="group flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-6 shadow-sm transition-colors hover:border-secondary"
                >
                  <div>
                    <div className="mb-4 flex items-center gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-soft-mint text-secondary">
                        <Icon className="h-5 w-5 group-hover:scale-105 group-hover:-translate-y-0.5 transition-all duration-300" aria-hidden />
                      </span>
                      <h3 className="font-display text-[17px] font-semibold text-primary">
                        {service.name}
                      </h3>
                    </div>
                    <p className="text-[13px] leading-5 text-on-surface-muted">
                      {service.description}
                    </p>
                  </div>
                  <Link
                    href={href}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-secondary transition-colors hover:text-primary"
                  >
                    <span>Read More</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden
                    />
                  </Link>
                </article>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
