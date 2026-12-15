import type { Metadata } from "next";

import { ColorPalettePage } from "@/components/admin/cms/color-palette/color-palette-page";

export const metadata: Metadata = { title: "Colour Palette" };

export default function Page() {
  return <ColorPalettePage />;
}
