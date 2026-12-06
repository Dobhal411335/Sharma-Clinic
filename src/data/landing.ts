import { exampleCompany } from "@/data/site";

export type LandingProduct = {
  id: string;
  name: string;
  category: string;
  pricePaise: number;
  compareAtPaise?: number;
  image: string;
  alt: string;
  href: string;
};

export type LandingPost = {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  badgeText?: string;
  stats?: Array<{ number: string; name: string; text?: string }>;
  date: string;
  author: string;
  image: string;
  alt: string;
  href: string;
};

export type LandingTestimonial = {
  id: string;
  quote: string;
  name: string;
  location: string;
  avatar: string;
};

export type LandingFaq = {
  id: string;
  question: string;
  answer: string;
};

export type LandingPromo = {
  id: string;
  title: string;
  description: string;
  href: string;
  tone: "warm" | "secondary" | "surface";
  image: string;
  alt: string;
};

export type GalleryItem = {
  id: string;
  image: string;
  alt: string;
  featured?: boolean;
};

export const announcement = "Complimentary shipping on orders over ₹999";

export const navLinks = [
  { label: "About", href: "/about" },
  { label: "Doctors", href: "/doctors" },
  { label: "Blog", href: "/blog" },
  { label: "FAQs", href: "/faq" },
  { label: "Contact", href: "/contact" },
] as const;

export const trustItems = [
  {
    title: "Free shipping over ₹999",
    description: "Standard delivery on eligible domestic orders.",
  },
] as const;

export const trustIcons = [
  { title: "Secure checkout", icon: "shield" as const },
  { title: "Easy returns", icon: "package" as const },
  { title: "Supportive care pack", icon: "gift" as const },
  { title: "Verified payments", icon: "badge" as const },
];

export type HeroBanner = {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  alt: string;
  href: string;
  ctaLabel?: string;
};

/** Backend/CMS hero banners. Empty until the API is wired. */
export const heroBanners: HeroBanner[] = [];

export const hero = {
  eyebrow: "Clinical calm for everyday skin",
  title: "Clinical care, clearly presented",
  body: "Thoughtfully formulated skincare and biomedical essentials for the Indian storefront — clear information, calm design, and products you can evaluate with confidence.",
  primaryCta: { label: "Meet our doctors", href: "/doctors" },
  secondaryCta: { label: "About the clinic", href: "/about" },
  leftImage: {
    src: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=900&q=80",
    alt: "Skincare bottle on a clean vanity surface",
  },
  rightImage: {
    src: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80",
    alt: "Person applying a skincare product",
  },
};

/** Shown only when `heroBanners` (or API banners) is empty. */
export const heroAssociateFallback = {
  title: "our associate brand",
  body: "We bridge quality and creativity to bring modern solutions directly to our community.",
  cta: { label: "Explore More", href: "/about" },
  partners: [
    { id: "a1", name: "Care Lab", mark: "CL" },
    { id: "a2", name: "Pure Form", mark: "PF" },
    { id: "a3", name: "Derm Craft", mark: "DC" },
    { id: "a4", name: "Bio Nest", mark: "BN" },
  ],
};

export const specials = {
  label: "Featured offers",
  title: "Curated selections worth a closer look",
  subtitle: "Explore seasonal highlights while stocks last. Offers update as inventory changes.",
  cta: { label: "View doctors", href: "/doctors" },
};

export const about = {
  label: "About us",
  title: "Science-led care with a calm, premium finish",
  body: "We focus on clear presentation and carefully reviewed information. We share only details that have been checked for accuracy — never invented medical claims.",
  cta: { label: "Read more about us", href: "/about" },
  image: {
    src: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=1000&q=80",
    alt: "Close-up of skincare application on hands",
  },
};

export const products: LandingProduct[] = [
  {
    id: "p1",
    name: "Daily Barrier Serum",
    category: "Serums",
    pricePaise: 149900,
    compareAtPaise: 179900,
    image:
      "https://images.unsplash.com/photo-1620916297397-a4a33220b72c?auto=format&fit=crop&w=800&q=80",
    alt: "Dropper bottle of facial serum",
    href: "/doctors",
  },
];

