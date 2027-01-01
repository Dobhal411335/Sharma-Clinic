"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  CalendarPlus,
  Cross,
  LogIn,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Pill,
  type LucideIcon,
} from "lucide-react";

import { MobileNav } from "@/components/layout/mobile-nav";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  companyAddresses,
  companyDisplayName,
  companyEmails,
  companyPhones,
} from "@/data/site";
import { useCompanyBasicInfo } from "@/providers/company-basic-info-provider";
import { useNavbarSections } from "@/providers/navbar-sections-provider";

const navUnderlineClass =
  "after:pointer-events-none after:absolute after:inset-x-2.5 after:bottom-1 after:h-[2px] after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 focus-visible:after:scale-x-100";

const navTriggerClassName = `relative h-auto gap-1 rounded-md !bg-transparent px-2.5 py-2 font-label text-[13px] xl:text-sm font-semibold tracking-[0.2px] text-on-surface whitespace-nowrap transition-colors duration-180 ease-out [&>svg]:ml-0 hover:!bg-transparent hover:text-secondary focus:!bg-transparent focus:text-secondary active:scale-[0.98] ${navUnderlineClass} data-open:!bg-transparent data-open:text-primary data-open:after:scale-x-100 data-open:hover:!bg-transparent data-popup-open:!bg-transparent data-popup-open:text-primary data-popup-open:after:scale-x-100 data-popup-open:hover:!bg-transparent`;

const navLinkClassName = `relative inline-flex items-center rounded-md bg-transparent px-2.5 py-2 font-label text-[13px] xl:text-sm font-semibold tracking-[0.2px] text-on-surface whitespace-nowrap transition-colors duration-180 ease-out hover:bg-transparent hover:text-secondary focus:bg-transparent focus:text-secondary active:scale-[0.98] ${navUnderlineClass}`;

