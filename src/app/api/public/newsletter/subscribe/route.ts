import { z } from "zod";

import { subscribeNewsletterEmail } from "@/features/newsletter/newsletter-server.service";
import { withRequestLogging } from "@/lib/logger";
import {
  clientIpFromRequest,
  jsonError,
  jsonSuccess,
} from "@/lib/razorpay/utils/http";
import {
  PAYMENT_RATE_LIMITS,
  checkRateLimit,
} from "@/lib/razorpay/utils/rate-limit";

const bodySchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(320),
  siteCode: z.string().trim().min(1).max(16).optional(),
});

async function postHandler(request: Request): Promise<Response> {
  const ip = clientIpFromRequest(request);
  const limited = checkRateLimit({
    key: `public-newsletter-subscribe:${ip}`,
    ...PAYMENT_RATE_LIMITS.createOrder,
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

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return jsonError(
      400,
      "INVALID_BODY",
      firstIssue?.message || "Please enter a valid email address.",
    );
  }

  try {
    const result = await subscribeNewsletterEmail(parsed.data);
    return jsonSuccess(
      {
        id: result.id,
        email: result.email,
        alreadySubscribed: result.alreadySubscribed,
      },
      result.alreadySubscribed ? 200 : 201,
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to subscribe.";
    return jsonError(500, "SUBSCRIBE_FAILED", message);
  }
}

export const POST = withRequestLogging(postHandler, {
  api: "public.newsletter.subscribe",
});
