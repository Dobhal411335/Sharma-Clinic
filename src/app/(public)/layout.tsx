import type { ReactNode } from "react";

import { StorefrontShell } from "@/components/layout/storefront-shell";
import {
  colorPaletteToCssBlock,
  getColorPalette,
} from "@/features/color-palette/color-palette.service";
import { getFooterConfig } from "@/features/footer/footer.service";
import { getNavbarSections } from "@/features/navbar-sections/navbar-sections.service";
import { getTopAdvertisement } from "@/features/top-advertisement/top-advertisement.service";
import { FooterProvider } from "@/providers/footer-provider";
import { NavbarSectionsProvider } from "@/providers/navbar-sections-provider";
import { TopAdvertisementProvider } from "@/providers/top-advertisement-provider";

export default async function StorefrontLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [navbarSections, footer, topAdvertisement, colorPalette] =
    await Promise.all([
      getNavbarSections(),
      getFooterConfig(),
      getTopAdvertisement(),
      getColorPalette(),
    ]);

  const paletteCss = colorPaletteToCssBlock(colorPalette);

  return (
    <NavbarSectionsProvider value={navbarSections}>
      <style dangerouslySetInnerHTML={{ __html: paletteCss }} />
      <FooterProvider value={footer}>
        <TopAdvertisementProvider value={topAdvertisement}>
          <StorefrontShell>{children}</StorefrontShell>
        </TopAdvertisementProvider>
      </FooterProvider>
    </NavbarSectionsProvider>
  );
}
