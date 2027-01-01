import { listMedicineRequests } from "@/features/medicine-requests/medicine-requests.server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { withRequestLogging } from "@/lib/logger";
import { jsonError, jsonSuccess } from "@/lib/razorpay/utils/http";

async function getHandler(request: Request): Promise<Response> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  try {
    const rows = await listMedicineRequests({
      name: url.searchParams.get("name") ?? undefined,
      email: url.searchParams.get("email") ?? undefined,
      phone: url.searchParams.get("phone") ?? undefined,
      status: url.searchParams.get("status") ?? undefined,
      from: url.searchParams.get("from") ?? undefined,
      to: url.searchParams.get("to") ?? undefined,
    });
    return jsonSuccess(rows);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load medicine requests.";
    return jsonError(500, "MEDICINE_REQUESTS_LIST_FAILED", message);
  }
}

export const GET = withRequestLogging(getHandler, {
  api: "admin.medicine-requests.list",
});
