import { ZodError, z } from "zod";

import { auth } from "@/auth";
import { confirmDoctorCreateEmailOtp } from "@/features/doctors/doctor-email-verification.service";
import { resolveDoctorIdForUser } from "@/features/doctors/doctor-availability.service";
import { jsonData, jsonMessage, readJson, zodMessage } from "@/features/cms/http";
import { isDoctor } from "@/lib/auth/permissions";

const bodySchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit verification code."),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || !isDoctor(session.user)) {
    return jsonMessage(401, "Doctor authentication required.");
  }
  const doctorId =
    session.user.doctorId ?? (await resolveDoctorIdForUser(session.user.id));
  if (!doctorId) {
    return jsonMessage(404, "Doctor profile is not linked to this account.");
  }

  const payload = await readJson(request);
  if (!payload.ok) return payload.response;

  try {
    const body = bodySchema.parse(payload.body);
    const result = await confirmDoctorCreateEmailOtp(body.email, body.otp);
    return jsonData(result, "Email verified.");
  } catch (error) {
    if (error instanceof ZodError) {
      return jsonMessage(400, zodMessage(error));
    }
    return jsonMessage(
      400,
      error instanceof Error ? error.message : "Could not verify email.",
    );
  }
}
