"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, MapPin, Phone } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { useCarouselAutoplay } from "@/hooks/useCarouselAutoplay";
import type { StorefrontHeroSlide } from "@/types/hero-banner";

type HeroSectionProps = {
  slides?: StorefrontHeroSlide[];
};

/** Shared frame so every layout matches in the carousel (avoids white gaps). */
const HERO_FRAME = "h-full min-h-screen w-full overflow-hidden sm:min-h-0 sm:h-[36rem] lg:h-[40rem]";

function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return isMobile;
}

function HeroClickable({
  href,
  className,
  children,
  ariaLabel,
}: {
  href?: string;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  const target = href?.trim();
  if (!target || target === "#") {
    return <div className={className}>{children}</div>;
  }

  const isExternal = /^https?:\/\//i.test(target);
  if (isExternal) {
    return (
      <a
        href={target}
        className={className}
        aria-label={ariaLabel}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={target} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}

function FullWidthSlide({ slide, priority }: { slide: StorefrontHeroSlide; priority?: boolean }) {
  const isMobile = useIsMobileViewport();
  const src =
    (isMobile ? slide.mobileImageUrl : slide.desktopImageUrl) ||
    slide.desktopImageUrl ||
    slide.mobileImageUrl;

  if (!src) return null;

  return (
    <HeroClickable
      href={slide.buttonUrl}
      className={`relative overflow-hidden block ${HERO_FRAME}`}
      ariaLabel="Hero banner"
    >
      <Image
        src={src}
        alt=""
        fill
        className="object-cover transition-transform duration-300 ease-out hover:scale-[1.03]"
        sizes="100vw"
        priority={priority}
      />
    </HeroClickable>
  );
}

function accentLastWord(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const lastSpace = trimmed.lastIndexOf(" ");
  if (lastSpace === -1) {
    return <span className="font-display italic font-medium">{trimmed}</span>;
  }

  return (
    <>
      {trimmed.slice(0, lastSpace)}{" "}
      <span className="font-serif italic font-medium text-soft-mint">{trimmed.slice(lastSpace + 1)}</span>
    </>
  );
}

function SplitCopy({ slide }: { slide: StorefrontHeroSlide }) {
  return (
    <>
      {slide.miniHeading ? (
        <span className="rounded-sm bg-soft-mint/15 px-3 py-1 font-label text-xs font-semibold tracking-wider text-soft-mint uppercase">
          {slide.miniHeading}
        </span>
      ) : null}
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-on-primary sm:text-5xl">
        {slide.mainHeading}
      </h1>
      {slide.description ? (
        <p className="mt-4 max-w-md font-body text-sm leading-relaxed text-soft-mint/90">
          {slide.description}
        </p>
      ) : null}
      <div className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:flex-row sm:justify-center">
        {slide.buttonLabel ? (
          <Button
            asChild
            size="lg"
            className="rounded bg-surface px-7 py-6 font-label text-sm font-semibold text-primary transition-colors duration-200 hover:bg-soft-mint hover:text-primary"
          >
            <Link href={slide.buttonUrl}>
              {slide.buttonLabel} <ArrowUpRight className="ml-2 size-5" />
            </Link>
          </Button>
        ) : null}
        {slide.button2Label ? (
          <Button
            asChild
            variant="outline"
            size="lg"
            className="rounded border-on-primary/40 bg-transparent px-7 py-6 font-label text-sm font-semibold text-on-primary transition-colors duration-200 hover:bg-on-primary/10 hover:text-on-primary"
          >
            <Link href={slide.button2Url}>
              {slide.button2Label} <ArrowUpRight className="ml-2 size-5" />
            </Link>
          </Button>
        ) : null}
      </div>
    </>
  );
}

function SplitDualSlide({ slide, priority }: { slide: StorefrontHeroSlide; priority?: boolean }) {
  const isMobile = useIsMobileViewport();
  const mobileSrc = slide.leftImageUrl || slide.rightImageUrl;

  if (isMobile) {
    const mobileImageClickUrl = slide.leftImageUrl
      ? slide.leftImageClickUrl
      : slide.rightImageClickUrl;

    return (
      <div className={`relative flex flex-col ${HERO_FRAME}`}>
        {mobileSrc ? (
          <HeroClickable
            href={mobileImageClickUrl}
            className="absolute inset-0"
            ariaLabel="Open hero image"
          >
            <Image
              src={mobileSrc}
              alt=""
              fill
              className="object-cover transition-transform duration-300 ease-out hover:scale-[1.03]"
              sizes="100vw"
              priority={priority}
            />
          </HeroClickable>
        ) : null}
        <div className="pointer-events-none absolute inset-0 bg-primary/70" />
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-16 text-center text-primary-foreground">
          <SplitCopy slide={slide} />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`grid ${HERO_FRAME} lg:grid-cols-[minmax(0,500px)_minmax(0,1fr)_minmax(0,500px)]`}
    >
      <div className="relative h-full min-h-0 bg-muted">
        {slide.leftImageUrl ? (
          <HeroClickable
            href={slide.leftImageClickUrl}
            className="relative block overflow-hidden size-full"
            ariaLabel="Open left hero image"
          >
            <Image
              src={slide.leftImageUrl}
              alt=""
              fill
              className="object-cover transition-transform duration-300 ease-out hover:scale-[1.03]"
              sizes="350px"
              priority={priority}
            />
          </HeroClickable>
        ) : null}
      </div>

      <div className="flex h-full flex-col items-center justify-center bg-primary px-6 py-12 text-center text-primary-foreground">
        <SplitCopy slide={slide} />
      </div>

      <div className="relative h-full min-h-0 bg-muted">
        {slide.rightImageUrl ? (
          <HeroClickable
            href={slide.rightImageClickUrl}
            className="relative overflow-hidden block size-full"
            ariaLabel="Open right hero image"
          >
            <Image
              src={slide.rightImageUrl}
              alt=""
              fill
              className="object-cover transition-transform duration-300 ease-out hover:scale-[1.03]"
              sizes="350px"
              priority={priority}
            />
          </HeroClickable>
        ) : null}
      </div>
    </div>
  );
}

function telHref(callNumber: string | null | undefined) {
  if (!callNumber) return undefined;
  const digits = callNumber.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : undefined;
}

function DoctorBannerSlide({
  slide,
  priority,
}: {
  slide: StorefrontHeroSlide;
  priority?: boolean;
}) {
  const isMobile = useIsMobileViewport();
  const bgSrc =
    (isMobile ? slide.mobileImageUrl : slide.desktopImageUrl) ||
    slide.desktopImageUrl ||
    slide.mobileImageUrl;
  const callHref = telHref(slide.callNumber);

  return (
    <div className={`relative flex flex-col ${HERO_FRAME} bg-primary`}>
      {bgSrc ? (
        <Image
          src={bgSrc}
          alt=""
          fill
          className="object-cover object-center"
          sizes="100vw"
          priority={priority}
        />
      ) : null}
      <div className="absolute inset-0 bg-primary/45" />

      <div className="relative z-10 flex flex-1 w-full items-end px-4 pb-11 pt-8 sm:px-8 sm:pb-12 sm:pt-16">
        <div className="flex w-full max-w-xl flex-col gap-3 sm:max-w-5xl sm:gap-4 lg:w-1/2 lg:max-w-5xl">
          <article className="rounded-xl border border-border bg-surface/95 p-5 shadow-2xl backdrop-blur-md sm:p-7">
            {slide.miniHeading ? (
              <span className="inline-block rounded-sm bg-soft-mint px-3 py-1 font-label text-xs font-semibold tracking-[0.75px] text-primary uppercase">
                {slide.miniHeading}
              </span>
            ) : null}
            <h1 className="mt-3 font-display text-[1.5rem] leading-[1.15] font-bold tracking-tight text-primary sm:text-[2.15rem]">
              {slide.mainHeading}
            </h1>
            {slide.description ? (
              <p className="mt-2.5 font-body text-sm leading-relaxed text-on-surface-muted sm:mt-3 sm:text-[15px]">
                {slide.description}
              </p>
            ) : null}
            {slide.buttonLabel ? (
              <Link
                href={slide.buttonUrl || "/doctors"}
                className="group mt-5 inline-flex cursor-pointer items-center gap-2 rounded bg-primary px-6 py-3 font-label text-sm font-semibold text-on-primary shadow-sm transition-colors duration-200 ease-out hover:bg-secondary focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none active:scale-[0.98]"
              >
                <span>{slide.buttonLabel}</span>
                <ArrowRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
              </Link>
            ) : null}
          </article>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <article className="relative min-h-[7rem] overflow-hidden rounded-xl border border-border bg-surface shadow-lg sm:min-h-[11.5rem] lg:min-h-[12.5rem]">
              {slide.leftImageUrl ? (
                <Image
                  src={slide.leftImageUrl}
                  alt=""
                  fill
                  className="object-cover transition-transform duration-500 ease-out hover:scale-[1.04]"
                  sizes="(max-width: 640px) 100vw, 280px"
                />
              ) : (
                <div className="absolute inset-0 bg-soft-mint" />
              )}
            </article>

            <article className="relative flex min-h-[7rem] flex-col overflow-hidden rounded-xl border border-border bg-soft-mint/95 shadow-lg backdrop-blur-md sm:min-h-[11.5rem] lg:min-h-[12.5rem]">
              <div className="relative z-10 flex flex-1 flex-col p-4 sm:p-5">
                {slide.secondaryHeading ? (
                  <h2 className="font-title text-lg leading-snug font-bold tracking-tight text-primary sm:text-xl">
                    {slide.secondaryHeading}
                  </h2>
                ) : null}
                {slide.secondaryDescription ? (
                  <p className="mt-2 line-clamp-2 font-body text-sm leading-relaxed text-on-surface-muted [&_strong]:font-bold [&_strong]:text-primary">
                    {slide.secondaryDescription
                      .split(/(24\/7)/i)
                      .map((part, index) =>
                        /^24\/7$/i.test(part) ? (
                          <strong key={index}>{part}</strong>
                        ) : (
                          <span key={index}>{part}</span>
                        ),
                      )}
                  </p>
                ) : null}
              </div>
              {slide.callNumber ? (
                <div className="relative z-10 px-4 pb-4 sm:px-5 sm:pb-5">
                  <a
                    href={callHref}
                    className="group flex cursor-pointer items-center gap-3 rounded border border-primary/20 bg-surface px-3 py-2.5 font-label text-sm font-semibold text-primary shadow-sm transition-colors duration-200 ease-out hover:border-primary hover:bg-warm-cream focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none active:scale-[0.98]"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded bg-secondary text-on-secondary transition-transform duration-200 ease-out group-hover:scale-105">
                      <Phone className="size-4" />
                    </span>
                    <span className="tracking-wide tabular-nums">
                      CALL:{" "}
                      <span className="font-bold">{slide.callNumber}</span>
                    </span>
                  </a>
                </div>
              ) : null}
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}

function MultiImageSlide({ slide }: { slide: StorefrontHeroSlide }) {
  const images = slide.gridImages;
  const lastRowStart = images.length - (images.length % 2 === 0 ? 2 : 1);

  return (
    <div
      className={`relative flex ${HERO_FRAME} items-center justify-center border-b border-border bg-primary text-on-primary`}
    >
      <div className="container-page flex h-full w-full flex-col items-center justify-center gap-6 py-8 sm:gap-10 sm:py-10 lg:flex-row lg:justify-center lg:gap-[18%] lg:py-12">
        <div className="order-2 max-w-xl text-center lg:order-1 lg:text-left">
          {slide.miniHeading ? (
            <div className="flex items-center justify-center gap-3 font-label text-xs font-semibold tracking-[0.75px] text-soft-mint uppercase lg:justify-start">
              <span className="h-px w-8 bg-secondary" aria-hidden />
              <span>{slide.miniHeading}</span>
            </div>
          ) : null}
          <h2 className="mt-4 font-display text-4xl leading-[0.98] font-bold tracking-tight sm:mt-7 sm:text-5xl lg:text-6xl">
            {accentLastWord(slide.mainHeading)}
          </h2>
          {slide.description ? (
            <p className="mt-4 max-w-lg font-body text-sm leading-relaxed text-soft-mint/90 sm:mt-7 sm:text-lg">
              {slide.description}
            </p>
          ) : null}
          <div className="mt-6 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:justify-center lg:justify-start">
            {slide.buttonLabel ? (
              <Button
                asChild
                size="lg"
                className="rounded border border-secondary bg-secondary px-7 py-6 font-label text-sm font-semibold text-on-secondary transition-colors duration-200 hover:bg-surface hover:text-primary"
              >
                <Link href={slide.buttonUrl}>
                  {slide.buttonLabel} <ArrowUpRight className="ml-2 size-4" />
                </Link>
              </Button>
            ) : null}
            {slide.button2Label ? (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded border-on-primary/35 bg-transparent px-7 py-6 font-label text-sm font-semibold text-on-primary transition-colors duration-200 hover:bg-on-primary/10 hover:text-on-primary"
              >
                <Link href={slide.button2Url}>
                  {slide.button2Label} <ArrowUpRight className="ml-2 size-4" />
                </Link>
              </Button>
            ) : null}
          </div>

          <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <div className="flex -space-x-3" aria-label="Leadership team testimonials">
              {["person1.jpg", "person2.jpg", "person3.jpg", "person4.jpg"].map(
                (person, index) => (
                  <div
                    key={person}
                    className="relative size-11 overflow-hidden rounded-full border-2 border-primary bg-secondary shadow-sm"
                  >
                    <Image
                      src={`/person/${person}`}
                      alt={`Leadership team member ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="44px"
                    />
                  </div>
                ),
              )}
            </div>
            <div className="text-center sm:text-left">
              <div className="text-base leading-none tracking-[0.18em] text-soft-mint" aria-label="5 out of 5 stars">
                ★★★★★
              </div>
              <p className="mt-2 font-body text-xs font-medium text-soft-mint/85 sm:text-base">
                Trusted by 180+ leadership teams worldwide
              </p>
            </div>
          </div>
        </div>

        <div
          className="order-1 grid shrink-0 grid-cols-2 overflow-hidden rounded-[3px] border border-white/40 lg:order-2"
          role="list"
          aria-label="Associate brands"
        >
          {images.map((image, index) => {
            const isLeftCol = index % 2 === 0;
            const isNotLastRow = index < lastRowStart;

            return (
              <div
                key={image.id}
                role="listitem"
                className={[
                  "relative h-[min(42vw,176px)] w-[min(42vw,176px)] overflow-hidden sm:h-[190px] sm:w-[190px] lg:h-[220px] lg:w-[220px]",
                  isLeftCol ? "border-r border-white/40" : "",
                  isNotLastRow ? "border-b border-white/40" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <HeroClickable
                  href={image.clickUrl}
                  className="group relative block size-full overflow-hidden"
                  ariaLabel={`Open ${image.alt}`}
                >
                  {image.src ? (
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      className="object-contain p-3 transition-transform duration-300 ease-out hover:scale-[1.04] sm:p-5"
                      sizes="250px"
                    />
                  ) : (
                    <span
                      className="flex size-full items-center justify-center text-sm font-bold tracking-wide text-foreground transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                      aria-hidden
                    >
                      {image.alt
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase() || "SB"}
                    </span>
                  )}
                </HeroClickable>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SplitCarouselSlide({
  slide,
  priority,
}: {
  slide: StorefrontHeroSlide;
  priority?: boolean;
}) {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const images = slide.gridImages.filter((img) => img.src);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelected(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  useCarouselAutoplay(api, {
    enabled: images.length > 1,
    intervalMs: 3500,
    paused: false,
  });

  return (
    <div className="flex h-full min-h-screen w-full items-center bg-warm-cream py-8 sm:min-h-[36rem] sm:py-12 lg:min-h-[40rem] lg:py-16">
      <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 items-center gap-6 px-4 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:gap-12">
        {/* Left: Copy + 2 CTAs */}
        <div className="order-2 flex flex-col items-start gap-4 sm:gap-5 lg:order-1 lg:col-span-6">
          {slide.miniHeading ? (
            <span className="inline-block rounded-sm bg-soft-mint px-3 py-1 font-label text-xs font-semibold tracking-[0.75px] text-primary uppercase">
              {slide.miniHeading}
            </span>
          ) : null}

          <h1 className="font-display text-3xl font-bold leading-[1.12] tracking-tight text-balance text-primary sm:text-4xl lg:text-[48px] lg:leading-[56px]">
            {slide.mainHeading}
          </h1>

          {slide.description ? (
            <p className="max-w-xl font-body text-base leading-relaxed text-on-surface-muted sm:text-[17px]">
              {slide.description}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {slide.buttonLabel ? (
              <Link
                href={slide.buttonUrl || "/doctors"}
                className="group inline-flex items-center justify-center gap-2 rounded bg-primary px-6 py-3 font-label text-sm font-semibold text-on-primary shadow-sm transition-colors duration-200 hover:bg-secondary focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
              >
                <span>{slide.buttonLabel}</span>
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            ) : null}

            {slide.button2Label ? (
              <Link
                href={slide.button2Url || "/#specialities"}
                className="inline-flex items-center justify-center rounded border border-border bg-surface px-6 py-3 font-label text-sm font-semibold text-primary shadow-xs transition-colors duration-200 hover:bg-soft-mint focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
              >
                {slide.button2Label}
              </Link>
            ) : null}
          </div>
        </div>

        {/* Right: Multi-Image Auto-Looping Carousel */}
        <div className="relative order-1 pb-2 lg:order-2 lg:col-span-6 lg:pb-0">
          <div className="relative rounded-2xl border border-border bg-surface p-1 shadow-lg">
            {images.length > 0 ? (
              <Carousel
                setApi={setApi}
                opts={{ loop: true, align: "start" }}
                className="w-full"
              >
                <CarouselContent className="-ml-0">
                  {images.map((img, idx) => (
                    <CarouselItem key={img.id || `${img.src}-${idx}`} className="pl-0">
                      <div className="relative aspect-[4/3.5] w-full overflow-hidden rounded-xl bg-soft-mint">
                        <Image
                          src={img.src}
                          alt={img.alt}
                          fill
                          priority={priority && idx === 0}
                          className="object-cover transition-transform duration-500 ease-out hover:scale-[1.03]"
                          sizes="(max-width: 1024px) 100vw, 50vw"
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            ) : (
              <div className="aspect-[4/3] w-full rounded-xl bg-soft-mint" />
            )}

            {images.length > 1 ? (
              <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex items-center justify-center">
                <div className="pointer-events-auto flex items-center gap-1.5 rounded-full bg-surface/85 px-2.5 py-1.5 shadow-sm backdrop-blur-xs">
                  {images.map((img, idx) => (
                    <button
                      key={img.id || idx}
                      type="button"
                      onClick={() => api?.scrollTo(idx)}
                      aria-label={`View image ${idx + 1}`}
                      className={`h-2 cursor-pointer rounded-full transition-all ${
                        selected === idx
                          ? "w-6 bg-primary"
                          : "w-2 bg-outline hover:bg-secondary"
                      }`}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroSlideView({ slide, priority }: { slide: StorefrontHeroSlide; priority?: boolean }) {
  if (slide.layoutType === "SPLIT_CAROUSEL") {
    return <SplitCarouselSlide slide={slide} priority={priority} />;
  }
  if (slide.layoutType === "DOCTOR_BANNER") {
    return <DoctorBannerSlide slide={slide} priority={priority} />;
  }
  if (slide.layoutType === "FULL_WIDTH") {
    return <FullWidthSlide slide={slide} priority={priority} />;
  }
  if (slide.layoutType === "SPLIT_DUAL") {
    return <SplitDualSlide slide={slide} priority={priority} />;
  }
  return <MultiImageSlide slide={slide} />;
}

function HeroCarousel({ slides }: { slides: StorefrontHeroSlide[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelected(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  useCarouselAutoplay(api, {
    enabled: slides.length > 1,
    intervalMs: 6000,
    paused: isPaused,
  });

  if (slides.length === 1) {
    return <HeroSlideView slide={slides[0]!} priority />;
  }

  return (
    <div
      className="relative isolate"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
    >
      <Carousel setApi={setApi} opts={{ loop: true, align: "start" }} className="w-full">
        <CarouselContent className="-ml-0">
          {slides.map((slide, index) => (
            <CarouselItem
              key={slide.id}
              className="flex basis-full pl-0"
            >
              <HeroSlideView slide={slide} priority={index === 0} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

        <div className="pointer-events-none absolute inset-y-0 right-0 z-20 hidden w-[min(28vw,18rem)] items-end justify-center pb-5 lg:flex">
          <div className="pointer-events-auto flex items-center gap-2 rounded-md border border-border bg-surface/90 p-2 shadow-lg backdrop-blur-md">
            <button
              type="button"
              className="flex size-10 cursor-pointer items-center justify-center rounded border border-border bg-surface text-primary shadow-sm transition-colors duration-200 hover:bg-soft-mint active:scale-[0.98]"
              onClick={() => api?.scrollPrev()}
              aria-label="Previous hero slide"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              className="flex size-10 cursor-pointer items-center justify-center rounded border border-border bg-surface text-primary shadow-sm transition-colors duration-200 hover:bg-soft-mint active:scale-[0.98]"
              onClick={() => api?.scrollNext()}
              aria-label="Next hero slide"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>

      <div
        className={[
          "absolute z-20 flex items-center gap-2.5",
           "bottom-5 left-4 sm:left-8 lg:left-14",
           "inset-x-0 bottom-5 justify-center",
        ].join(" ")}
        role="tablist"
        aria-label="Hero slides"
      >
        {slides.map((slide, index) => {
          const active = selected === index;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Go to slide ${index + 1}`}
              className={[
                "cursor-pointer transition-all duration-300",
                active
                  ? "h-2.5 w-8 rounded-full bg-white shadow-sm"
                  : "size-2.5 rounded-full bg-white/60 hover:bg-white",
              ].join(" ")}
              onClick={() => api?.scrollTo(index)}
            />
          );
        })}
      </div>
    </div>
  );
}

export function HeroSection({ slides = [] }: HeroSectionProps) {
  if (slides.length === 0) {
    return null;
  }

  return (
    <section aria-label="Hero" className="border-b border-border">
      <HeroCarousel slides={slides} />
    </section>
  );
}
