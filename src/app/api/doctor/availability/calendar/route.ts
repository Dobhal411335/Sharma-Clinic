import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { jsonData, jsonMessage } from "@/features/cms/http";
import {
  getDoctorMonthCalendar,
  resolveDoctorIdForUser,
} from "@/features/doctors/doctor-availability.service";
import { isDoctor } from "@/lib/auth/permissions";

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

function currentClinicMonth(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).format(new Date());
}

export async function GET(request: Request) {
  const authResult = await requireDoctorSession();
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month")?.trim() || currentClinicMonth();

  try {
    const data = await getDoctorMonthCalendar({
      doctorId: authResult.doctorId,
      month,
    });
    return jsonData(data, "Doctor month calendar");
  } catch (error) {
    return jsonMessage(
      400,
      error instanceof Error ? error.message : "Could not load calendar.",
    );
  }
}
