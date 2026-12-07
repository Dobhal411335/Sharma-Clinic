import type { Metadata } from "next";

import { CornerPopupAdminPage } from "@/components/admin/cms/corner-popup/corner-popup-page";

export const metadata: Metadata = { title: "Corner Popup" };

export default function Page() {
  return <CornerPopupAdminPage />;
}
