// @ts-nocheck — ported from Hotel WebPage.jsx; keep visual parity.
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Quote,
} from "lucide-react";
import {
  AuthorCard,
  ContentImageFrame,
  GetInTouchCard,
  HtmlBlock,
  ImageDotsCarousel,
  ShareCard,
  StaticSidebarCard,
  WebpageHero,
  cleanObjectArray,
  cleanTextArray,
  formatDate,
  isFilledText,
} from "@/features/webpages/webpage-shared";
import type { StorefrontWebpage } from "@/features/webpages/webpage.types";
import Image from "next/image";



export function Design5Page({ data }: { data: StorefrontWebpage }) {
  const designHeaderDesktop =
    data.bannerImage?.url ||
    data.imageFirst?.url ||
    data.bannerImageMobile?.url ||
    data.imageFirstMobile?.url ||
    "";
  const designHeaderMobile =
    data.bannerImageMobile?.url ||
    data.imageFirstMobile?.url ||
    data.bannerImage?.url ||
    data.imageFirst?.url ||
    "";

return (
      <div className="min-h-screen bg-warm-cream text-on-surface">
        <WebpageHero
          miniHeading={data.heroMiniHeading}
          mainHeading={data.heroMainHeading}
          description={data.heroDescription}
          desktopImageUrl={designHeaderDesktop}
          mobileImageUrl={designHeaderMobile}
        />

        {/* Main Content Area */}
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          {/* Top Text Section */}
          <div className="mb-12 max-w-3xl">
            {isFilledText(data.design5Chip) && (
              <div className="mb-6 inline-block rounded-sm bg-soft-mint px-3 py-1 font-label text-xs font-semibold tracking-wider text-primary uppercase">
                {data.design5Chip}
              </div>
            )}

            {isFilledText(data.design5MainHeading) && (
              <h2 className="font-display text-2xl leading-snug font-bold text-primary md:text-4xl">
                {data.design5MainHeading}
              </h2>
            )}
          </div>

          {/* Grid Cards Section */}
          {data.gridCards?.length > 0 && (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
              {data.gridCards.map((card, idx) => (
                <div key={idx} className="group flex flex-col">
                  <div className="mb-6 w-full">
                    {card.image?.url ? (
                      <ContentImageFrame className="h-64 md:h-80">
                        <Image
                          src={card.image.url}
                          alt={card.title || "Card image"}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover"
                        />
                      </ContentImageFrame>
                    ) : (
                      <div className="flex h-64 w-full items-center justify-center rounded-xl border border-border bg-soft-mint text-on-surface-muted md:h-80">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-4">
                    <div>
                      {isFilledText(card.chipName) && (
                        <div className="mb-3 inline-block rounded-sm bg-soft-mint px-3 py-0.5 font-label text-xs font-semibold text-primary">
                          {card.chipName}
                        </div>
                      )}

                      <h3 className="font-title text-xl font-semibold text-primary md:text-2xl">
                        {card.title}
                      </h3>
                    </div>

                    {isFilledText(card.link) && (
                      <a
                        href={card.link}
                        className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded bg-primary px-4 py-2 font-label text-xs font-semibold text-on-primary transition-colors hover:bg-secondary"
                      >
                        Explore More
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17 8l4 4m0 0l-4 4m4-4H3"
                          />
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  
}
