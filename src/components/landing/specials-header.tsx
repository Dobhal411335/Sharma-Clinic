import type { StorefrontPromoHeader } from "@/types/about-us-banner";
import { FALLBACK_ABOUT_US_BANNER } from "@/features/about-us-banner/about-us-banner.defaults";

type SpecialsHeaderProps = {
  promo?: StorefrontPromoHeader;
};

export function SpecialsHeader({ promo = FALLBACK_ABOUT_US_BANNER.promo }: SpecialsHeaderProps) {
  return (
    <section className="border-y border-border bg-warm-cream py-16 lg:py-20" aria-labelledby="specials-heading">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.35fr)] lg:gap-20">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
            <span>{promo.label}</span>
          </div>
          <h2
            id="specials-heading"
            className="mt-4 max-w-md font-display text-4xl font-bold leading-[1.05] tracking-tight text-primary sm:text-5xl"
          >
            {promo.title}
          </h2>
          <div className="mt-6 h-1 w-20 rounded-full bg-secondary" />
        </div>

        <div className="min-w-0 lg:pr-3">
          <p className="max-w-3xl text-2xl leading-[1.42] tracking-[-0.025em] text-on-surface sm:text-3xl">
            {promo.description}
          </p>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-on-surface-muted sm:text-lg">
            {promo.subtitle}
          </p>

          {promo.cards.length > 0 ? (
            <div className="mt-12 grid gap-x-8 gap-y-0 sm:grid-cols-2">
              {promo.cards.map((card, index) => (
                <article
                  key={card.id}
                  className="grid grid-cols-[3.4rem_minmax(0,1fr)] gap-4 border-t border-border py-7"
                >
                  <p className="pt-1 font-display text-3xl font-semibold tracking-[-0.06em] text-secondary">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <div className="border-l border-outline pl-4">
                    <h3 className="font-display text-base font-semibold text-on-surface sm:text-lg">
                      {card.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-on-surface-muted sm:text-base">
                      {card.body}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
