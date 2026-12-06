import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { OurServiceItem } from "@/types/our-services";

type OurServicesGridProps = {
  items: OurServiceItem[];
};

const ODD_CARD_THEMES = [
  {
    surface: "bg-[#fde39d] border-[#f4d57f]",
    title: "text-[#142230]",
    description: "text-[#142230]/80",
    cta: "text-[#142230]",
  },
  {
    surface: "bg-white border-[#e5edf2]",
    title: "text-[#142230]",
    description: "text-[#4a5b6a]",
    cta: "text-[#142230]",
  },
  {
    surface: "bg-[#c6e2f8] border-[#b4d7f3]",
    title: "text-[#142230]",
    description: "text-[#142230]/80",
    cta: "text-[#142230]",
  },
  {
    surface: "bg-[#120e3c] border-[#120e3c]",
    title: "text-white",
    description: "text-white/80",
    cta: "text-white",
  },
] as const;

export function OurServicesGrid({ items }: OurServicesGridProps) {
  if (items.length === 0) return null;

  return (
    <section
      className="bg-[#f4f8f8] py-14 sm:py-16 lg:py-20"
      aria-label="Our services"
    >
      <div className="container-page">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, index) => {
            const isEven = index % 2 === 0;
            const oddThemeIndex = Math.floor(index / 2) % ODD_CARD_THEMES.length;
            const theme = ODD_CARD_THEMES[oddThemeIndex]!;
            const href = item.buttonUrl?.trim() || "/services";
            const isExternal = /^https?:\/\//i.test(href);

            return (
              <Link
                key={item.id}
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className={[
                  "group relative flex min-h-[16.5rem] flex-col justify-between overflow-hidden rounded-[1.5rem] border p-6 shadow-[0_6px_22px_rgba(16,29,45,0.05)] transition-transform duration-300 ease-out hover:-translate-y-0.5 sm:min-h-[17.5rem] sm:p-7",
                  isEven ? "border-transparent bg-[#142230]" : theme.surface,
                ].join(" ")}
              >
                {item.imageUrl ? (
                  <div
                    className={[
                      "pointer-events-none absolute inset-0 transition-opacity duration-300 ease-out",
                      isEven ? "opacity-100" : "opacity-0 group-hover:opacity-100",
                    ].join(" ")}
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/80" />
                  </div>
                ) : null}

                <div className="relative z-10">
                  <h3
                    className={[
                      "font-serif text-xl leading-[1.2] font-bold tracking-[-0.015em] transition-colors duration-300 sm:text-[1.35rem]",
                      isEven ? "text-white" : `${theme.title} group-hover:text-white`,
                    ].join(" ")}
                  >
                    {item.title}
                  </h3>
                  {item.description ? (
                    <p
                      className={[
                        "mt-2.5 line-clamp-3 text-sm leading-relaxed transition-colors duration-300",
                        isEven
                          ? "text-white/85"
                          : `${theme.description} group-hover:text-white/85`,
                      ].join(" ")}
                    >
                      {item.description}
                    </p>
                  ) : null}
                </div>

                <div
                  className={[
                    "relative z-10 mt-6 flex items-center justify-between text-md font-semibold transition-colors duration-300",
                    isEven ? "text-white" : `${theme.cta} group-hover:text-white`,
                  ].join(" ")}
                >
                  <span>Read More</span>
                  <ArrowRight className="size-6 transition-transform duration-200 ease-out group-hover:-rotate-[45deg]" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
