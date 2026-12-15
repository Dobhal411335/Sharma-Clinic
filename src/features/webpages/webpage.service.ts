import { cache } from "react";

import { prisma } from "@/lib/db/prisma";
import { toWebpageDto } from "@/features/webpages/webpage.admin.service";
import type {
  StorefrontGridCard,
  StorefrontWebpage,
} from "@/features/webpages/webpage.types";

export type WebpageGalleryDetail = {
  webpage: StorefrontWebpage;
  galleryCard: StorefrontGridCard;
};

function dtoToStorefrontWebpage(
  dto: ReturnType<typeof toWebpageDto>,
): StorefrontWebpage {
  return {
    ...(dto as unknown as StorefrontWebpage),
    active: true,
    imageFirst: dto.imageFirst?.url ? dto.imageFirst : null,
    imageFirstMobile: dto.imageFirstMobile?.url ? dto.imageFirstMobile : null,
    bannerImage: dto.bannerImage?.url ? dto.bannerImage : null,
    bannerImageMobile: dto.bannerImageMobile?.url ? dto.bannerImageMobile : null,
    paragraphFirstImage: dto.paragraphFirstImage?.url
      ? dto.paragraphFirstImage
      : null,
    paragraphSecondImage: dto.paragraphSecondImage?.url
      ? dto.paragraphSecondImage
      : null,
    advertisementImage: dto.advertisementImage?.url
      ? dto.advertisementImage
      : null,
    sideThumbImage: dto.sideThumbImage?.url ? dto.sideThumbImage : null,
    mainProfileImage: dto.mainProfileImage?.url ? dto.mainProfileImage : null,
    design9PhilosophyImage: dto.design9PhilosophyImage?.url
      ? dto.design9PhilosophyImage
      : null,
    design9VisionImage: dto.design9VisionImage?.url
      ? dto.design9VisionImage
      : null,
    design9CtaImage: dto.design9CtaImage?.url ? dto.design9CtaImage : null,
    design10HeroImage: dto.design10HeroImage?.url ? dto.design10HeroImage : null,
    design10JourneyImage: dto.design10JourneyImage?.url
      ? dto.design10JourneyImage
      : null,
    design10GlobalImage: dto.design10GlobalImage?.url
      ? dto.design10GlobalImage
      : null,
    design11HeroImage: dto.design11HeroImage?.url ? dto.design11HeroImage : null,
    design12HeroImage: dto.design12HeroImage?.url ? dto.design12HeroImage : null,
    design13HeroImage: dto.design13HeroImage?.url ? dto.design13HeroImage : null,
    design14HeroImage: dto.design14HeroImage?.url ? dto.design14HeroImage : null,
  };
}

/**
 * Public webpage by slug for Sharma Clinic.
 * Returns null on 404; does not invent fallback marketing content.
 */
export const getWebpageBySlug = cache(
  async (slug: string): Promise<StorefrontWebpage | null> => {
    const normalized = slug.trim().toLowerCase();
    if (!normalized) return null;
    try {
      const record = await prisma.webpage.findFirst({
        where: { slug: normalized, active: true },
      });
      if (!record) return null;
      return dtoToStorefrontWebpage(toWebpageDto(record));
    } catch {
      return null;
    }
  },
);

/**
 * Design 7 gallery detail: find an active webpage whose gridCards
 * contain a matching gallerySlug.
 */
export const getWebpageGalleryBySlug = cache(
  async (gallerySlug: string): Promise<WebpageGalleryDetail | null> => {
    const normalized = gallerySlug.trim();
    if (!normalized) return null;

    try {
      const records = await prisma.webpage.findMany({
        where: { active: true },
        orderBy: { createdAt: "desc" },
      });
      for (const record of records) {
        const webpage = dtoToStorefrontWebpage(toWebpageDto(record));
        const galleryCard = webpage.gridCards.find(
          (card) => card.gallerySlug === normalized,
        );
        if (galleryCard) {
          return { webpage, galleryCard };
        }
      }
      return null;
    } catch {
      return null;
    }
  },
);
