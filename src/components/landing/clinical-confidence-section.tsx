import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StorefrontClinicalConfidence } from "@/types/clinical-confidence";

export function ClinicalConfidenceSection({ config }: { config: StorefrontClinicalConfidence }) {
  const cards = config.cards.slice(0, 2);
  return (
    <section
      className="border-y border-border bg-warm-cream py-10 sm:py-12"
      aria-labelledby="clinical-confidence-heading"
    >
      <div className="mx-auto grid max-w-[1240px] gap-6 px-6 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.75fr)_minmax(0,0.75fr)] lg:items-stretch">
        <div className="relative flex min-h-[26rem] flex-col justify-center overflow-hidden rounded-xl bg-primary px-8 py-12 text-on-primary sm:col-span-2 sm:px-10 lg:col-span-1 lg:px-12 lg:py-14">
          {config.backgroundImageUrl ? (
            <Image
              src={config.backgroundImageUrl}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 60vw"
            />
          ) : null}
          <div className="relative z-10">
            {config.badgeText ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-on-secondary">
                <span className="size-2 rounded-full bg-soft-mint" />
                {config.badgeText}
              </span>
            ) : null}
            <h2
              id="clinical-confidence-heading"
              className="mt-7 max-w-2xl font-display text-4xl font-bold leading-[1.05] line-clamp-3 tracking-tight sm:text-5xl"
            >
              {config.heading}
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-soft-mint sm:text-lg">
              {config.description}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              {config.button1Label ? (
                <Button
                  asChild
                  className="rounded bg-surface px-7 py-6 font-semibold text-primary transition-colors hover:bg-soft-mint"
                >
                  <Link href={config.button1Url || "#"}>
                    {config.button1Label}
                    <ArrowUpRight className="ml-2 size-4" />
                  </Link>
                </Button>
              ) : null}
              {config.button2Label ? (
                <Button
                  asChild
                  variant="ghost"
                  className="rounded-full border border-white bg-transparent px-7 py-6 font-semibold text-white transition-colors hover:bg-white/10 hover:text-white"
                >
                  <Link href={config.button2Url || "#"}>
                    {config.button2Label}
                    <ArrowUpRight className="ml-2 size-4" />
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>
        </div>
        {cards[0] ? <ConfidenceCard card={cards[0]} showDoctorStat /> : <div />}
        {cards[1] ? <ConfidenceCard card={cards[1]} /> : <div />}
      </div>
    </section>
  );
}

function ConfidenceCard({
  card,
  showDoctorStat = false,
}: {
  card: StorefrontClinicalConfidence["cards"][number];
  showDoctorStat?: boolean;
}) {
  return (
    <article className="flex min-h-[26rem] flex-col rounded-lg border border-border bg-surface p-4 shadow-sm">
      <div className="relative aspect-[0.92] overflow-hidden rounded-md bg-warm-cream">
        {card.imageUrl ? (
          <Image
            src={card.imageUrl}
            alt={card.heading}
            fill
            className="object-cover transition-transform duration-300 ease-out hover:scale-[1.03]"
            sizes="(max-width: 1024px) 100vw, 25vw"
          />
        ) : null}
      </div>
      <div className="mt-4 flex flex-1 flex-col">
        <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.04em] text-secondary">
          <CheckCircle2 className="size-4" />
          {card.heading}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-on-surface-muted">{card.description}</p>
        {showDoctorStat ? (
          <p className="mt-4 text-xs font-medium text-[#176e73]">
            Trusted by 40+ doctors across India.
          </p>
        ) : null}
        {card.buttonLabel ? (
          <Link
            href={card.buttonUrl || "#"}
            className="mt-auto pt-5 text-xs font-semibold text-[#176e73] hover:underline"
          >
            {card.buttonLabel} <span aria-hidden>→</span>
          </Link>
        ) : null}
      </div>
    </article>
  );
}
