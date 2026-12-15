import { listCareerApplications } from "@/features/careers/career-applications.server";
import {
  CAREER_APPLICATION_STATUSES,
  type CareerApplicationStatus,
} from "@/features/careers/career-applications.types";
import { requireAdmin } from "@/lib/auth/require-admin";
import { withRequestLogging } from "@/lib/logger";
import { jsonError, jsonSuccess } from "@/lib/razorpay/utils/http";

async function getHandler(request: Request): Promise<Response> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const statusParam = url.searchParams.get("status")?.trim() || "";
  const status = CAREER_APPLICATION_STATUSES.includes(
    statusParam as CareerApplicationStatus,
  )
    ? (statusParam as CareerApplicationStatus)
    : undefined;

  try {
    const applications = await listCareerApplications({
      name: url.searchParams.get("name") ?? undefined,
      email: url.searchParams.get("email") ?? undefined,
      phone: url.searchParams.get("phone") ?? undefined,
      position: url.searchParams.get("position") ?? undefined,
      status,
      from: url.searchParams.get("from") ?? undefined,
      to: url.searchParams.get("to") ?? undefined,
    });
    return jsonSuccess(applications);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load career applications.";
    return jsonError(500, "CAREER_APPLICATIONS_LIST_FAILED", message);
  }
}

export const GET = withRequestLogging(getHandler, {
  api: "admin.careers.applications.list",
});
