import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { createItem, listItems } from "@/features/cms/store";
import { getDoctorProfiles } from "@/features/doctors/doctors.service";
import { clientIpFromRequest } from "@/lib/razorpay/utils/http";
import { checkRateLimit } from "@/lib/razorpay/utils/rate-limit";
import { publicReviewFormSchema } from "@/schemas/customer-review-schema";

const RATE_LIMIT = { limit: 10, windowMs: 60_000 } as const;

export async function POST(request: Request) {
  const ip = clientIpFromRequest(request);
  const limited = checkRateLimit({
    key: `public-review-submit:${ip}`,
    ...RATE_LIMIT,
  });
  if (!limited.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: `Too many submissions. Please try again in ${limited.retryAfterSec}s.`,
      },
      { status: 429 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON body." },
      { status: 400 },
    );
  }

  try {
    const parsed = publicReviewFormSchema.parse(rawBody);

    // Honeypot check — silently succeed without storing spam.
    if (parsed.website?.trim()) {
      return NextResponse.json(
        {
          success: true,
          message: "Thank you! Your review has been submitted for approval.",
          data: null,
        },
        { status: 201 },
      );
    }

    let doctorId = "";
    let doctorName = "";

    if (parsed.targetType === "DOCTOR") {
      const doctors = await getDoctorProfiles();
      const matched = doctors.find(
        (doc) => doc.id === parsed.doctorId || doc.staffDoctorId === parsed.doctorId,
      );
      if (!matched) {
        return NextResponse.json(
          { success: false, message: "Selected doctor was not found." },
          { status: 400 },
        );
      }
      doctorId = matched.staffDoctorId || matched.id;
      doctorName = matched.name;
    }

    const existing = await listItems("review");
    const created = await createItem("review", {
      customerName: parsed.customerName,
      designation: parsed.designation,
      description: parsed.description,
      rating: parsed.rating,
      imageUrl: parsed.imageUrl,
      imagePublicId: parsed.imagePublicId,
      // Public submissions are always pending until an admin approves them.
      active: false,
      order: existing.length + 1,
      targetType: parsed.targetType,
      doctorId,
      doctorName,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Thank you! Your review has been submitted for approval.",
        data: { id: created.id },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      const firstIssue = error.issues[0]?.message || "Invalid review details.";
      return NextResponse.json(
        { success: false, message: firstIssue },
        { status: 400 },
      );
    }
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Could not submit review.",
      },
      { status: 500 },
    );
  }
}
