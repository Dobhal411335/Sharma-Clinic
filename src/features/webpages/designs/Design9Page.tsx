"use client";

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
  isFilledText,
} from "@/features/webpages/webpage-shared";
import type { StorefrontWebpage } from "@/features/webpages/webpage.types";

const STATIC_HERO = {
  miniHeading: "THE PRINCIPLES BEHIND OUR CARE",
  mainHeading: "Built on Trust, Compassion & Clinical Excellence",
  description:
    "At Sharma Multispeciality Clinic, every decision is guided by medical expertise, ethical responsibility, and a genuine commitment to improving lives.",
  imageUrl:
    "https://lh3.googleusercontent.com/aida/ALJJyrCcbcX2oKV4x2HWv_ewMXYYmekKgcPvLz9a4BNywEeYuqCHy9XHO-c1Bz6uaoMIc2qGnLE290s2-dGjhKj3nCHDBtbcNEaksps-qS4mHFhUf_9kvapRxAEhfCYh38wLDKPwM4YgSS-13H9N21DYpSBh00Tpg2F8KS1LoAvvBD5SVsCZOn64WCWxMd2tBHhz23EtsavrnwT6bWuqT1GQ4j2h9w9mZE-5fxrhg9ifaRSyDuj7EaUG-7RwOB8r2Xy4m9XObMZV",
};

const PHILOSOPHY_ICONS: LucideIcon[] = [
  Microscope,
  MessageSquare,
  ClipboardList,
];

const STATIC_PHILOSOPHY = {
  badge: "OUR HEALTHCARE PHILOSOPHY",
  heading: "Medicine Rooted in Empathy, Clarity & Rational Science",
  imageUrl:
    "https://lh3.googleusercontent.com/aida/ALJJyrDS2jWBAi82Whdel6S3hzSZa_YitlwNC48fGRVsn4WAnxJarNRcqfuh2lOdLff9tfPEw0oTGoVQtgVzUXaRqONh5CAv5aL4s6FylLBg_K__APOu6kHCwJDbQxEIoFoNpErzBLwVabudSUfTbb-gUZ7HpqLoZVZorx5Jym-4dolxlYZZ2zdm4aQDn_aweMZ9vEYcc62FxE0oBUt1TcWhD2cjRAcIkDjgDcPNkuQQzlr1w7f8JpII1qh3kIwZ",
  imageAlt:
    "Doctor consulting attentively with a patient at Sharma Multispeciality Clinic",
  principles: [
    "Evidence-Based Medical Decisions.",
    "Clear Patient Communication.",
    "Personalised Treatment Planning.",
  ],
};

const STATIC_PURPOSE = {
  miniHeading: "OUR PURPOSE AND DIRECTION",
  mainHeading: "Guided by Purpose. Committed to Better Healthcare.",
};

const STATIC_VISION = {
  heading: "Our Vision",
  description:
    "To set the gold standard for neighborhood healthcare in South Delhi—creating a trusted medical destination where hospital-grade diagnostic precision, multidisciplinary excellence, and genuine human compassion come together for every generation under one roof.",
  imageUrl:
    "https://lh3.googleusercontent.com/aida/ALJJyrC50Bs4838I5d5nFc82Ly8rj_gvgaG9t6WBK7E7XLEZ61tJyQHwjJVFmZsufSBoDMYbjLMpqZM1yMrFG3CaJ7lh4lkJXWhTiXnsFW3eA8MqFSoRAqZ2QJej1KVXxgEuSXGAW_RRA7cwc1gTjKxUzGByepKJYYdASsCNuUcC-1npvcf9yGmkFHxQwoMYISCcoGWuo4mQyMgIR9jNqBs8E_lHl18C1kfTTR6iSZappR02kTtaFpEm5lBz2M47oOpgHw",
  imageAlt: "Modern clinical environment at Sharma Multispeciality Clinic",
};

const STATIC_MISSION = {
  heading: "Our Mission",
  description:
    "To deliver ethical, accessible, and scientifically grounded outpatient care across Internal Medicine, Dermatology, Pediatrics, and Psychiatry. We are dedicated to resolving complex diagnostic dilemmas, stabilizing chronic and acute illnesses through individualized treatment plans, and empowering families through preventive wellness and transparent clinical guidance.",
  footerLabel: "Four Core Outpatient Specialities",
  footerBadge: "Preventive & Ethical Care",
};

const STATIC_VALUES_HEADER = {
  miniHeading: "WHAT GUIDES OUR CARE",
  mainHeading: "The Values Behind Every Patient Interaction.",
  description:
    "Our approach to healthcare is shaped by principles that put patients, medical integrity and clinical excellence first.",
};

