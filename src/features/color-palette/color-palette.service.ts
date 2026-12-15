import { cache } from "react";
import { connection } from "next/server";

import { DEFAULT_COLOR_PALETTE } from "@/features/color-palette/color-palette.defaults";
import type { ColorPaletteConfig } from "@/features/color-palette/color-palette.types";

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function pickHex(value: unknown, fallback: string): string {
  return typeof value === "string" && HEX_RE.test(value.trim())
    ? value.trim()
    : fallback;
}

export function normalizeColorPalette(raw: unknown): ColorPaletteConfig {
  const row = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  return {
    primary: pickHex(row.primary, DEFAULT_COLOR_PALETTE.primary),
    primaryHover: pickHex(row.primaryHover, DEFAULT_COLOR_PALETTE.primaryHover),
    primaryForeground: pickHex(
      row.primaryForeground,
      DEFAULT_COLOR_PALETTE.primaryForeground,
    ),
    secondary: pickHex(row.secondary, DEFAULT_COLOR_PALETTE.secondary),
    secondaryForeground: pickHex(
      row.secondaryForeground,
      DEFAULT_COLOR_PALETTE.secondaryForeground,
    ),
    background: pickHex(row.background, DEFAULT_COLOR_PALETTE.background),
    surface: pickHex(row.surface, DEFAULT_COLOR_PALETTE.surface),
    warmCream: pickHex(row.warmCream, DEFAULT_COLOR_PALETTE.warmCream),
    softMint: pickHex(row.softMint, DEFAULT_COLOR_PALETTE.softMint),
    foreground: pickHex(row.foreground, DEFAULT_COLOR_PALETTE.foreground),
    onSurfaceMuted: pickHex(
      row.onSurfaceMuted,
      DEFAULT_COLOR_PALETTE.onSurfaceMuted,
    ),
    border: pickHex(row.border, DEFAULT_COLOR_PALETTE.border),
  };
}

export const getColorPalette = cache(
  async (): Promise<ColorPaletteConfig> => {
    await connection();
    try {
      const { readSingleton } = await import("@/features/cms/store");
      const row = await readSingleton("color-palette");
      if (!row) return DEFAULT_COLOR_PALETTE;
      return normalizeColorPalette(row.payload);
    } catch {
      return DEFAULT_COLOR_PALETTE;
    }
  },
);

export function colorPaletteToCssBlock(palette: ColorPaletteConfig): string {
  const vars: Record<string, string> = {
    "--primary": palette.primary,
    "--primary-hover": palette.primaryHover,
    "--primary-foreground": palette.primaryForeground,
    "--secondary": palette.secondary,
    "--secondary-foreground": palette.secondaryForeground,
    "--ring": palette.secondary,
    "--background": palette.background,
    "--surface": palette.surface,
    "--card": palette.surface,
    "--surface-warm": palette.warmCream,
    "--warm-cream": palette.warmCream,
    "--soft-mint": palette.softMint,
    "--muted": palette.softMint,
    "--accent": palette.softMint,
    "--foreground": palette.foreground,
    "--on-surface": palette.foreground,
    "--on-soft-mint": palette.foreground,
    "--on-warm-cream": palette.foreground,
    "--card-foreground": palette.foreground,
    "--accent-foreground": palette.primary,
    "--on-surface-muted": palette.onSurfaceMuted,
    "--muted-foreground": palette.onSurfaceMuted,
    "--border": palette.border,
    "--outline": palette.border,
  };

  const declarations = Object.entries(vars)
    .map(([key, value]) => `${key}: ${value};`)
    .join(" ");
  return `:root { ${declarations} }`;
}
