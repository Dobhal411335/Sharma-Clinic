"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";

import { ShareButton } from "@/components/shared/share-button";
import { placeholderImage } from "@/data/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { ShareContentInput } from "@/lib/share-text";
import type { StorefrontBlogCard, StorefrontBlogCategory } from "@/types/blog";

type BlogSidebarProps = {
  categories: StorefrontBlogCategory[];
  recent: StorefrontBlogCard[];
  activeCategory?: string;
  searchQuery?: string;
  /** When set, enables Web Share / copy with title + SEO text. */
  share?: ShareContentInput;
};

function padCount(count: number): string {
  return String(count).padStart(2, "0");
}

export function BlogSidebar({
  categories,
  recent,
  activeCategory,
  searchQuery = "",
  share,
}: BlogSidebarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(searchQuery);

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (activeCategory) params.set("category", activeCategory);
    const trimmed = query.trim();
    if (trimmed) params.set("q", trimmed);
    const qs = params.toString();
    router.push(qs ? `/blog?${qs}` : "/blog");
  }

  return (
    <aside className="space-y-5">
      <div className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-7">
        <h2 className="font-title text-xl font-semibold tracking-tight text-primary">Search insights</h2>
        <form onSubmit={onSearch} className="mt-5 flex items-stretch gap-2">
          <Input
            type="search"
            name="q"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search articles"
            aria-label="Search articles"
            className="h-12 rounded border-border bg-warm-cream text-on-surface placeholder:text-on-surface-muted focus-visible:border-secondary focus-visible:ring-secondary/25"
          />
          <Button
            type="submit"
            size="icon"
            className="size-12 shrink-0 rounded bg-primary text-on-primary transition-colors hover:bg-secondary"
            aria-label="Search"
          >
            <Search className="size-4" aria-hidden />
          </Button>
        </form>
      </div>

      <div className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-7">
        <h2 className="font-title text-xl font-semibold tracking-tight text-primary">Categories</h2>
        <ul className="mt-5 divide-y divide-border">
          <li>
            <Link
              href={searchQuery ? `/blog?q=${encodeURIComponent(searchQuery)}` : "/blog"}
              className={cn(
                "flex items-center justify-between gap-3 py-3.5 font-body text-sm transition-colors hover:text-secondary",
                !activeCategory ? "font-semibold text-primary" : "text-on-surface-muted",
              )}
            >
              <span>All</span>
            </Link>
          </li>
          {categories.length === 0 ? (
            <li className="py-3.5 font-body text-sm text-on-surface-muted">No categories yet.</li>
          ) : (
            categories.map((category) => {
              const isActive =
                activeCategory?.toLowerCase() === category.name.toLowerCase();
              const href = `/blog?category=${encodeURIComponent(category.name)}${
                searchQuery ? `&q=${encodeURIComponent(searchQuery)}` : ""
              }`;
              return (
                <li key={category.name}>
                  <Link
                    href={href}
                    className={cn(
                      "flex items-center justify-between gap-3 py-3.5 font-body text-sm transition-colors hover:text-secondary",
                      isActive ? "font-semibold text-primary" : "text-on-surface-muted",
                    )}
                  >
                    <span>{category.name}</span>
                    <span className="font-semibold text-secondary">{padCount(category.count)}</span>
                  </Link>
                </li>
              );
            })
          )}
        </ul>
      </div>

      <div className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-7">
        <h2 className="font-title text-xl font-semibold tracking-tight text-primary">
          Recent perspectives
        </h2>
        {recent.length === 0 ? (
          <p className="mt-5 font-body text-sm text-on-surface-muted">No recent articles.</p>
        ) : (
          <ul className="mt-5 space-y-5">
            {recent.map((post) => {
              const imageSrc =
                post.imageUrl || placeholderImage.blogThumb;
              return (
                <li key={post.id}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group flex items-start gap-3 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
                  >
                    <span className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-border bg-soft-mint">
                      <Image
                        src={imageSrc}
                        alt=""
                        fill
                        className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                        sizes="64px"
                      />
                    </span>
                    <span className="min-w-0 pt-0.5">
                      <span className="block font-label text-[11px] font-semibold tracking-[0.75px] text-secondary uppercase">
                        {post.category || "Blog"}
                      </span>
                      <span className="mt-1.5 line-clamp-2 block font-title text-sm leading-snug font-semibold text-primary transition-colors group-hover:text-secondary">
                        {post.title}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {share ? (
        <div className="rounded-xl border border-border bg-surface px-6 py-4 shadow-sm">
          <ShareButton
            share={share}
            label={`Share ${share.title}`}
            variant="labeled"
            className="text-primary hover:text-secondary"
          />
        </div>
      ) : null}
    </aside>
  );
}
