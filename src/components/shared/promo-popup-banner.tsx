"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  HeartHandshake,
  MapPin,
  Stethoscope,
  X,
} from "lucide-react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  fetchActivePopupBanner,
  isPopupBannerDismissed,
  markPopupBannerDismissed,
} from "@/features/popup-banner/popup-banner.service";
import type { StorefrontPopupBanner } from "@/types/popup-banner";

const STOREFRONT_SITE_CODE = "IN" as const;

const TRUST_POINTS = [
  { icon: Stethoscope, label: "Multiple Medical Specialities." },
  { icon: HeartHandshake, label: "Patient-Centred Care." },
  { icon: CalendarCheck, label: "Convenient Appointment Booking." },
] as const;

type PromoPopupBannerProps = {
  /** Delay before opening so the page can paint first. */
  delayMs?: number;
  siteCode?: "IN" | "COM";
};

export function PromoPopupBanner({
  delayMs = 800,
  siteCode = STOREFRONT_SITE_CODE,
}: PromoPopupBannerProps) {
  const pathname = usePathname();
  const isLandingPage = pathname === "/";
  const [open, setOpen] = useState(false);
  const [banner, setBanner] = useState<StorefrontPopupBanner | null>(null);

  useEffect(() => {
    if (!isLandingPage) {
      setOpen(false);
      setBanner(null);
      return;
    }

    let cancelled = false;
    let timer: number | undefined;

    async function load() {
      if (isPopupBannerDismissed(siteCode)) {
        return;
      }

      const next = await fetchActivePopupBanner(siteCode);
      if (cancelled || !next) {
        return;
      }

      setBanner(next);
      timer = window.setTimeout(() => {
        if (!cancelled) setOpen(true);
      }, delayMs);
    }

    void load();

    return () => {
      cancelled = true;
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };
  }, [delayMs, isLandingPage, siteCode]);

  function dismiss(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      markPopupBannerDismissed(siteCode);
    }
  }

  if (!isLandingPage || !banner) {
    return null;
  }

  const isExternal = /^https?:\/\//i.test(banner.buttonUrl.trim());

  return (
    <Dialog open={open} onOpenChange={dismiss}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[85vh] gap-0 overflow-hidden rounded-xl border border-border bg-surface p-0 shadow-2xl ring-0 sm:max-w-[900px]"
      >
        {/* Close Button (Upper-Right) */}
        <DialogClose
          aria-label="Close clinic introduction modal"
          autoFocus
          className="absolute top-4 right-4 z-10 flex size-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-warm-cream text-on-surface transition-colors hover:bg-soft-mint hover:text-primary"
        >
          <X className="size-4" aria-hidden="true" />
        </DialogClose>

        <div className="flex max-h-[85vh] flex-col md:flex-row">
          {/* LEFT COLUMN — 45% WIDTH (Healthcare Photography) */}
          <div className="relative h-56 w-full shrink-0 bg-soft-mint sm:h-64 md:h-auto md:min-h-[480px] md:w-[45%]">
            <Image
              src={banner.imageUrl}
              alt={banner.imageAlt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 45vw"
              preload
            />
            <div className="absolute inset-x-0 bottom-0 border-t border-border bg-surface p-4 md:p-5">
              <div className="flex items-center gap-2 text-primary">
                <MapPin className="size-4 shrink-0 text-secondary" aria-hidden="true" />
                <span className="font-label text-xs font-semibold tracking-[0.75px]">
                  South Extension I, New Delhi
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN — 55% WIDTH (Clean White Content) */}
          <div className="flex w-full flex-col justify-center gap-5 overflow-y-auto bg-surface p-6 text-left sm:p-8 md:w-[55%] md:p-9">
            <DialogHeader className="items-start space-y-0 text-left">
              {banner.miniHeading.trim() ? (
                <span className="mb-3 inline-block self-start rounded-sm bg-soft-mint px-3 py-1 font-label text-xs leading-4 font-semibold tracking-[0.75px] text-primary uppercase">
                  {banner.miniHeading}
                </span>
              ) : null}

              <DialogTitle className="font-headline text-2xl leading-tight font-bold tracking-[-0.5px] text-balance text-primary sm:text-[32px] sm:leading-[40px] md:text-[30px] md:leading-[46px]">
                {banner.heading}
              </DialogTitle>

              {banner.subDescription.trim() ? (
                <DialogDescription className="mt-3 font-body text-[15px] leading-[24px] text-pretty text-on-surface-muted">
                  {banner.subDescription}
                </DialogDescription>
              ) : (
                <DialogDescription className="sr-only">
                  Promotional popup
                </DialogDescription>
              )}
            </DialogHeader>

            {/* Three Small Trust Points */}
            <ul className="flex flex-col gap-2.5 py-1">
              {TRUST_POINTS.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-2.5 font-label text-xs font-semibold tracking-[0.5px] text-on-surface"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded bg-soft-mint text-secondary">
                    <Icon className="size-3.5" aria-hidden="true" />
                  </span>
                  <span>{label}</span>
                </li>
              ))}
            </ul>

            {/* Primary & Secondary CTAs */}
            <div className="flex items-center gap-3 pt-1">
              {isExternal ? (
                <a
                  href={banner.buttonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => dismiss(false)}
                  className="inline-flex items-center justify-center gap-2 rounded bg-primary px-5 py-3 font-label text-xs leading-4 font-semibold tracking-[0.75px] text-on-primary transition-colors duration-180 ease-out hover:bg-secondary"
                >
                  <span>{banner.buttonLabel}</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  href={banner.buttonUrl}
                  onClick={() => dismiss(false)}
                  className="inline-flex items-center justify-center gap-2 rounded bg-primary px-5 py-3 font-label text-xs leading-4 font-semibold tracking-[0.75px] text-on-primary transition-colors duration-180 ease-out hover:bg-secondary"
                >
                  <span>{banner.buttonLabel}</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
