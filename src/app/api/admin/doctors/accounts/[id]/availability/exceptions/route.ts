import { ZodError } from "zod";

import { getDoctorAccount } from "@/features/doctors/doctor-accounts.service";
import { setDoctorDateAvailabilityException } from "@/features/doctors/doctor-availability.service";
import {
  jsonData,
  jsonMessage,
  readJson,
  requireCmsAdmin,
  zodMessage,
} from "@/features/cms/http";
import { toggleAvailabilityExceptionSchema } from "@/lib/doctor-availability-schema";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const authResult = await requireCmsAdmin();
  if (!authResult.ok) return authResult.response;

  const payload = await readJson(request);
  if (!payload.ok) return payload.response;
  const { id } = await context.params;

  try {
    const account = await getDoctorAccount(id);
    if (!account.doctorId) {
      return jsonMessage(404, "Doctor operational profile not found.");
    }
    const body = toggleAvailabilityExceptionSchema.parse(payload.body);
    const data = await setDoctorDateAvailabilityException({
      doctorId: account.doctorId,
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
