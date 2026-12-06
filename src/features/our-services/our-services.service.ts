import { cache } from "react";

import type { OurServiceItem } from "@/types/our-services";

/**
 * Server-side fetch of active "Our Services" cards from the CMS store.
 */
export const getOurServicesCards = cache(async (): Promise<OurServiceItem[]> => {
  try {
    const { listItems } = await import("@/features/cms/store");
    const items = (await listItems("our-service")) as unknown as OurServiceItem[];

    return items
      .filter((item) => item.active && item.title)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch {
    return [];
  }
});
