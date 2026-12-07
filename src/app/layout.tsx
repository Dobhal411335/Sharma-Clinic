import type { Metadata } from "next";

import { Analytics } from "@vercel/analytics/next";
import { buildCompanyMetadata } from "@/features/company-basic-info/build-company-metadata";
import { getCompanyBasicInfo } from "@/features/company-basic-info/company-basic-info.service";
import { ToastHost } from "@/lib/toast/toast-host";
import { CompanyBasicInfoProvider } from "@/providers/company-basic-info-provider";
import { Outfit } from "next/font/google";
import { IBM_Plex_Mono } from "next/font/google";
import { Cormorant_Garamond } from "next/font/google";
import "./globals.css";

/** Company contact details come from the DB and must not be frozen into a static shell. */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompanyBasicInfo();
  return buildCompanyMetadata(company);
}
/** Soft geometric sans — modern beauty / wellness UI. */
const outfit = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
});

/** Clean mono for SKUs / product codes. */
const plexMono = IBM_Plex_Mono({
  variable: "--font-mono-body",
  subsets: ["latin"],
  weight: ["400", "500"],
});

/** Elegant editorial serif for product & section headlines. */
const cormorant = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const company = await getCompanyBasicInfo();

  return (
    <html lang="en-IN" className={`${outfit.variable} ${plexMono.variable} ${cormorant.variable} h-full antialiased`}>
      <body className="">
        <CompanyBasicInfoProvider value={company}>
          {children}
          <ToastHost />
        </CompanyBasicInfoProvider>
        <Analytics />
      </body>
    </html>
  );
}
