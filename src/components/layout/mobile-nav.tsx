"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarPlus, LogIn, Menu, Pill } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { companyDisplayName } from "@/data/site";
import { useCompanyBasicInfo } from "@/providers/company-basic-info-provider";
import { useNavbarSections } from "@/providers/navbar-sections-provider";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const company = useCompanyBasicInfo();
  const navLinks = useNavbarSections();
  const brandName = companyDisplayName(company.companyName);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    return () => {
      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
    };
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="flex w-[min(100%,20rem)] flex-col gap-0 overflow-hidden overscroll-contain bg-surface p-0"
      >
        <SheetHeader className="shrink-0 border-b border-border px-4 py-3.5 pr-11">
          <SheetTitle className="min-w-0 text-left">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="flex min-w-0 items-center gap-2.5 rounded transition-opacity duration-200 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
              aria-label={brandName}
            >
              <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-surface p-1 shadow-xs">
                <Image
                  src="/images/sharma-logo-emblem.jpg"
                  alt={brandName}
                  width={36}
                  height={36}
                  className="size-full object-contain"
                />
              </span>
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-title text-[14px] leading-tight font-semibold text-primary">
                  {brandName}
                </span>
                <span className="truncate font-body text-[11px] leading-tight font-normal text-on-surface-muted">
                  Multispeciality Clinic
                </span>
              </div>
            </Link>
          </SheetTitle>
        </SheetHeader>
        <nav
          className="scrollbar-thin flex flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-4 py-4 animate-in fade-in slide-in-from-left-2 duration-300"
          aria-label="Mobile"
        >
          {navLinks.map((link) => (
            <div key={link.id} className="flex flex-col">
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-2 py-2.5 text-base font-medium text-foreground transition-colors duration-200 hover:bg-muted active:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {link.label}
              </Link>
              {link.children.length > 0 ? (
                <div className="mb-1 ml-3 flex animate-in fade-in slide-in-from-left-1 flex-col border-l border-border pl-3 duration-300">
                  {link.children.map((child) => (
                    <Link
                      key={child.id}
                      href={child.href}
                      onClick={() => setOpen(false)}
                      className="rounded-md px-2 py-2 text-sm text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground active:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
          <div className="mt-4 flex flex-col gap-2.5 border-t border-border pt-4 pb-8">
            <Link
              href="/medicine-request"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded border border-border bg-soft-mint px-4 py-2.5 font-label text-sm font-semibold text-primary shadow-sm transition-colors hover:border-primary hover:bg-surface focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
            >
              <Pill className="size-4 shrink-0 text-secondary" aria-hidden="true" />
              <span>Medicine Request</span>
            </Link>
            <Link
              href="/doctors"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded border border-primary bg-primary px-4 py-2.5 font-label text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
            >
              <CalendarPlus className="size-4 shrink-0" aria-hidden="true" />
              <span>Book Appointment</span>
            </Link>
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded border border-border bg-warm-cream px-4 py-2.5 font-label text-sm font-semibold text-primary transition-colors hover:bg-soft-mint focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
            >
              <LogIn className="size-4 shrink-0 text-secondary" aria-hidden="true" />
              <span>Login</span>
            </Link>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
