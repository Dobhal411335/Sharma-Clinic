import type { Metadata } from "next";

import { FaqPageView } from "@/components/faq/faq-page-view";
import { pageSeo } from "@/data/site";
import { getFaqSections } from "@/features/faq/faq.service";
import { buildFaqJsonLd } from "@/lib/faq-jsonld";

export const metadata: Metadata = {
  title: pageSeo.faq.title,
  description: pageSeo.faq.description,
};

export default async function FaqPage() {
  const sections = await getFaqSections();
  const faqJsonLd = buildFaqJsonLd(sections.flatMap((section) => section.items));

  return (
    <>
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}
      <FaqPageView sections={sections} />
    </>
  );
}
