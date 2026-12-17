"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, X } from "lucide-react";

import { HtmlBlock } from "@/features/webpages/utils/html-block";
import { isFilledText } from "@/features/webpages/utils/is-filled-text";
import type { CornerPopupDto } from "@/types/admin/corner-popup";

export function CornerPopup({ data }: { data: CornerPopupDto }) {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const hasContent = Boolean(
    data.title.trim() ||
      data.description.trim() ||
      isFilledText(data.bodyHtml) ||
      data.footerTitle.trim() ||
      (data.buttonLabel.trim() && data.buttonUrl.trim()),
  );

  useEffect(() => {
    if (!data.active || !hasContent) return;

    const SCROLL_THRESHOLD = 320;
    let isLoaded = document.readyState === "complete";
    let timer: ReturnType<typeof setTimeout> | undefined;
    let hasShown = false;

    const tryShow = () => {
      if (hasShown || !isLoaded || window.scrollY < SCROLL_THRESHOLD) return;
      hasShown = true;
      window.removeEventListener("scroll", onScroll);
      timer = setTimeout(() => {
        setIsVisible(true);
      }, 150);
    };

    const onScroll = () => {
      tryShow();
    };

    const onLoad = () => {
      isLoaded = true;
      tryShow();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    if (isLoaded) {
      tryShow();
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("load", onLoad);
      if (timer) clearTimeout(timer);
    };
  }, [data.active, hasContent]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      setIsDismissed(true);
    }, 200);
  };

  const handleReopen = () => {
    setIsDismissed(false);
    requestAnimationFrame(() => {
      setIsVisible(true);
    });
  };

  if (!data.active || !hasContent) {
    return null;
  }

  const buttonLabel = data.buttonLabel.trim();
  const buttonUrl = data.buttonUrl.trim();
  const isExternal = /^https?:\/\//i.test(buttonUrl);

  if (isDismissed) {
    return (
      <button
        type="button"
        onClick={handleReopen}
        aria-label="Open clinic hours"
        className="fixed w-fit right-5 bottom-10 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-4 py-2.5 font-label text-xs font-semibold tracking-wide text-on-primary shadow-lg transition-colors hover:bg-secondary sm:left-1 sm:bottom-6"
      >
        <Clock className="size-4" aria-hidden="true" />
        <span>Clinic Hours</span>
      </button>
    );
  }

  return (
    <aside
      role="complementary"
      aria-label={data.title || "Clinic Opening Hours"}
      className={`fixed left-5 bottom-10 z-50 w-[calc(100vw-2rem)] max-w-[360px] transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] sm:left-6 sm:bottom-6 ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-xl">
        <div className="flex flex-col gap-4 p-5">
          {/* Top Header + Close */}
          <div className="flex items-start justify-between gap-3">
            {data.title.trim() ? (
              <h3 className="font-title text-[20px] leading-[28px] font-semibold text-primary">
                {data.title}
              </h3>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close clinic hours widget"
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded border border-border bg-warm-cream text-on-surface transition-colors hover:bg-soft-mint hover:text-primary"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          {/* Description */}
          {data.description.trim() ? (
            <p className="whitespace-pre-line font-body text-[13px] leading-[20px] text-on-surface-muted">
              {data.description}
            </p>
          ) : null}

          {/* Highlighted Rich Text Editor Content (Soft Mint Card) */}
          {isFilledText(data.bodyHtml) ? (
            <div className="">
              <HtmlBlock html={data.bodyHtml} />
            </div>
          ) : null}

          {/* Bottom Title Line & CTA */}
          {data.footerTitle.trim() || (buttonLabel && buttonUrl) ? (
            <div className="flex flex-col gap-2.5 pt-0.5">
              {data.footerTitle.trim() ? (
                <p className="text-center font-body text-[13px] leading-[20px] text-on-surface-muted">
                  {data.footerTitle}
                </p>
              ) : null}
              {buttonLabel && buttonUrl ? (
                isExternal ? (
                  <a
                    href={buttonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded bg-primary px-5 py-3 font-label text-[14px] leading-[20px] font-semibold text-on-primary transition-colors duration-180 ease-out hover:bg-secondary"
                  >
                    <span>{buttonLabel}</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={buttonUrl}
                    className="inline-flex w-full items-center justify-center gap-2 rounded bg-primary px-5 py-3 font-label text-[14px] leading-[20px] font-semibold text-on-primary transition-colors duration-180 ease-out hover:bg-secondary"
                  >
                    <span>{buttonLabel}</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                )
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
