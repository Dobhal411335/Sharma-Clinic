import Link from "next/link";
import type { Metadata } from "next";

import { BlogListItem } from "@/components/blog/blog-list-item";
import { BlogSidebar } from "@/components/blog/blog-sidebar";
import { OffersBanner } from "@/components/shared/offers-banner";
import { pageSeo } from "@/data/site";
import { getBlogs, getRecentBlogs } from "@/features/blog/blog.service";

export const metadata: Metadata = {
  title: pageSeo.blog.title,
  description: pageSeo.blog.description,
};

type BlogPageProps = {
  searchParams: Promise<{ category?: string; q?: string }>;
};

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { category, q } = await searchParams;
  const query = q?.trim() ?? "";
  const [{ blogs, categories }, recent] = await Promise.all([
    getBlogs(category),
    getRecentBlogs(4),
  ]);

  const filteredBlogs = query
    ? blogs.filter((post) => {
        const haystack = `${post.title} ${post.category} ${post.description}`
          .replace(/<[^>]+>/g, " ")
          .toLowerCase();
        return haystack.includes(query.toLowerCase());
      })
    : blogs;

  return (
    <>
      <div className="bg-warm-cream">
        <div className="container-page section-space py-12 sm:py-16 lg:py-20">
          <div className="mb-10 max-w-2xl">
            <nav className="font-body text-sm font-medium text-on-surface-muted" aria-label="Breadcrumb">
              <Link
                href="/"
                className="underline decoration-secondary decoration-1 underline-offset-4 transition-colors hover:text-primary"
              >
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="font-medium text-primary">Blog</span>
            </nav>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-primary uppercase sm:text-5xl">
              Blogs
            </h1>
            <div className="mt-3 h-1 w-20 rounded bg-primary" />
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.55fr)] lg:gap-10">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <BlogSidebar
                categories={categories}
                recent={recent}
                activeCategory={category}
                searchQuery={query}
                share={{
                  title: category ? `${category} blogs` : pageSeo.blog.title,
                  text: pageSeo.blog.shareText,
                  url: category
                    ? `/blog?category=${encodeURIComponent(category)}`
                    : "/blog",
                  toastId: "blog.share",
                  errorMessage: "Could not share this page.",
                }}
              />
            </div>

            <div className="space-y-6">
              {filteredBlogs.length === 0 ? (
                <div className="rounded-xl border border-border bg-surface px-8 py-14 text-center shadow-sm">
                  <p className="font-body text-sm text-on-surface-muted">
                    {query
                      ? "No articles match your search."
                      : category
                        ? "No articles in this category yet."
                        : "No articles published yet."}
                  </p>
                </div>
              ) : (
                filteredBlogs.map((post) => <BlogListItem key={post.id} post={post} />)
              )}
            </div>
          </div>
        </div>
      </div>
      <OffersBanner />
    </>
  );
}