const VALUE_ICONS: LucideIcon[] = [
  Heart,
  ShieldCheck,
  UserCheck,
  Lightbulb,
  Award,
];

const STATIC_CORE_VALUES = [
  {
    title: "COMPASSION",
    description:
      "Treating every patient with empathy, kindness and respect.",
  },
  {
    title: "INTEGRITY",
    description:
      "Maintaining honesty, transparency and ethical medical practices.",
  },
  {
    title: "PATIENT FIRST",
    description:
      "Understanding individual healthcare needs and prioritising patient well-being.",
  },
  {
    title: "INNOVATION",
    description:
      "Embracing thoughtful improvements in healthcare practices and clinical processes.",
  },
  {
    title: "EXCELLENCE",
    description:
      "Maintaining high standards in medical evaluation, treatment and patient care.",
  },
];

const STATIC_PRINCIPLES_HEADER = {
  miniHeading: "OUR CLINICAL APPROACH",
  mainHeading: "The Principles Guiding Every Clinical Decision.",
  description:
    "Our everyday clinical practice and institutional standards are anchored in five foundational healthcare values.",
};

const PRINCIPLE_ICONS: LucideIcon[] = [
  SearchCheck,
  Ear,
  FileCheck2,
  Network,
  Lock,
];

const STATIC_CLINICAL_PRINCIPLES = [
  {
    title: "Diagnostic Precision First",
    description:
      "We invest time and clinical rigor into identifying the exact root cause of every symptom before initiating therapy—eliminating trial-and-error prescriptions and redundant investigations.",
  },
  {
    title: "Unhurried, Patient-Centred Listening",
    description:
      "We treat every patient as a person, not a chart number. Our physicians dedicate sufficient consultation time to understanding medical histories, lifestyle factors, and personal preferences.",
  },
  {
    title: "Clinical Integrity & Rational Prescribing",
    description:
      "Patient welfare always comes before commercial gain. We recommend only medically justified diagnostics and evidence-based treatments, maintaining complete transparency around clinical rationale and costs.",
  },
  {
    title: "Multidisciplinary Collaboration & Continuity",
    description:
      "Because physical, dermatological, pediatric, and mental health are deeply interconnected, our specialists collaborate across departments and maintain structured follow-ups for sustained, long-term outcomes.",
  },
  {
    title: "Dignity, Confidentiality & Clinical Safety",
    description:
      "From strict infection-control and hygiene protocols to uncompromising respect for patient privacy, we uphold a safe, welcoming, and confidential environment for every visitor.",
  },
];

const STATIC_CTA = {
  heading: "Your Health Deserves Thoughtful Care.",
  description:
    "Discover our healthcare services and connect with our medical professionals for personalised consultations.",
  primaryLabel: "Book an Appointment",
  primaryHref: "/doctors",
  secondaryLabel: "Explore Our Services",
  secondaryHref: "/services",
  imageUrl:
    "https://lh3.googleusercontent.com/aida/ALJJyrB82KONIxJXSLlpC13NaQPiXSjxCKKXS6B9WkXaSOt8CePP9-N8aAiONFEQvR3dws8TVeRrBzqS5RnAirTbSbE8DLr3o3-HFyLdfihH8QbbzHNtl1c_cTViEAPXV8KjDis13ZgYdxIwMDDPvSy4meS8-GL92tb33LCgXhHhAqCKDu2YnVuT0UfSSz-PHToUgqzjoaLp4KnaC45GU0WxgYnybGEds7Sj1cW_JzD8erE_iMKmlbP8BSPrKYFdx-COuBY",
  imageAlt: "Doctor listening attentively to a patient",
};

