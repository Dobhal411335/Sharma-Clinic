import type { Metadata } from "next";

import { StyleGallery } from "@/components/landing/style-gallery";
import { getAnonymizedCaseStudies } from "@/features/anonymized-case-studies/anonymized-case-studies.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Anonymized Clinical Case Studies | Sharma Clinic",
  description:
    "Real Diagnostic & Treatment Outcomes, Reviews & Clinical Case Studies at Sharma Clinic.",
};

export default async function AnonymizedClinicalCaseStudiesPage() {
  const items = await getAnonymizedCaseStudies();

  if (items.length === 0) {
    return (
      <section className="bg-warm-cream py-16 lg:py-20">
        <div className="mx-auto max-w-[1290px] px-6">
          <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
            CLINICAL CASE STUDIES
          </span>
          <h1 className="mt-2 font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
            Anonymized Clinical Case Studies
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-6 text-on-surface-muted">
            Real Diagnostic &amp; Treatment Outcomes, Reviews &amp; Clinical Case
            Studies
          </p>
          <div className="mt-4 h-1 w-20 rounded-full bg-secondary" />
          <p className="mt-10 rounded-xl border border-border bg-surface p-8 text-center text-[15px] text-on-surface-muted">
            Case studies are being updated. Please check back soon.
          </p>
        </div>
      </section>
    );
  }

  return (
    <StyleGallery
      items={items}
      eyebrow="CLINICAL CASE STUDIES"
      heading="Anonymized Clinical Case Studies"
      subtitle="Real Diagnostic & Treatment Outcomes, Reviews & Clinical Case Studies"
    />
  );
}
