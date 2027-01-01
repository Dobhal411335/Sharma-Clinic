import { AboutClinicSection } from "@/components/landing/about-clinic-section";
import { AboutSplit } from "@/components/landing/about-split";
import { BookAppointmentSection } from "@/components/landing/book-appointment-section";
import { OurServices } from "@/components/landing/our-services";
import { OurServicesGrid } from "@/components/landing/our-services-grid";
import { BlogGrid } from "@/components/landing/blog-grid";
import { ClinicGallerySection } from "@/components/landing/clinic-gallery-section";
import { ContactLocationSection } from "@/components/landing/contact-location-section";
import { CookieConsentBanner } from "@/components/landing/cookie-consent-banner";
import { CornerPopup } from "@/components/landing/corner-popup";
import { FaqSection } from "@/components/landing/faq-section";
import { FeaturedServicesSection } from "@/components/landing/featured-services-section";
import { HeroSection } from "@/components/landing/hero-section";
import { HowWeWorkSection } from "@/components/landing/how-we-work-section";
import { MarqueeBanner } from "@/components/landing/marquee-banner";
import { MonthlyAvailabilitySection } from "@/components/landing/monthly-availability-section";
import { CollectionBannerSection } from "@/components/landing/collection-banner-section";
import { ClinicalConfidenceSection } from "@/components/landing/clinical-confidence-section";
import { OurDoctorsSection } from "@/components/landing/our-doctors-section";
import { PromoBannerRow } from "@/components/landing/promo-banner-row";
import { SocialPostsSection } from "@/components/landing/social-posts-section";
import { SpecialsHeader } from "@/components/landing/specials-header";
import { StyleGallery } from "@/components/landing/style-gallery";
import { TestimonialsGrid } from "@/components/landing/testimonials-grid";
import { TrustmaryReviewsWidget } from "@/components/landing/trustmary-reviews-widget";
import { TrustPillarsBar } from "@/components/landing/trust-pillars-bar";
import { WhyChooseSection } from "@/components/landing/why-choose-section";
import { getAboutUsBanner } from "@/features/about-us-banner/about-us-banner.service";
import { getCollectionBanner } from "@/features/collection-banner/collection-banner.service";
import { getClinicalConfidence } from "@/features/clinical-confidence/clinical-confidence.service";
import { getCornerPopup } from "@/features/corner-popup/corner-popup.service";
import { getCustomerReviews } from "@/features/customer-reviews/customer-reviews.service";
import { buildDoctorWeekSchedule } from "@/features/doctors/doctor-availability.service";
import {
  getDoctorProfileFacets,
  getDoctorProfiles,
} from "@/features/doctors/doctors.service";
import { doctorProfileSlug } from "@/types/doctors";
import type { DoctorWeekSchedule } from "@/types/doctors-availability";
import { getLandingFaqs } from "@/features/faq/faq.service";
import { getGalleryItems } from "@/features/gallery/gallery.service";
import { getHeroBanners } from "@/features/hero-banner/hero-banner.service";
import { getMarqueeBannerItems } from "@/features/marquee-banner/marquee-banner.service";
import { getPromoBanners } from "@/features/promo-banner/promo-banner.service";
// import {
//   getLandingProductHighlights,
//   getLandingProducts,
// } from "@/features/products/product.service";
import { getSocialPosts } from "@/features/social-posts/social-posts.service";
import { buildFaqJsonLd } from "@/lib/faq-jsonld";

/** Landing page availability must reflect live schedule exceptions immediately. */
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    socialPosts,
    galleryItems,
    aboutUsBanner,
    customerReviews,
    landingFaqs,
    heroSlides,
    promoBanners,
    collectionBanner,
    clinicalConfidence,
    doctors,
    doctorFacets,
    marqueeBannerItems,
    cornerPopup,
  ] = await Promise.all([
    getSocialPosts(),
    getGalleryItems(),
    getAboutUsBanner(),
    getCustomerReviews(),
    getLandingFaqs(),
    getHeroBanners(),
    getPromoBanners(),
    getCollectionBanner(),
    getClinicalConfidence(),
    getDoctorProfiles(),
    getDoctorProfileFacets(),
    getMarqueeBannerItems(),
    getCornerPopup(),
  ]);

  const scheduleEntries = await Promise.all(
    doctors
      .filter((doc) => Boolean(doc.staffDoctorId))
      .map(async (doc) => {
        const schedule = await buildDoctorWeekSchedule({
          doctorId: doc.staffDoctorId!,
          doctorSlug: doctorProfileSlug(doc.name),
          daysCount: 30,
        }).catch(() => null);
        return [doc.id, schedule] as const;
      }),
  );

  const schedulesByDoctorId: Record<string, DoctorWeekSchedule> =
    Object.fromEntries(
      scheduleEntries.filter(
        (entry): entry is readonly [string, DoctorWeekSchedule] =>
          entry[1] !== null,
      ),
    );

  const faqJsonLd = buildFaqJsonLd(landingFaqs);

  return (
    <div className="">
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}
      {/* Preserved Old Hero */}
      <HeroSection slides={heroSlides} />

      {/* Section 2: Trust Indicators */}
      <TrustPillarsBar />

      <ClinicalConfidenceSection config={clinicalConfidence} />
      {/* Section 3: About Our Clinic */}
      <AboutClinicSection />

      {/* Section 4: Medical Specialities */}
      <OurServicesGrid />

      {/* Section 7: Our Doctors */}
      <OurDoctorsSection
        doctors={doctors}
        specialities={doctorFacets.specialities}
      />

      {/* Section 8: Monthly Doctor Availability */}
      <MonthlyAvailabilitySection
        doctors={doctors}
        specialities={doctorFacets.specialities}
        schedulesByDoctorId={schedulesByDoctorId}
      />

      {/* Section 7: Why Choose Sharma Clinic */}
      <WhyChooseSection />

      {/* Google Profile Reviews (Trustmary) */}
      <TrustmaryReviewsWidget />

      {/* Section 8: Patient Testimonials */}
      <TestimonialsGrid
        reviews={customerReviews}
        doctors={doctors.map((doc) => ({
          id: doc.staffDoctorId || doc.id,
          name: doc.name,
        }))}
      />

      {/* Section 9: Appointment Booking Process */}
      <HowWeWorkSection />

      <BlogGrid />
      {/* Section 11: Frequently Asked Questions */}
      <FaqSection items={landingFaqs} />

      <ClinicGallerySection items={galleryItems} />
      {/* Section 12: Instagram / Social Media */}
      <SocialPostsSection posts={socialPosts} />

      <MarqueeBanner items={marqueeBannerItems} />

      {/* Section 13: Contact and Clinic Location */}
      <ContactLocationSection />
      <CornerPopup data={cornerPopup} />
      <CookieConsentBanner />
    </div>
  );
}
