import { createCareerApplicationFromFormData } from "@/features/careers/career-applications.server";
import { CloudinaryError } from "@/lib/cloudinary";
import { withRequestLogging } from "@/lib/logger";
import {
  clientIpFromRequest,
  jsonError,
  jsonSuccess,
} from "@/lib/razorpay/utils/http";
import { checkRateLimit } from "@/lib/razorpay/utils/rate-limit";

const RATE_LIMIT = { limit: 10, windowMs: 60_000 } as const;

async function postHandler(request: Request): Promise<Response> {
  const ip = clientIpFromRequest(request);
  const limited = checkRateLimit({
    key: `public-career-application:${ip}`,
    ...RATE_LIMIT,
  });
  if (!limited.allowed) {
    return jsonError(
      429,
      "RATE_LIMITED",
      `Too many submissions. Retry after ${limited.retryAfterSec}s.`,
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError(400, "INVALID_FORM_DATA", "Expected multipart/form-data.");
  }

  try {
    const created = await createCareerApplicationFromFormData(formData);
    return jsonSuccess(created ?? { accepted: true }, 201);
  } catch (error) {
    if (error instanceof CloudinaryError) {
      return jsonError(error.statusCode, error.code, error.message);
    }
    const message =
      error instanceof Error
        ? error.message
        : "Application could not be submitted.";
    return jsonError(400, "CAREER_APPLICATION_FAILED", message);
  }
}

export const POST = withRequestLogging(postHandler, {
  api: "public.careers.applications.create",
});
