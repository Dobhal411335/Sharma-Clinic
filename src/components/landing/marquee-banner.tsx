import Link from "next/link";

import type { MarqueeBannerItem } from "@/types/marquee-banner";

type MarqueeBannerProps = {
  items: MarqueeBannerItem[];
};

export function MarqueeBanner({ items }: MarqueeBannerProps) {
  if (items.length === 0) return null;

  const sequence = [...items, ...items, ...items];

  return (
    <section
      aria-label="Store announcements"
      className="overflow-hidden border-y border-border bg-soft-mint py-6 text-primary"
    >
      <div className="animate-marquee flex w-max gap-8 whitespace-nowrap hover:[animation-play-state:paused]">
        {sequence.map((item, index) => {
          const href = item.url?.trim();
          const isExternal = Boolean(href && /^https?:\/\//i.test(href));

          return (
            <span
              key={`${item.id}-${index}`}
              className="inline-flex items-center gap-8 text-xl font-medium tracking-wide"
            >
              {href ? (
                <Link
                  href={href}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  className="underline-offset-4 transition-colors hover:text-primary hover:underline"
                >
                  {item.name}
                </Link>
              ) : (
                <span className="underline-offset-4 hover:underline">
                  {item.name}
                </span>
              )}
              <span aria-hidden className="text-2xl font-bold text-primary">
                ·
              </span>
            </span>
          );
        })}
      </div>
    </section>
  );
}
