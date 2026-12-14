import type { Metadata } from "next";

import { ClinicGalleryPageView } from "@/components/gallery/clinic-gallery-page-view";
import { getGalleryItems } from "@/features/gallery/gallery.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Clinic Gallery — Sharma Multispeciality Clinic",
  description:
    "Explore our clinic environment, medical facilities, and the people dedicated to providing compassionate healthcare at Sharma Multispeciality Clinic.",
};

export default async function GalleryPage() {
  const items = await getGalleryItems();
  return <ClinicGalleryPageView items={items} />;
}
