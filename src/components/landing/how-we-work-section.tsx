import {
  ArrowRight,
  CalendarCheck,
  FileText,
  MessagesSquare,
  Stethoscope,
} from "lucide-react";

const steps = [
  {
    id: "choose-therapist",
    title: "Choose a Therapist",
    description:
      "Browse our licensed psychologists and select the therapist that best fits your needs.",
    icon: Stethoscope,
  },
  {
    id: "complete-details",
    title: "Complete Your Details",
    description:
      "Fill out a short form so we can understand your concerns and preferences.",
    icon: FileText,
  },
  {
    id: "schedule-session",
    title: "Schedule Your Session",
    description:
      "Select the most convenient date and time for your counseling appointment.",
    icon: CalendarCheck,
  },
  {
    id: "start-session",
    title: "Start Your Session",
    description:
      "Meet your therapist online or in person and begin your journey toward healing.",
    icon: MessagesSquare,
  },
] as const;

export function HowWeWorkSection() {
  return (
    <section
      className="bg-white py-16 sm:py-20 lg:py-24"
      aria-labelledby="how-we-work-heading"
    >
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#e09d82] uppercase">
            How to start your counseling journey
          </p>
          <h2
            id="how-we-work-heading"
            className="mt-4 font-serif text-3xl font-normal tracking-[-0.02em] text-[#2b3440] sm:text-4xl lg:text-[2.75rem]"
          >
            Follow These Simple Steps
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const hasNext = index < steps.length - 1;

            return (
              <div
                key={step.id}
                className="group relative flex flex-col items-center text-center"
              >
                <div className="flex size-12 items-center justify-center text-[#e5a389] transition-transform duration-200 ease-out group-hover:-translate-y-1">
                  <Icon className="size-10 stroke-[1.75]" aria-hidden="true" />
                </div>

                <h3 className="mt-5 font-serif text-xl font-medium text-[#2b3440] sm:text-[1.35rem]">
                  {step.title}
                </h3>

                <p className="mx-auto mt-3 max-w-[16.5rem] text-sm leading-relaxed text-[#5e6a77]">
                  {step.description}
                </p>

                {hasNext ? (
                  <ArrowRight
                    className="pointer-events-none absolute top-[5.25rem] -right-6 hidden size-4 text-[#2b3440]/80 lg:block"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
