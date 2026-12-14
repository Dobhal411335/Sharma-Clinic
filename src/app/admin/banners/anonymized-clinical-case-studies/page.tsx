import { GalleryPage } from "@/components/admin/cms/gallery/gallery-page";

export default function AdminAnonymizedCaseStudiesPage() {
  return (
    <GalleryPage
      apiBase="/api/admin/banners/anonymized-clinical-case-studies"
      itemLabel="Case study item"
    />
  );
}
