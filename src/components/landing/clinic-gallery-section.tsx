"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Play,
  X,
} from "lucide-react";

import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from "@/lib/youtube";
import type { GalleryItem } from "@/types/gallery";

type ClinicGallerySectionProps = {
  items?: GalleryItem[];
};

function GalleryImageCard({
  item,
  onClick,
  className = "",
}: {
  item: GalleryItem;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative overflow-hidden rounded-xl border border-border bg-soft-mint text-left shadow-sm ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.mediaUrl}
        alt={item.heading || "Sharma Clinic gallery photo"}
        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
      />
      <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface/90 text-primary opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
        <Maximize2 className="h-4 w-4" aria-hidden="true" />
      </span>
      {item.heading || item.category ? (
        <div className="absolute inset-x-0 bottom-0 border-t border-border bg-surface/95 px-4 py-2.5">
          {item.category ? (
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-secondary">
              {item.category}
            </span>
          ) : null}
          {item.heading ? (
            <p className="font-display text-[14px] font-semibold text-primary sm:text-[15px]">
              {item.heading}
            </p>
          ) : null}
        </div>
      ) : null}
    </button>
  );
}

export function ClinicGalleryInteractive({
  items = [],
  showCountBadge = false,
}: {
  items?: GalleryItem[];
  showCountBadge?: boolean;
}) {
  const imageItems = useMemo(
    () =>
      items.filter(
        (item) => item.mediaType === "image" && Boolean(item.mediaUrl?.trim()),
      ),
    [items],
  );

  const videoItem = useMemo(
    () =>
      items.find(
        (item) => item.mediaType === "video" && Boolean(item.mediaUrl?.trim()),
      ) ?? null,
    [items],
  );

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(
        imageItems
          .map((item) => item.category?.trim() ?? "")
          .filter((cat) => cat.length > 0),
      ),
    );
    return ["All Photos", ...unique];
  }, [imageItems]);

  const [activeCategory, setActiveCategory] = useState<string>("All Photos");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  const visibleImages = useMemo(() => {
    if (activeCategory === "All Photos") return imageItems;
    return imageItems.filter(
      (item) => (item.category?.trim() ?? "") === activeCategory,
    );
  }, [imageItems, activeCategory]);

  const activeLightboxItem =
    lightboxIndex !== null ? imageItems[lightboxIndex] ?? null : null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
        setVideoOpen(false);
      } else if (
        lightboxIndex !== null &&
        imageItems.length > 0 &&
        e.key === "ArrowLeft"
      ) {
        setLightboxIndex(
          (lightboxIndex - 1 + imageItems.length) % imageItems.length,
        );
      } else if (
        lightboxIndex !== null &&
        imageItems.length > 0 &&
        e.key === "ArrowRight"
      ) {
        setLightboxIndex((lightboxIndex + 1) % imageItems.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, imageItems.length]);

  const useEditorialHero =
    activeCategory === "All Photos" && visibleImages.length >= 3;
  const topFirst = useEditorialHero ? (visibleImages[0] ?? null) : null;
  const topSide = useEditorialHero ? visibleImages.slice(1, 3) : [];
  const restImages = useEditorialHero ? visibleImages.slice(3) : visibleImages;

  const youtubeEmbedUrl =
    videoItem?.videoSource === "youtube"
      ? getYouTubeEmbedUrl(videoItem.mediaUrl)
      : null;
  const youtubeThumbnail =
    videoItem?.videoSource === "youtube"
      ? getYouTubeThumbnailUrl(videoItem.mediaUrl)
      : null;

  return (
    <>
      {/* Category Filters */}
      {imageItems.length > 0 && categories.length > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-2.5"
            role="tablist"
            aria-label="Gallery categories"
          >
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-lg px-4 py-2 text-[12px] font-semibold transition-colors ${
                    isActive
                      ? "bg-primary text-on-primary"
                      : "border border-border bg-warm-cream text-on-surface hover:bg-soft-mint"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          {showCountBadge ? (
            <span className="text-[12px] font-semibold tabular-nums text-on-surface-muted">
              Showing {visibleImages.length} of {imageItems.length} photos
            </span>
          ) : null}
        </div>
      ) : null}

      {/* Editorial Grid: 1st Big + Next 2 Stacked Right + Rest 4 in a Row */}
      {visibleImages.length > 0 ? (
        <div className="flex flex-col gap-5">
          {topFirst ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2">
              <GalleryImageCard
                item={topFirst}
                onClick={() =>
                  setLightboxIndex(
                    imageItems.findIndex((x) => x.id === topFirst.id),
                  )
                }
                className="aspect-[4/3] w-full sm:col-span-2 lg:col-span-2 lg:row-span-2 lg:aspect-auto lg:h-full"
              />

              {topSide.map((item) => (
                <GalleryImageCard
                  key={item.id}
                  item={item}
                  onClick={() =>
                    setLightboxIndex(
                      imageItems.findIndex((x) => x.id === item.id),
                    )
                  }
                  className="aspect-[4/3] h-full w-full"
                />
              ))}
            </div>
          ) : null}

          {restImages.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {restImages.map((item) => (
                <GalleryImageCard
                  key={item.id}
                  item={item}
                  onClick={() =>
                    setLightboxIndex(
                      imageItems.findIndex((x) => x.id === item.id),
                    )
                  }
                  className="aspect-[4/3] w-full"
                />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Clinic Walkthrough Video Card */}
      {videoItem ? (
        <div className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-2xl border border-border bg-warm-cream p-6 shadow-sm lg:grid-cols-12 lg:p-8">
          <div className="flex flex-col items-start gap-3 lg:col-span-5">
            <span className="rounded-sm bg-soft-mint px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
              CLINIC WALKTHROUGH
            </span>
            <h3 className="font-display text-[26px] font-semibold leading-[34px] tracking-[-0.25px] text-primary">
              {videoItem.heading || "Take a Look Inside Sharma Clinic."}
            </h3>
            <p className="text-[15px] leading-6 text-on-surface-muted">
              {videoItem.description ||
                "Explore our clinic environment and facilities."}
            </p>
            <button
              type="button"
              onClick={() => setVideoOpen(true)}
              className="mt-2 inline-flex items-center gap-2 rounded bg-primary px-5 py-2.5 text-[12px] font-semibold text-on-primary transition-colors hover:bg-secondary"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Play Walkthrough Video</span>
            </button>
          </div>

          <div className="lg:col-span-7">
            <button
              type="button"
              onClick={() => setVideoOpen(true)}
              aria-label="Play clinic walkthrough video"
              className="group relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-soft-mint"
            >
              {youtubeThumbnail ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={youtubeThumbnail}
                  alt={
                    videoItem.heading || "Clinic walkthrough video thumbnail"
                  }
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <video
                  src={videoItem.mediaUrl}
                  muted
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-primary/25 p-4 transition-colors group-hover:bg-primary/35">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-primary shadow-lg transition-transform group-hover:scale-110">
                  <Play className="ml-0.5 h-7 w-7" aria-hidden="true" />
                </span>
              </div>
            </button>
          </div>
        </div>
      ) : null}

      {/* Image Lightbox Modal */}
      {activeLightboxItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gallery Image Lightbox"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/85 p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIndex(null);
          }}
        >
          <div className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-border bg-warm-cream px-5 py-3.5">
              <div className="flex items-center gap-3">
                {activeLightboxItem.category ? (
                  <span className="rounded bg-soft-mint px-2.5 py-1 text-[12px] font-semibold uppercase text-primary">
                    {activeLightboxItem.category}
                  </span>
                ) : null}
                <span className="text-[12px] font-semibold tabular-nums text-on-surface-muted">
                  {(lightboxIndex ?? 0) + 1} / {imageItems.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-on-surface hover:bg-soft-mint"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex max-h-[65vh] min-h-[380px] items-center justify-center overflow-hidden bg-soft-mint">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeLightboxItem.mediaUrl}
                alt={activeLightboxItem.heading || "Clinic gallery image"}
                className="max-h-[65vh] w-full object-contain"
              />

              {imageItems.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        ((lightboxIndex ?? 0) - 1 + imageItems.length) %
                          imageItems.length,
                      )
                    }
                    aria-label="Previous image"
                    className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/95 text-primary shadow-md hover:bg-soft-mint"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        ((lightboxIndex ?? 0) + 1) % imageItems.length,
                      )
                    }
                    aria-label="Next image"
                    className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/95 text-primary shadow-md hover:bg-soft-mint"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              ) : null}
            </div>

            {activeLightboxItem.heading ? (
              <div className="border-t border-border bg-surface px-5 py-4">
                <p className="font-display text-[17px] font-semibold text-primary">
                  {activeLightboxItem.heading}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Video Lightbox Modal */}
      {videoOpen && videoItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Clinic Walkthrough Video"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/85 p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setVideoOpen(false);
          }}
        >
          <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-border bg-warm-cream px-5 py-3.5">
              <span className="font-display text-[17px] font-semibold text-primary">
                {videoItem.heading || "Take a Look Inside Sharma Clinic"}
              </span>
              <button
                type="button"
                onClick={() => setVideoOpen(false)}
                aria-label="Close video"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-on-surface hover:bg-soft-mint"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              {youtubeEmbedUrl ? (
                <iframe
                  src={`${youtubeEmbedUrl}&autoplay=1`}
                  title={videoItem.heading || "Clinic Walkthrough Video"}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={videoItem.mediaUrl}
                  controls
                  autoPlay
                  className="h-full w-full"
                />
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function ClinicGallerySection({ items = [] }: ClinicGallerySectionProps) {
  const hasContent = items.some(
    (item) =>
      (item.mediaType === "image" || item.mediaType === "video") &&
      Boolean(item.mediaUrl?.trim()),
  );

  if (!hasContent) {
    return null;
  }

  return (
    <section id="gallery" className="bg-surface py-16 lg:py-20">
      <div className="mx-auto flex max-w-[1290px] flex-col gap-8 px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex max-w-2xl flex-col gap-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              INSIDE SHARMA CLINIC
            </span>
            <h2 className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
              A Closer Look at Our Clinic.
            </h2>
            <p className="text-[15px] leading-6 text-on-surface-muted">
              Explore our clinic environment, medical facilities and the people
              dedicated to providing compassionate healthcare.
            </p>
          </div>
        </div>

        <ClinicGalleryInteractive items={items} />

        <div className="flex justify-center pt-2">
          <Link
            href="/gallery"
            className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-primary bg-primary px-6 py-3 text-[13px] font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-secondary hover:bg-secondary hover:shadow-md focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none active:scale-[0.98]"
          >
            <span>Explore Complete Gallery</span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-white transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
