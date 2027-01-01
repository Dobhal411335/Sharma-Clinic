import { getDoctorAccount } from "@/features/doctors/doctor-accounts.service";
import { getDoctorMonthCalendar } from "@/features/doctors/doctor-availability.service";
import { jsonData, jsonMessage, requireCmsAdmin } from "@/features/cms/http";

type RouteContext = { params: Promise<{ id: string }> };

function currentClinicMonth(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).format(new Date());
}

export async function GET(request: Request, context: RouteContext) {
  const authResult = await requireCmsAdmin();
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month")?.trim() || currentClinicMonth();

  try {
    const account = await getDoctorAccount(id);
    if (!account.doctorId) {
      return jsonMessage(404, "Doctor operational profile not found.");
    }
    const data = await getDoctorMonthCalendar({
      doctorId: account.doctorId,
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
