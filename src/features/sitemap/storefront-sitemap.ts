import { cache } from "react";

import { exampleOrigin } from "@/data/site";
import { getBlogs } from "@/features/blog/blog.service";
import { getCompanyBasicInfo } from "@/features/company-basic-info/company-basic-info.service";

export type SitemapLink = {
  label: string;
  href: string;
};

export type SitemapGroup = {
  title: string;
  links: SitemapLink[];
};

export type SitemapEntry = {
  url: string;
  changeFrequency: "weekly" | "monthly";
  priority: number;
};

export type SitemapSources = {
  blogs: Array<{ title: string; slug: string }>;
  pages: Array<{ title: string; slug: string }>;
  doctors?: Array<{ displayName: string; slug: string }>;
};

/** Slugs already served by a dedicated public route, plus private areas. */
const RESERVED_PAGE_SLUGS = new Set([
  "about",
  "account",
  "admin",
  "api",
  "become-vendor",
  "blog",
  "careers",
  "cart",
  "category",
  "checkout",
  "contact",
  "doctors",
  "faq",
  "products",
  "sitemap",
  "testimonials",
  "unsubscribe",
  "vendor",
  "wishlist",
]);

type ApiSuccess<T> = {
  success: true;
  data: T;
};

function apiBaseUrl(): string {
  const value = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!value) return "";
  return value.replace(/\/$/, "");
}

function byLabel(left: SitemapLink, right: SitemapLink): number {
  return left.label.localeCompare(right.label, undefined, { sensitivity: "base" });
}

function pathFor(slug: string): string {
  return `/${encodeURIComponent(slug.trim())}`;
}

function pageLabel(title: string, titleLine: string, slug: string): string {
  const raw = (title || titleLine || slug).trim();
  const beforePipe = raw.split("|")[0]?.trim() || raw;
  return beforePipe.length > 90 ? `${beforePipe.slice(0, 87).trim()}…` : beforePipe;
}

