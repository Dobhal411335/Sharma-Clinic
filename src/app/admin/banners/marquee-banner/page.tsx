import type { Metadata } from "next";

import { MarqueeBannerAdminPage } from "@/components/admin/cms/marquee-banner/marquee-banner-page";

export const metadata: Metadata = { title: "Marquee Banner" };

export default function Page() {
  return <MarqueeBannerAdminPage />;
}
