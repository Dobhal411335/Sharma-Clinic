import Image from "next/image";
import Link from "next/link";

import { placeholderImage } from "@/data/site";
import { formatBlogDate } from "@/features/blog/blog.service";
import type { StorefrontBlogCard } from "@/types/blog";

type BlogRelatedSectionProps = {
  items: StorefrontBlogCard[];
};

export function BlogRelatedSection({ items }: BlogRelatedSectionProps) {
  const cards = items.slice(0, 3);
  if (cards.length === 0) {
    return null;
  }

  return (
    <section
      className="w-full border-t border-border bg-soft-mint/60"
      aria-labelledby="blog-related-heading"
    >
      <div className="container-page section-space py-12 sm:py-16 lg:py-20">
        <h2
          id="blog-related-heading"
          className="font-display text-2xl font-bold tracking-tight text-primary sm:text-3xl"
        >
          You might also like
        </h2>

        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {cards.map((entry) => (
            <li key={entry.id}>
              <Link
                href={`/blog/${entry.slug}`}
                className="group block overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-soft-mint">
                  <Image
                    src={
                      entry.imageUrl ||
                      placeholderImage.blogCard
                    }
                    alt={entry.title || entry.name}
                    fill
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
                <div className="p-5 sm:p-6">
                  <p className="font-label text-[11px] font-semibold tracking-[0.75px] text-secondary uppercase">
                    {entry.category || "Blog"}
                  </p>
                  <p className="mt-2 font-title text-base leading-snug font-semibold text-primary transition-colors group-hover:text-secondary sm:text-lg">
                    {entry.title || entry.name}
                  </p>
                  <p className="mt-2 font-body text-xs tracking-wide text-on-surface-muted uppercase">
                    {formatBlogDate(entry.publishedAt)}
                    {entry.createdBy ? ` · ${entry.createdBy}` : ""}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
