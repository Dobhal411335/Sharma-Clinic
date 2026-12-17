import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { formatBlogDate, getLandingBlogs } from "@/features/blog/blog.service";
import type { LandingPost } from "@/data/landing";
import { exampleAuthor, placeholderImage } from "@/data/site";

function toLandingPost(blog: {
  id: string;
  slug: string;
  title: string;
  category: string;
  badgeText?: string;
  publishedAt: string;
  createdBy: string;
  imageUrl: string;
  description?: string;
}): LandingPost {
  const excerpt =
    blog.description
      ?.replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140) || "";

  return {
    id: blog.id,
    title: blog.title,
    excerpt,
    category: blog.category,
    badgeText: blog.badgeText?.trim() || undefined,
    date: formatBlogDate(blog.publishedAt),
    author: blog.createdBy || exampleAuthor,
    image: blog.imageUrl || placeholderImage.blogCard,
    alt: blog.title,
    href: `/blog/${blog.slug}`,
  };
}

function InsightArticleCard({ post }: { post: LandingPost }) {
  return (
    <article className="flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div>
        <Link href={post.href} className="relative block h-48 w-full overflow-hidden bg-soft-mint">
          <Image
            src={post.image}
            alt={post.alt}
            fill
            className="object-cover transition-transform duration-300 hover:scale-105"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        </Link>
        <div className="flex flex-col gap-2 p-5">
          <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
            {post.category || post.badgeText || "MEDICAL AWARENESS"}
          </span>
          <Link href={post.href} className="hover:text-secondary">
            <h3 className="line-clamp-2 font-display text-[17px] font-semibold leading-6 text-primary">
              {post.title}
            </h3>
          </Link>
          {post.excerpt ? (
            <p className="line-clamp-3 text-[13px] leading-5 text-on-surface-muted">
              {post.excerpt}
            </p>
          ) : null}
        </div>
      </div>

      <div className="px-5 pb-5">
        <Link
          href={post.href}
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary transition-colors hover:text-secondary"
        >
          <span>Read Article</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export async function BlogGrid() {
  const blogs = (await getLandingBlogs(3)).slice(0, 3);

  if (blogs.length === 0) {
    return null;
  }

  const posts = blogs.map(toLandingPost);

  return (
    <section
      id="blog"
      className="bg-surface py-16 lg:py-20"
      aria-labelledby="blog-grid-heading"
    >
      <div className="mx-auto flex max-w-[1290px] flex-col gap-8 px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex max-w-2xl flex-col gap-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              MEDICAL AWARENESS
            </span>
            <h2
              id="blog-grid-heading"
              className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]"
            >
              Health Insights &amp; Wellness Notes.
            </h2>
            <p className="text-[15px] leading-6 text-on-surface-muted">
              Explore useful healthcare information, medical awareness and
              practical guidance for better everyday wellbeing.
            </p>
          </div>
          <Link
            href="/blog"
            className="group inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-lg border border-primary bg-primary px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-secondary hover:bg-secondary hover:shadow-md focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none active:scale-[0.98] sm:self-end"
          >
            <span>View All Articles</span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-white transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {posts.map((post) => (
            <InsightArticleCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
