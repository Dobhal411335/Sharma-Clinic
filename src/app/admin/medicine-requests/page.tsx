import type { Metadata } from "next";

import { MedicineRequestsPage } from "@/components/admin/medicine-requests/medicine-requests-page";

export const metadata: Metadata = { title: "Medicine Requests" };

export default function Page() {
  return <MedicineRequestsPage />;
}
