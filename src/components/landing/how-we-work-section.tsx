import Link from "next/link";
import { ArrowUpRight, Building2, CalendarDays, CalendarPlus, FileText, UserSearch } from "lucide-react";

const steps = [
  {
    id: "choose-doctor",
    stepLabel: "Step 01",
    title: "Choose a Doctor",
    description:
      "Select the medical speciality or doctor suited to your needs.",
    icon: UserSearch,
  },
  {
    id: "select-date",
    stepLabel: "Step 02",
    title: "Select Your Preferred Date",
    description:
      "Pick a convenient day and time slot during clinic hours.",
    icon: CalendarDays,
  },
  {
    id: "submit-details",
    stepLabel: "Step 03",
    title: "Submit Your Appointment Details",
    description:
      "Share your contact details so our team can confirm your slot.",
    icon: FileText,
  },
  {
    id: "visit-clinic",
    stepLabel: "Step 04",
    title: "Visit the Clinic",
    description:
      "Arrive at our South Extension I clinic for your consultation.",
    icon: Building2,
  },
] as const;

export function HowWeWorkSection() {
  return (
    <section
      className="bg-warm-cream py-16 lg:py-20"
      aria-labelledby="how-we-work-heading"
    >
      <div className="mx-auto max-w-[1290px] px-6">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
            SIMPLE PROCESS
          </span>
          <h2
            id="how-we-work-heading"
            className="mt-2 font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]"
          >
            Your Healthcare Journey, Made Simple.
          </h2>
        </div>

        <div className="relative grid grid-cols-1 gap-8 md:grid-cols-4">
          <div
            className="absolute top-7 right-[12%] left-[12%] hidden h-px bg-border md:block"
            aria-hidden="true"
          />

          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.id}
                className="relative flex flex-col items-center gap-4 text-center"
              >
                <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-border bg-soft-mint text-primary">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                    {step.stepLabel}
                  </span>
                  <h3 className="mt-1 font-display text-[17px] font-semibold text-on-surface">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-[13px] leading-5 text-on-surface-muted">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex justify-center">
          <Link
            href="/doctors"
            className="group inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-primary bg-primary px-6 py-3 text-[13px] font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-secondary hover:bg-secondary hover:shadow-md focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none active:scale-[0.98]"
          >
            <CalendarPlus className="size-4 shrink-0" aria-hidden="true" />
            <span>Book Appointment</span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-white transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
