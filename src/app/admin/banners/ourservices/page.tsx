import type { Metadata } from "next";

import { OurServicesAdminPage } from "@/components/admin/cms/our-services/our-services-page";

export const metadata: Metadata = { title: "Our Services" };

export default function Page() {
  return <OurServicesAdminPage />;
}
