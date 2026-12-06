import { cache } from "react";

import type { MarqueeBannerItem } from "@/types/marquee-banner";

/**
 * Server-side fetch of active marquee banner items from the CMS store.
 */
export const getMarqueeBannerItems = cache(async (): Promise<MarqueeBannerItem[]> => {
  try {
    const { listItems } = await import("@/features/cms/store");
    const items = (await listItems("marquee-banner")) as unknown as MarqueeBannerItem[];

    return items
      .filter((item) => item.active && item.name?.trim())
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch {
    return [];
  }
});
