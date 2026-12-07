import { revalidatePath } from "next/cache";
import { ZodError } from "zod";

import {
  jsonData,
  jsonMessage,
  readJson,
  requireCmsAdmin,
  zodMessage,
} from "@/features/cms/http";
import {
  cornerPopupUpsertSchema,
  getCornerPopup,
  upsertCornerPopup,
} from "@/features/corner-popup/corner-popup.service";

export async function GET() {
  const data = await getCornerPopup();
  return jsonData(data, "Corner popup");
}

export async function PUT(request: Request) {
  const authResult = await requireCmsAdmin();
  if (!authResult.ok) return authResult.response;

  const payload = await readJson(request);
  if (!payload.ok) return payload.response;

  try {
    const parsed = cornerPopupUpsertSchema.parse(payload.body);
    const saved = await upsertCornerPopup(parsed);
    revalidatePath("/", "layout");
    return jsonData(saved, "Corner popup saved");
  } catch (error) {
    if (error instanceof ZodError) {
      return jsonMessage(400, zodMessage(error));
    }
    throw error;
  }
}