export function SiteHeader() {
  const pathname = usePathname();
  const company = useCompanyBasicInfo();
  const navLinks = useNavbarSections();

  const brandName = companyDisplayName(company.companyName);
  const logoUrl = company.mainLogo?.url?.trim() || company.mobileUiLogo?.url?.trim() || "";
  const email = companyEmails(company.emails)[0];
  const address = companyAddresses(company.officeAddresses)[0];
  const mapHref =
    company.googleMapLink?.trim() ||
    company.googleLink?.trim() ||
    company.googleUrl?.trim() ||
    "";
  const phone = companyPhones(company.contactNumbers)[0];
  const whatsapp = company.whatsappNumber?.trim() || phone;
  const phoneDigits = phone.replace(/\D/g, "");
  const whatsappDigits = whatsapp.replace(/\D/g, "");

  const utilityContacts = [
    email
      ? {
        href: `mailto:${email}`,
        icon: Mail,
        label: "Email us",
        text: email,
      }
      : null,
    phone
      ? {
        href: `tel:${phoneDigits || phone}`,
        icon: Phone,
        label: "Call us",
        text: phone,
      }
      : null,
    whatsapp
      ? {
        href: `https://wa.me/${whatsappDigits || whatsapp}`,
        icon: MessageCircle,
        label: "Chat with us on WhatsApp",
        text: whatsapp,
      }
      : null,
  ].filter(Boolean) as Array<{
    href: string;
    icon: LucideIcon;
    label: string;
    text: string;
  }>;

  const showUtilityBar = Boolean(address) || utilityContacts.length > 0;

  return (
    <>
      {showUtilityBar && (
        <div className="hidden md:flex border-b border-on-primary/15 bg-primary text-on-primary">
          <div className="mx-auto flex w-full max-w-[1540px] flex-col gap-1.5 px-3 py-2 font-body text-[11px] leading-[16px] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-2.5 sm:text-[13px] sm:leading-[20px]">
            {address ? (
              mapHref ? (
                <Link
                  href={mapHref}
                  aria-label={`Address: ${address}`}
                  className="inline-flex min-w-0 max-w-full items-center gap-1.5 text-soft-mint transition-colors hover:text-on-primary sm:gap-2"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPin className="size-3.5 shrink-0 sm:size-4" aria-hidden="true" />
                  <span className="truncate">{address}</span>
                </Link>
              ) : (
                <span
                  className="inline-flex min-w-0 max-w-full items-center gap-1.5 text-soft-mint sm:gap-2"
                  aria-label={`Address: ${address}`}
                >
                  <MapPin className="size-3.5 shrink-0 sm:size-4" aria-hidden="true" />
                  <span className="truncate">{address}</span>
                </span>
              )
            ) : (
              <span />
            )}

            {utilityContacts.length > 0 && (
              <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 sm:shrink-0 sm:gap-5">
                {utilityContacts.map(({ href, icon: Icon, label, text }) => (
                  <Link
                    key={`${label}-${text}`}
                    href={href}
                    aria-label={`${label}: ${text}`}
                    className="inline-flex min-w-0 max-w-full items-center gap-1 text-soft-mint tabular-nums transition-colors hover:text-on-primary sm:gap-1.5"
                    {...(href.startsWith("https://")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    <Icon className="size-3 shrink-0 sm:size-3.5" aria-hidden="true" />
                    <span className="truncate">{text}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur transition-shadow duration-180">
        <div className="relative mx-auto flex h-16 max-w-[1700px] items-center justify-between gap-2 px-3 sm:h-20 sm:gap-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <MobileNav />

            <Link
              href="/"
              className="flex min-w-0 items-center gap-2 rounded transition-opacity duration-200 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none sm:shrink-0 sm:gap-3"
              aria-label={brandName}
            >
              <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-surface p-1 shadow-xs sm:size-10">
                <Image
                  src="/images/sharma-logo-emblem.jpg"
                  alt={brandName}
                  width={36}
                  height={36}
                  className="size-full object-contain"
                  preload
                />
              </span>
              <div className="hidden min-w-0 flex-col md:flex">
                <span className="truncate font-title text-[14px] leading-tight font-semibold text-primary">
                  {brandName}
                </span>
                <span className="truncate font-body text-[11px] leading-tight text-on-surface-muted">
                  Multispeciality Clinic
                </span>
              </div>
            </Link>
          </div>

          <NavigationMenu
            className="hidden max-w-none flex-1 justify-center lg:flex"
            viewport={false}
          >
            <NavigationMenuList className="flex-nowrap gap-0.5 px-1 py-1 xl:gap-1.5">
              {navLinks.map((link, index) => {
                const hasChildren = link.children.length > 0;
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname === link.href || pathname.startsWith(`${link.href}/`);

                if (!hasChildren) {
                  return (
                    <NavigationMenuItem key={link.id}>
                      <NavigationMenuLink asChild>
                        <Link
                          href={link.href}
                          aria-current={isActive ? "page" : undefined}
                          className={`${navLinkClassName} ${isActive ? "text-primary after:scale-x-100" : ""
                            }`}
                        >
                          {link.label}
                        </Link>
                      </NavigationMenuLink>
                    </NavigationMenuItem>
                  );
                }

                return (
                  <NavigationMenuItem key={link.id}>
                    <NavigationMenuTrigger className={navTriggerClassName}>
                      {link.label}
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className="relative z-50 origin-top overflow-visible! rounded-none! bg-transparent! p-0 shadow-none! ring-0! data-open:slide-in-from-top-2 data-closed:slide-out-to-top-1">
                      {index === 0 ? (
                        <div className="relative z-10 w-[min(600px,calc(100vw-2rem))] overflow-hidden rounded-lg border border-border bg-surface p-5 shadow-2xl">
                          {/* Top Feature Card */}
                          <div className="mb-4 flex flex-col gap-1.5 rounded-md bg-primary p-5 text-on-primary">
                            <h3 className="font-title text-[20px] leading-[28px] font-semibold text-on-primary">
                              {link.menuHeading || link.label}
                            </h3>
                            <p className="font-body text-[13px] leading-[20px] text-soft-mint">
                              {link.menuDescription ||
                                link.description ||
                                "Discover our clinic, medical professionals and commitment to patient-focused healthcare."}
                            </p>
                          </div>

                          {/* Numbered Menu Links */}
                          <ul className="grid grid-cols-1 gap-1.5">
                            {link.children.map((child, childIndex) => (
                              <li key={child.id}>
                                <NavigationMenuLink asChild>
                                  <Link
                                    href={child.href}
                                    className="group flex w-full items-center justify-between gap-4 rounded-md p-3 transition-colors hover:bg-warm-cream focus:bg-warm-cream"
                                  >
                                    <div className="flex items-start gap-3.5">
                                      <span className="flex size-8 shrink-0 items-center justify-center rounded bg-soft-mint font-label text-xs font-semibold text-primary">
                                        {String(childIndex + 1).padStart(2, "0")}
                                      </span>
                                      <div className="min-w-0">
                                        <p className="font-title text-[16px] leading-[22px] font-semibold text-primary">
                                          {child.label}
                                        </p>
                                        {child.description ? (
                                          <p className="mt-0.5 line-clamp-2 font-body text-[13px] leading-[20px] text-on-surface-muted">
                                            {child.description}
                                          </p>
                                        ) : null}
                                      </div>
                                    </div>
                                    <ArrowRight
                                      className="size-4 shrink-0 text-secondary transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:-rotate-45"
                                      aria-hidden="true"
                                    />
                                  </Link>
                                </NavigationMenuLink>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <div className="relative z-10 w-[min(460px,calc(100vw-2rem))] overflow-hidden rounded-lg border border-border bg-surface p-4 shadow-2xl">
                          {(link.menuHeading || link.menuDescription) && (
                            <div className="mb-3 border-b border-border pb-3">
                              <h3 className="font-title text-[18px] leading-[26px] font-semibold text-primary">
                                {link.menuHeading || link.label}
                              </h3>
                              {link.menuDescription ? (
                                <p className="mt-0.5 line-clamp-2 font-body text-[13px] leading-[20px] text-on-surface-muted">
                                  {link.menuDescription}
                                </p>
                              ) : null}
                            </div>
                          )}
                          <ul
                            className={`grid gap-1.5 ${link.children.length > 5 ? "sm:grid-cols-2" : "grid-cols-1"
                              }`}
                          >
                            {link.children.map((child, childIndex) => (
                              <li key={child.id}>
                                <NavigationMenuLink asChild>
                                  <Link
                                    href={child.href}
                                    className="group flex w-full items-center justify-between gap-3 rounded-md p-2.5 transition-colors hover:bg-warm-cream focus:bg-warm-cream"
                                  >
                                    <div className="flex min-w-0 items-start gap-3">
                                      <span className="flex size-8 shrink-0 items-center justify-center rounded bg-soft-mint font-label text-xs font-semibold text-primary">
                                        {String(childIndex + 1).padStart(2, "0")}
                                      </span>
                                      <div className="min-w-0 flex-1">
                                        <span className="block font-label text-xs font-semibold text-primary">
                                          {child.label}
                                        </span>
                                        {child.description ? (
                                          <span className="mt-0.5 line-clamp-2 block font-body text-[12px] leading-[18px] text-on-surface-muted">
                                            {child.description}
                                          </span>
                                        ) : null}
                                      </div>
                                    </div>
                                    <ArrowRight
                                      className="size-4 shrink-0 text-secondary opacity-70 transition-all duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:-rotate-45 group-hover:opacity-100"
                                      aria-hidden="true"
                                    />
                                  </Link>
                                </NavigationMenuLink>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                );
              })}
            </NavigationMenuList>
          </NavigationMenu>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/medicine-request"
              className="hidden cursor-pointer items-center gap-1.5 rounded border border-border bg-soft-mint px-2.5 py-1.5 font-label text-[12px] font-semibold tracking-[0.25px] whitespace-nowrap text-primary shadow-sm transition-colors duration-180 ease-out hover:border-primary hover:bg-surface focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none active:scale-[0.98] sm:inline-flex sm:px-3.5 sm:py-2 sm:text-[13px]"
            >
              <Pill className="size-3.5 shrink-0 text-secondary sm:size-4" aria-hidden="true" />
              <span>Medicine Request</span>
            </Link>
            <Link
              href="/doctors"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-primary bg-surface px-2.5 py-1.5 font-label text-[12px] font-semibold tracking-[0.25px] whitespace-nowrap text-primary shadow-sm transition-colors duration-180 ease-out hover:bg-soft-mint focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none active:scale-[0.98] sm:px-4 sm:py-2 sm:text-[13px]"
            >
              <CalendarPlus className="size-3.5 shrink-0 text-secondary sm:size-4" aria-hidden="true" />
              <span>Book Appointment</span>
            </Link>
            <Link
              href="/login"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-border bg-warm-cream px-2.5 py-1.5 font-label text-[12px] font-semibold tracking-[0.25px] whitespace-nowrap text-primary transition-colors duration-180 ease-out hover:bg-soft-mint focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none active:scale-[0.98] sm:px-4 sm:py-2 sm:text-[13px]"
            >
              <LogIn className="size-3.5 shrink-0 text-secondary sm:size-4" aria-hidden="true" /></Link>
          </div>
        </div>
      </header>
    </>
  );
}
