import { cache } from "react";

import type { HeroBannerConfig, StorefrontHeroSlide } from "@/types/hero-banner";

type ApiSuccess<T> = {
  success: true;
  message: string;
  data: T;
};

const STOREFRONT_SITE_CODE = "IN" as const;

function apiBaseUrl(): string {
  const value = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!value) {
    return "";
  }
  return value.replace(/\/$/, "");
}

function optionalHref(url: string | undefined, fallback = "#"): string {
  const trimmed = url?.trim();
  if (!trimmed || trimmed === "#") return fallback;
  return trimmed;
}

function preferHttps(url: string): string {
  if (url.startsWith("http://res.cloudinary.com/")) {
    return `https://${url.slice("http://".length)}`;
  }
  return url;
}

function isRenderableStorefrontSlide(slide: HeroBannerConfig["slides"][number]): boolean {
  if (!slide.active) return false;

  if (slide.layoutType === "FULL_WIDTH") {
    return Boolean(slide.mobileImageUrl.trim() || slide.desktopImageUrl.trim());
  }

  if (slide.layoutType === "SPLIT_DUAL") {
    return Boolean(
      slide.mainHeading.trim() && (slide.leftImageUrl.trim() || slide.rightImageUrl.trim()),
    );
  }

  if (slide.layoutType === "DOCTOR_BANNER") {
    return Boolean(
      slide.mainHeading.trim() &&
        (slide.desktopImageUrl.trim() || slide.mobileImageUrl.trim()),
    );
  }

  if (slide.layoutType === "SPLIT_CAROUSEL") {
    return Boolean(
      slide.mainHeading.trim() &&
        (slide.gridImages || []).some((image) => image.imageUrl.trim()),
    );
  }

  return (
    Boolean(slide.mainHeading.trim()) &&
    (slide.gridImages || []).filter((image) => image.imageUrl.trim()).length >= 4
  );
}

export function mapHeroBannerConfigToStorefront(config: HeroBannerConfig): StorefrontHeroSlide[] {
  return [...(config.slides || [])]
    .filter(isRenderableStorefrontSlide)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((slide) => ({
      id: slide.id,
      layoutType: slide.layoutType,
      miniHeading: slide.miniHeading.trim(),
      mainHeading: slide.mainHeading.trim(),
      description: slide.description.trim(),
      buttonLabel: slide.buttonLabel.trim(),
      buttonUrl:
        slide.layoutType === "FULL_WIDTH"
          ? optionalHref(slide.buttonUrl, "")
          : optionalHref(slide.buttonUrl, "/doctors"),
      button2Label: slide.button2Label.trim(),
      button2Url: optionalHref(slide.button2Url, "/doctors"),
      mobileImageUrl: preferHttps(slide.mobileImageUrl.trim()),
      desktopImageUrl: preferHttps(slide.desktopImageUrl.trim()),
      leftImageUrl: preferHttps(slide.leftImageUrl.trim()),
      leftImageClickUrl: optionalHref(slide.leftImageClickUrl, ""),
      rightImageUrl: preferHttps(slide.rightImageUrl.trim()),
      rightImageClickUrl: optionalHref(slide.rightImageClickUrl, ""),
      secondaryHeading: (slide.secondaryHeading ?? "").trim(),
      secondaryDescription: (slide.secondaryDescription ?? "").trim(),
      callNumber: (slide.callNumber ?? "").trim(),
      gridImages: (slide.gridImages || [])
        .filter((image) => image.imageUrl.trim())
        .map((image) => ({
          id: image.id,
          src: preferHttps(image.imageUrl.trim()),
          alt: image.alt.trim() || slide.mainHeading.trim() || "Clinic",
          clickUrl: optionalHref(image.clickUrl, ""),
        })),
    }));
}

/**
 * Server-side fetch of hero banners for the .in storefront.
 * Cached per request via React `cache`. Returns [] if no active slides are configured.
 */
export const getHeroBanners = cache(async (): Promise<StorefrontHeroSlide[]> => {
  try {
    const { readSingleton, withSite } = await import("@/features/cms/store");
    const row = await readSingleton("hero-banner");
    if (!row) return [];
    const data = withSite(row.payload, {
      id: "hero-banner",
      updatedAt: row.updatedAt,
    }) as unknown as HeroBannerConfig;
    if (!data.slides?.length) return [];
    return mapHeroBannerConfigToStorefront(data);
  } catch {
    return [];
  }
});
