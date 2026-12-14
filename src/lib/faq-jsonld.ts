import type { StorefrontFaqItem } from "@/types/faq";

function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function buildFaqJsonLd(items: StorefrontFaqItem[]) {
  const mainEntity = items
    .map((item) => ({
      question: stripHtml(item.question),
      answer: stripHtml(item.answer),
    }))
    .filter((item) => item.question && item.answer)
    .map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    }));

  if (mainEntity.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity,
  };
}
