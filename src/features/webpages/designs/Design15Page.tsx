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

export function Design15Page({ data }: { data: StorefrontWebpage }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const faqs = data.design15FaqItems.filter((item) => item.question || item.answer);
  const cards = data.design15ExploreCards.filter(
    (item) => item.heading || item.description || item.url,
  );
  return (
    <div className="min-h-screen bg-warm-cream text-on-surface">
      <section className="relative overflow-hidden bg-primary px-6 py-24 text-on-primary sm:px-10 md:px-16 lg:px-[9.5%] lg:py-32">
        <div className="pointer-events-none absolute -right-24 -top-28 size-[430px] rounded-full border border-white/[.06] shadow-[0_0_0_58px_rgba(255,255,255,.025),0_0_0_116px_rgba(255,255,255,.018)]" />
        <div className="relative mx-auto max-w-7xl">
          <Mini light>{data.design15HeroMiniHeading}</Mini>
          <h1 className="mt-7 max-w-3xl font-display text-4xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-[clamp(3.5rem,6vw,4.75rem)]">
            {data.design15HeroMainHeading}
          </h1>
          <Copy html={data.design15HeroDescription} light className="mt-8 max-w-2xl text-base" />
        </div>
      </section>
      <section className="px-6 py-10 sm:px-10 md:px-16 lg:px-[9.5%] lg:py-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-14 md:flex-row md:items-start md:gap-20">
          <div className="w-full md:sticky md:top-28 md:w-[42%] md:shrink-0 md:self-start">
            <Mini>{data.design15NoticeMiniHeading}</Mini>
            <h2 className="mt-6 max-w-xl font-display text-3xl font-bold leading-[1.05] tracking-tight text-primary sm:text-5xl">
              {data.design15NoticeMainHeading}
            </h2>
            <Copy html={data.design15NoticeDescription} className="mt-6 max-w-md text-sm" />
          </div>
          <div className="min-w-0 flex-1 divide-y divide-border border-t border-border">
            {faqs.map((item, i) => {
              const open = openFaq === i;
              return (
                <div key={i} className="transition-colors">
                  <button
                    type="button"
                    className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left text-base font-semibold text-primary"
                    onClick={() => setOpenFaq(open ? null : i)}
                  >
                    <span className="font-title text-lg font-semibold transition-all duration-200 hover:ml-1.5 hover:text-secondary">
                      {item.question}
                    </span>
                    <Plus
                      className={`size-4 shrink-0 text-secondary transition-transform duration-300 ${open ? "rotate-45" : ""}`}
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <Copy html={item.answer} className="pb-5 text-sm" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <section className="px-6 py-16 sm:px-10 md:px-16 lg:px-[9.5%] lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card, i) => (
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
    </div>
  );
}

export default Design15Page;
