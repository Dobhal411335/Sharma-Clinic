import type { Metadata } from "next";

import { ContactPageEnquiryPage } from "@/components/admin/enquiries/contact-page-enquiry-page";

export const metadata: Metadata = { title: "Contact Page Enquiry" };

export default function Page() {
  return <ContactPageEnquiryPage />;
}
