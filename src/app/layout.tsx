import type { Metadata } from "next";

import { Analytics } from "@vercel/analytics/next";
import { buildCompanyMetadata } from "@/features/company-basic-info/build-company-metadata";
import { getCompanyBasicInfo } from "@/features/company-basic-info/company-basic-info.service";
import { ToastHost } from "@/lib/toast/toast-host";
import { CompanyBasicInfoProvider } from "@/providers/company-basic-info-provider";
import { Plus_Jakarta_Sans, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

/** Company contact details come from the DB and must not be frozen into a static shell. */
export const dynamic = "force-dynamic";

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
