export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  category: string;
  date: string;
  author: string;
  commentsLabel: string;
  image: string;
  alt: string;
};

export const blogCategories = [
  "Education",
  "Wellness tips",
  "Brand",
  "Healthy living",
  "Routines",
] as const;

export const blogPosts: BlogPost[] = [

];

export function getAllBlogSlugs() {
  return blogPosts.map((post) => post.slug);
}

export function getBlogPostBySlug(slug: string) {
  return blogPosts.find((post) => post.slug === slug) ?? null;
}

export function getRecentBlogPosts(limit = 3) {
  return blogPosts.slice(0, limit);
}
