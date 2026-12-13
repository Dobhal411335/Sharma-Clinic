import type { Metadata } from "next";

import { buildCompanyMetadata } from "@/features/company-basic-info/build-company-metadata";
import { getCompanyBasicInfo } from "@/features/company-basic-info/company-basic-info.service";
import { ToastHost } from "@/lib/toast/toast-host";
import { CompanyBasicInfoProvider } from "@/providers/company-basic-info-provider";
import { Plus_Jakarta_Sans, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

/** Company contact details come from the DB and must not be frozen into a static shell. */
export const dynamic = "force-dynamic";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How can I book an appointment at Sharma Multispeciality Clinic?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "You can book an appointment online through our website form, call or WhatsApp us directly at +91 98703 20577, or email us at sharmamultispecialityclinic@gmail.com. Once submitted, our team will confirm your preferred date and time slot.",
      },
    },
    {
      "@type": "Question",
      name: "Where is Sharma Multispeciality Clinic located?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "We are conveniently located at Basement, E-18, Har Gyan Singh Arya Marg, South Extension I, Block E, New Delhi, Delhi 110049, easily accessible from South Extension Metro Station and main South Delhi roads.",
      },
    },
    {
      "@type": "Question",
      name: "Which medical specialties are available at the clinic?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Our clinic offers dedicated outpatient consultations across three core specialties: Internal Medicine (General Physician), Dermatology (Skin, Hair & Aesthetic Care), and Psychiatry (Mental Health & Behavioral Wellness).",
      },
    },
    {
      "@type": "Question",
      name: "Do I need a prior appointment, or are walk-in patients accepted?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "While walk-in patients are welcome based on doctor availability, we strongly recommend booking an appointment in advance via +91 98703 20577 to secure your preferred time slot and minimize waiting time.",
      },
    },
    {
      "@type": "Question",
      name: "What conditions are treated in the Internal Medicine department?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Our Internal Medicine specialists diagnose and manage acute illnesses like fever, infections, and seasonal flu, as well as chronic conditions including diabetes, high blood pressure (hypertension), thyroid disorders, cholesterol, and preventive adult health checkups.",
      },
    },
    {
      "@type": "Question",
      name: "What skin and hair treatments does the Dermatology department offer?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Our Dermatology department provides medical and cosmetic care for acne, acne scars, pigmentation, hair fall, dandruff, eczema, psoriasis, fungal infections, allergies, and customized skincare routines.",
      },
    },
    {
      "@type": "Question",
      name: "Are Psychiatry consultations confidential?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes, 100%. Every Psychiatry consultation is strictly private and confidential. We provide compassionate, non-judgmental support and evidence-based treatment for anxiety, depression, stress, sleep disorders, panic attacks, and emotional wellness.",
      },
    },
    {
      "@type": "Question",
      name: "What should I bring with me to my first appointment?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Please carry any previous medical records, diagnostic lab reports, imaging scans, and a list of current medications or prescriptions. Arriving 10 minutes early helps ensure a smooth check-in process.",
      },
    },
    {
      "@type": "Question",
      name: "How can I reschedule or cancel my booked appointment?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "If your plans change, simply call or message us at +91 98703 20577 or write to sharmamultispecialityclinic@gmail.com at least a few hours prior to your scheduled time, and our team will gladly reschedule your visit.",
      },
    },
    {
      "@type": "Question",
      name: "Do you offer follow-up consultations after initial treatment?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Follow-up visits are an important part of recovery and ongoing care—especially for chronic conditions, skin regimens, and mental health management. Your doctor will guide you on the ideal follow-up timeline during your consultation.",
      },
    },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompanyBasicInfo();
  return buildCompanyMetadata(company);
}

/** Clean geometric body & UI sans — Inter. */
const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/** Clean mono for SKUs / product codes. */
const plexMono = IBM_Plex_Mono({
  variable: "--font-mono-body",
  subsets: ["latin"],
  weight: ["400", "500"],
});

/** Modern healthcare display & heading sans — Plus Jakarta Sans. */
const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const company = await getCompanyBasicInfo();

  return (
    <html lang="en-IN" className={`${inter.variable} ${plexMono.variable} ${plusJakarta.variable} h-full antialiased`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      </head>
      <body className="">
        <CompanyBasicInfoProvider value={company}>
          {children}
          <ToastHost />
        </CompanyBasicInfoProvider>
      </body>
    </html>
  );
}
