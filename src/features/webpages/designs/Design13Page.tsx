"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { useState } from "react";
import { Design13ContactSection } from "@/features/webpages/designs/Design13ContactSection";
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
export function Design13Page({ data }: { data: StorefrontWebpage }) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const timeline = data.design13ProcessTimeline.filter((item) => item.heading || item.description);
  const faqs = data.design13FaqItems.filter((item) => item.question || item.answer);
  const explore = data.design13ExploreCards.filter(
    (item) => item.heading || item.description || item.url,
  );
  return (
    <main className="min-h-screen bg-warm-cream text-on-surface">
      <section className="relative flex min-h-[600px] items-end overflow-hidden bg-primary px-6 py-20 text-on-primary sm:px-10 md:px-16 lg:px-[10%] lg:py-28">
        <div className="absolute inset-0 overflow-hidden">
          {data.design13HeroImage?.url && (
            <Image
              src={data.design13HeroImage.url}
              alt={data.design13HeroMainHeading || "Contact"}
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-85 transition-transform duration-700 hover:scale-[1.03]"
            />
          )}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(23,63,56,0.95),rgba(23,63,56,0.68)_54%,rgba(23,63,56,0.18))]" />
        </div>
        <div className="relative max-w-4xl">
          <Mini light>{data.design13HeroMiniHeading}</Mini>
          <h1 className="mt-6 max-w-4xl text-5xl font-medium leading-[.93] tracking-[-.055em] sm:text-7xl lg:text-[clamp(4rem,7vw,5.6rem)]">
            {data.design13HeroMainHeading}
          </h1>
          <Copy html={data.design13HeroDescription} light className="mt-8 max-w-xl text-xl" />
        </div>
      </section>

      <section className="px-6 py-24 sm:px-10 md:px-16 lg:px-[10%]">
        <div className="mx-auto max-w-7xl">
          <div>
            <Mini>{data.design13ProcessMiniHeading}</Mini>
            <h2 className="mt-5 max-w-xl text-5xl font-semibold leading-[.94] tracking-[-.05em] sm:text-7xl">
              {data.design13ProcessMainHeading}
            </h2>
            <div className="mt-14 grid gap-10 md:grid-cols-4 md:gap-0">
              {timeline.map((item, i) => (
                <article key={i} className="relative md:pr-8">
                  {i < timeline.length - 1 && (
                    <span className="absolute left-7 right-0 top-3 hidden h-px bg-outline md:block" />
                  )}
                  <span className="relative z-10 flex size-7 items-center justify-center rounded-full border-4 border-soft-mint bg-secondary shadow-sm">
                    <span className="size-2 rounded-full bg-surface" />
                  </span>
                  <div className="mt-5">
                    <p className="font-label text-[15px] font-bold text-secondary">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-2 font-title text-lg font-semibold leading-tight text-primary">{item.heading}</h3>
                    <Copy html={item.description} className="mt-3 text-sm" />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Design13ContactSection />

      <section className="bg-surface px-6 py-24 sm:px-10 md:px-16 lg:px-[9%] lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-16 md:grid-cols-[.9fr_1.1fr] md:items-start lg:gap-24">
          <div>
            <Mini>{data.design13FaqMiniHeading}</Mini>
            <h2 className="mt-7 max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-primary sm:text-5xl">
              {data.design13FaqMainHeading}
            </h2>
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
                  <span>{item.question}</span>
                  <Plus
                    className={`size-5 shrink-0 text-secondary transition-transform duration-300 ${openFaq === i ? "rotate-45" : "group-hover:rotate-90"}`}
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${openFaq === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <Copy html={item.answer} className="pb-6 text-base" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-20 sm:px-10 md:px-16 lg:px-[10%]">
        <div className="mx-auto max-w-7xl">
          <Mini>{data.design13ExploreMiniHeading}</Mini>
          <h2 className="mt-5 max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-primary sm:text-5xl">
            {data.design13ExploreMainHeading}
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

export default Design13Page;
