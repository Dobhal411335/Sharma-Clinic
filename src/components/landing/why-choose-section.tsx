import { ClipboardCheck, Clock, HeartHandshake, LayoutGrid } from "lucide-react";
import Image from "next/image";

const REASONS = [
  {
    icon: HeartHandshake,
    title: "Compassionate Care",
    description:
      "We listen first and treat every patient with warmth, respect, and personal attention. Your comfort and peace of mind matter at every step of your visit.",
  },
  {
    icon: LayoutGrid,
    title: "Experienced Specialists",
    description:
      "Our doctors bring trusted clinical expertise across multiple specialties under one roof. You get accurate guidance and coordinated care without running between clinics.",
  },
  {
    icon: ClipboardCheck,
    title: "Modern Diagnostics",
    description:
      "Timely tests and clear evaluations help us catch concerns early and plan effectively. Everything is streamlined so you spend less time waiting and more time healing.",
  },
  {
    icon: Clock,
    title: "Transparent & Timely Care",
    description:
      "We keep treatment options clear, honest, and easy to understand from day one. Smooth scheduling and prompt follow-ups make quality healthcare stress-free.",
  },
] as const;

export function WhyChooseSection() {
  return (
    <section className="bg-warm-cream py-16 lg:py-20">
      <div className="mx-auto grid max-w-[1290px] grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-xl border border-border bg-warm-cream shadow-sm p-1.5">
            <Image
              width={250}
              height={250}
              loading="lazy"
              src="/images/why-choose-us.jpg"
              alt="Doctor listening attentively to a patient during a clinic consultation"
              className="aspect-[4/3] rounded-xl hover:scale-105 transition-all duration-300 w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-6">
          <div>
            <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              WHY CHOOSE US
            </span>
            <h2 className="mt-2 font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
              Why Patients Choose Sharma Multispeciality Clinic.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {REASONS.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="group flex flex-col hover:border-primary transition-all duration-300 gap-3 rounded-lg border border-border bg-warm-cream p-5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-soft-mint text-primary">
                  <Icon className="h-5 w-5 group-hover:scale-115" aria-hidden="true" />
                </span>
                <h3 className="font-display text-[14px] font-semibold leading-5 text-on-surface">
                  {title}
                </h3>
                <p className="text-[13px] leading-5 text-on-surface-muted">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
