import { describe, expect, it } from "vitest";

import { mapHeroBannerConfigToStorefront } from "@/features/hero-banner/hero-banner.service";
import type { HeroBannerConfig } from "@/types/hero-banner";

describe("mapHeroBannerConfigToStorefront", () => {
  it("maps active full-width image slides and upgrades Cloudinary http URLs", () => {
    const config: HeroBannerConfig = {
      siteCode: "IN",
      slides: [
        {
          id: "1",
          layoutType: "FULL_WIDTH",
          order: 0,
          active: true,
          mobileImageUrl: "http://res.cloudinary.com/demo/m.jpg",
          mobileImagePublicId: "hero/m",
          desktopImageUrl: "https://res.cloudinary.com/demo/d.jpg",
          desktopImagePublicId: "hero/d",
          miniHeading: "",
          mainHeading: "",
          description: "",
          buttonLabel: "",
          buttonUrl: "/shop",
          button2Label: "",
          button2Url: "",
          leftImageUrl: "",
          leftImagePublicId: "",
          rightImageUrl: "",
          rightImagePublicId: "",
          secondaryHeading: "",
          secondaryDescription: "",
          callNumber: "",
          gridImages: [],
        },
        {
          id: "2",
          layoutType: "SPLIT_DUAL",
          order: 1,
          active: false,
          mobileImageUrl: "",
          mobileImagePublicId: "",
          desktopImageUrl: "",
          desktopImagePublicId: "",
          miniHeading: "",
          mainHeading: "Hidden",
          description: "",
          buttonLabel: "Hidden",
          buttonUrl: "/x",
          button2Label: "Hidden 2",
          button2Url: "/y",
          leftImageUrl: "https://cdn.example.com/left.jpg",
          leftImagePublicId: "hero/left",
          rightImageUrl: "https://cdn.example.com/right.jpg",
          rightImagePublicId: "hero/right",
          secondaryHeading: "",
          secondaryDescription: "",
          callNumber: "",
          gridImages: [],
        },
      ],
    };

    const slides = mapHeroBannerConfigToStorefront(config);
    expect(slides).toHaveLength(1);
    expect(slides[0]!.mobileImageUrl).toBe("https://res.cloudinary.com/demo/m.jpg");
    expect(slides[0]!.layoutType).toBe("FULL_WIDTH");
    expect(slides[0]!.mainHeading).toBe("");
    expect(slides[0]!.buttonUrl).toBe("/shop");
  });

  it("returns empty array when no active slides exist", () => {
    const slides = mapHeroBannerConfigToStorefront({
      siteCode: "IN",
      slides: [],
    });
    expect(slides).toEqual([]);
  });

  it("sorts active slides by order and maps SPLIT_CAROUSEL", () => {
    const slides = mapHeroBannerConfigToStorefront({
      siteCode: "IN",
      slides: [
        {
          id: "second",
          layoutType: "FULL_WIDTH",
          order: 2,
          active: true,
          mobileImageUrl: "https://cdn.example.com/m2.jpg",
          mobileImagePublicId: "m2",
          desktopImageUrl: "https://cdn.example.com/d2.jpg",
          desktopImagePublicId: "d2",
          miniHeading: "",
          mainHeading: "",
          description: "",
          buttonLabel: "",
          buttonUrl: "",
          button2Label: "",
          button2Url: "",
          leftImageUrl: "",
          leftImagePublicId: "",
          rightImageUrl: "",
          rightImagePublicId: "",
          gridImages: [],
        },
        {
          id: "first",
          layoutType: "SPLIT_CAROUSEL",
          order: 1,
          active: true,
          mobileImageUrl: "",
          mobileImagePublicId: "",
          desktopImageUrl: "",
          desktopImagePublicId: "",
          miniHeading: "SHARMA CLINIC",
          mainHeading: "Your Health Deserves Expert Care",
          description: "Comprehensive care.",
          buttonLabel: "Book an Appointment",
          buttonUrl: "/doctors",
          button2Label: "Explore Services",
          button2Url: "/#specialities",
          leftImageUrl: "",
          leftImagePublicId: "",
          rightImageUrl: "",
          rightImagePublicId: "",
          gridImages: [
            {
              id: "g1",
              imageUrl: "https://cdn.example.com/1.jpg",
              imagePublicId: "1",
              alt: "Clinic consultation",
              clickUrl: "",
              order: 0,
            },
          ],
        },
      ],
    });

    expect(slides.map((s) => s.id)).toEqual(["first", "second"]);
    expect(slides[0]!.layoutType).toBe("SPLIT_CAROUSEL");
    expect(slides[0]!.gridImages).toHaveLength(1);
  });
});
