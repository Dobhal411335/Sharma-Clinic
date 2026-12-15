import { DEFAULT_COLOR_PALETTE } from "@/features/color-palette/color-palette.defaults";
import { colorPaletteBodySchema } from "@/features/color-palette/color-palette.validation";
import { singletonHandlers } from "@/features/cms/handlers";
import { parseRecord } from "@/features/cms/parse";

const handlers = singletonHandlers({
  key: "color-palette",
  message: "Colour palette",
  parse: parseRecord(colorPaletteBodySchema),
  empty: DEFAULT_COLOR_PALETTE,
});

export const GET = handlers.GET;
export const PUT = handlers.PUT;
