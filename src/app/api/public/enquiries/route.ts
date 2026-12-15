import { createPublicEnquiry } from "@/features/enquiries/enquiries.server";
import { withRequestLogging } from "@/lib/logger";
import {
  clientIpFromRequest,
  jsonError,
  jsonSuccess,
} from "@/lib/razorpay/utils/http";
import { checkRateLimit } from "@/lib/razorpay/utils/rate-limit";

const RATE_LIMIT = { limit: 15, windowMs: 60_000 } as const;

async function postHandler(request: Request): Promise<Response> {
  const ip = clientIpFromRequest(request);
  const limited = checkRateLimit({
    key: `public-enquiry:${ip}`,
    ...RATE_LIMIT,
  });
  if (!limited.allowed) {
    return jsonError(
      429,
      "RATE_LIMITED",
      `Too many requests. Retry after ${limited.retryAfterSec}s.`,
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return jsonError(400, "INVALID_JSON", "Expected a JSON body.");
  }

  try {
    const created = await createPublicEnquiry(json);
    return jsonSuccess(created ?? { accepted: true }, 201);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Could not send your message. Please try again.";
    return jsonError(400, "ENQUIRY_FAILED", message);
  }
}

export const POST = withRequestLogging(postHandler, {
  api: "public.enquiries.create",
});
