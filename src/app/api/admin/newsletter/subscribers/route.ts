import { listActiveNewsletterSubscribers } from "@/features/newsletter/newsletter-server.service";
import { requireAdmin } from "@/lib/auth/require-admin";
import { withRequestLogging } from "@/lib/logger";
import { jsonError, jsonSuccess } from "@/lib/razorpay/utils/http";

async function getHandler(): Promise<Response> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const subscribers = await listActiveNewsletterSubscribers();
    return jsonSuccess(subscribers);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load newsletter subscribers.";
    return jsonError(500, "SUBSCRIBERS_LIST_FAILED", message);
  }
}

export const GET = withRequestLogging(getHandler, {
  api: "admin.newsletter.subscribers.list",
});
