"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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

export function Design12Page({ data }: { data: StorefrontWebpage }) {
  const helpCards = data.design12HelpCards.filter((c) => c.heading || c.description);
  const methodology = data.design12MethodologyCards.filter((c) => c.heading || c.subDescription);
  const outcomes = data.design12OutcomeCards
    .filter((c) => c.miniHeading || c.description)
    .slice(0, 4);
  const related = data.design12RelatedCards.filter((c) => c.heading || c.image?.url);
  const explore = data.design12ExploreCards.filter((c) => c.name || c.description || c.url);
  const challenge = data.design12ChallengeCard || {};

  return (
    <main className="min-h-screen overflow-hidden bg-warm-cream text-on-surface">
      <section className="relative flex min-h-[650px] items-end overflow-hidden bg-primary px-6 py-20 text-on-primary sm:px-10 md:px-16 lg:px-[10%] lg:py-28">
        {data.design12HeroImage?.url && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-75 transition-transform duration-700 hover:scale-[1.03]"
            style={{ backgroundImage: `url(${data.design12HeroImage.url})` }}
          />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(23,63,56,0.95),rgba(23,63,56,0.68)_52%,rgba(23,63,56,0.2))]" />
        <div className="relative max-w-3xl">
          <Mini light>{data.design12HeroMiniHeading}</Mini>
          <h1 className="mt-6 max-w-3xl text-5xl font-medium leading-[.93] tracking-[-.05em] sm:text-7xl lg:text-[clamp(4rem,7vw,5.3rem)]">
            {data.design12HeroMainHeading}
          </h1>
          <Copy html={data.design12HeroDescription} light className="mt-8 max-w-xl text-lg" />
        </div>
      </section>

      <section className="px-6 py-24 sm:px-10 md:px-16">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-[.9fr_1.1fr] md:items-center">
          <div>
            <Mini>{data.design12ChallengeMiniHeading}</Mini>
            <h2 className="mt-5 max-w-xl text-5xl font-semibold leading-[.94] tracking-[-.05em] sm:text-7xl">
              {data.design12ChallengeMainHeading}
            </h2>
            <Copy html={data.design12ChallengeDescription} className="mt-8 max-w-md text-md" />
          </div>
          <article className="group relative min-h-[415px] overflow-hidden rounded-xl border border-border bg-surface p-10 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
            <p className="relative z-10 inline-block rounded-sm bg-soft-mint px-3 py-1.5 font-label text-xs font-bold uppercase tracking-[0.15em] text-primary transition-colors group-hover:bg-primary group-hover:text-on-primary">
              {challenge.miniHeading}
            </p>
            <h3 className="relative z-10 mt-8 font-display text-3xl font-bold leading-tight tracking-tight text-primary">
              {challenge.heading}
            </h3>
            <ul className="relative z-10 mt-8 space-y-2.5 font-body text-base leading-relaxed text-on-surface-muted">
              {(challenge.points || []).filter(Boolean).map((point, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-secondary">•</span>
                  {point}
                </li>
              ))}
            </ul>
            <svg
              aria-hidden="true"
              viewBox="0 0 220 180"
              className="pointer-events-none absolute -bottom-8 -right-10 h-48 w-56 opacity-80 transition duration-500 group-hover:scale-110"
            >
              <circle cx="132" cy="128" r="92" fill="#E7F2ED" />
              <circle cx="132" cy="128" r="68" fill="none" stroke="#CBD5CE" strokeWidth="1.2" />
            </svg>
          </article>
        </div>
      </section>

      <section className="px-6 py-24 sm:px-10 md:px-16">
        <div className="mx-auto max-w-7xl">
          <Mini>{data.design12HelpMiniHeading}</Mini>
          <h2 className="mt-5 max-w-3xl text-5xl font-medium leading-[.94] tracking-[-.05em] sm:text-7xl">
            {data.design12HelpMainHeading}
          </h2>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {helpCards.map((card, i) => (
              <article
                key={i}
                className="group relative min-h-[150px] overflow-hidden rounded-xl border border-border bg-surface p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <h3 className="relative z-10 font-title text-xl font-semibold tracking-tight text-primary">
                  {card.heading}
                </h3>
                <Copy html={card.description} className="relative z-10 mt-4 line-clamp-2 text-sm" />
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 180"
                  className="pointer-events-none absolute -bottom-8 -right-10 h-48 w-40 opacity-80 transition duration-500 group-hover:scale-110"
                >
                  <circle cx="132" cy="128" r="92" fill="#E7F2ED" />
                  <circle cx="132" cy="128" r="68" fill="none" stroke="#CBD5CE" strokeWidth="1.2" />
                </svg>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-24 sm:px-10 md:px-16">
        <div className="mx-auto max-w-7xl">
          <Mini>{data.design12MethodologyMiniHeading}</Mini>
          <h2 className="mt-5 max-w-3xl text-5xl font-medium leading-[.94] tracking-[-.05em] sm:text-7xl">
            {data.design12MethodologyMainHeading}
          </h2>
          <Copy html={data.design12MethodologyDescription} className="mt-8 max-w-xl text-sm" />
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {methodology.map((card, i) => (
              <article
                key={i}
                className="group relative overflow-hidden rounded-xl border border-border bg-surface p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <p className="inline-block rounded-lg border border-secondary/30 bg-soft-mint px-3 py-1.5 font-label text-sm font-bold text-primary">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-5 font-title text-xl font-semibold text-primary">{card.heading}</h3>
                <Copy html={card.subDescription} className="mt-2 text-sm" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-primary px-6 py-24 text-on-primary sm:px-10 md:px-16">
        <div className="mx-auto max-w-7xl">
          <Mini light>{data.design12OutcomesMiniHeading}</Mini>
          <h2 className="mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
            {data.design12OutcomesMainHeading}
          </h2>
          <div className="mt-14 grid gap-0 sm:grid-cols-2 lg:grid-cols-4">
            {outcomes.map((card, i) => (
              <article
                key={i}
                className="border border-on-primary/15 p-6 transition duration-200 hover:bg-on-primary/5"
              >
                <h3 className="font-display text-5xl font-bold tracking-tight text-soft-mint">
                  {card.miniHeading}
                </h3>
                <Copy html={card.description} light className="mt-3 text-sm" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-24 sm:px-10 md:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Mini>{data.design12RelatedMiniHeading}</Mini>
              <h2 className="mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-primary sm:text-5xl">
                {data.design12RelatedMainHeading}
              </h2>
            </div>
          </div>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {related.map((card, i) => (
              <article
                key={i}
                className="group relative aspect-[.86] overflow-hidden rounded-xl border border-border bg-primary text-on-primary shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {card.image?.url && (
                  <Image
                    src={card.image.url}
                    alt={card.heading || "Related work"}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/15 to-transparent" />
                <div className="absolute inset-x-7 bottom-8 z-10">
                  <p className="inline-flex rounded-sm border border-on-primary/25 bg-on-primary/15 px-3 py-1.5 font-label text-[10px] font-bold uppercase tracking-[0.15em] text-on-primary backdrop-blur-sm">
                    {card.miniBadgeHeading}
                  </p>
                  <h3 className="mt-3 font-title text-2xl font-semibold leading-[1.12] tracking-tight">
                    {card.heading}
                  </h3>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-20 sm:px-10 md:px-16">
        <div className="mx-auto max-w-7xl">
          <Mini>{data.design12ExploreMiniHeading}</Mini>
          <h2 className="mt-5 max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-primary sm:text-5xl">
            {data.design12ExploreMainHeading}
          </h2>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {explore.map((card, i) => (
              <Link
                href={card.url || "#"}
                key={i}
                className="group grid min-h-[125px] grid-cols-[auto_minmax(0,1fr)_auto] content-start items-center gap-x-3 gap-y-3 rounded-xl border border-border bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md sm:gap-x-4"
              >
                <span className="col-start-1 row-start-1 flex size-11 shrink-0 items-center justify-center rounded-lg bg-soft-mint font-label text-xs font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-on-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="col-start-2 row-start-1 min-w-0 font-title text-lg font-semibold leading-snug text-primary">
                  {card.name}
                </h3>
                <ArrowUpRight className="col-start-3 row-start-1 size-5 shrink-0 text-secondary transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <div className="col-span-3 row-start-2 min-w-0">
                  <Copy html={card.description} className="text-sm" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default Design12Page;
