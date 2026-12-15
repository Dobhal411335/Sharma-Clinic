import type { Prisma, Webpage } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type {
  WebpageDto,
  WebpageImageAsset,
  WebpageListDto,
  WebpageTemplateType,
} from "@/types/admin/webpages";
import { WEBPAGE_TEMPLATE_TYPES } from "@/types/admin/webpages";
import type {
  WebpageContentPatchBody,
  WebpageCreateBody,
  WebpageMetaPatchBody,
} from "@/features/webpages/webpage.validation";

export class WebpageServiceError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Static route segments in Sharma Clinic that must not be claimed by CMS pages. */
export const RESERVED_WEBPAGE_SLUGS = new Set([
  "about",
  "admin",
  "api",
  "blog",
  "book-appointment",
  "contact",
  "doctors",
  "faq",
  "gallery",
  "login",
  "privacy",
  "register",
  "services",
  "terms",
]);

const SITE_CODE = "IN" as const;

function preferHttpsUrl(url: string): string {
  if (url.startsWith("http://res.cloudinary.com/")) {
    return `https://${url.slice("http://".length)}`;
  }
  return url;
}

function asTemplateType(value: string): WebpageTemplateType {
  if ((WEBPAGE_TEMPLATE_TYPES as readonly string[]).includes(value)) {
    return value as WebpageTemplateType;
  }
  return "design1";
}

function emptyImage(): WebpageImageAsset {
  return { url: "", key: "" };
}

function asImageAsset(
  value: Prisma.JsonValue | null | undefined,
): WebpageImageAsset | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const obj = value as Record<string, unknown>;
  const url = typeof obj.url === "string" ? preferHttpsUrl(obj.url) : "";
  const key = typeof obj.key === "string" ? obj.key : "";
  if (!url && !key) return null;
  return { url, key };
}

function normalizeImageInput(
  value: { url?: string; key?: string } | null | undefined,
): Prisma.InputJsonValue | undefined {
  if (value === undefined) return undefined;
  if (value === null) return { url: "", key: "" };
  return {
    url: preferHttpsUrl(String(value.url || "").trim()),
    key: String(value.key || "").trim(),
  };
}

function slugifyTitle(title: string): string {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160);
  return slug || "page";
}

function slugifyGalleryName(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 120) || "gallery"
  );
}

function assertNotReservedSlug(slug: string): void {
  if (RESERVED_WEBPAGE_SLUGS.has(slug)) {
    throw new WebpageServiceError(
      400,
      `Slug "${slug}" is reserved and cannot be used for a webpage`,
    );
  }
}

function sanitizeTeamCards(cards: unknown): Prisma.InputJsonValue {
  if (!Array.isArray(cards)) return [];
  return cards.map((card) => {
    const c = (card && typeof card === "object" ? card : {}) as Record<
      string,
      unknown
    >;
    const image =
      c.image && typeof c.image === "object"
        ? (c.image as Record<string, unknown>)
        : {};
    return {
      image: {
        url: String(image.url || ""),
        key: String(image.key || image.publicId || ""),
      },
      name: String(c.name || "").trim(),
      designation: String(c.designation || "").trim(),
      qualification: String(c.qualification || "").trim(),
      specialization: String(c.specialization || "").trim(),
      phone: String(c.phone || "").trim(),
      facebook: String(c.facebook || "").trim(),
      instagram: String(c.instagram || "").trim(),
      youtube: String(c.youtube || "").trim(),
    };
  });
}

function sanitizeDesign6LeadershipCards(cards: unknown): Prisma.InputJsonValue {
  if (!Array.isArray(cards)) return [];
  return cards.map((card) => {
    const c = (card && typeof card === "object" ? card : {}) as Record<
      string,
      unknown
    >;
    const image =
      c.image && typeof c.image === "object"
        ? (c.image as Record<string, unknown>)
        : {};
    const highlights = Array.isArray(c.highlights)
      ? c.highlights.map((item) => String(item || "").trim()).filter(Boolean)
      : [];
    return {
      miniHeading: String(c.miniHeading || "").trim(),
      mainHeading: String(c.mainHeading || "").trim(),
      designationLabel: String(c.designationLabel || "").trim(),
      designationValue: String(c.designationValue || "").trim(),
      email: String(c.email || "").trim(),
      phone: String(c.phone || "").trim(),
      description: String(c.description || ""),
      highlights,
      blockquote: String(c.blockquote || ""),
      googleReviews: String(c.googleReviews ?? "").replace(/\D/g, ""),
      trustpilotReviews: String(c.trustpilotReviews ?? "").replace(/\D/g, ""),
      image: {
        url: String(image.url || ""),
        key: String(image.key || image.publicId || ""),
      },
    };
  });
}

