import { enableDoctorAccount } from "@/features/doctors/doctor-accounts.service";
import { jsonData, jsonMessage, requireCmsAdmin } from "@/features/cms/http";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  const authResult = await requireCmsAdmin();
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  try {
    const data = await enableDoctorAccount(id);
    return jsonData(data, "Doctor account enabled.");
  } catch (error) {
    return jsonMessage(
      400,
      error instanceof Error ? error.message : "Could not enable doctor account.",
    );
  }
}
