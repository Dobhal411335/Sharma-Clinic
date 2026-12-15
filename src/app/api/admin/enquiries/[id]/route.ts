import { z } from "zod";

import { updateEnquiryStatus } from "@/features/enquiries/enquiries.server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { withRequestLogging } from "@/lib/logger";
import { jsonError, jsonSuccess } from "@/lib/razorpay/utils/http";
import { ENQUIRY_STATUSES } from "@/types/enquiry";

const patchSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES),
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
    return jsonError(400, "INVALID_STATUS", "Invalid enquiry status.");
  }

  try {
    const updated = await updateEnquiryStatus(id, parsed.data.status);
    return jsonSuccess(updated);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to update enquiry status.";
    const status = /not found/i.test(message) ? 404 : 400;
    return jsonError(status, "ENQUIRY_UPDATE_FAILED", message);
  }
}

export const PATCH = withRequestLogging(patchHandler, {
  api: "admin.enquiries.updateStatus",
});