export const featuredProduct = products[0];

export const recentProducts = products.slice(1, 5);
export const bestsellerProducts = products.slice(4, 8);

export const posts: LandingPost[] = [
  {
    id: "b1",
    title: "How to read an ingredients list with clarity",
    excerpt:
      "A practical guide to scanning labels without jargon overload — focused on transparency, not medical advice.",
    category: "Education",
    date: "15 May 2026",
    author: "Editorial team",
    image:
      "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=800&q=80",
    alt: "Skincare products arranged for reading labels",
    href: "/blog/reading-ingredients",
  },
];

export const promos: LandingPromo[] = [
  {
    id: "pr1",
    title: "Barrier essentials",
    description: "Serums and creams selected for everyday comfort.",
    href: "/doctors",
    tone: "warm",
    image:
      "https://images.unsplash.com/photo-1620916297397-a4a33220b72c?auto=format&fit=crop&w=600&q=80",
    alt: "Serum bottle for barrier essentials",
  },
];

export const testimonials: LandingTestimonial[] = [
  {
    id: "t1",
    quote:
      "Checkout felt clear and the product pages listed pack size up front — exactly what I wanted.",
    name: "Ananya R.",
    location: "Bengaluru",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
  },
];

export const featureBenefits = [
  { title: "Free shipping" },
  { title: "Secure payments" },
  { title: "Clear policies" },
  { title: "Account ready" },
];

export const galleryItems: GalleryItem[] = [
  {
    id: "g1",
    image:
      "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=600&q=80",
    alt: "Skincare lifestyle still life",
  },
];

export const galleryFeaturedProduct = {
  name: "Hydra Soft Cream & Serum Set",
  priceLabel: "From ₹1,999",
  href: "/doctors",
  image:
    "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=200&q=80",
  alt: "Hydra Soft Cream jar",
};

export const faqs: LandingFaq[] = [
  {
    id: "f1",
    question: "What are your business hours?",
    answer:
      "Customer support is available Monday to Saturday, 10:00–18:00 IST. Order processing times are listed on product and checkout pages when live.",
  },
];

export const marqueeItems = [
  "Free shipping available",
  "Join our community",
  "Explore new arrivals",
  "Visit the clinic today",
  "Secure payments",
];

export const footer = {
  brand: exampleCompany.name,
  thankYou: "Thank you for visiting",
  description:
    "A calm clinic website for appointments, doctors, and patient information.",
  contact: [
    { label: exampleCompany.address, icon: "map" as const },
    { label: exampleCompany.phone, icon: "phone" as const },
    { label: exampleCompany.email, icon: "mail" as const },
    { label: exampleCompany.hours, icon: "clock" as const },
  ],
  columns: [
    {
      title: "Clinic",
      links: [
        { label: "Doctors", href: "/doctors" },
        { label: "Careers", href: "/careers" },
        { label: "Testimonials", href: "/testimonials" },
        { label: "Sitemap", href: "/sitemap" },
      ],
    },
    {
      title: "Our policies",
      links: [
        { label: "Terms", href: "/terms" },
        { label: "Privacy", href: "/privacy" },
      ],
    },
    {
      title: "Visit",
      links: [
        { label: "FAQs", href: "/faq" },
        { label: "Blog", href: "/blog" },
        { label: "About", href: "/about" },
        { label: "Contact", href: "/contact" },
      ],
    },
  ],
};

export const blogIntro = {
  title: "Crafting clarity in every formula, every day",
  body: "Educational notes and brand updates — written to inform, not to diagnose or promise outcomes.",
};

export const insightsIntro = {
  title: "Health insights & wellness notes",
  subtitle: "Short reads on routines, labels, and store updates.",
};

export const insightsQaIntro = {
  title: "Questions & clarity",
  subtitle:
    "Straightforward answers about visits, services, and clinic information.",
};
