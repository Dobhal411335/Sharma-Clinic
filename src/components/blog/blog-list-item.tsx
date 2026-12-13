import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { placeholderImage } from "@/data/site";
import type { StorefrontBlog } from "@/types/blog";

type BlogListItemProps = {
  post: StorefrontBlog;
};

function excerptFromHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
}

function estimateReadMinutes(html: string): number {
  const words = html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function BlogListItem({ post }: BlogListItemProps) {
  const excerpt = excerptFromHtml(post.description);
  const imageSrc =
    post.imageUrl || placeholderImage.blogCard;
  const readMinutes = estimateReadMinutes(post.description || post.title);

  return (
    <article className="group overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="grid md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)]">
        <Link
          href={`/blog/${post.slug}`}
          className="relative block aspect-[4/3] overflow-hidden bg-soft-mint md:aspect-auto md:min-h-[260px]"
        >
          <Image
            src={imageSrc}
            alt={post.title}
            fill
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, 40vw"
          />
        </Link>

        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-9">
          <div className="flex items-center justify-between gap-3 font-label text-[11px] font-semibold tracking-[0.75px] text-secondary uppercase">
            <span>{post.category || "Blog"}</span>
            <span>{readMinutes} min read</span>
          </div>

          <h2 className="mt-4 font-title text-2xl font-semibold tracking-tight text-primary sm:text-[1.75rem] sm:leading-tight">
            <Link
              href={`/blog/${post.slug}`}
              className="transition-colors hover:text-secondary focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
            >
              {post.title}
            </Link>
          </h2>

          {excerpt ? (
            <p className="mt-4 font-body text-sm leading-relaxed text-on-surface-muted sm:text-[15px]">
              {excerpt}
              {excerpt.length >= 180 ? "…" : ""}
            </p>
          ) : null}

          <Link
            href={`/blog/${post.slug}`}
            className="mt-6 inline-flex items-center gap-2 font-label text-sm font-semibold text-primary transition-colors hover:text-secondary focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
          >
            Read the article
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}
