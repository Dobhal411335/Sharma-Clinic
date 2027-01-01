import { createMedicineRequest } from "@/features/medicine-requests/medicine-requests.server";
import { CloudinaryError, uploadMedicinePrescription } from "@/lib/cloudinary";
import { logError, withRequestLogging } from "@/lib/logger";
import {
  clientIpFromRequest,
  jsonError,
  jsonSuccess,
} from "@/lib/razorpay/utils/http";
import { checkRateLimit } from "@/lib/razorpay/utils/rate-limit";

const RATE_LIMIT = { limit: 15, windowMs: 60_000 } as const;

function textField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function postHandler(request: Request): Promise<Response> {
  const ip = clientIpFromRequest(request);
  const limited = checkRateLimit({
    key: `public-medicine-request:${ip}`,
    ...RATE_LIMIT,
  });
  if (!limited.allowed) {
    return jsonError(
      429,
      "RATE_LIMITED",
      `Too many requests. Retry after ${limited.retryAfterSec}s.`,
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError(400, "INVALID_FORM_DATA", "Expected multipart/form-data.");
  }

  // Honeypot check
  if (textField(formData, "website").length > 0) {
    return jsonSuccess({ accepted: true }, 201);
  }

  const file = formData.get("prescription");
  if (!(file instanceof File) || file.size <= 0) {
    return jsonError(
      400,
      "PRESCRIPTION_REQUIRED",
      "Please upload your doctor's prescription (JPG, PNG, or PDF).",
    );
  }

  let uploaded;
  try {
    uploaded = await uploadMedicinePrescription(file);
  } catch (error) {
    logError(error, {
      module: "public.medicine-requests",
      function: "postHandler.upload",
    });
    if (error instanceof CloudinaryError) {
      return jsonError(error.statusCode, error.code, error.message);
    }
    return jsonError(
      500,
      "PRESCRIPTION_UPLOAD_FAILED",
      "Could not upload prescription file. Please try again.",
    );
  }

  try {
    const created = await createMedicineRequest({
      firstName: textField(formData, "firstName"),
      lastName: textField(formData, "lastName"),
      contactNumber: textField(formData, "contactNumber"),
      email: textField(formData, "email"),
      contactAddress: textField(formData, "contactAddress"),
      requiredMedicine: textField(formData, "requiredMedicine"),
      additionalInfo: textField(formData, "additionalInfo"),
      prescriptionUrl: uploaded.secureUrl || uploaded.url,
      prescriptionPublicId: uploaded.publicId,
      prescriptionFileName: file.name,
      prescriptionMimeType: file.type || "application/octet-stream",
    });
    return jsonSuccess(created, 201);
  } catch (error) {
    logError(error, {
      module: "public.medicine-requests",
      function: "postHandler.create",
    });
    const message =
      error instanceof Error
        ? error.message
        : "Could not submit your medicine request. Please try again.";
    return jsonError(400, "MEDICINE_REQUEST_FAILED", message);
  }
}

export const POST = withRequestLogging(postHandler, {
  api: "public.medicine-requests.create",
});
