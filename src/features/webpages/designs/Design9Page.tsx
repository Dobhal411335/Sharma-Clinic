"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Award,
  ClipboardList,
  Ear,
  Eye,
  FileCheck2,
  Heart,
  HeartHandshake,
  Lightbulb,
  Lock,
  MessageSquare,
  Microscope,
  Network,
  SearchCheck,
  ShieldCheck,
  UserCheck,
  type LucideIcon,
} from "lucide-react";

import {
  HtmlBlock,
  ImageDotsCarousel,
  WebpageHeroCopy,
  WebpageHeroMini,
  isFilledText,
} from "@/features/webpages/webpage-shared";
import type { StorefrontWebpage } from "@/features/webpages/webpage.types";

const PHILOSOPHY_ICONS: LucideIcon[] = [
  Microscope,
  MessageSquare,
  ClipboardList,
];

const VALUE_ICONS: LucideIcon[] = [
  Heart,
  ShieldCheck,
  UserCheck,
  Lightbulb,
  Award,
];

const PRINCIPLE_ICONS: LucideIcon[] = [
  SearchCheck,
  Ear,
  FileCheck2,
  Network,
  Lock,
];

export function Design9Page({ data }: { data: StorefrontWebpage }) {
  const contentCards = (data.design9Cards || []).filter(
    (card) =>
      isFilledText(card?.heading) ||
      isFilledText(card?.description) ||
      (Array.isArray(card?.images) && card.images.some((img) => img?.url)),
  );

  // Section 1: Hero
  const heroDesktopImage = data.bannerImage?.url || data.imageFirst?.url || "";
  const heroMobileImage =
    data.bannerImageMobile?.url ||
    data.imageFirstMobile?.url ||
    heroDesktopImage;

  // Section 2: Healthcare Philosophy
  const philosophyPrinciples = (data.design9PhilosophyPrinciples || [])
    .map((p) => p?.label?.trim() || "")
    .filter(Boolean);
  const philosophyImageUrl = data.design9PhilosophyImage?.url || "";
  const hasPhilosophySection =
    isFilledText(data.design9PhilosophyBadge) ||
    isFilledText(data.design9PhilosophyHeading) ||
    isFilledText(data.design9PhilosophyDescription) ||
    Boolean(philosophyImageUrl) ||
    philosophyPrinciples.length > 0;

  // Section 3: Vision & Mission
  const visionImageUrl = data.design9VisionImage?.url || "";
  const hasVisionCard =
    isFilledText(data.design9VisionHeading) ||
    isFilledText(data.design9VisionDescription) ||
    Boolean(visionImageUrl);
  const hasMissionCard =
    isFilledText(data.design9MissionHeading) ||
    isFilledText(data.design9MissionDescription) ||
    isFilledText(data.design9MissionFooterLabel) ||
    isFilledText(data.design9MissionFooterBadge);
  const hasPurposeSection =
    isFilledText(data.design9PurposeMiniHeading) ||
    isFilledText(data.design9PurposeMainHeading) ||
    hasVisionCard ||
    hasMissionCard;

  // Section 4: Core Values
  const coreValues = (data.design9ValueCards || []).filter(
    (item) => isFilledText(item?.title) || isFilledText(item?.description),
  );
  const hasValuesSection =
    isFilledText(data.design9ValuesMiniHeading) ||
    isFilledText(data.design9ValuesMainHeading) ||
    isFilledText(data.design9ValuesDescription) ||
    coreValues.length > 0;

  // Section 5: Clinical Principles
  const clinicalPrinciples = (data.design9PrincipleItems || []).filter(
    (item) => isFilledText(item?.title) || isFilledText(item?.description),
  );
  const hasPrinciplesSection =
    isFilledText(data.design9PrinciplesMiniHeading) ||
    isFilledText(data.design9PrinciplesMainHeading) ||
    isFilledText(data.design9PrinciplesDescription) ||
    clinicalPrinciples.length > 0;

  // Section 6: Closing CTA
  const ctaImageUrl = data.design9CtaImage?.url || "";
  const hasPrimaryCta =
    isFilledText(data.design9CtaPrimaryLabel) &&
    isFilledText(data.design9CtaPrimaryHref);
  const hasSecondaryCta =
    isFilledText(data.design9CtaSecondaryLabel) &&
    isFilledText(data.design9CtaSecondaryHref);
  const hasCtaSection =
    isFilledText(data.design9CtaHeading) ||
    isFilledText(data.design9CtaDescription) ||
    hasPrimaryCta ||
    hasSecondaryCta ||
    Boolean(ctaImageUrl);

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased">
      {/* SECTION 1: HERO SECTION (Full-screen Design10-style editorial hero) */}
      <section className="relative flex min-h-[75vh] items-end overflow-hidden bg-primary px-6 py-20 text-on-primary sm:px-10 md:px-16 lg:px-[10%] lg:py-28">
        {heroMobileImage ? (
          <Image
            src={heroMobileImage}
            alt={data.design9MainHeading || data.title || "Hero background"}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-80 md:hidden"
          />
        ) : null}
        {heroDesktopImage ? (
          <Image
            src={heroDesktopImage}
            alt={data.design9MainHeading || data.title || "Hero background"}
            fill
            priority
            sizes="100vw"
            className="hidden object-cover opacity-80 md:block"
          />
        ) : null}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(23,63,56,0.95)_0%,rgba(23,63,56,0.72)_30%,rgba(23,63,56,0.2)_100%)]" />
        <div className="relative z-10 max-w-4xl pb-2 lg:pb-8">
          <WebpageHeroMini light>{data.design9MiniHeading}</WebpageHeroMini>
          {isFilledText(data.design9MainHeading) ? (
            <h1 className="mt-5 max-w-4xl text-5xl font-semibold leading-[.94] tracking-[-.045em] text-on-primary lg:text-[clamp(4.5rem,7vw,6rem)]">
              {data.design9MainHeading}
            </h1>
          ) : null}
          <WebpageHeroCopy
            html={data.design9Description}
            light
            className="mt-8 max-w-xl text-lg text-white [&_*]:!text-white"
          />
        </div>
      </section>

      {/* SECTION 2: HEALTHCARE PHILOSOPHY SECTION */}
      {hasPhilosophySection && (
        <section
          id="philosophy"
          className="border-b border-border bg-warm-cream py-10 md:py-16 lg:py-20"
        >
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
            <div className="flex flex-col items-start gap-5 lg:col-span-6">
              {isFilledText(data.design9PhilosophyBadge) && (
                <span className="rounded-sm bg-soft-mint px-3 py-1 font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
                  {data.design9PhilosophyBadge}
                </span>
              )}
              {isFilledText(data.design9PhilosophyHeading) && (
                <h2 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary text-balance sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
                  {data.design9PhilosophyHeading}
                </h2>
              )}

              {isFilledText(data.design9PhilosophyDescription) && (
                <HtmlBlock
                  html={data.design9PhilosophyDescription}
                  className="font-body text-[15px] leading-relaxed text-on-surface-muted text-pretty [&_p]:leading-relaxed [&_strong]:font-semibold [&_strong]:text-on-surface"
                />
              )}

              {philosophyPrinciples.length > 0 && (
                <div className="flex w-full flex-col gap-3 border-t border-border pt-3">
                  {philosophyPrinciples.map((label, idx) => {
                    const Icon =
                      PHILOSOPHY_ICONS[idx % PHILOSOPHY_ICONS.length];
                    return (
                      <div
                        key={`${label}-${idx}`}
                        className="flex items-center gap-3"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-soft-mint text-secondary">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="font-label text-[14px] font-semibold leading-[20px] text-primary">
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {philosophyImageUrl ? (
              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-border bg-surface p-3 shadow-sm">
                  <div className="relative h-[250px] md:h-[460px] w-full overflow-hidden rounded-xl">
                    <Image
                      src={philosophyImageUrl}
                      alt={
                        data.design9PhilosophyHeading ||
                        data.title ||
                        "Healthcare philosophy"
                      }
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition-transform duration-300 ease-out hover:scale-105"
                    />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      )}

      {/* SECTION 3: VISION AND MISSION SECTION */}
      {hasPurposeSection && (
        <section className="border-b border-border bg-surface py-10 md:py-16 lg:py-20">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-6">
            {(isFilledText(data.design9PurposeMiniHeading) ||
              isFilledText(data.design9PurposeMainHeading)) && (
              <div className="flex max-w-2xl flex-col gap-2">
                {isFilledText(data.design9PurposeMiniHeading) && (
                  <span className="font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                    {data.design9PurposeMiniHeading}
                  </span>
                )}
                {isFilledText(data.design9PurposeMainHeading) && (
                  <h2 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary text-balance sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
                    {data.design9PurposeMainHeading}
                  </h2>
                )}
              </div>
            )}

            {(hasVisionCard || hasMissionCard) && (
              <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2">
                {/* CARD ONE: OUR VISION */}
                {hasVisionCard && (
                  <article className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-soft-mint p-8 shadow-sm">
                    <div className="flex flex-col gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface text-primary">
                        <Eye className="h-6 w-6" aria-hidden="true" />
                      </div>
                      {isFilledText(data.design9VisionHeading) && (
                        <h3 className="font-headline text-[26px] font-semibold leading-[34px] tracking-[-0.25px] text-primary">
                          {data.design9VisionHeading}
                        </h3>
                      )}
                      {isFilledText(data.design9VisionDescription) && (
                        <HtmlBlock
                          html={data.design9VisionDescription}
                          className="font-body text-[17px] leading-relaxed text-on-soft-mint [&_p]:leading-relaxed"
                        />
                      )}
                    </div>
                    {visionImageUrl ? (
                      <div className="relative h-44 overflow-hidden rounded-xl border border-border bg-surface">
                        <Image
                          src={visionImageUrl}
                          alt={
                            data.design9VisionHeading ||
                            data.title ||
                            "Our vision"
                          }
                          fill
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover transition-transform duration-300 ease-out hover:scale-105"
                        />
                      </div>
                    ) : null}
                  </article>
                )}

                {/* CARD TWO: OUR MISSION */}
                {hasMissionCard && (
                  <article className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-warm-cream p-8 shadow-sm">
                    <div className="flex flex-col gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-on-primary">
                        <HeartHandshake
                          className="h-6 w-6"
                          aria-hidden="true"
                        />
                      </div>
                      {isFilledText(data.design9MissionHeading) && (
                        <h3 className="font-headline text-[26px] font-semibold leading-[34px] tracking-[-0.25px] text-primary">
                          {data.design9MissionHeading}
                        </h3>
                      )}
                      {isFilledText(data.design9MissionDescription) && (
                        <HtmlBlock
                          html={data.design9MissionDescription}
                          className="font-body text-[17px] leading-relaxed text-on-warm-cream [&_p]:leading-relaxed"
                        />
                      )}
                    </div>
                    {(isFilledText(data.design9MissionFooterLabel) ||
                      isFilledText(data.design9MissionFooterBadge)) && (
                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-outline/60 pt-5">
                        {isFilledText(data.design9MissionFooterLabel) ? (
                          <span className="font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                            {data.design9MissionFooterLabel}
                          </span>
                        ) : (
                          <span />
                        )}
                        {isFilledText(data.design9MissionFooterBadge) && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-mint px-3 py-1 font-label text-[12px] font-semibold text-primary">
                            <ShieldCheck
                              className="h-3.5 w-3.5 text-secondary"
                              aria-hidden="true"
                            />
                            <span>{data.design9MissionFooterBadge}</span>
                          </span>
                        )}
                      </div>
                    )}
                  </article>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 4: CORE VALUES SECTION (3 + 2 Grid) */}
      {hasValuesSection && (
        <section className="border-b border-border bg-warm-cream py-16 lg:py-20">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-6">
            {(isFilledText(data.design9ValuesMiniHeading) ||
              isFilledText(data.design9ValuesMainHeading) ||
              isFilledText(data.design9ValuesDescription)) && (
              <div className="flex max-w-2xl flex-col gap-2">
                {isFilledText(data.design9ValuesMiniHeading) && (
                  <span className="font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                    {data.design9ValuesMiniHeading}
                  </span>
                )}
                {isFilledText(data.design9ValuesMainHeading) && (
                  <h2 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary text-balance sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
                    {data.design9ValuesMainHeading}
                  </h2>
                )}
                {isFilledText(data.design9ValuesDescription) && (
                  <p className="font-body text-[15px] leading-[24px] text-on-surface-muted">
                    {data.design9ValuesDescription}
                  </p>
                )}
              </div>
            )}

            {coreValues.length > 0 && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-6">
                {coreValues.map((item, idx) => {
                  const isMint = idx % 2 === 1;
                  const isWideRow = idx >= 3;
                  const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
                  const number = String(idx + 1).padStart(2, "0");
                  return (
                    <article
                      key={`${item.title}-${idx}`}
                      className={`${isWideRow ? "md:col-span-3 p-7" : "md:col-span-2 p-6"} flex flex-col gap-4 rounded-xl border border-border shadow-sm transition-colors hover:border-secondary ${
                        isMint ? "bg-soft-mint" : "bg-surface"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-xl text-primary ${
                            isMint ? "bg-surface" : "bg-soft-mint"
                          }`}
                        >
                          <Icon className="h-6 w-6" aria-hidden="true" />
                        </div>
                        <span
                          className={`font-label text-[12px] font-semibold tabular-nums ${
                            isMint ? "text-primary" : "text-secondary"
                          }`}
                        >
                          {number}
                        </span>
                      </div>
                      {isFilledText(item.title) && (
                        <h3 className="font-title text-[20px] font-semibold leading-[28px] text-primary">
                          {item.title}
                        </h3>
                      )}
                      {isFilledText(item.description) && (
                        <p
                          className={`font-body text-[15px] leading-[24px] ${
                            isMint
                              ? "text-on-soft-mint"
                              : "text-on-surface-muted"
                          }`}
                        >
                          {item.description}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 5: CLINICAL PRINCIPLES SECTION (Vertical Timeline) */}
      {hasPrinciplesSection && (
        <section className="bg-surface py-16 lg:py-20">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-start gap-12 px-6 lg:grid-cols-12">
            {(isFilledText(data.design9PrinciplesMiniHeading) ||
              isFilledText(data.design9PrinciplesMainHeading) ||
              isFilledText(data.design9PrinciplesDescription)) && (
              <div className="flex flex-col gap-4 lg:sticky lg:top-28 lg:col-span-4">
                {isFilledText(data.design9PrinciplesMiniHeading) && (
                  <span className="font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                    {data.design9PrinciplesMiniHeading}
                  </span>
                )}
                {isFilledText(data.design9PrinciplesMainHeading) && (
                  <h2 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary text-balance sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
                    {data.design9PrinciplesMainHeading}
                  </h2>
                )}
                {isFilledText(data.design9PrinciplesDescription) && (
                  <p className="font-body text-[15px] leading-[24px] text-on-surface-muted">
                    {data.design9PrinciplesDescription}
                  </p>
                )}
              </div>
            )}

            {clinicalPrinciples.length > 0 && (
              <div className="relative flex flex-col gap-5 before:absolute before:bottom-8 before:left-7 before:top-8 before:hidden before:w-px before:bg-border before:content-[''] sm:before:block lg:col-span-8">
                {clinicalPrinciples.map((item, idx) => {
                  const isPrimary = idx % 2 === 0;
                  const Icon = PRINCIPLE_ICONS[idx % PRINCIPLE_ICONS.length];
                  const number = String(idx + 1).padStart(2, "0");
                  return (
                    <article
                      key={`${item.title}-${idx}`}
                      className="relative sm:pl-16"
                    >
                      <div
                        className={`absolute left-0 top-5 z-10 hidden h-14 w-14 items-center justify-center rounded-xl font-headline text-[20px] font-semibold tabular-nums shadow-sm sm:flex ${
                          isPrimary
                            ? "bg-primary text-on-primary"
                            : "border border-border bg-soft-mint text-primary"
                        }`}
                      >
                        {number}
                      </div>
                      <div
                        className={`flex flex-col gap-2 rounded-xl border border-border p-6 ${
                          isPrimary ? "bg-warm-cream" : "bg-surface"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          {isFilledText(item.title) && (
                            <h3 className="font-title text-[20px] font-semibold leading-[28px] text-primary">
                              {item.title}
                            </h3>
                          )}
                          <Icon
                            className="h-5 w-5 shrink-0 text-secondary"
                            aria-hidden="true"
                          />
                        </div>
                        {isFilledText(item.description) && (
                          <p className="font-body text-[15px] leading-[24px] text-on-surface-muted">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ADDITIONAL DYNAMIC CMS CARDS */}
      {contentCards.length > 0 && (
        <section className="border-t border-border bg-warm-cream py-16 lg:py-20">
          <div className="mx-auto max-w-[1200px] space-y-16 px-6 md:space-y-20">
            {contentCards.map((card, idx) => {
              const reverse = idx % 2 === 1;
              return (
                <div
                  key={`${card.heading}-${idx}`}
                  className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-12"
                >
                  <div
                    className={`min-w-0 flex-1 ${reverse ? "lg:order-2" : "lg:order-1"}`}
                  >
                    {isFilledText(card.heading) && (
                      <h2 className="font-display text-3xl font-bold tracking-tight text-primary">
                        {card.heading}
                      </h2>
                    )}
                    {isFilledText(card.description) && (
                      <HtmlBlock
                        html={card.description}
                        className="mt-4 font-body text-on-surface-muted [&_p]:text-base [&_p]:leading-8"
                      />
                    )}
                  </div>

                  <div
                    className={`w-full shrink-0 lg:sticky lg:top-28 lg:w-[min(100%,520px)] ${reverse ? "lg:order-1" : "lg:order-2"}`}
                  >
                    <ImageDotsCarousel
                      images={card.images}
                      alt={card.heading || data.title || "Section image"}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 6: CLOSING CALL-TO-ACTION SECTION */}
      {hasCtaSection && (
        <section className="border-b border-on-primary/15 bg-primary py-14 text-on-primary lg:py-16">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-8 px-6 lg:grid-cols-12">
            <div className="flex flex-col items-start gap-4 lg:col-span-7">
              {isFilledText(data.design9CtaHeading) && (
                <h2 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-on-primary text-balance sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
                  {data.design9CtaHeading}
                </h2>
              )}
              {isFilledText(data.design9CtaDescription) && (
                <p className="max-w-xl font-body text-[17px] leading-[28px] text-soft-mint">
                  {data.design9CtaDescription}
                </p>
              )}
              {(hasPrimaryCta || hasSecondaryCta) && (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {hasPrimaryCta && (
                    <Link
                      href={data.design9CtaPrimaryHref}
                      className="rounded bg-surface px-6 py-3 font-label text-[14px] font-semibold text-primary transition-colors hover:bg-soft-mint"
                    >
                      {data.design9CtaPrimaryLabel}
                    </Link>
                  )}
                  {hasSecondaryCta && (
                    <Link
                      href={data.design9CtaSecondaryHref}
                      className="rounded border border-soft-mint/60 px-6 py-3 font-label text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary"
                    >
                      {data.design9CtaSecondaryLabel}
                    </Link>
                  )}
                </div>
              )}
            </div>
            {ctaImageUrl ? (
              <div className="lg:col-span-5">
                <div className="relative h-56 w-full overflow-hidden rounded-xl border border-on-primary/20">
                  <Image
                    src={ctaImageUrl}
                    alt={data.design9CtaHeading || data.title || "Clinic care"}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover object-top transition-transform duration-300 ease-out hover:scale-105"
                  />
                </div>
              </div>
            ) : null}
          </div>
        </section>
      )}
    </div>
  );
}
