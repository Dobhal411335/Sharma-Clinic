"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AtSign,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  PhoneCall,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { footer } from "@/data/landing";
import { companyDisplayName } from "@/data/site";
import { subscribeNewsletter } from "@/features/newsletter/newsletter.service";
import { showError, showSuccess } from "@/lib/toast";
import { useCompanyBasicInfo } from "@/providers/company-basic-info-provider";
import { useFooter } from "@/providers/footer-provider";

function formatPhone(number: string): string {
  const digits = String(number || "").replace(/\D/g, "");
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return number;
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      aria-hidden
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      aria-hidden
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8ZM10 15.5V8.5L16 12l-6 3.5Z" />
    </svg>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M21.6 12.23c0-.74-.07-1.45-.19-2.13H12v4.03h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.23c1.89-1.74 2.99-4.3 2.99-7.42Z" />
      <path d="M12 22c2.7 0 4.96-.9 6.62-2.35l-3.23-2.5c-.9.6-2.04.96-3.39.96-2.61 0-4.82-1.76-5.61-4.13H3.06v2.58A10 10 0 0 0 12 22Z" />
      <path d="M6.39 13.98A6.01 6.01 0 0 1 6.08 12c0-.69.12-1.35.31-1.98V7.44H3.06A10 10 0 0 0 2 12c0 1.61.39 3.14 1.06 4.56l3.33-2.58Z" />
      <path d="M12 5.89c1.47 0 2.79.5 3.82 1.5l2.87-2.87C16.95 2.89 14.7 2 12 2A10 10 0 0 0 3.06 7.44l3.33 2.58C7.18 7.65 9.39 5.89 12 5.89Z" />
    </svg>
  );
}

const PAYMENT_CARDS = [
  { name: "UPI", src: "/card/upi.jpg" },
  { name: "Visa", src: "/card/visa.png" },
  { name: "Mastercard", src: "/card/mastercard.webp" },
  { name: "RuPay", src: "/card/rupay.webp" },
] as const;

