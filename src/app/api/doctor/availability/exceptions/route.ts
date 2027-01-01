import { ZodError } from "zod";
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { jsonData, jsonMessage, readJson, zodMessage } from "@/features/cms/http";
import {
  resolveDoctorIdForUser,
  setDoctorDateAvailabilityException,
} from "@/features/doctors/doctor-availability.service";
import { isDoctor } from "@/lib/auth/permissions";
import { toggleAvailabilityExceptionSchema } from "@/lib/doctor-availability-schema";

async function requireDoctorSession(): Promise<
  | { ok: true; doctorId: string }
  | { ok: false; response: NextResponse }
> {
  const session = await auth();
  if (!session?.user?.id || !isDoctor(session.user)) {
    return {
      ok: false,
      response: jsonMessage(401, "Doctor authentication required."),
    };
  }
  const doctorId =
    session.user.doctorId ?? (await resolveDoctorIdForUser(session.user.id));
  if (!doctorId) {
    return {
      ok: false,
      response: jsonMessage(404, "Doctor profile is not linked to this account."),
    };
  }
  return { ok: true, doctorId };
}

export async function POST(request: Request) {
  const authResult = await requireDoctorSession();
  if (!authResult.ok) return authResult.response;

  const payload = await readJson(request);
  if (!payload.ok) return payload.response;

  try {
    const body = toggleAvailabilityExceptionSchema.parse(payload.body);
    const data = await setDoctorDateAvailabilityException({
      doctorId: authResult.doctorId,
      payload: body,
    });
    return jsonData(
      data,
      body.isActive
        ? "Schedule restored for this date."
        : "Schedule marked inactive for this date.",
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return jsonMessage(400, zodMessage(error));
    }
    return jsonMessage(
      400,
      error instanceof Error ? error.message : "Could not update schedule exception.",
    );
  }
}