export function storefrontOrigin(domainName: string | null | undefined): string {
  const value = String(domainName || "").trim();
  if (!value) return exampleOrigin;
  if (/^https?:\/\//i.test(value)) return value.replace(/\/$/, "");
  return `https://${value.replace(/\/$/, "")}`;
}

export function buildSitemapGroups(sources: SitemapSources): SitemapGroup[] {
  const seen = new Set<string>();
  const take = (links: SitemapLink[]): SitemapLink[] => {
    const next: SitemapLink[] = [];
    for (const link of links) {
      const href = link.href.trim();
      const label = link.label.trim();
      if (!href || !label || seen.has(href)) continue;
      seen.add(href);
      next.push({ label, href });
    }
    return next;
  };

  const posts = sources.blogs
    .filter((item) => item.title.trim() && item.slug.trim())
    .map((item) => ({
      label: item.title.trim(),
      href: `/blog/${encodeURIComponent(item.slug.trim())}`,
    }))
    .sort(byLabel);

  const pages = sources.pages
    .filter((item) => {
      const slug = item.slug.trim().toLowerCase();
      return item.title.trim() && slug && !RESERVED_PAGE_SLUGS.has(slug);
    })
    .map((item) => ({
      label: item.title.trim(),
      href: pathFor(item.slug),
    }))
    .sort(byLabel);

  const aboutPage = pages.find(
    (p) =>
      p.href.toLowerCase().includes("about") ||
      p.label.toLowerCase().includes("about"),
  );
  const contactPage = pages.find(
    (p) =>
      p.href.toLowerCase().includes("contact") ||
      p.label.toLowerCase().includes("contact"),
  );

  const companyLinks: SitemapLink[] = [
    { label: "Home", href: "/" },
    aboutPage
      ? { label: aboutPage.label, href: aboutPage.href }
      : { label: "About", href: "/about" },
    { label: "Doctors", href: "/doctors" },
    { label: "Careers", href: "/careers" },
  ];

  const supportLinks: SitemapLink[] = [
    contactPage
      ? { label: contactPage.label, href: contactPage.href }
      : { label: "Contact", href: "/contact" },
    { label: "FAQ", href: "/faq" },
  ];

  const groups: SitemapGroup[] = [
    { title: "Company", links: take(companyLinks) },
    {
      title: "Blogs",
      links: take([
        { label: "Blog", href: "/blog" },
        ...posts,
        { label: "Testimonials", href: "/testimonials" },
      ]),
    },
  ];

  const pageLinks = take(pages);
  if (pageLinks.length > 0) {
    groups.push({ title: "Pages", links: pageLinks });
  }

  const doctorLinks = take(
    (sources.doctors ?? [])
      .filter((item) => item.displayName.trim() && item.slug.trim())
      .map((item) => ({
        label: item.displayName.trim(),
        href: `/doctors/${encodeURIComponent(item.slug.trim())}`,
      }))
      .sort(byLabel),
  );
  if (doctorLinks.length > 0) {
    groups.push({ title: "Doctors", links: doctorLinks });
  }

  groups.push({ title: "Support", links: take(supportLinks) });
  return groups;
}

export function toSitemapEntries(origin: string, groups: SitemapGroup[]): SitemapEntry[] {
  const base = origin.replace(/\/$/, "");
  const hrefs = new Set<string>();
  for (const group of groups) {
    for (const link of group.links) hrefs.add(link.href);
  }
  hrefs.add("/sitemap");

  return [...hrefs].map((href) => ({
    url: `${base}${href === "/" ? "" : href}`,
    changeFrequency: href === "/" || href === "/blog" || href.startsWith("/blog/") ? "weekly" : "monthly",
    priority:
      href === "/"
        ? 1
        : href === "/blog" || href === "/doctors"
          ? 0.8
          : href.startsWith("/blog/")
            ? 0.6
            : 0.5,
  }));
}

async function getPrismaClient() {
  const { prisma } = await import("@/lib/db/prisma");
  return prisma;
}

async function loadBlogs(): Promise<Array<{ title: string; slug: string }>> {
  const prisma = await getPrismaClient();
  const dbRows = await prisma.blogPost.findMany({
    where: { status: "PUBLISHED" },
    select: { title: true, slug: true },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });

  if (dbRows.length > 0) {
    return dbRows
      .filter((row) => row.slug.trim() && row.title.trim())
      .map((row) => ({ title: row.title.trim(), slug: row.slug.trim() }));
  }

  const { blogs } = await getBlogs();
  return blogs
    .filter((row) => row.slug.trim() && (row.title.trim() || row.name.trim()))
    .map((row) => ({
      title: (row.title || row.name).trim(),
      slug: row.slug.trim(),
    }));
}

async function loadPages(): Promise<Array<{ title: string; slug: string }>> {
  const prisma = await getPrismaClient();
  const rows = await prisma.webpage.findMany({
    where: { active: true },
    select: { title: true, titleLine: true, slug: true },
    orderBy: { title: "asc" },
  });

  return rows
    .filter((row) => row.slug.trim())
    .map((row) => ({
      title: pageLabel(row.title, row.titleLine, row.slug),
      slug: row.slug.trim(),
    }));
}

async function loadDoctors(): Promise<Array<{ displayName: string; slug: string }>> {
  const prisma = await getPrismaClient();
  const rows = await prisma.doctor.findMany({
    where: { isActive: true },
    select: { displayName: true, slug: true },
    orderBy: { displayName: "asc" },
  });

  return rows
    .filter((row) => row.slug.trim() && row.displayName.trim())
    .map((row) => ({
      displayName: row.displayName.trim(),
      slug: row.slug.trim(),
    }));
}

export const getSitemapGroups = cache(async (): Promise<SitemapGroup[]> => {
  const [blogs, pages, doctors] = await Promise.all([
    loadBlogs().catch(() => []),
    loadPages().catch(() => []),
    loadDoctors().catch(() => []),
  ]);

  return buildSitemapGroups({ blogs, pages, doctors });
});

export const getStorefrontOrigin = cache(async (): Promise<string> => {
  const company = await getCompanyBasicInfo();
  return storefrontOrigin(company.companyDomainName);
});
