import { NextResponse } from "next/server";

import { CloudinaryError, uploadSingleImage } from "@/lib/cloudinary";
import { clientIpFromRequest } from "@/lib/razorpay/utils/http";
import { checkRateLimit } from "@/lib/razorpay/utils/rate-limit";

const RATE_LIMIT = { limit: 15, windowMs: 60_000 } as const;
const ACCEPTED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const ip = clientIpFromRequest(request);
  const limited = checkRateLimit({
    key: `public-review-upload:${ip}`,
    ...RATE_LIMIT,
  });
  if (!limited.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: `Too many uploads. Please retry after ${limited.retryAfterSec}s.`,
      },
      { status: 429 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, message: "Expected multipart/form-data." },
      { status: 400 },
    );
  }

  const value = formData.get("file");
  if (!(value instanceof File) || value.size <= 0) {
    return NextResponse.json(
      { success: false, message: "Please select an image file." },
      { status: 400 },
    );
  }
  if (!ACCEPTED_TYPES.has(value.type)) {
    return NextResponse.json(
      { success: false, message: "Only JPG, PNG, or WebP images are allowed." },
      { status: 400 },
    );
  }
  if (value.size > MAX_BYTES) {
    return NextResponse.json(
      { success: false, message: "Image must be 5 MB or smaller." },
      { status: 400 },
    );
  }

  try {
    const uploaded = await uploadSingleImage(value);
    return NextResponse.json(
      {
        success: true,
        message: "Photo uploaded.",
        data: {
          url: uploaded.secureUrl || uploaded.url,
          publicId: uploaded.publicId,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof CloudinaryError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode },
      );
    }
    return NextResponse.json(
      { success: false, message: "Could not upload image." },
      { status: 500 },
    );
  }
}