export function Design9Page({ data }: { data: StorefrontWebpage }) {
  const contentCards = (data.design9Cards || []).filter(
    (card) =>
      isFilledText(card?.heading) ||
      isFilledText(card?.description) ||
      (Array.isArray(card?.images) && card.images.some((img) => img?.url)),
  );

  // Section 1: Hero
  const heroMiniHeading = isFilledText(data.design9MiniHeading)
    ? data.design9MiniHeading
    : STATIC_HERO.miniHeading;
  const heroMainHeading = isFilledText(data.design9MainHeading)
    ? data.design9MainHeading
    : STATIC_HERO.mainHeading;
  const hasHeroDescription = isFilledText(data.design9Description);
  const heroDesktopImage =
    data.bannerImage?.url || data.imageFirst?.url || STATIC_HERO.imageUrl;
  const heroMobileImage =
    data.bannerImageMobile?.url ||
    data.imageFirstMobile?.url ||
    heroDesktopImage;

  // Section 2: Healthcare Philosophy
  const philosophyBadge = isFilledText(data.design9PhilosophyBadge)
    ? data.design9PhilosophyBadge
    : STATIC_PHILOSOPHY.badge;
  const philosophyHeading = isFilledText(data.design9PhilosophyHeading)
    ? data.design9PhilosophyHeading
    : STATIC_PHILOSOPHY.heading;
  const hasPhilosophyDescription = isFilledText(
    data.design9PhilosophyDescription,
  );
  const philosophyImageUrl =
    data.design9PhilosophyImage?.url || STATIC_PHILOSOPHY.imageUrl;
  const dynamicPrinciplePoints = (data.design9PhilosophyPrinciples || [])
    .map((p) => p?.label?.trim() || "")
    .filter(Boolean);
  const philosophyPrinciples =
    dynamicPrinciplePoints.length > 0
      ? dynamicPrinciplePoints
      : STATIC_PHILOSOPHY.principles;

  // Section 3: Vision & Mission
  const purposeMiniHeading = isFilledText(data.design9PurposeMiniHeading)
    ? data.design9PurposeMiniHeading
    : STATIC_PURPOSE.miniHeading;
  const purposeMainHeading = isFilledText(data.design9PurposeMainHeading)
    ? data.design9PurposeMainHeading
    : STATIC_PURPOSE.mainHeading;
  const visionHeading = isFilledText(data.design9VisionHeading)
    ? data.design9VisionHeading
    : STATIC_VISION.heading;
  const hasVisionDescription = isFilledText(data.design9VisionDescription);
  const visionImageUrl =
    data.design9VisionImage?.url || STATIC_VISION.imageUrl;
  const missionHeading = isFilledText(data.design9MissionHeading)
    ? data.design9MissionHeading
    : STATIC_MISSION.heading;
  const hasMissionDescription = isFilledText(data.design9MissionDescription);
  const missionFooterLabel = isFilledText(data.design9MissionFooterLabel)
    ? data.design9MissionFooterLabel
    : STATIC_MISSION.footerLabel;
  const missionFooterBadge = isFilledText(data.design9MissionFooterBadge)
    ? data.design9MissionFooterBadge
    : STATIC_MISSION.footerBadge;

  // Section 4: Core Values
  const valuesMiniHeading = isFilledText(data.design9ValuesMiniHeading)
    ? data.design9ValuesMiniHeading
    : STATIC_VALUES_HEADER.miniHeading;
  const valuesMainHeading = isFilledText(data.design9ValuesMainHeading)
    ? data.design9ValuesMainHeading
    : STATIC_VALUES_HEADER.mainHeading;
  const valuesDescription = isFilledText(data.design9ValuesDescription)
    ? data.design9ValuesDescription
    : STATIC_VALUES_HEADER.description;
  const dynamicValues = (data.design9ValueCards || []).filter(
    (item) => isFilledText(item?.title) || isFilledText(item?.description),
  );
  const coreValues =
    dynamicValues.length > 0 ? dynamicValues : STATIC_CORE_VALUES;

  // Section 5: Clinical Principles
  const principlesMiniHeading = isFilledText(data.design9PrinciplesMiniHeading)
    ? data.design9PrinciplesMiniHeading
    : STATIC_PRINCIPLES_HEADER.miniHeading;
  const principlesMainHeading = isFilledText(data.design9PrinciplesMainHeading)
    ? data.design9PrinciplesMainHeading
    : STATIC_PRINCIPLES_HEADER.mainHeading;
  const principlesDescription = isFilledText(data.design9PrinciplesDescription)
    ? data.design9PrinciplesDescription
    : STATIC_PRINCIPLES_HEADER.description;
  const dynamicPrinciples = (data.design9PrincipleItems || []).filter(
    (item) => isFilledText(item?.title) || isFilledText(item?.description),
  );
  const clinicalPrinciples =
    dynamicPrinciples.length > 0
      ? dynamicPrinciples
      : STATIC_CLINICAL_PRINCIPLES;

  // Section 6: Closing CTA
  const ctaHeading = isFilledText(data.design9CtaHeading)
    ? data.design9CtaHeading
    : STATIC_CTA.heading;
  const ctaDescription = isFilledText(data.design9CtaDescription)
    ? data.design9CtaDescription
    : STATIC_CTA.description;
  const ctaPrimaryLabel = isFilledText(data.design9CtaPrimaryLabel)
    ? data.design9CtaPrimaryLabel
    : STATIC_CTA.primaryLabel;
  const ctaPrimaryHref = isFilledText(data.design9CtaPrimaryHref)
    ? data.design9CtaPrimaryHref
    : STATIC_CTA.primaryHref;
  const ctaSecondaryLabel = isFilledText(data.design9CtaSecondaryLabel)
    ? data.design9CtaSecondaryLabel
    : STATIC_CTA.secondaryLabel;
  const ctaSecondaryHref = isFilledText(data.design9CtaSecondaryHref)
    ? data.design9CtaSecondaryHref
    : STATIC_CTA.secondaryHref;
  const ctaImageUrl = data.design9CtaImage?.url || STATIC_CTA.imageUrl;

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased">
      {/* SECTION 1: HERO SECTION */}
      <section className="relative flex min-h-[420px] items-center overflow-hidden bg-primary">
        {heroMobileImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={heroMobileImage}
            alt={heroMainHeading}
            className="absolute inset-0 h-full w-full object-cover md:hidden"
          />
        ) : null}
        {heroDesktopImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={heroDesktopImage}
            alt={heroMainHeading}
            className="absolute inset-0 hidden h-full w-full object-cover md:block"
          />
        ) : null}
        <div className="absolute inset-0 bg-primary/80" />
        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6 py-20">
          <div className="flex max-w-2xl flex-col items-start gap-4">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-soft-mint/70" aria-hidden="true" />
              <span className="font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-soft-mint">
                {heroMiniHeading}
              </span>
            </div>
            <h1 className="font-display text-[32px] font-bold leading-[38px] tracking-[-0.5px] text-on-primary text-balance sm:text-[52px] sm:leading-[60px] sm:tracking-[-1px]">
              {heroMainHeading}
            </h1>
            {hasHeroDescription ? (
              <HtmlBlock
                html={data.design9Description}
                className="max-w-xl font-body text-[17px] leading-[28px] text-white text-pretty [&_p]:leading-[28px] [&_*]:!text-white"
              />
            ) : (
              <p className="max-w-xl font-body text-[17px] leading-[28px] text-white text-pretty">
                {STATIC_HERO.description}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 2: HEALTHCARE PHILOSOPHY SECTION */}
      <section
        id="philosophy"
        className="border-b border-border bg-warm-cream py-16 lg:py-20"
      >
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-5 lg:col-span-6">
            <span className="rounded-sm bg-soft-mint px-3 py-1 font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-primary">
              {philosophyBadge}
            </span>
            <h2 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary text-balance sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
              {philosophyHeading}
            </h2>

            {hasPhilosophyDescription ? (
              <HtmlBlock
                html={data.design9PhilosophyDescription}
                className="font-body text-[15px] leading-relaxed text-on-surface-muted text-pretty [&_p]:leading-relaxed [&_strong]:font-semibold [&_strong]:text-on-surface"
              />
            ) : (
              <p className="font-body text-[15px] leading-relaxed text-on-surface-muted text-pretty">
                At{" "}
                <strong className="font-semibold text-on-surface">
                  Sharma Multispeciality Clinic
                </strong>
                , our clinical philosophy is built on a simple conviction: great
                healthcare begins with listening without rushing and diagnosing
                without guesswork. In an increasingly transactional medical
                landscape, we preserve the timeless art of thoughtful clinical
                judgment—combining unhurried consultations, calibrated
                diagnostics, and clear, plain-language communication. Rather than
                defaulting to unnecessary tests or premature procedures, our
                specialists prioritize evidence-based medicine, rational
                pharmacology, and step-by-step patient education so every
                individual understands their condition and takes confident
                ownership of their recovery.
              </p>
            )}

            <div className="flex w-full flex-col gap-3 border-t border-border pt-3">
              {philosophyPrinciples.map((label, idx) => {
                const Icon =
                  PHILOSOPHY_ICONS[idx % PHILOSOPHY_ICONS.length];
                return (
                  <div key={`${label}-${idx}`} className="flex items-center gap-3">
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
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-border bg-surface p-3 shadow-sm">
              <div className="overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={philosophyImageUrl}
                  alt={philosophyHeading || STATIC_PHILOSOPHY.imageAlt}
                  className="h-[460px] w-full object-cover transition-transform duration-300 ease-out hover:scale-105"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: VISION AND MISSION SECTION */}
      <section className="border-b border-border bg-surface py-16 lg:py-20">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-6">
          <div className="flex max-w-2xl flex-col gap-2">
            <span className="font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              {purposeMiniHeading}
            </span>
            <h2 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary text-balance sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
              {purposeMainHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2">
            {/* CARD ONE: OUR VISION */}
            <article className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-soft-mint p-8 shadow-sm">
              <div className="flex flex-col gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface text-primary">
                  <Eye className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-[26px] font-semibold leading-[34px] tracking-[-0.25px] text-primary">
                  {visionHeading}
                </h3>
                {hasVisionDescription ? (
                  <HtmlBlock
                    html={data.design9VisionDescription}
                    className="font-body text-[17px] leading-relaxed text-on-soft-mint [&_p]:leading-relaxed"
                  />
                ) : (
                  <p className="font-body text-[17px] leading-relaxed text-on-soft-mint">
                    {STATIC_VISION.description}
                  </p>
                )}
              </div>
              <div className="h-44 overflow-hidden rounded-xl border border-border bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={visionImageUrl}
                  alt={visionHeading || STATIC_VISION.imageAlt}
                  className="h-full w-full object-cover transition-transform duration-300 ease-out hover:scale-105"
                />
              </div>
            </article>

            {/* CARD TWO: OUR MISSION */}
            <article className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-warm-cream p-8 shadow-sm">
              <div className="flex flex-col gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-on-primary">
                  <HeartHandshake className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-[26px] font-semibold leading-[34px] tracking-[-0.25px] text-primary">
                  {missionHeading}
                </h3>
                {hasMissionDescription ? (
                  <HtmlBlock
                    html={data.design9MissionDescription}
                    className="font-body text-[17px] leading-relaxed text-on-warm-cream [&_p]:leading-relaxed"
                  />
                ) : (
                  <p className="font-body text-[17px] leading-relaxed text-on-warm-cream">
                    {STATIC_MISSION.description}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-outline/60 pt-5">
                <span className="font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
                  {missionFooterLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-mint px-3 py-1 font-label text-[12px] font-semibold text-primary">
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-secondary"
                    aria-hidden="true"
                  />
                  <span>{missionFooterBadge}</span>
                </span>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* SECTION 4: CORE VALUES SECTION (5 Individual Cards: 3 + 2 Wider Grid) */}
      <section className="border-b border-border bg-warm-cream py-16 lg:py-20">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-6">
          <div className="flex max-w-2xl flex-col gap-2">
            <span className="font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              {valuesMiniHeading}
            </span>
            <h2 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary text-balance sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
              {valuesMainHeading}
            </h2>
            <p className="font-body text-[15px] leading-[24px] text-on-surface-muted">
              {valuesDescription}
            </p>
          </div>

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
                  <h3 className="font-title text-[20px] font-semibold leading-[28px] text-primary">
                    {item.title}
                  </h3>
                  <p
                    className={`font-body text-[15px] leading-[24px] ${
                      isMint ? "text-on-soft-mint" : "text-on-surface-muted"
                    }`}
                  >
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: CLINICAL PRINCIPLES SECTION (Numbered Editorial Vertical Timeline) */}
      <section className="bg-surface py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-start gap-12 px-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:sticky lg:top-28 lg:col-span-4">
            <span className="font-label text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              {principlesMiniHeading}
            </span>
            <h2 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary text-balance sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
              {principlesMainHeading}
            </h2>
            <p className="font-body text-[15px] leading-[24px] text-on-surface-muted">
              {principlesDescription}
            </p>
          </div>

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
                      <h3 className="font-title text-[20px] font-semibold leading-[28px] text-primary">
                        {item.title}
                      </h3>
                      <Icon
                        className="h-5 w-5 shrink-0 text-secondary"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="font-body text-[15px] leading-[24px] text-on-surface-muted">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      {/* SECTION 6: CLOSING CALL-TO-ACTION SECTION */}
      <section className="border-b border-on-primary/15 bg-primary py-14 text-on-primary lg:py-16">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-8 px-6 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-4 lg:col-span-7">
            <h2 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-on-primary text-balance sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
              {ctaHeading}
            </h2>
            <p className="max-w-xl font-body text-[17px] leading-[28px] text-soft-mint">
              {ctaDescription}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={ctaPrimaryHref}
                className="rounded bg-surface px-6 py-3 font-label text-[14px] font-semibold text-primary transition-colors hover:bg-soft-mint"
              >
                {ctaPrimaryLabel}
              </Link>
              <Link
                href={ctaSecondaryHref}
                className="rounded border border-soft-mint/60 px-6 py-3 font-label text-[14px] font-semibold text-on-primary transition-colors hover:bg-secondary"
              >
                {ctaSecondaryLabel}
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-on-primary/20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ctaImageUrl}
                alt={ctaHeading || STATIC_CTA.imageAlt}
                className="h-56 w-full object-cover object-top transition-transform duration-300 ease-out hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