function sanitizeDesign9Cards(cards: unknown): Prisma.InputJsonValue {
  if (!Array.isArray(cards)) return [];
  return cards.map((card) => {
    const c = (card && typeof card === "object" ? card : {}) as Record<
      string,
      unknown
    >;
    return {
      heading: String(c.heading || "").trim(),
      description: String(c.description || ""),
      images: Array.isArray(c.images)
        ? c.images.map((img) => {
            const i = (img && typeof img === "object" ? img : {}) as Record<
              string,
              unknown
            >;
            return {
              url: String(i.url || ""),
              key: String(i.key || i.publicId || ""),
            };
          })
        : [],
    };
  });
}

function ensureGridCardGallerySlugs(cards: unknown): Prisma.InputJsonValue {
  if (!Array.isArray(cards)) return [];
  return cards.map((card) => {
    const c = (card && typeof card === "object" ? card : {}) as Record<
      string,
      unknown
    >;
    const title = String(c.title || "").trim();
    const gallerySlug =
      typeof c.gallerySlug === "string" && c.gallerySlug.trim()
        ? c.gallerySlug.trim()
        : title
          ? slugifyGalleryName(title)
          : "";
    return { ...c, gallerySlug } as Prisma.InputJsonValue;
  });
}

export function toWebpageListDto(record: Webpage): WebpageListDto {
  return {
    id: record.id,
    siteCode: SITE_CODE,
    title: record.title,
    slug: record.slug,
    active: record.active,
    templateType: asTemplateType(record.templateType),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export function toWebpageDto(record: Webpage): WebpageDto {
  return {
    ...toWebpageListDto(record),
    titleLine: record.titleLine,
    keywords: record.keywords ?? [],
    firstTitle: record.firstTitle,
    secondTitle: record.secondTitle,
    heroMiniHeading: record.heroMiniHeading,
    heroMainHeading: record.heroMainHeading,
    heroDescription: record.heroDescription,
    imageFirst: asImageAsset(record.imageFirst) ?? emptyImage(),
    imageFirstMobile: asImageAsset(record.imageFirstMobile) ?? emptyImage(),
    bannerImage: asImageAsset(record.bannerImage) ?? emptyImage(),
    bannerImageMobile: asImageAsset(record.bannerImageMobile) ?? emptyImage(),
    paragraphFirstImage:
      asImageAsset(record.paragraphFirstImage) ?? emptyImage(),
    paragraphSecondImage:
      asImageAsset(record.paragraphSecondImage) ?? emptyImage(),
    advertisementImage:
      asImageAsset(record.advertisementImage) ?? emptyImage(),
    sideThumbImage: asImageAsset(record.sideThumbImage) ?? emptyImage(),
    mainProfileImage: asImageAsset(record.mainProfileImage) ?? emptyImage(),
    createTags: (record.createTags as WebpageDto["createTags"]) ?? [],
    postedBy:
      (record.postedBy as WebpageDto["postedBy"]) ?? {
        admin: false,
        user: false,
      },
    highlights: (record.highlights as WebpageDto["highlights"]) ?? [],
    paragraphSections:
      (record.paragraphSections as WebpageDto["paragraphSections"]) ?? [],
    tableTitle: record.tableTitle,
    tableRows: (record.tableRows as WebpageDto["tableRows"]) ?? [],
    blockquoteMainTitle: record.blockquoteMainTitle,
    blockquoteLeftTitle: record.blockquoteLeftTitle,
    blockquoteDescription: record.blockquoteDescription,
    blockquoteTags:
      (record.blockquoteTags as WebpageDto["blockquoteTags"]) ?? [],
    accordionTags:
      (record.accordionTags as WebpageDto["accordionTags"]) ?? [],
    advertisements:
      (record.advertisements as WebpageDto["advertisements"]) ?? [],
    advertisementUrl: record.advertisementUrl,
    sideThumbName: record.sideThumbName,
    sideThumbDesignation: record.sideThumbDesignation,
    sideThumbDescription: record.sideThumbDescription,
    facebookUrl: record.facebookUrl,
    youtubeUrl: record.youtubeUrl,
    instaUrl: record.instaUrl,
    googleUrl: record.googleUrl,
    imageGallery:
      (record.imageGallery as WebpageDto["imageGallery"]) ?? [],
    notices: (record.notices as WebpageDto["notices"]) ?? [],
    searchLocations:
      (record.searchLocations as WebpageDto["searchLocations"]) ?? [],
    design5Chip: record.design5Chip,
    design5MainHeading: record.design5MainHeading,
    gridCards: (record.gridCards as WebpageDto["gridCards"]) ?? [],
    design6Chip: record.design6Chip,
    design6ExploreLink: record.design6ExploreLink,
    design6MainHeading: record.design6MainHeading,
    design6SubHeading: record.design6SubHeading,
    design6Author: record.design6Author,
    design6MidHeading: record.design6MidHeading,
    design6MidLink: record.design6MidLink,
    design6LeadershipCards:
      (record.design6LeadershipCards as WebpageDto["design6LeadershipCards"]) ??
      [],
    design6TeamMiniHeading: record.design6TeamMiniHeading,
    design6TeamMainHeading: record.design6TeamMainHeading,
    teamCards: (record.teamCards as WebpageDto["teamCards"]) ?? [],
    design7Chip: record.design7Chip,
    design7ExploreLink: record.design7ExploreLink,
    design7MainHeading: record.design7MainHeading,
    design9MiniHeading: record.design9MiniHeading,
    design9MainHeading: record.design9MainHeading,
    design9Description: record.design9Description,
    design9Cards: (record.design9Cards as WebpageDto["design9Cards"]) ?? [],
    design9PhilosophyBadge: record.design9PhilosophyBadge,
    design9PhilosophyHeading: record.design9PhilosophyHeading,
    design9PhilosophyDescription: record.design9PhilosophyDescription,
    design9PhilosophyImage:
      asImageAsset(record.design9PhilosophyImage) ?? emptyImage(),
    design9PhilosophyPrinciples:
      (record.design9PhilosophyPrinciples as WebpageDto["design9PhilosophyPrinciples"]) ??
      [],
    design9PurposeMiniHeading: record.design9PurposeMiniHeading,
    design9PurposeMainHeading: record.design9PurposeMainHeading,
    design9VisionHeading: record.design9VisionHeading,
    design9VisionDescription: record.design9VisionDescription,
    design9VisionImage: asImageAsset(record.design9VisionImage) ?? emptyImage(),
    design9MissionHeading: record.design9MissionHeading,
    design9MissionDescription: record.design9MissionDescription,
    design9MissionFooterLabel: record.design9MissionFooterLabel,
    design9MissionFooterBadge: record.design9MissionFooterBadge,
    design9ValuesMiniHeading: record.design9ValuesMiniHeading,
    design9ValuesMainHeading: record.design9ValuesMainHeading,
    design9ValuesDescription: record.design9ValuesDescription,
    design9ValueCards:
      (record.design9ValueCards as WebpageDto["design9ValueCards"]) ?? [],
    design9PrinciplesMiniHeading: record.design9PrinciplesMiniHeading,
    design9PrinciplesMainHeading: record.design9PrinciplesMainHeading,
    design9PrinciplesDescription: record.design9PrinciplesDescription,
    design9PrincipleItems:
      (record.design9PrincipleItems as WebpageDto["design9PrincipleItems"]) ??
      [],
    design9CtaHeading: record.design9CtaHeading,
    design9CtaDescription: record.design9CtaDescription,
    design9CtaPrimaryLabel: record.design9CtaPrimaryLabel,
    design9CtaPrimaryHref: record.design9CtaPrimaryHref,
    design9CtaSecondaryLabel: record.design9CtaSecondaryLabel,
    design9CtaSecondaryHref: record.design9CtaSecondaryHref,
    design9CtaImage: asImageAsset(record.design9CtaImage) ?? emptyImage(),
    design10HeroMiniHeading: record.design10HeroMiniHeading,
    design10HeroMainHeading: record.design10HeroMainHeading,
    design10HeroDescription: record.design10HeroDescription,
    design10HeroImage: asImageAsset(record.design10HeroImage) ?? emptyImage(),
    design10StoryMiniHeading: record.design10StoryMiniHeading,
    design10StoryDescription: record.design10StoryDescription,
    design10StoryParagraph: record.design10StoryParagraph,
    design10StorySmallParagraph: record.design10StorySmallParagraph,
    design10DefineMiniHeading: record.design10DefineMiniHeading,
    design10DefineCards:
      (record.design10DefineCards as WebpageDto["design10DefineCards"]) ?? [],
    design10JourneyMiniHeading: record.design10JourneyMiniHeading,
    design10JourneyMainHeading: record.design10JourneyMainHeading,
    design10JourneyImage:
      asImageAsset(record.design10JourneyImage) ?? emptyImage(),
    design10JourneyTimeline:
      (record.design10JourneyTimeline as WebpageDto["design10JourneyTimeline"]) ??
      [],
    design10LeadershipMiniHeading: record.design10LeadershipMiniHeading,
    design10LeadershipMainHeading: record.design10LeadershipMainHeading,
    design10LeadershipCards:
      (record.design10LeadershipCards as WebpageDto["design10LeadershipCards"]) ??
      [],
    design10GlobalMiniHeading: record.design10GlobalMiniHeading,
    design10GlobalMainHeading: record.design10GlobalMainHeading,
    design10GlobalDescription: record.design10GlobalDescription,
    design10GlobalCards:
      (record.design10GlobalCards as WebpageDto["design10GlobalCards"]) ?? [],
    design10GlobalImage:
      asImageAsset(record.design10GlobalImage) ?? emptyImage(),
    design10ExploreMiniHeading: record.design10ExploreMiniHeading,
    design10ExploreMainHeading: record.design10ExploreMainHeading,
    design10ExploreCards:
      (record.design10ExploreCards as WebpageDto["design10ExploreCards"]) ?? [],
    design11HeroMiniHeading: record.design11HeroMiniHeading,
    design11HeroMainHeading: record.design11HeroMainHeading,
    design11HeroDescription: record.design11HeroDescription,
    design11HeroImage: asImageAsset(record.design11HeroImage) ?? emptyImage(),
    design11CapabilitiesMiniHeading: record.design11CapabilitiesMiniHeading,
    design11CapabilitiesMainHeading: record.design11CapabilitiesMainHeading,
    design11CapabilitiesDescription: record.design11CapabilitiesDescription,
    design11CapabilitiesCards:
      (record.design11CapabilitiesCards as WebpageDto["design11CapabilitiesCards"]) ??
      [],
    design11ProcessMiniHeading: record.design11ProcessMiniHeading,
    design11ProcessMainHeading: record.design11ProcessMainHeading,
    design11ProcessDescription: record.design11ProcessDescription,
    design11ProcessCards:
      (record.design11ProcessCards as WebpageDto["design11ProcessCards"]) ?? [],
    design11EngagementMiniHeading: record.design11EngagementMiniHeading,
    design11EngagementMainHeading: record.design11EngagementMainHeading,
    design11EngagementCards:
      (record.design11EngagementCards as WebpageDto["design11EngagementCards"]) ??
      [],
    design11FaqMiniHeading: record.design11FaqMiniHeading,
    design11FaqMainHeading: record.design11FaqMainHeading,
    design11FaqDescription: record.design11FaqDescription,
    design11FaqItems:
      (record.design11FaqItems as WebpageDto["design11FaqItems"]) ?? [],
    design11ExploreMiniHeading: record.design11ExploreMiniHeading,
    design11ExploreMainHeading: record.design11ExploreMainHeading,
    design11ExploreCards:
      (record.design11ExploreCards as WebpageDto["design11ExploreCards"]) ?? [],
    design12HeroMiniHeading: record.design12HeroMiniHeading,
    design12HeroMainHeading: record.design12HeroMainHeading,
    design12HeroDescription: record.design12HeroDescription,
    design12HeroImage: asImageAsset(record.design12HeroImage) ?? emptyImage(),
    design12ChallengeMiniHeading: record.design12ChallengeMiniHeading,
    design12ChallengeMainHeading: record.design12ChallengeMainHeading,
    design12ChallengeDescription: record.design12ChallengeDescription,
    design12ChallengeCard:
      (record.design12ChallengeCard as WebpageDto["design12ChallengeCard"]) ?? {
        miniHeading: "",
        heading: "",
        points: [],
      },
    design12HelpMiniHeading: record.design12HelpMiniHeading,
    design12HelpMainHeading: record.design12HelpMainHeading,
    design12HelpCards:
      (record.design12HelpCards as WebpageDto["design12HelpCards"]) ?? [],
    design12MethodologyMiniHeading: record.design12MethodologyMiniHeading,
    design12MethodologyMainHeading: record.design12MethodologyMainHeading,
    design12MethodologyDescription: record.design12MethodologyDescription,
    design12MethodologyCards:
      (record.design12MethodologyCards as WebpageDto["design12MethodologyCards"]) ??
      [],
    design12OutcomesMiniHeading: record.design12OutcomesMiniHeading,
    design12OutcomesMainHeading: record.design12OutcomesMainHeading,
    design12OutcomeCards:
      (record.design12OutcomeCards as WebpageDto["design12OutcomeCards"]) ?? [],
    design12RelatedMiniHeading: record.design12RelatedMiniHeading,
    design12RelatedMainHeading: record.design12RelatedMainHeading,
    design12RelatedCards:
      (record.design12RelatedCards as WebpageDto["design12RelatedCards"]) ?? [],
    design12ExploreMiniHeading: record.design12ExploreMiniHeading,
    design12ExploreMainHeading: record.design12ExploreMainHeading,
    design12ExploreCards:
      (record.design12ExploreCards as WebpageDto["design12ExploreCards"]) ?? [],
    design13HeroMiniHeading: record.design13HeroMiniHeading,
    design13HeroMainHeading: record.design13HeroMainHeading,
    design13HeroDescription: record.design13HeroDescription,
    design13HeroImage: asImageAsset(record.design13HeroImage) ?? emptyImage(),
    design13ProcessMiniHeading: record.design13ProcessMiniHeading,
    design13ProcessMainHeading: record.design13ProcessMainHeading,
    design13ProcessTimeline:
      (record.design13ProcessTimeline as WebpageDto["design13ProcessTimeline"]) ??
      [],
    design13FaqMiniHeading: record.design13FaqMiniHeading,
    design13FaqMainHeading: record.design13FaqMainHeading,
    design13FaqItems:
      (record.design13FaqItems as WebpageDto["design13FaqItems"]) ?? [],
    design13ExploreMiniHeading: record.design13ExploreMiniHeading,
    design13ExploreMainHeading: record.design13ExploreMainHeading,
    design13ExploreCards:
      (record.design13ExploreCards as WebpageDto["design13ExploreCards"]) ?? [],
    design14HeroMiniHeading: record.design14HeroMiniHeading,
    design14HeroMainHeading: record.design14HeroMainHeading,
    design14HeroDescription: record.design14HeroDescription,
    design14HeroImage: asImageAsset(record.design14HeroImage) ?? emptyImage(),
    design14SectorsMiniHeading: record.design14SectorsMiniHeading,
    design14SectorsMainHeading: record.design14SectorsMainHeading,
    design14SectorsDescription: record.design14SectorsDescription,
    design14SectorCards:
      (record.design14SectorCards as WebpageDto["design14SectorCards"]) ?? [],
    design14PerspectiveMiniHeading: record.design14PerspectiveMiniHeading,
    design14PerspectiveMainHeading: record.design14PerspectiveMainHeading,
    design14PerspectiveDescription: record.design14PerspectiveDescription,
    design14PerspectiveCards:
      (record.design14PerspectiveCards as WebpageDto["design14PerspectiveCards"]) ??
      [],
    design14QuestionsMiniHeading: record.design14QuestionsMiniHeading,
    design14QuestionsMainHeading: record.design14QuestionsMainHeading,
    design14QuestionsDescription: record.design14QuestionsDescription,
    design14QuestionCards:
      (record.design14QuestionCards as WebpageDto["design14QuestionCards"]) ??
      [],
    design14Quote: record.design14Quote,
    design14QuoteDesignation: record.design14QuoteDesignation,
    design14ExploreMiniHeading: record.design14ExploreMiniHeading,
    design14ExploreMainHeading: record.design14ExploreMainHeading,
    design14ExploreCards:
      (record.design14ExploreCards as WebpageDto["design14ExploreCards"]) ?? [],
    design15HeroMiniHeading: record.design15HeroMiniHeading,
    design15HeroMainHeading: record.design15HeroMainHeading,
    design15HeroDescription: record.design15HeroDescription,
    design15NoticeMiniHeading: record.design15NoticeMiniHeading,
    design15NoticeMainHeading: record.design15NoticeMainHeading,
    design15NoticeDescription: record.design15NoticeDescription,
    design15FaqItems:
      (record.design15FaqItems as WebpageDto["design15FaqItems"]) ?? [],
    design15ExploreCards:
      (record.design15ExploreCards as WebpageDto["design15ExploreCards"]) ?? [],
  };
}

async function slugExists(slug: string, excludeId?: string): Promise<boolean> {
  const existing = await prisma.webpage.findFirst({
    where: {
      slug,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });
  return Boolean(existing);
}

async function uniqueSlug(baseTitle: string, excludeId?: string): Promise<string> {
  const base = slugifyTitle(baseTitle);
  assertNotReservedSlug(base);
  let candidate = base;
  let attempt = 1;
  while (await slugExists(candidate, excludeId)) {
    attempt += 1;
    candidate = `${base}-${attempt}`;
  }
  return candidate;
}

async function ensureSlugAvailable(
  slug: string,
  excludeId?: string,
): Promise<string> {
  assertNotReservedSlug(slug);
  if (await slugExists(slug, excludeId)) {
    throw new WebpageServiceError(
      409,
      "A webpage with this slug already exists",
    );
  }
  return slug;
}

export async function listAdminWebpages(): Promise<WebpageListDto[]> {
  const rows = await prisma.webpage.findMany({
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toWebpageListDto);
}

export async function getAdminWebpage(webpageId: string): Promise<WebpageDto> {
  const record = await prisma.webpage.findUnique({ where: { id: webpageId } });
  if (!record) throw new WebpageServiceError(404, "Webpage not found");
  return toWebpageDto(record);
}

export async function createAdminWebpage(
  body: WebpageCreateBody,
): Promise<WebpageDto> {
  const requestedSlug = body.slug?.trim();
  const slug = requestedSlug
    ? await ensureSlugAvailable(requestedSlug)
    : await uniqueSlug(body.title);

  const record = await prisma.webpage.create({
    data: {
      title: body.title,
      slug,
      active: body.active,
      templateType: body.templateType,
    },
  });
  return toWebpageDto(record);
}

export async function patchAdminWebpageMeta(
  webpageId: string,
  body: WebpageMetaPatchBody,
): Promise<WebpageDto> {
  const existing = await prisma.webpage.findUnique({ where: { id: webpageId } });
  if (!existing) throw new WebpageServiceError(404, "Webpage not found");

  if (body.slug) {
    await ensureSlugAvailable(body.slug, webpageId);
  }

  const record = await prisma.webpage.update({
    where: { id: webpageId },
    data: {
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.slug !== undefined ? { slug: body.slug } : {}),
      ...(body.active !== undefined ? { active: body.active } : {}),
      ...(body.templateType !== undefined
        ? { templateType: body.templateType }
        : {}),
    },
  });
  return toWebpageDto(record);
}

const SCALAR_CONTENT_KEYS = [
  "title",
  "slug",
  "active",
  "templateType",
  "titleLine",
  "keywords",
  "firstTitle",
  "secondTitle",
  "heroMiniHeading",
  "heroMainHeading",
  "heroDescription",
  "tableTitle",
  "blockquoteMainTitle",
  "blockquoteLeftTitle",
  "blockquoteDescription",
  "advertisementUrl",
  "sideThumbName",
  "sideThumbDesignation",
  "sideThumbDescription",
  "facebookUrl",
  "youtubeUrl",
  "instaUrl",
  "googleUrl",
  "design5Chip",
  "design5MainHeading",
  "design6Chip",
  "design6ExploreLink",
  "design6MainHeading",
  "design6SubHeading",
  "design6Author",
  "design6MidHeading",
  "design6MidLink",
  "design6TeamMiniHeading",
  "design6TeamMainHeading",
  "design7Chip",
  "design7ExploreLink",
  "design7MainHeading",
  "design9MiniHeading",
  "design9MainHeading",
  "design9Description",
  "design9PhilosophyBadge",
  "design9PhilosophyHeading",
  "design9PhilosophyDescription",
  "design9PurposeMiniHeading",
  "design9PurposeMainHeading",
  "design9VisionHeading",
  "design9VisionDescription",
  "design9MissionHeading",
  "design9MissionDescription",
  "design9MissionFooterLabel",
  "design9MissionFooterBadge",
  "design9ValuesMiniHeading",
  "design9ValuesMainHeading",
  "design9ValuesDescription",
  "design9PrinciplesMiniHeading",
  "design9PrinciplesMainHeading",
  "design9PrinciplesDescription",
  "design9CtaHeading",
  "design9CtaDescription",
  "design9CtaPrimaryLabel",
  "design9CtaPrimaryHref",
  "design9CtaSecondaryLabel",
  "design9CtaSecondaryHref",
  "design10HeroMiniHeading",
  "design10HeroMainHeading",
  "design10HeroDescription",
  "design10StoryMiniHeading",
  "design10StoryDescription",
  "design10StoryParagraph",
  "design10StorySmallParagraph",
  "design10DefineMiniHeading",
  "design10JourneyMiniHeading",
  "design10JourneyMainHeading",
  "design10LeadershipMiniHeading",
  "design10LeadershipMainHeading",
  "design10GlobalMiniHeading",
  "design10GlobalMainHeading",
  "design10GlobalDescription",
  "design10ExploreMiniHeading",
  "design10ExploreMainHeading",
  "design11HeroMiniHeading",
  "design11HeroMainHeading",
  "design11HeroDescription",
  "design11CapabilitiesMiniHeading",
  "design11CapabilitiesMainHeading",
  "design11CapabilitiesDescription",
  "design11ProcessMiniHeading",
  "design11ProcessMainHeading",
  "design11ProcessDescription",
  "design11EngagementMiniHeading",
  "design11EngagementMainHeading",
  "design11FaqMiniHeading",
  "design11FaqMainHeading",
  "design11FaqDescription",
  "design11ExploreMiniHeading",
  "design11ExploreMainHeading",
  "design12HeroMiniHeading",
  "design12HeroMainHeading",
  "design12HeroDescription",
  "design12ChallengeMiniHeading",
  "design12ChallengeMainHeading",
  "design12ChallengeDescription",
  "design12HelpMiniHeading",
  "design12HelpMainHeading",
  "design12MethodologyMiniHeading",
  "design12MethodologyMainHeading",
  "design12MethodologyDescription",
  "design12OutcomesMiniHeading",
  "design12OutcomesMainHeading",
  "design12RelatedMiniHeading",
  "design12RelatedMainHeading",
  "design12ExploreMiniHeading",
  "design12ExploreMainHeading",
  "design13HeroMiniHeading",
  "design13HeroMainHeading",
  "design13HeroDescription",
  "design13ProcessMiniHeading",
  "design13ProcessMainHeading",
  "design13FaqMiniHeading",
  "design13FaqMainHeading",
  "design13ExploreMiniHeading",
  "design13ExploreMainHeading",
  "design14HeroMiniHeading",
  "design14HeroMainHeading",
  "design14HeroDescription",
  "design14SectorsMiniHeading",
  "design14SectorsMainHeading",
  "design14SectorsDescription",
  "design14PerspectiveMiniHeading",
  "design14PerspectiveMainHeading",
  "design14PerspectiveDescription",
  "design14QuestionsMiniHeading",
  "design14QuestionsMainHeading",
  "design14QuestionsDescription",
  "design14Quote",
  "design14QuoteDesignation",
  "design14ExploreMiniHeading",
  "design14ExploreMainHeading",
  "design15HeroMiniHeading",
  "design15HeroMainHeading",
  "design15HeroDescription",
  "design15NoticeMiniHeading",
  "design15NoticeMainHeading",
  "design15NoticeDescription",
] as const;

const IMAGE_CONTENT_KEYS = [
  "imageFirst",
  "imageFirstMobile",
  "bannerImage",
  "bannerImageMobile",
  "paragraphFirstImage",
  "paragraphSecondImage",
  "advertisementImage",
  "sideThumbImage",
  "mainProfileImage",
  "design9PhilosophyImage",
  "design9VisionImage",
  "design9CtaImage",
  "design10HeroImage",
  "design10JourneyImage",
  "design10GlobalImage",
  "design11HeroImage",
  "design12HeroImage",
  "design13HeroImage",
  "design14HeroImage",
] as const;

const JSON_PASSTHROUGH_KEYS = [
  "createTags",
  "postedBy",
  "highlights",
  "paragraphSections",
  "tableRows",
  "blockquoteTags",
  "accordionTags",
  "advertisements",
  "imageGallery",
  "notices",
  "searchLocations",
  "design9PhilosophyPrinciples",
  "design9ValueCards",
  "design9PrincipleItems",
  "design10DefineCards",
  "design10JourneyTimeline",
  "design10LeadershipCards",
  "design10GlobalCards",
  "design10ExploreCards",
  "design11CapabilitiesCards",
  "design11ProcessCards",
  "design11EngagementCards",
  "design11FaqItems",
  "design11ExploreCards",
  "design12ChallengeCard",
  "design12HelpCards",
  "design12MethodologyCards",
  "design12OutcomeCards",
  "design12RelatedCards",
  "design12ExploreCards",
  "design13ProcessTimeline",
  "design13FaqItems",
  "design13ExploreCards",
  "design14SectorCards",
  "design14PerspectiveCards",
  "design14QuestionCards",
  "design14ExploreCards",
  "design15FaqItems",
  "design15ExploreCards",
] as const;

export async function updateAdminWebpageContent(
  webpageId: string,
  body: WebpageContentPatchBody,
): Promise<WebpageDto> {
  const existing = await prisma.webpage.findUnique({ where: { id: webpageId } });
  if (!existing) throw new WebpageServiceError(404, "Webpage not found");

  if (body.slug) {
    await ensureSlugAvailable(body.slug, webpageId);
  }

  const data: Record<string, unknown> = {};

  for (const key of SCALAR_CONTENT_KEYS) {
    if (body[key] !== undefined) {
      data[key] = body[key];
    }
  }

  for (const key of IMAGE_CONTENT_KEYS) {
    const normalized = normalizeImageInput(body[key]);
    if (normalized !== undefined) {
      data[key] = normalized;
    }
  }

  for (const key of JSON_PASSTHROUGH_KEYS) {
    if (body[key] !== undefined) {
      data[key] = body[key];
    }
  }

  if (body.gridCards !== undefined) {
    data.gridCards = ensureGridCardGallerySlugs(body.gridCards);
  }
  if (body.teamCards !== undefined) {
    data.teamCards = sanitizeTeamCards(body.teamCards);
  }
  if (body.design6LeadershipCards !== undefined) {
    data.design6LeadershipCards = sanitizeDesign6LeadershipCards(
      body.design6LeadershipCards,
    );
  }
  if (body.design9Cards !== undefined) {
    data.design9Cards = sanitizeDesign9Cards(body.design9Cards);
  }

  const record = await prisma.webpage.update({
    where: { id: webpageId },
    data: data as Prisma.WebpageUpdateInput,
  });
  return toWebpageDto(record);
}

export async function deleteAdminWebpage(webpageId: string): Promise<void> {
  const existing = await prisma.webpage.findUnique({
    where: { id: webpageId },
    select: { id: true },
  });
  if (!existing) throw new WebpageServiceError(404, "Webpage not found");
  await prisma.webpage.delete({ where: { id: webpageId } });
}
