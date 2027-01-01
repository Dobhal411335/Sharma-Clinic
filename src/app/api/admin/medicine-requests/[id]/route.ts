import { z } from "zod";

import { updateMedicineRequestStatus } from "@/features/medicine-requests/medicine-requests.server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { withRequestLogging } from "@/lib/logger";
import { jsonError, jsonSuccess } from "@/lib/razorpay/utils/http";
import { MEDICINE_REQUEST_STATUSES } from "@/types/medicine-request";

const patchSchema = z.object({
  status: z.enum(MEDICINE_REQUEST_STATUSES),
});

async function patchHandler(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return jsonError(400, "INVALID_JSON", "Expected a JSON body.");
  }

  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return jsonError(400, "INVALID_STATUS", "Invalid medicine request status.");
  }

  try {
    const updated = await updateMedicineRequestStatus(id, parsed.data.status);
    return jsonSuccess(updated);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to update medicine request status.";
    const status = /not found/i.test(message) ? 404 : 400;
    return jsonError(status, "MEDICINE_REQUEST_UPDATE_FAILED", message);
  }
}

export const PATCH = withRequestLogging(patchHandler, {
  api: "admin.medicine-requests.updateStatus",
});
