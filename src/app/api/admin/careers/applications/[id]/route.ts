import { z } from "zod";

import { updateCareerApplicationStatus } from "@/features/careers/career-applications.server";
import { CAREER_APPLICATION_STATUSES } from "@/features/careers/career-applications.types";
import { requireAdmin } from "@/lib/auth/require-admin";
import { withRequestLogging } from "@/lib/logger";
import { jsonError, jsonSuccess } from "@/lib/razorpay/utils/http";

const patchSchema = z.object({
  status: z.enum(CAREER_APPLICATION_STATUSES),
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
    return jsonError(400, "INVALID_STATUS", "Invalid application status.");
  }

  try {
    const updated = await updateCareerApplicationStatus(id, parsed.data.status);
    return jsonSuccess(updated);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update status.";
    const status = /not found/i.test(message) ? 404 : 400;
    return jsonError(status, "CAREER_APPLICATION_UPDATE_FAILED", message);
  }
}

export const PATCH = withRequestLogging(patchHandler, {
  api: "admin.careers.applications.updateStatus",
});
