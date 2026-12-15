import { z } from "zod";

import { unsubscribeByToken } from "@/features/newsletter/newsletter-server.service";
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
  token: z.string().trim().min(1, "Unsubscribe token is required.").max(200),
});

async function handleUnsubscribe(request: Request, token: string): Promise<Response> {
  const ip = clientIpFromRequest(request);
  const limited = checkRateLimit({
    key: `public-newsletter-unsubscribe:${ip}`,
    ...PAYMENT_RATE_LIMITS.createOrder,
  });
  if (!limited.allowed) {
    return jsonError(
      429,
      "RATE_LIMITED",
      `Too many requests. Retry after ${limited.retryAfterSec}s.`,
    );
  }

  const parsed = bodySchema.safeParse({ token });
  if (!parsed.success) {
    return jsonError(400, "INVALID_TOKEN", "Unsubscribe token is required.");
  }

  try {
    const data = await unsubscribeByToken(parsed.data.token);
    return jsonSuccess(data, 200);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "This unsubscribe link is invalid or has already been used.";
    return jsonError(404, "INVALID_TOKEN", message);
  }
}

async function postHandler(request: Request): Promise<Response> {
  const url = new URL(request.url);
  let token = url.searchParams.get("token")?.trim() || "";

  if (!token) {
    try {
      const json = (await request.json()) as { token?: unknown };
      if (typeof json?.token === "string") {
        token = json.token.trim();
      }
    } catch {
      // fall through to validation error
    }
  }

  return handleUnsubscribe(request, token);
}

async function getHandler(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const token = url.searchParams.get("token")?.trim() || "";
  return handleUnsubscribe(request, token);
}

export const POST = withRequestLogging(postHandler, {
  api: "public.newsletter.unsubscribe.post",
});

export const GET = withRequestLogging(getHandler, {
  api: "public.newsletter.unsubscribe.get",
});
