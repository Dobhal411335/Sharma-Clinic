import type { Metadata } from "next";

import { ClinicGalleryPageView } from "@/components/gallery/clinic-gallery-page-view";

export const metadata: Metadata = {
  title: "Clinic Gallery — Sharma Multispeciality Clinic",
  description:
    "Explore our clinic environment, medical facilities, and the people dedicated to providing compassionate healthcare at Sharma Multispeciality Clinic.",
};

export default function GalleryPage() {
  return <ClinicGalleryPageView />;
}
