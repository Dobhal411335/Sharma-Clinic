import { cache } from "react";

import type { GalleryItem } from "@/types/gallery";

function isRenderableItem(item: GalleryItem): boolean {
  if (!item.active) return false;
  if (item.mediaType === "text_card") {
    return Boolean(item.heading?.trim() && item.description?.trim());
  }
  return Boolean(
    item.mediaUrl &&
      (item.mediaType === "image" || item.mediaType === "video"),
  );
}

/**
 * Server-side fetch of active anonymized clinical case studies from the CMS store.
 */
export const getAnonymizedCaseStudies = cache(async (): Promise<GalleryItem[]> => {
  try {
    const { listItems } = await import("@/features/cms/store");
    const items = (await listItems(
      "anonymized-case-studies",
    )) as unknown as GalleryItem[];

    return items
      .map((item) => ({
        ...item,
        clickUrl: item.clickUrl ?? "",
        heading: item.heading ?? "",
        description: item.description ?? "",
        buttonLabel: item.buttonLabel ?? "",
        buttonUrl: item.buttonUrl ?? "",
      }))
      .filter(isRenderableItem);
  } catch {
    return [];
  }
});