export function SiteFooter() {
  const company = useCompanyBasicInfo();
  const managedFooter = useFooter();
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = newsletterEmail.trim();
    if (!cleanEmail) {
      showError("Please enter your email address");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      showError("Please enter a valid email address");
      return;
    }

    setIsSubscribing(true);
    try {
      await subscribeNewsletter(cleanEmail);
      showSuccess("Thank you for subscribing!");
      setNewsletterEmail("");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Failed to subscribe. Please try again.";
      showError(msg);
    } finally {
      setIsSubscribing(false);
    }
  };

  const brandName = companyDisplayName(company.companyName || footer.brand);
  const footerLogoSrc =
    company.footerLogo?.url?.trim() ||
    company.mainLogo?.url?.trim() ||
    "";

  const addresses =
    company.officeAddresses?.length > 0
      ? company.officeAddresses
      : footer.contact
        .filter((item) => item.icon === "map")
        .map((item) => item.label);

  const phones =
    company.contactNumbers?.length > 0
      ? company.contactNumbers
      : footer.contact
        .filter((item) => item.icon === "phone")
        .map((item) => item.label);

  const emails =
    company.emails?.length > 0
      ? company.emails
      : footer.contact
        .filter((item) => item.icon === "mail")
        .map((item) => item.label);

  const googleHref =
    company.googleLink?.trim() ||
    company.googleUrl?.trim() ||
    company.googleMapLink?.trim() ||
    "https://www.google.com";

  const socialLinks = [
    { href: company.facebookLink, label: "Facebook", Icon: FacebookIcon },
    { href: company.instagramLink, label: "Instagram", Icon: InstagramIcon },
    { href: company.youtubeLink, label: "YouTube", Icon: YoutubeIcon },
    { href: googleHref, label: "Google", Icon: GoogleIcon },
  ].filter((item) => Boolean(item.href?.trim()));

  const columns = managedFooter.columns;
  const thankYou = managedFooter.thankYou || footer.thankYou;
  const description = managedFooter.description || footer.description;
  const primaryPhone = phones[0] ?? "";
  const primaryPhoneHref = primaryPhone
    ? `tel:+91${String(primaryPhone).replace(/\D/g, "")}`
    : "/contact";
  const primaryEmail = emails[0] ?? "";
  const messageHref = primaryEmail ? `mailto:${primaryEmail}` : "/contact";
  const primaryAddress = addresses[0] ?? "Basement, E-16, Har Gyan Singh Arya Marg, South Extension I, New Delhi 110049";

  return (
    <footer className="mt-auto bg-primary text-on-primary pt-16 pb-8">
      <div className="mx-auto max-w-[1400px] px-6">
        <div className="grid grid-cols-1 gap-10 border-b border-on-primary/20 pb-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Col 1: Brand & Actions */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            <div className="flex items-center gap-3">
              {footerLogoSrc ? (
                <div className="relative h-10 w-[350px] rounded px-2 py-1">
                  <Image
                    src={footerLogoSrc}
                    alt={brandName}
                    fill
                    className="object-contain object-left"
                    sizes="160px"
                  />
                </div>
              ) : (
                <>
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-surface text-primary font-display text-lg font-bold">
                    +
                  </span>
                  <div className="flex flex-col">
                    <span className="font-display text-[17px] font-semibold leading-tight text-on-primary">
                      {brandName}
                    </span>
                    <span className="text-[13px] leading-tight text-soft-mint">
                      Multispeciality Clinic
                    </span>
                  </div>
                </>
              )}
            </div>

            <p className="max-w-xs text-[13px] leading-relaxed text-soft-mint">
              {description}
            </p>
            {thankYou ? (
              <p className="text-[13px] font-medium text-on-primary/90">{thankYou}</p>
            ) : null}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/#book-appointment"
                className="inline-flex items-center gap-1.5 rounded bg-surface px-3.5 py-2 text-[12px] font-semibold text-primary transition-colors hover:bg-soft-mint"
              >
                <PhoneCall className="size-3.5" aria-hidden />
                <span>Book Appointment</span>
              </Link>
              {socialLinks.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded bg-on-primary/10 text-on-primary transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <Icon className="size-4" />
                </a>
              ))}
              {primaryPhone ? (
                <a
                  href={primaryPhoneHref}
                  aria-label="Call Clinic"
                  className="flex h-9 w-9 items-center justify-center rounded bg-on-primary/10 text-on-primary transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <Phone className="size-4" aria-hidden />
                </a>
              ) : null}
              {primaryEmail ? (
                <a
                  href={messageHref}
                  aria-label="Email Clinic"
                  className="flex h-9 w-9 items-center justify-center rounded bg-on-primary/10 text-on-primary transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <Mail className="size-4" aria-hidden />
                </a>
              ) : null}
            </div>
          </div>

          {/* Col 2 & Col 3: Dynamic Managed Footer Columns */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-2">
            {columns.slice(0, 2).map((column) => (
              <div key={column.title} className="flex flex-col gap-3">
                <h3 className="font-display text-[17px] font-semibold text-on-primary">
                  {column.title}
                </h3>
                <ul className="flex flex-col gap-2.5 text-soft-mint">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-[13px] transition-colors hover:text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Col 4: Contact Information & Newsletter */}
          <div className="flex flex-col gap-4 lg:col-span-3">
            <h3 className="font-display text-[17px] font-semibold text-on-primary">
              Contact Information
            </h3>
            <div className="flex flex-col gap-2.5 text-[13px] text-soft-mint">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-on-primary/80" aria-hidden />
                <span>{primaryAddress}</span>
              </p>
              {phones.map((number) => (
                <a
                  key={number}
                  href={`tel:+91${String(number).replace(/\D/g, "")}`}
                  className="tabular-nums transition-colors hover:text-on-primary"
                >
                  {formatPhone(number)}
                </a>
              ))}
              {emails.map((email) => (
                <a
                  key={email}
                  href={`mailto:${email}`}
                  className="break-all transition-colors hover:text-on-primary"
                >
                  {email}
                </a>
              ))}
              <a
                href={googleHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 pt-1 text-[12px] font-semibold text-on-primary transition-colors hover:text-soft-mint"
              >
                <AtSign className="size-3.5" aria-hidden />
                <span>Get Directions</span>
              </a>
            </div>

            {/* Compact Newsletter Form */}
            <form onSubmit={handleSubscribe} className="pt-2">
              <div className="flex items-center gap-1 rounded border border-on-primary/20 bg-on-primary/10 p-1">
                <Input
                  type="email"
                  name="email"
                  placeholder="Email for clinic updates"
                  aria-label="Email address"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  disabled={isSubscribing}
                  className="h-8 flex-1 border-0 bg-transparent px-2.5 text-[13px] text-on-primary shadow-none placeholder:text-soft-mint/70 focus-visible:ring-0"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubscribing}
                  className="h-8 shrink-0 rounded bg-surface px-3 text-[12px] font-semibold text-primary hover:bg-soft-mint"
                >
                  {isSubscribing ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    "Subscribe"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Bottom Copyright & Payment Methods */}
        <div className="flex flex-col items-center justify-between gap-4 pt-8 text-soft-mint sm:flex-row">
          <p className="text-[13px]">
            &copy; {new Date().getFullYear()} {brandName}. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              {PAYMENT_CARDS.map((card) => (
                <div
                  key={card.name}
                  className="flex h-6 w-10 items-center justify-center overflow-hidden rounded bg-white p-0.5"
                  title={card.name}
                >
                  <Image
                    src={card.src}
                    alt={card.name}
                    width={40}
                    height={24}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ))}
            </div>
            <div className="flex items-center gap-5 text-[13px]">
              <Link href="/our-privacy-policy" className="transition-colors hover:text-on-primary">
                Privacy Policy
              </Link>
              <Link href="/terms-conditions-policy-sharma-multispecialty-clinic-south-extension" className="transition-colors hover:text-on-primary">
                Terms &amp; Conditions
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
