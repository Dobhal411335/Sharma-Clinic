import { CalendarCheck, Layers, MapPin, UserCheck } from "lucide-react";

const PILLARS = [
  {
    icon: Layers,
    title: "Four Outpatient Specialities",
    description: "Dermatology, Internal Medicine, Psychiatry, and Pediatrics.",
  },
  {
    icon: UserCheck,
    title: "Dedicated Specialists",
    description: "Qualified physicians focused on attentive clinical evaluation.",
  },
  {
    icon: MapPin,
    title: "South Extension I Clinic",
    description: "Accessible neighbourhood location in Block E, New Delhi.",
  },
  {
    icon: CalendarCheck,
    title: "Direct Appointment Desk",
    description: "Easy online request form or direct phone scheduling.",
  },
] as const;

export function TrustPillarsBar() {
  return (
    <section
      aria-label="Clinic highlights"
      className="border-y border-border bg-soft-mint py-10"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 px-6 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map(({ icon: Icon, title, description }) => (
          <div key={title} className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-primary">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-[14px] font-semibold leading-5 text-on-soft-mint">
                {title}
              </h2>
              <p className="mt-1 text-[13px] leading-5 text-on-soft-mint/85">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
