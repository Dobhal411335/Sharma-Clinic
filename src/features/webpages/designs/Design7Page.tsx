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



export function Design7Page({ data }: { data: StorefrontWebpage }) {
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
          {/* Top Section */}
          <div className="mb-12 max-w-7xl">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              {isFilledText(data.design7Chip) && (
                <div className="inline-block rounded-sm bg-soft-mint px-3 py-1 font-label text-xs font-semibold tracking-wider text-primary uppercase">
                  {data.design7Chip}
                </div>
              )}
              {isFilledText(data.design7ExploreLink) && (
                <a
                  href={data.design7ExploreLink}
                  className="inline-flex items-center gap-1.5 rounded bg-primary px-6 py-2.5 font-label text-sm font-semibold text-on-primary transition-colors hover:bg-secondary"
                >
                  Explore Area
                  <svg
                    className="ml-1 h-4 w-4 -rotate-45"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </a>
              )}
            </div>

            {isFilledText(data.design7MainHeading) && (
              <h2 className="mb-6 max-w-3xl font-display text-3xl leading-tight font-bold text-primary md:text-5xl">
                {data.design7MainHeading}
              </h2>
            )}

            <hr className="my-10 border-border" />
          </div>

          {/* Gallery Grid */}
          {data.gridCards?.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {data.gridCards.map((card, idx) => (
                <div
                  key={idx}
                  className="group relative aspect-3/4 overflow-hidden rounded-xl border border-border bg-soft-mint"
                >
                  {card.image?.url ? (
                    <ContentImageFrame className="absolute inset-0 h-full border-0">
                      <Image
                        src={card.image.url}
                        alt={card.title || "Gallery image"}
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        className="object-cover"
                      />
                    </ContentImageFrame>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-on-surface-muted">
                      No Image
                    </div>
                  )}

                  {/* Hover Overlay Box */}
                  <div className="absolute bottom-0 left-0 z-30 w-[90%] translate-y-full border-t border-r border-border bg-surface p-5 shadow-lg transition-transform duration-300 ease-out group-hover:translate-y-0">
                    {isFilledText(card.chipName) && (
                      <div className="mb-2 inline-block rounded-sm bg-soft-mint px-2.5 py-0.5 font-label text-xs font-semibold text-primary">
                        {card.chipName}
                      </div>
                    )}
                    {isFilledText(card.title) && (
                      <a
                        href={
                          card.gallerySlug
                            ? `/gallery/${card.gallerySlug}`
                            : "#"
                        }
                        className="block font-title text-lg font-semibold text-primary transition-colors hover:text-secondary"
                      >
                        {card.title}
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
