import type { Metadata } from "next";

import { CareerApplicationsPage } from "@/components/admin/careers/career-applications-page";

export const metadata: Metadata = { title: "Career Applications" };

export default function Page() {
  return <CareerApplicationsPage />;
}
