"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Mail, MapPin, MessageSquare, Phone } from "lucide-react";

import { OffersBanner } from "@/components/shared/offers-banner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { faqIntro } from "@/data/faq";
import { FALLBACK_FAQ_SECTIONS } from "@/features/faq/faq.defaults";
import { useCompanyBasicInfo } from "@/providers/company-basic-info-provider";
import type { StorefrontFaqSection } from "@/types/faq";

type FaqPageViewProps = {
  sections?: StorefrontFaqSection[];
};

const cardClassName =
  "rounded-xl border border-border bg-surface shadow-sm transition-shadow duration-200";

function formatPhone(number: string): string {
  const digits = number.replace(/\D/g, "");
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return number;
}

function phoneHref(number: string): string {
  const digits = number.replace(/\D/g, "");
  if (digits.length === 10) return `tel:+91${digits}`;
  if (digits.startsWith("91") && digits.length > 10) return `tel:+${digits}`;
  return `tel:${digits || number}`;
}

export function FaqPageView({ sections }: FaqPageViewProps) {
  const company = useCompanyBasicInfo();
  const categories = sections && sections.length > 0 ? sections : FALLBACK_FAQ_SECTIONS;
  const [topic, setTopic] = useState("all");
  const emails = company.emails.map((email) => email.trim()).filter(Boolean);
  const phones = company.contactNumbers.map((phone) => phone.trim()).filter(Boolean);
  const addresses = company.officeAddresses.map((address) => address.trim()).filter(Boolean);

  const visibleCategories = useMemo(() => {
    if (topic === "all") return categories;
    return categories.filter((category) => category.id === topic);
  }, [categories, topic]);

  return (
    <>
      <section className="bg-warm-cream">
        <div className="container-page section-space">
          <nav className="mb-4 font-body text-sm text-on-surface-muted" aria-label="Breadcrumb">
            <Link href="/" className="transition-colors hover:text-primary">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="font-medium text-primary">FAQs</span>
          </nav>

          <div className={`${cardClassName} p-6 sm:p-8`}>
            <span className="inline-block rounded-sm bg-soft-mint px-3 py-1 font-label text-xs font-semibold tracking-[0.75px] text-primary uppercase">
              Patient Support
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary uppercase sm:text-4xl">
              {faqIntro.title}
            </h1>
            <p className="mt-3 max-w-2xl font-body text-sm leading-relaxed text-on-surface-muted sm:text-base">
              {faqIntro.body}
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.6fr)]">
            <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
              <div className={`${cardClassName} p-5`}>
                <label htmlFor="faq-topic" className="mb-2 block text-sm font-medium">
                  Filter by topic:
                </label>
                <Select value={topic} onValueChange={setTopic}>
                  <SelectTrigger id="faq-topic" className="w-full max-w-xs shadow-none">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    {categories.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {emails.length > 0 ? (
                <div className={`${cardClassName} p-5`}>
                  <div className="flex items-center gap-2">
                    <Mail className="size-4 text-primary" aria-hidden />
                    <h2 className="text-lg font-semibold">Email</h2>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {emails.map((email) => (
                      <li key={email}>
                        <a
                          href={`mailto:${email}`}
                          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                        >
                          {email}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {phones.length > 0 ? (
                <div className={`${cardClassName} p-5`}>
                  <div className="flex items-center gap-2">
                    <Phone className="size-4 text-primary" aria-hidden />
                    <h2 className="text-lg font-semibold">Phone</h2>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {phones.map((phone) => (
                      <li key={phone}>
                        <a
                          href={phoneHref(phone)}
                          className="text-sm font-medium text-foreground hover:text-primary"
                        >
                          {formatPhone(phone)}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {addresses.length > 0 ? (
                <div className={`${cardClassName} p-5`}>
                  <div className="flex items-center gap-2">
                    <MapPin className="size-4 text-primary" aria-hidden />
                    <h2 className="text-lg font-semibold">Address</h2>
                  </div>
                  <ul className="mt-3 space-y-3">
                    {addresses.map((address) => (
                      <li key={address} className="text-sm leading-relaxed text-muted-foreground">
                        {address}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className={`${cardClassName} p-5`}>
                <h2 className="text-lg font-semibold">Need help?</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Still stuck after reading the FAQs? Send a message from the contact page.
                </p>
                <Button
                  asChild
                  variant="outline"
                  className="mt-4 h-auto w-full gap-2 rounded border-primary bg-surface py-3 font-label text-sm font-semibold text-primary shadow-none transition-colors hover:bg-soft-mint"
                >
                  <Link href="/contact-with-us">
                    <MessageSquare className="size-4 text-secondary" aria-hidden />
                    Message us
                  </Link>
                </Button>
              </div>
            </aside>

            <div className="space-y-8">
              {visibleCategories.map((category) => (
                <section key={category.id} aria-labelledby={`faq-${category.id}`}>
                  <h2
                    id={`faq-${category.id}`}
                    className="border-b border-border pb-2 font-title text-xl font-semibold text-primary"
                  >
                    {category.title}
                  </h2>
                  <Accordion type="single" collapsible className="mt-4 gap-3">
                    {category.items.map((item) => (
                      <AccordionItem
                        key={item.id}
                        value={item.id}
                        className={`${cardClassName} px-4 transition-colors hover:border-secondary/40`}
                      >
                        <AccordionTrigger className="py-4 font-title text-base font-semibold text-primary shadow-none hover:no-underline">
                          <span>
                            <span className="mr-1.5 font-semibold text-secondary">Q:</span>
                            {item.question}
                          </span>
                        </AccordionTrigger>
                        <AccordionContent className="px-0 pb-4 font-body text-on-surface-muted">
                          <p className="leading-relaxed">{item.answer}</p>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </section>
              ))}

              {visibleCategories.length === 0 ? (
                <p className={`${cardClassName} p-5 font-body text-sm text-on-surface-muted`}>
                  No questions in this topic yet.
                </p>
              ) : null}

              <div className={`${cardClassName} px-6 py-10 text-center`}>
                <p className="font-body text-sm text-on-surface-muted">
                  Unable to find satisfactory answers?
                </p>
                <Button
                  asChild
                  size="lg"
                  className="mt-4 rounded bg-primary px-6 font-label text-sm font-semibold text-on-primary shadow-none transition-colors hover:bg-secondary"
                >
                  <Link href="/contact-with-us">Contact support</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <OffersBanner />
    </>
  );
}
