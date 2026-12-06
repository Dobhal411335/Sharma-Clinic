import { ZodError, z } from "zod";

import { auth } from "@/auth";
import { sendDoctorUpdateEmailOtp } from "@/features/doctors/doctor-email-verification.service";
import { resolveDoctorIdForUser } from "@/features/doctors/doctor-availability.service";
import { jsonData, jsonMessage, readJson, zodMessage } from "@/features/cms/http";
import { isDoctor } from "@/lib/auth/permissions";
import {
  BrevoNotConfiguredError,
  BrevoSendError,
} from "@/server/integrations/brevo/send";

const bodySchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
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
    const result = await sendDoctorUpdateEmailOtp(body.email, session.user.id);
    return jsonData(result, "Verification code sent.");
  } catch (error) {
    if (error instanceof ZodError) {
      return jsonMessage(400, zodMessage(error));
    }
    if (error instanceof BrevoNotConfiguredError || error instanceof BrevoSendError) {
      return jsonMessage(503, error.message);
    }
    return jsonMessage(
      400,
      error instanceof Error ? error.message : "Could not send verification code.",
    );
  }
}
