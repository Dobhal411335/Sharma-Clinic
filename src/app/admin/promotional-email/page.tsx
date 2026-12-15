import type { Metadata } from "next";

import { PromotionalEmailPage } from "@/components/admin/newsletter/promotional-email-page";

export const metadata: Metadata = { title: "Promotional Email" };

export default function Page() {
  return <PromotionalEmailPage />;
}
