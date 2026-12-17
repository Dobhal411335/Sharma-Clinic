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
            className="group inline-flex shrink-0 items-center justify-center gap-2 self-start whitespace-nowrap rounded-lg border border-primary bg-primary px-6 py-3 text-[13px] font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-secondary hover:bg-secondary hover:shadow-md focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none active:scale-[0.98]"
          >
            <span>View All FAQs</span>
            <ArrowUpRight
              className="size-4 shrink-0 text-white transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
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
                <AccordionTrigger className="cursor-pointer items-center gap-3 rounded-none px-4 py-4 text-left font-display text-[16px] font-semibold text-on-surface no-underline hover:bg-warm-cream hover:no-underline focus-visible:ring-2 focus-visible:ring-secondary sm:gap-4 sm:px-6 sm:text-[17px] [&>svg]:hidden!">
                  <span className="min-w-0 flex-1">{faq.question}</span>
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
