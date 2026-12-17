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

export function Design14Page({ data }: { data: StorefrontWebpage }) {
  const sectors = data.design14SectorCards.filter(
    (c) => c.heading || c.description || c.image?.url,
  );
  const perspective = data.design14PerspectiveCards.filter(
    (c) => c.miniHeading || c.miniDescription,
  );
  const questions = data.design14QuestionCards.filter((c) => c.miniHeading || c.miniDescription);
  const explore = data.design14ExploreCards.filter((c) => c.heading || c.description || c.url);
  return (
    <main className="min-h-screen overflow-hidden bg-warm-cream text-on-surface">
      <section className="relative flex min-h-[620px] items-end overflow-hidden bg-primary px-6 py-20 text-on-primary sm:px-10 md:px-16 lg:px-[9.5%] lg:py-28">
        <div className="absolute inset-0 overflow-hidden">
          {data.design14HeroImage?.url && (
            <Image
              src={data.design14HeroImage.url}
              alt={data.design14HeroMainHeading || "Industries"}
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-75 transition-transform duration-700 hover:scale-[1.03]"
            />
          )}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(23,63,56,0.95),rgba(23,63,56,0.65)_56%,rgba(23,63,56,0.2))]" />
        </div>
        <div className="relative max-w-4xl">
          <Mini light>{data.design14HeroMiniHeading}</Mini>
          <h1 className="mt-6 max-w-4xl text-5xl font-medium leading-[.92] tracking-[-.06em] sm:text-7xl lg:text-[clamp(4rem,7vw,5.4rem)]">
            {data.design14HeroMainHeading}
          </h1>
          <Copy html={data.design14HeroDescription} light className="mt-8 max-w-xl text-base" />
        </div>
      </section>

      <section className="px-6 py-24 sm:px-10 md:px-16 lg:px-[9.5%]">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 md:grid-cols-[1fr_.4fr] md:items-end">
            <div>
              <Mini>{data.design14SectorsMiniHeading}</Mini>
              <h2 className="mt-5 max-w-3xl text-5xl font-semibold leading-[.94] tracking-[-.055em] sm:text-7xl">
                {data.design14SectorsMainHeading}
              </h2>
            </div>
            <Copy html={data.design14SectorsDescription} className="max-w-sm text-md" />
          </div>
          <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sectors.map((card, i) => (
              <article
                key={i}
                className="group relative aspect-[.86] overflow-hidden rounded-xl border border-border bg-primary text-on-primary shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {card.image?.url && (
                  <Image
                    src={card.image.url}
                    alt={card.heading || "Sector"}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/25 to-transparent transition duration-300" />
                <div className="absolute inset-x-6 bottom-7 z-10">
                  <span className="mb-3 inline-flex size-8 items-center justify-center rounded-sm border border-on-primary/35 bg-on-primary/10 font-label text-[10px] font-bold backdrop-blur-sm">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-title text-2xl font-semibold leading-tight tracking-tight">
                    {card.heading}
                  </h3>
                  <Copy html={card.description} light className="mt-3 text-sm" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-primary px-6 py-24 text-on-primary sm:px-10 md:px-16 lg:px-[9.5%]">
        <div className="mx-auto grid max-w-7xl gap-14 md:grid-cols-[.9fr_1.1fr] md:items-center">
          <div>
            <Mini light>{data.design14PerspectiveMiniHeading}</Mini>
            <h2 className="mt-5 max-w-xl font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              {data.design14PerspectiveMainHeading}
            </h2>
            <Copy
              html={data.design14PerspectiveDescription}
              light
              className="mt-8 max-w-md text-sm"
            />
          </div>
          <div className="grid grid-cols-2 border border-on-primary/15">
            {perspective.map((card, i) => (
              <div
                key={i}
                className="min-h-[135px] border-b border-r border-on-primary/15 p-6 last:border-b-0"
              >
                <p className="font-display text-4xl font-bold text-soft-mint sm:text-5xl">{card.miniHeading}</p>
                <Copy html={card.miniDescription} light className="mt-3 text-sm" />
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="px-6 py-24 sm:px-10 md:px-16 lg:px-[9.5%]">
        <div className="mx-auto max-w-7xl">
          <Mini>{data.design14QuestionsMiniHeading}</Mini>
          <h2 className="mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-primary sm:text-5xl">
            {data.design14QuestionsMainHeading}
          </h2>
          <Copy html={data.design14QuestionsDescription} className="mt-6 max-w-xl text-sm" />
          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {questions.map((card, i) => (
              <article
                key={i}
                className="group relative min-h-[155px] overflow-hidden rounded-xl border border-border bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 180"
                  className="pointer-events-none absolute -bottom-8 -right-10 h-32 w-40 opacity-90 transition duration-500 group-hover:scale-110"
                >
                  <circle cx="132" cy="128" r="92" fill="#E7F2ED" />
                  <circle cx="132" cy="128" r="68" fill="none" stroke="#CBD5CE" strokeWidth="1.2" />
                </svg>
                <h3 className="relative max-w-[15rem] font-title text-base font-semibold text-primary">
                  {card.miniHeading}
                </h3>
                <Copy html={card.miniDescription} className="relative mt-4 text-xs" />
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="px-6 py-16 sm:px-10 md:px-16 lg:px-[9.5%]">
        <div className="mx-auto max-w-6xl rounded-xl bg-primary px-7 py-12 text-on-primary shadow-md sm:px-12">
          <div className="font-display text-5xl text-soft-mint">“</div>
          <Copy html={data.design14Quote} light className="max-w-4xl text-xl sm:text-2xl" />
          <p className="mt-6 font-label text-xs font-semibold uppercase tracking-[0.16em] text-soft-mint">
            {data.design14QuoteDesignation}
          </p>
        </div>
      </section>
      <section className="px-6 py-20 sm:px-10 md:px-16 lg:px-[9.5%]">
        <div className="mx-auto max-w-7xl">
          <Mini>{data.design14ExploreMiniHeading}</Mini>
          <h2 className="mt-5 max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-primary sm:text-5xl">
            {data.design14ExploreMainHeading}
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
                  {card.heading}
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

export default Design14Page;
