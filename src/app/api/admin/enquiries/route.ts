import { listEnquiries } from "@/features/enquiries/enquiries.server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { withRequestLogging } from "@/lib/logger";
import { jsonError, jsonSuccess } from "@/lib/razorpay/utils/http";

async function getHandler(request: Request): Promise<Response> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  try {
    const rows = await listEnquiries({
      name: url.searchParams.get("name") ?? undefined,
      email: url.searchParams.get("email") ?? undefined,
      phone: url.searchParams.get("phone") ?? undefined,
      from: url.searchParams.get("from") ?? undefined,
      to: url.searchParams.get("to") ?? undefined,
    });
    return jsonSuccess(rows);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load contact enquiries.";
    return jsonError(500, "ENQUIRIES_LIST_FAILED", message);
  }
}

export const GET = withRequestLogging(getHandler, {
  api: "admin.enquiries.list",
});
