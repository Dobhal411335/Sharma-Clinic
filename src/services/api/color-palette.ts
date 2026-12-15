import { adminData, jsonBody } from "@/services/api/admin-fetch";
import type {
  ColorPaletteConfig,
  ColorPaletteDto,
} from "@/features/color-palette/color-palette.types";

export async function fetchColorPalette(): Promise<ColorPaletteDto> {
  return adminData<ColorPaletteDto>("/api/admin/color-palette");
}

export async function saveColorPalette(
  body: ColorPaletteConfig,
): Promise<ColorPaletteDto> {
  return adminData<ColorPaletteDto>(
    "/api/admin/color-palette",
    jsonBody("PUT", body),
  );
}
