"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Armchair,
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Image as ImageIcon,
  Maximize2,
  Play,
  Users,
  Video,
  X,
} from "lucide-react";

import {
  CLINIC_GALLERY_ITEMS,
  GALLERY_CATEGORIES,
  WALKTHROUGH_THUMBNAIL,
  type ClinicGalleryItem,
  type GalleryCategory,
} from "@/data/clinic-gallery";

function PlaceholderIcon({ icon }: { icon?: ClinicGalleryItem["icon"] }) {
  switch (icon) {
    case "door-open":
      return <DoorOpen className="h-6 w-6" aria-hidden="true" />;
    case "armchair":
      return <Armchair className="h-6 w-6" aria-hidden="true" />;
    case "users":
      return <Users className="h-6 w-6" aria-hidden="true" />;
    case "building-2":
      return <Building2 className="h-6 w-6" aria-hidden="true" />;
    default:
      return <ImageIcon className="h-6 w-6" aria-hidden="true" />;
  }
}

export function ClinicGallerySection() {
  const [activeCategory, setActiveCategory] = useState<"all" | GalleryCategory>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  const visibleItems =
    activeCategory === "all"
      ? CLINIC_GALLERY_ITEMS
      : CLINIC_GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const activeLightboxItem =
    lightboxIndex !== null ? CLINIC_GALLERY_ITEMS[lightboxIndex] : null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
        setVideoOpen(false);
      } else if (lightboxIndex !== null && e.key === "ArrowLeft") {
        setLightboxIndex(
          (lightboxIndex - 1 + CLINIC_GALLERY_ITEMS.length) %
            CLINIC_GALLERY_ITEMS.length,
        );
      } else if (lightboxIndex !== null && e.key === "ArrowRight") {
        setLightboxIndex((lightboxIndex + 1) % CLINIC_GALLERY_ITEMS.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex]);

  return (
    <section id="gallery" className="border-t border-border bg-surface py-16 lg:py-20">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-6">
        {/* 1. Gallery Introduction */}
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
          <Link
            href="/gallery"
            className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-semibold text-secondary underline hover:text-primary"
          >
            <span>View Complete Gallery</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* 2. Category Filters */}
        <div
          className="flex flex-wrap items-center gap-2.5"
          role="tablist"
          aria-label="Gallery categories"
        >
          {GALLERY_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-lg px-4 py-2 text-[12px] font-semibold transition-colors ${
                  isActive
                    ? "bg-primary text-on-primary"
                    : "border border-border bg-warm-cream text-on-surface hover:bg-soft-mint"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* 3. Asymmetric Editorial Gallery Grid */}
        <div className="grid auto-rows-auto grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => {
            const globalIndex = CLINIC_GALLERY_ITEMS.findIndex(
              (x) => x.id === item.id,
            );
            const isFeatured = Boolean(item.featured && activeCategory === "all");
            const spanClass = isFeatured
              ? "lg:col-span-2 lg:row-span-2 min-h-[340px] lg:min-h-[460px]"
              : item.aspect === "3/2"
                ? "aspect-[3/2]"
                : "aspect-[4/3]";

            if (item.placeholder) {
              const isMint = item.tone === "mint";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(globalIndex)}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border border-border p-5 text-left shadow-sm ${spanClass} ${
                    isMint ? "bg-soft-mint" : "bg-warm-cream"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded px-2.5 py-1 text-[12px] font-semibold uppercase text-primary ${
                        isMint ? "bg-surface" : "bg-soft-mint"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-primary transition-colors group-hover:bg-soft-mint">
                      <Maximize2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center gap-2 py-4 text-center">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${
                        isMint
                          ? "bg-surface text-secondary"
                          : "bg-soft-mint text-primary"
                      }`}
                    >
                      <PlaceholderIcon icon={item.icon} />
                    </div>
                    <p className="font-display text-[17px] font-semibold text-primary">
                      {item.title}
                    </p>
                    <span className="text-[13px] text-on-surface-muted">
                      {item.placeholder}
                    </span>
                  </div>
                  <div className="h-1" />
                </button>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(globalIndex)}
                className={`group relative overflow-hidden rounded-xl border border-border bg-soft-mint text-left shadow-sm ${spanClass}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt={item.alt || item.title}
                  className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface/90 text-primary opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="absolute inset-x-0 bottom-0 border-t border-border bg-surface/95 px-4 py-2.5">
                  {isFeatured ? (
                    <span className="block text-[12px] font-semibold uppercase text-secondary">
                      {item.label}
                    </span>
                  ) : null}
                  <p className="font-display text-[14px] font-semibold text-primary sm:text-[15px]">
                    {item.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* 4. Clinic Walkthrough Video Card */}
        <div className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-2xl border border-border bg-warm-cream p-6 shadow-sm lg:grid-cols-12 lg:p-8">
          <div className="flex flex-col items-start gap-3 lg:col-span-5">
            <span className="rounded-sm bg-soft-mint px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
              CLINIC WALKTHROUGH
            </span>
            <h3 className="font-display text-[26px] font-semibold leading-[34px] tracking-[-0.25px] text-primary">
              Take a Look Inside Sharma Clinic.
            </h3>
            <p className="text-[15px] leading-6 text-on-surface-muted">
              Explore our clinic environment and facilities.
            </p>
            <button
              type="button"
              onClick={() => setVideoOpen(true)}
              className="mt-2 inline-flex items-center gap-2 rounded bg-primary px-5 py-2.5 text-[12px] font-semibold text-on-primary transition-colors hover:bg-secondary"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Play Walkthrough Preview</span>
            </button>
          </div>

          <div className="lg:col-span-7">
            <button
              type="button"
              onClick={() => setVideoOpen(true)}
              aria-label="Play clinic walkthrough video preview"
              className="group relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-soft-mint"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={WALKTHROUGH_THUMBNAIL}
                alt="Clinic walkthrough video thumbnail preview"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-primary/25 p-4 transition-colors group-hover:bg-primary/35">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-primary shadow-lg transition-transform group-hover:scale-110">
                  <Play className="ml-0.5 h-7 w-7" aria-hidden="true" />
                </span>
                <span className="rounded bg-surface/95 px-3 py-1 text-[12px] font-semibold text-primary shadow-sm">
                  [Clinic Walkthrough Video Placeholder]
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* 5. Explore Complete Gallery CTA */}
        <div className="flex justify-center pt-2">
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 rounded bg-primary px-7 py-3.5 text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary"
          >
            <span>Explore Complete Gallery</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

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
                <span className="rounded bg-soft-mint px-2.5 py-1 text-[12px] font-semibold uppercase text-primary">
                  {activeLightboxItem.label}
                </span>
                <span className="text-[12px] font-semibold tabular-nums text-on-surface-muted">
                  {(lightboxIndex ?? 0) + 1} / {CLINIC_GALLERY_ITEMS.length}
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
              {activeLightboxItem.src ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={activeLightboxItem.src}
                  alt={activeLightboxItem.title}
                  className="max-h-[65vh] w-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface text-primary shadow-sm">
                    <PlaceholderIcon icon={activeLightboxItem.icon} />
                  </div>
                  <p className="font-display text-[20px] font-semibold text-primary">
                    {activeLightboxItem.title}
                  </p>
                  <p className="text-[15px] text-on-surface-muted">
                    {activeLightboxItem.placeholder}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    ((lightboxIndex ?? 0) - 1 + CLINIC_GALLERY_ITEMS.length) %
                      CLINIC_GALLERY_ITEMS.length,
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
                    ((lightboxIndex ?? 0) + 1) % CLINIC_GALLERY_ITEMS.length,
                  )
                }
                aria-label="Next image"
                className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/95 text-primary shadow-md hover:bg-soft-mint"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="border-t border-border bg-surface px-5 py-4">
              <p className="font-display text-[17px] font-semibold text-primary">
                {activeLightboxItem.title}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {/* Video Lightbox Modal */}
      {videoOpen ? (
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
                Take a Look Inside Sharma Clinic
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
            <div className="flex aspect-video flex-col items-center justify-center gap-3 bg-primary p-8 text-center text-on-primary">
              <Video className="h-10 w-10" aria-hidden="true" />
              <p className="font-display text-[20px] font-semibold">
                [Clinic Walkthrough Video Placeholder]
              </p>
              <p className="max-w-md text-[13px] text-soft-mint">
                A guided clinic walkthrough video will be embedded here once
                recorded.
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
