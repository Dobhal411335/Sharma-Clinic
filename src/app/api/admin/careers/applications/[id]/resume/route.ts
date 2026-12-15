import { getCareerApplicationResume } from "@/features/careers/career-applications.server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { withRequestLogging } from "@/lib/logger";
import { jsonError, jsonSuccess } from "@/lib/razorpay/utils/http";

async function getHandler(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  try {
    const resume = await getCareerApplicationResume(id);
    return jsonSuccess(resume);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Résumé could not be opened.";
    return jsonError(404, "RESUME_NOT_FOUND", message);
  }
}

export const GET = withRequestLogging(getHandler, {
  api: "admin.careers.applications.resume",
});
