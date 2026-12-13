import Link from "next/link";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { SitemapGroup } from "@/features/sitemap/storefront-sitemap";

type SitemapPageViewProps = {
  groups: SitemapGroup[];
};

export function SitemapPageView({ groups }: SitemapPageViewProps) {
  return (
    <section className="bg-warm-cream" aria-labelledby="sitemap-heading">
      <div className="container-page section-space py-12 sm:py-16 lg:py-20">
        <nav className="mb-8 font-body text-sm text-on-surface-muted" aria-label="Breadcrumb">
          <Link href="/" className="transition-colors hover:text-primary">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-primary">Sitemap</span>
        </nav>

        <div className="max-w-2xl">
          <span className="inline-block rounded-sm bg-soft-mint px-3 py-1 font-label text-xs font-semibold tracking-[0.75px] text-primary uppercase">
            Explore
          </span>
          <h1
            id="sitemap-heading"
            className="mt-4 font-display text-4xl leading-[1.05] font-bold tracking-tight text-primary sm:text-5xl"
          >
            Sitemap
          </h1>
          <div className="mt-5 h-1 w-20 rounded bg-primary" />
          <p className="mt-5 font-body text-base leading-relaxed text-on-surface-muted">
            Public pages for the clinic, including doctors, articles, and clinic information.
          </p>
          <Button
            className="mt-6 rounded bg-primary px-6 py-5 font-label text-sm font-semibold text-on-primary transition-colors duration-200 hover:bg-secondary"
            asChild
          >
            <a href="/sitemap.xml" download="sitemap.xml">
              <Download aria-hidden />
              Download sitemap.xml
            </a>
          </Button>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {groups.map((group) => (
            <section
              key={group.title}
              aria-labelledby={`sitemap-${group.title}`}
              className="rounded-xl border border-border bg-surface p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-7"
            >
              <h2
                id={`sitemap-${group.title}`}
                className="border-b border-border pb-3 font-title text-lg font-semibold text-primary"
              >
                {group.title}
              </h2>
              <ul className="mt-4 columns-1 gap-x-8 sm:columns-2">
                {group.links.map((link) => (
                  <li key={link.href} className="mb-2.5 break-inside-avoid">
                    <Link
                      href={link.href}
                      className="font-body text-sm text-on-surface-muted underline-offset-4 transition-colors hover:text-secondary hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
