"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import type { SocialPost } from "@/types/social-posts";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

type SocialPostsSectionProps = {
  posts: SocialPost[];
};

export function SocialPostsSection({ posts }: SocialPostsSectionProps) {
  const [api, setApi] = useState<CarouselApi>();

  useEffect(() => {
    if (!api || posts.length <= 1) return;

    const timer = window.setInterval(() => {
      api.scrollNext();
    }, 4000);

    return () => window.clearInterval(timer);
  }, [api, posts.length]);

  if (posts.length === 0) {
    return null;
  }
  return (
    <section
      className="w-full overflow-hidden bg-warm-cream py-16 lg:py-20"
      aria-label="Social media posts"
    >
      <div className="mx-auto max-w-[1400px] px-6">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              FOLLOW OUR JOURNEY
            </span>
            <h2 className="mt-2 font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
              Stay Connected With Sharma Clinic.
            </h2>
            <p className="mt-3 text-[17px] leading-[28px] text-on-surface-muted">
              Follow our clinic updates, preventive health notes, and department
              highlights on Instagram.
            </p>
          </div>
          <a
            href={posts[0]?.postUrl || "https://www.instagram.com/"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded border border-primary bg-surface px-6 py-3 text-[14px] font-semibold text-primary transition-colors hover:bg-soft-mint"
          >
            <InstagramIcon className="h-4 w-4" />
            <span>Follow Us on Instagram</span>
          </a>
        </div>

        <Carousel
          opts={{ align: "start", loop: posts.length > 3 }}
          setApi={setApi}
          className="w-full"
        >
          <CarouselContent className="-ml-6">
            {posts.map((post) => {
              const isFacebook = post.postType === "facebook";
              const Icon = isFacebook ? FacebookIcon : InstagramIcon;

              return (
                <CarouselItem
                  key={post.id}
                  className="basis-full pl-6 sm:basis-1/2 lg:basis-1/3"
                >
                  <a
                    href={post.postUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
                  >
                    <Image
                      src={post.imageUrl}
                      alt={
                        isFacebook
                          ? "Facebook post thumbnail"
                          : "Instagram post thumbnail"
                      }
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-primary/95 px-4 py-3 text-on-primary">
                      <span className="text-[12px] font-semibold">
                        Clinic Update
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold">
                        <Icon className="h-4 w-4" />
                        View Post
                      </span>
                    </div>
                  </a>
                </CarouselItem>
              );
            })}
          </CarouselContent>
          {posts.length > 3 ? (
            <>
              <CarouselPrevious className="left-2 hidden border-border bg-surface text-primary sm:flex" />
              <CarouselNext className="right-2 hidden border-border bg-surface text-primary sm:flex" />
            </>
          ) : null}
        </Carousel>
      </div>
    </section>
  );
}
