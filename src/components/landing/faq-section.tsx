import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FALLBACK_LANDING_FAQS } from "@/features/faq/faq.defaults";
import type { StorefrontFaqItem } from "@/types/faq";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

type FaqSectionProps = {
  items?: StorefrontFaqItem[];
};

export function FaqSection({ items }: FaqSectionProps) {
  const faqs = items && items.length > 0 ? items : FALLBACK_LANDING_FAQS;

  return (
    <section className="w-full bg-warm-cream py-16 lg:py-20" aria-labelledby="faq-heading">
      <div className="mx-auto grid max-w-[1290px] grid-cols-1 items-start gap-12 px-6 lg:grid-cols-12">
        <div className="flex flex-col items-start gap-5 lg:sticky lg:top-28 lg:col-span-5">
          <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
            NEED HELP?
          </span>
          <h2
            id="faq-heading"
            className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]"
          >
            Frequently Asked Questions.
          </h2>
          <p className="text-[17px] leading-[28px] text-on-surface-muted">
            Find clear answers about visiting Sharma Multispeciality Clinic,
            booking consultations, and preparing for your appointment.
          </p>
          <Link
            href="/faq"
            className="inline-flex items-center justify-center gap-2 rounded border border-primary bg-surface px-6 py-3 text-[14px] font-semibold text-primary transition-colors hover:bg-soft-mint"
          >
            <span>View All FAQs</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="lg:col-span-7">
          <Accordion type="single" collapsible className="flex flex-col gap-3">
            {faqs.map((faq) => (
              <AccordionItem
                key={faq.id}
                value={faq.id}
                className="overflow-hidden rounded-md border border-border bg-surface"
              >
                <AccordionTrigger className="cursor-pointer rounded-none px-6 py-4 text-left font-display text-[17px] font-semibold text-on-surface no-underline hover:bg-warm-cream hover:no-underline focus-visible:ring-2 focus-visible:ring-secondary [&>svg]:hidden!">
                  {faq.question}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-soft-mint text-lg font-medium leading-none text-primary">
                    <span
                      className="group-aria-expanded/accordion-trigger:hidden"
                      aria-hidden
                    >
                      +
                    </span>
                    <span
                      className="hidden group-aria-expanded/accordion-trigger:inline"
                      aria-hidden
                    >
                      −
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="px-6 pt-1 pb-5 text-[15px] leading-6 text-on-surface-muted">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
