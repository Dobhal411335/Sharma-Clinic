import Link from "next/link";
import {
  ArrowRight,
  Baby,
  Brain,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

type StaticServiceCard = {
  id: string;
  title: string;
  badge: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

const STATIC_SERVICES: StaticServiceCard[] = [
  {
    id: "dermatology",
    title: "Dermatology",
    badge: "Skin & Hair",
    description:
      "Comprehensive care for skin, hair, and nail conditions, from acne and allergies to chronic skin disorders. We combine accurate diagnosis with personalized treatments to restore healthy, confident skin.",
    href: "/services",
    icon: Sparkles,
  },
  {
    id: "internal-medicine",
    title: "Internal Medicine",
    badge: "Adult Care",
    description:
      "Focused prevention, diagnosis, and long-term management of adult health conditions such as diabetes, hypertension, thyroid disorders, and infections. Our physicians take a whole-body approach to keep your everyday health on track.",
    href: "/services",
    icon: Stethoscope,
  },
  {
    id: "psychiatry",
    title: "Psychiatry & Mental Health",
    badge: "Wellbeing",
    description:
      "Confidential, judgment-free support for stress, anxiety, depression, sleep disorders, and emotional well-being. We offer compassionate guidance and evidence-based care tailored to your individual journey.",
    href: "/services",
    icon: Brain,
  },
  {
    id: "pediatrics",
    title: "Child Health & Pediatrics",
    badge: "Child Health",
    description:
      "Gentle, attentive medical care for infants, children, and adolescents—covering routine checkups, vaccinations, growth monitoring, and seasonal illnesses. We partner with parents to support every stage of a child's healthy development.",
    href: "/services",
    icon: Baby,
  },
];

export function OurServicesGrid() {
  return (
    <section
      id="specialities"
      className="bg-surface py-16 lg:py-20"
      aria-label="Our medical services"
    >
      <div className="mx-auto flex max-w-[1290px] flex-col gap-10 px-6">
        <div className="flex max-w-xl flex-col gap-3">
          <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
            OUR MEDICAL SERVICES
          </span>
          <h2 className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
            Comprehensive Care Across Multiple Specialities.
          </h2>
          <p className="text-[15px] leading-6 text-on-surface-muted">
            Explore medical services designed to support your health and
            wellbeing.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STATIC_SERVICES.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xs transition-all duration-300 hover:border-secondary hover:shadow-md"
              >
                <div className="flex items-center justify-between bg-warm-cream px-5 py-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border/60 bg-surface text-primary shadow-2xs">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded bg-soft-mint px-2.5 py-1 text-[11px] font-semibold text-primary">
                    {item.badge}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-6 p-5">
                  <div className="flex flex-col gap-2">
                    <h3 className="font-display text-[17px] font-semibold leading-6 text-primary">
                      {item.title}
                    </h3>
                    <p className="text-[13px] leading-5 text-on-surface-muted">
                      {item.description}
                    </p>
                  </div>

                  <div className="border-t border-border/70 pt-4">
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-secondary transition-colors hover:text-primary"
                    >
                      <span>Explore Department</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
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
