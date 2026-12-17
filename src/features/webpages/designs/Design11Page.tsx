"use client";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { useState } from "react";
import { HtmlBlock, isFilledText } from "@/features/webpages/webpage-shared";
import type { StorefrontWebpage } from "@/features/webpages/webpage.types";

const Mini = ({ children, light = false }: { children?: string; light?: boolean }) =>
  children ? (
    <p
      className={`inline-flex items-center gap-3 border-b pb-2 font-label text-xs font-semibold uppercase tracking-[0.18em] ${light ? "border-soft-mint/60 text-soft-mint" : "border-secondary text-secondary"}`}
    >
      <span className="h-px w-8 bg-current" />
      {children}
    </p>
  ) : null;
  const Copy = ({
    html,
    light = false,
    className = "",
  }: {
    html?: string;
    light?: boolean;
    className?: string;
  }) =>
    isFilledText(html) ? (
      <HtmlBlock
        html={html!}
        className={`${light ? "text-on-primary" : "text-on-surface-muted"} [&_p]:leading-7 ${className}`}
      />
    ) : null;

export function Design11Page({ data }: { data: StorefrontWebpage }) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const capabilities = data.design11CapabilitiesCards.filter(
    (c) => c.heading || c.description || c.miniBadgeHeading,
  );
  const process = data.design11ProcessCards.filter((c) => c.subHeading || c.subDescription);
  const engagements = data.design11EngagementCards.filter(
    (c) => c.heading || c.description || c.miniBadgeHeading,
  );
  const faqs = data.design11FaqItems.filter((c) => c.question || c.answer);
  const explore = data.design11ExploreCards.filter((c) => c.heading || c.subHeading);
  return (
    <main className="min-h-screen overflow-hidden bg-warm-cream text-on-surface">
      <section className="relative flex min-h-[610px] items-end overflow-hidden bg-primary px-6 py-20 text-on-primary sm:px-10 md:px-16 lg:px-[10%] lg:py-28">
        {data.design11HeroImage?.url && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-75"
            style={{ backgroundImage: `url(${data.design11HeroImage.url})` }}
          />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(23,63,56,0.95),rgba(23,63,56,0.68)_50%,rgba(23,63,56,0.2))]" />
        <div className="relative max-w-3xl">
          <Mini light>{data.design11HeroMiniHeading}</Mini>
          <h1 className="mt-6 max-w-2xl text-5xl font-semibold font-sans leading-[0.95] tracking-[-.025em] sm:text-7xl lg:text-[clamp(4rem,7vw,5.2rem)]">
            {data.design11HeroMainHeading}
          </h1>
          <Copy html={data.design11HeroDescription} light className="mt-8 max-w-xl text-xl" />
        </div>
      </section>

      <section className="px-6 py-24 sm:px-10 md:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-5 md:grid-cols-[1.1fr_.4fr] md:items-end">
            <div>
              <Mini>{data.design11CapabilitiesMiniHeading}</Mini>
              <h2 className="mt-5 max-w-3xl text-5xl font-medium leading-[.94] tracking-[-.05em] sm:text-7xl">
                {data.design11CapabilitiesMainHeading}
              </h2>
            </div>
            <Copy html={data.design11CapabilitiesDescription} className="max-w-xs text-xl" />
          </div>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((card, i) => (
              <article
                key={i}
                className="group relative min-h-[250px] overflow-hidden rounded-xl border border-border bg-surface p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:bg-primary hover:text-on-primary hover:shadow-md"
              >
                <span className="relative z-10 flex size-10 items-center justify-center rounded-lg bg-soft-mint font-label text-sm font-semibold text-primary group-hover:bg-surface/15 group-hover:text-on-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="relative z-10 mt-7 inline-block rounded-sm bg-soft-mint px-3 py-1 font-label text-[10px] font-bold uppercase tracking-[0.13em] text-primary group-hover:bg-surface/15 group-hover:text-on-primary">
                  {card.miniBadgeHeading}
                </p>
                <h3 className="relative z-10 mt-3 font-title text-2xl font-semibold leading-tight tracking-tight">
                  {card.heading}
                </h3>
                <Copy
                  html={card.description}
                  className="relative z-10 mt-4 text-sm tracking-wide group-hover:[&_p]:!text-soft-mint"
                />
                {card.buttonUrl && (
                  <Link
                    href={card.buttonUrl}
                    className="relative z-10 mt-5 inline-flex items-center font-label text-[13px] font-bold text-secondary group-hover:text-soft-mint"
                  >
                    View service <ArrowUpRight className="ml-1 size-4" />
                  </Link>
                )}
                <span className="pointer-events-none absolute -bottom-20 -right-16 size-48 rounded-full border-10 border-soft-mint group-hover:border-surface/15" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-24 sm:px-10 md:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 md:grid-cols-[1.1fr_.4fr] md:items-end">
            <div>
              <Mini>{data.design11ProcessMiniHeading}</Mini>
              <h2 className="mt-5 max-w-3xl text-5xl font-medium leading-[.98] tracking-[-.04em] sm:text-7xl">
                {data.design11ProcessMainHeading}
              </h2>
            </div>
            <Copy html={data.design11ProcessDescription} className="max-w-md text-xl" />
          </div>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((card, i) => (
              <article
                key={i}
                className="border-t border-border pt-5 transition duration-200 hover:translate-x-1 hover:border-secondary"
              >
                <p className="font-label text-[13px] font-bold text-secondary">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-5 line-clamp-2 font-title text-2xl font-semibold text-primary">{card.subHeading}</h3>
                <Copy html={card.subDescription} className="mt-4 line-clamp-3 text-[15px]" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-primary px-6 py-24 text-on-primary sm:px-10 md:px-16">
        <div className="mx-auto max-w-7xl">
          <Mini light>{data.design11EngagementMiniHeading}</Mini>
          <h2 className="mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
            {data.design11EngagementMainHeading}
          </h2>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {engagements.map((card, i) => (
              <article
                key={i}
                className="group relative min-h-[300px] overflow-hidden rounded-xl border border-on-primary/15 bg-secondary/20 p-9 transition duration-200 hover:border-soft-mint/50 hover:bg-secondary/35"
              >
                <p className="relative z-10 inline-block rounded-sm border border-on-primary/15 bg-on-primary/10 px-3 py-1.5 font-label text-[10px] font-bold uppercase tracking-[0.16em] text-soft-mint transition duration-200 group-hover:bg-soft-mint group-hover:text-primary">
                  {card.miniBadgeHeading}
                </p>
                <h3 className="relative z-10 mt-8 font-title text-2xl font-semibold leading-tight tracking-tight">
                  {card.heading}
                </h3>
                <Copy html={card.description} light className="relative z-10 mt-6 text-base" />
                <span className="pointer-events-none absolute -bottom-24 -right-16 size-64 rounded-full border-10 border-on-primary/10 transition duration-300 group-hover:border-soft-mint/25" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-24 sm:px-10 md:px-16">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[.9fr_0.8fr] md:items-start">
          <div>
            <Mini>{data.design11FaqMiniHeading}</Mini>
            <h2 className="mt-7 max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-primary sm:text-5xl">
              {data.design11FaqMainHeading}
            </h2>
            <Copy html={data.design11FaqDescription} className="mt-8 max-w-lg text-base" />
          </div>
          <div className="border-t border-border">
            {faqs.map((item, i) => (
              <div key={i} className="border-b border-border">
                <button
                  type="button"
                  className="group flex w-full cursor-pointer items-center justify-between gap-5 py-6 text-left font-title text-lg font-medium text-primary transition-colors hover:text-secondary sm:text-xl"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  aria-expanded={openFaq === i}
                >
                  <span className="max-w-xl">{item.question}</span>
                  <Plus
                    className={`size-5 shrink-0 text-secondary transition-transform duration-300 ${openFaq === i ? "rotate-45" : "group-hover:rotate-90"}`}
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${openFaq === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <Copy html={item.answer} className="pb-6 text-sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-20 sm:px-10 md:px-16">
        <div className="mx-auto max-w-7xl">
          <Mini>{data.design11ExploreMiniHeading}</Mini>
          <h2 className="mt-5 max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-primary sm:text-5xl">
            {data.design11ExploreMainHeading}
          </h2>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {explore.map((card, i) => (
              <Link
                href={"#"}
                key={i}
                className="group grid min-h-[125px] grid-cols-[auto_minmax(0,1fr)_auto] content-start items-center gap-x-3 gap-y-3 rounded-xl border border-border bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md sm:gap-x-4"
              >
                <span className="col-start-1 row-start-1 flex size-11 shrink-0 items-center justify-center rounded-lg bg-soft-mint font-label text-xs font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-on-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="col-start-2 row-start-1 min-w-0 font-title text-lg font-semibold leading-snug text-primary">
                  {card.heading}
                </h3>
                <ArrowUpRight className="col-start-3 row-start-1 size-5 shrink-0 text-secondary transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <div className="col-span-3 row-start-2 min-w-0">
                  <Copy html={card.subHeading} className="text-sm" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
export default Design11Page;
