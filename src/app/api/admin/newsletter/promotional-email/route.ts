import { z } from "zod";

import { sendPromotionalEmailBatch } from "@/features/newsletter/newsletter-server.service";
import { requireAdmin } from "@/lib/auth/require-admin";
import { withRequestLogging } from "@/lib/logger";
import { jsonError, jsonSuccess } from "@/lib/razorpay/utils/http";

const bodySchema = z.object({
  recipients: z
    .array(z.string().trim().email())
    .min(1, "Please select at least one recipient email address.")
    .max(1000),
  subject: z.string().trim().min(1, "Please provide an email subject.").max(200),
  messageHtml: z
    .string()
    .trim()
    .min(1, "Please write an email message description.")
    .max(100_000),
});

async function postHandler(request: Request): Promise<Response> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return jsonError(400, "INVALID_JSON", "Expected a JSON body.");
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return jsonError(
      400,
      "INVALID_BODY",
      issue?.message || "Invalid promotional email payload.",
    );
  }

  try {
    const result = await sendPromotionalEmailBatch(parsed.data);
    return jsonSuccess(result, 200);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to send promotional email.";
    return jsonError(500, "PROMOTIONAL_EMAIL_FAILED", message);
  }
}

export const POST = withRequestLogging(postHandler, {
  api: "admin.newsletter.promotionalEmail.send",
});
