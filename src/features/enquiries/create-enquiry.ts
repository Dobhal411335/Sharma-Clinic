import type { EnquiryCreatePayload } from "@/types/enquiry";

export async function createContactEnquiry(
  payload: EnquiryCreatePayload,
): Promise<void> {
  let response: Response;
  try {
    response = await fetch("/api/public/enquiries", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Network error. Please check your connection and try again.");
  }

  const body = (await response.json().catch(() => null)) as
    | {
        success?: boolean;
        error?: { message?: string } | string;
        message?: string;
      }
    | null;

  if (!response.ok || body?.success === false) {
    const msg =
      (typeof body?.error === "object" && body.error?.message) ||
      (typeof body?.error === "string" && body.error) ||
      body?.message ||
      "Could not send your message. Please try again.";
    throw new Error(msg);
  }
}
