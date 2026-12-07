"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";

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

    let timer: ReturnType<typeof setTimeout> | undefined;

    const showAfterLoad = () => {
      timer = setTimeout(() => {
        setIsVisible(true);
      }, 300);
    };

    if (document.readyState === "complete") {
      showAfterLoad();
    } else {
      window.addEventListener("load", showAfterLoad, { once: true });
    }

    return () => {
      window.removeEventListener("load", showAfterLoad);
      if (timer) clearTimeout(timer);
    };
  }, [data.active, hasContent]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      setIsDismissed(true);
    }, 500);
  };

  if (!data.active || !hasContent || isDismissed) {
    return null;
  }

  const buttonLabel = data.buttonLabel.trim();
  const buttonUrl = data.buttonUrl.trim();
  const isExternal = /^https?:\/\//i.test(buttonUrl);

  return (
    <aside
      aria-label={data.title || "Announcement"}
      className={`fixed bottom-4 left-4 z-50 w-[calc(100vw-2rem)] max-w-[400px] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:bottom-6 sm:left-6 ${
        isVisible
          ? "translate-x-0 opacity-100"
          : "-translate-x-[120%] opacity-0 pointer-events-none"
      }`}
    >
      <div className="rounded border border-[#d6e8be] bg-[#f8fcf3] p-5 shadow-[0_20px_50px_rgba(16,42,51,0.16)]">
        {/* Top Row: Title + Close X */}
        <div className="flex items-start justify-between gap-3">
          {data.title.trim() ? (
            <h3 className="text-[20px] font-bold leading-snug tracking-tight text-[#18221e]">
              {data.title}
            </h3>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close popup"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#e4f0d3] text-[#6d9d31] transition-colors hover:bg-[#d4e6bc] hover:text-[#4b721c]"
          >
            <X className="size-4 stroke-[2.25]" />
          </button>
        </div>

        {/* Description */}
        {data.description.trim() ? (
          <p className="mt-2.5 whitespace-pre-line text-[14px] leading-relaxed text-[#4b5651]">
            {data.description}
          </p>
        ) : null}

        {/* Highlighted Rich Text Editor Content */}
        {isFilledText(data.bodyHtml) ? (
          <div className="mt-4 rounded border border-[#fef3d6] bg-[#fef3d6] px-4 py-3.5 text-[13.5px] leading-relaxed text-[#1f2924] [&_li_p]:m-0">
            <HtmlBlock html={data.bodyHtml} />
          </div>
        ) : null}

        {/* Bottom Title Line & Optional Button */}
        {data.footerTitle.trim() || (buttonLabel && buttonUrl) ? (
          <div className="mt-4 rounded bg-[#d6e6bd] px-4 py-3">
            {data.footerTitle.trim() ? (
              <p className="text-[13.5px] font-semibold leading-snug text-[#1b2b1e]">
                {data.footerTitle}
              </p>
            ) : null}
            {buttonLabel && buttonUrl ? (
              <div className={data.footerTitle.trim() ? "mt-2.5" : ""}>
                {isExternal ? (
                  <a
                    href={buttonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded bg-[#287F79] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1f6661]"
                  >
                    <span>{buttonLabel}</span>
                    <ArrowRight className="size-3.5" />
                  </a>
                ) : (
                  <Link
                    href={buttonUrl}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#287F79] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1f6661]"
                  >
                    <span>{buttonLabel}</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                )}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </aside>
  );
}
