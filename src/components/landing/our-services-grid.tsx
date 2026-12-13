import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Brain,
  ClipboardCheck,
  MessageCircleHeart,
  ShieldPlus,
  Sparkles,
  Stethoscope,
  Sun,
} from "lucide-react";

import type { OurServiceItem } from "@/types/our-services";

type OurServicesGridProps = {
  items: OurServiceItem[];
};

function SpecialityIcon({ title }: { title: string }) {
  const t = title.toLowerCase();
  if (t.includes("skin") || t.includes("hair") || t.includes("aesthetic")) {
    return t.includes("hair") ? (
      <Sun className="h-5 w-5 text-secondary" aria-hidden="true" />
    ) : (
      <Sparkles className="h-5 w-5 text-secondary" aria-hidden="true" />
    );
  }
  if (t.includes("derma")) {
    return <Sparkles className="h-5 w-5 text-secondary" aria-hidden="true" />;
  }
  if (t.includes("psych") || t.includes("mental")) {
    return <Brain className="h-5 w-5 text-secondary" aria-hidden="true" />;
  }
  if (t.includes("counsell")) {
    return (
      <MessageCircleHeart
        className="h-5 w-5 text-secondary"
        aria-hidden="true"
      />
    );
  }
  if (t.includes("checkup") || t.includes("general")) {
    return (
      <ClipboardCheck className="h-5 w-5 text-secondary" aria-hidden="true" />
    );
  }
  if (t.includes("diabetes") || t.includes("diagnos")) {
    return <Activity className="h-5 w-5 text-secondary" aria-hidden="true" />;
  }
  if (t.includes("addiction") || t.includes("recovery")) {
    return (
      <ShieldPlus className="h-5 w-5 text-secondary" aria-hidden="true" />
    );
  }
  return <Stethoscope className="h-5 w-5 text-secondary" aria-hidden="true" />;
}

export function OurServicesGrid({ items }: OurServicesGridProps) {
  if (items.length === 0) return null;

  return (
    <section
      id="specialities"
      className="border-t border-border bg-surface py-16 lg:py-20"
      aria-label="Our medical specialities"
    >
      <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
            MEDICAL SPECIALITIES
          </span>
          <h2 className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
            Comprehensive Care Across Multiple Specialities.
          </h2>
          <p className="text-[15px] leading-6 text-on-surface-muted">
            Explore our medical services and find the right care for your
            healthcare needs.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const href = item.buttonUrl?.trim() || "/services";
            const isExternal = /^https?:\/\//i.test(href);

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-warm-cream p-5 transition-colors hover:border-secondary"
              >
                <div className="flex flex-col gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-soft-mint text-primary">
                    <SpecialityIcon title={item.title} />
                  </span>
                  <h3 className="font-display text-[17px] font-semibold leading-6 text-primary">
                    {item.title}
                  </h3>
                  {item.description ? (
                    <p className="line-clamp-3 text-[13px] leading-5 text-on-surface-muted">
                      {item.description}
                    </p>
                  ) : null}
                </div>

                {isExternal ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-secondary transition-colors hover:text-primary"
                  >
                    <span>Explore Service</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={href}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-secondary transition-colors hover:text-primary"
                  >
                    <span>Explore Service</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
