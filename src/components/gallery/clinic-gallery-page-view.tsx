"use client";

import Link from "next/link";
import { ChevronRight, Images, Video } from "lucide-react";

import { ClinicGalleryInteractive } from "@/components/landing/clinic-gallery-section";
import type { GalleryItem } from "@/types/gallery";

type ClinicGalleryPageViewProps = {
  items?: GalleryItem[];
};

export function ClinicGalleryPageView({
  items = [],
}: ClinicGalleryPageViewProps) {
  const imageCount = items.filter(
    (item) => item.mediaType === "image" && Boolean(item.mediaUrl?.trim()),
  ).length;
  const videoCount = items.filter(
    (item) => item.mediaType === "video" && Boolean(item.mediaUrl?.trim()),
  ).length;
  const hasContent = imageCount > 0 || videoCount > 0;

  return (
    <div id="gallery-main">
      {/* Breadcrumb & Hero */}
      <section className="border-b border-border bg-warm-cream py-12 lg:py-16">
        <div className="mx-auto flex max-w-[1290px] flex-col gap-5 px-6">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[13px] text-on-surface-muted"
          >
            <Link href="/" className="hover:text-primary">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-[12px] font-semibold text-primary">
              Clinic Gallery
            </span>
          </nav>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="flex max-w-2xl flex-col gap-3">
              <span className="self-start rounded-sm bg-soft-mint px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
                INSIDE SHARMA CLINIC
              </span>
              <h1 className="font-display text-[32px] font-bold leading-[38px] tracking-[-0.5px] text-primary sm:text-[52px] sm:leading-[60px] sm:tracking-[-1px]">
                A Closer Look at Our Clinic.
              </h1>
              <p className="text-[17px] leading-[28px] text-on-surface-muted">
                Explore our clinic environment, medical facilities and the
                people dedicated to providing compassionate healthcare.
              </p>
            </div>

            {imageCount > 0 || videoCount > 0 ? (
              <div className="flex shrink-0 items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
                {imageCount > 0 ? (
                  <div className="flex items-center gap-2">
                    <Images
                      className="h-5 w-5 text-secondary"
                      aria-hidden="true"
                    />
                    <span className="text-[12px] font-semibold tabular-nums text-primary">
                      {imageCount} {imageCount === 1 ? "photo" : "photos"}
                    </span>
                  </div>
                ) : null}
                {imageCount > 0 && videoCount > 0 ? (
                  <span className="h-4 w-px bg-border" aria-hidden="true" />
                ) : null}
                {videoCount > 0 ? (
                  <div className="flex items-center gap-2">
                    <Video
                      className="h-5 w-5 text-secondary"
                      aria-hidden="true"
                    />
                    <span className="text-[12px] font-semibold tabular-nums text-primary">
                      {videoCount} {videoCount === 1 ? "video" : "videos"}
                    </span>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Dynamic Editorial Gallery */}
      <section className="bg-surface py-14 lg:py-16">
        <div className="mx-auto flex max-w-[1290px] flex-col gap-8 px-6">
          {hasContent ? (
            <ClinicGalleryInteractive items={items} showCountBadge />
          ) : (
            <p className="rounded-xl border border-border bg-warm-cream p-8 text-center text-[15px] text-on-surface-muted">
              Clinic gallery photos and videos are being updated. Please check
              back soon.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
