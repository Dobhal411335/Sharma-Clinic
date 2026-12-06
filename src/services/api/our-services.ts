import { adminData, jsonBody, uploadMedia } from "@/services/api/admin-fetch";
import type { OurServiceItem, OurServicePayload } from "@/types/our-services";

const base = "/api/admin/banners/ourservices";

export async function fetchOurServices(): Promise<OurServiceItem[]> {
  return adminData<OurServiceItem[]>(base);
}

export async function createOurService(body: OurServicePayload): Promise<OurServiceItem> {
  return adminData<OurServiceItem>(base, jsonBody("POST", body));
}

export async function updateOurService(
  id: string,
  body: OurServicePayload,
): Promise<OurServiceItem> {
  return adminData<OurServiceItem>(`${base}?id=${encodeURIComponent(id)}`, jsonBody("PUT", body));
}

export async function patchOurService(
  id: string,
  body: { active?: boolean; order?: number },
): Promise<OurServiceItem> {
  return adminData<OurServiceItem>(`${base}?id=${encodeURIComponent(id)}`, jsonBody("PATCH", body));
}

export async function deleteOurService(id: string): Promise<void> {
  await adminData(`${base}?id=${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function uploadOurServiceImage(
  file: File,
): Promise<{ url: string; publicId: string }> {
  return uploadMedia(file, "single-image");
}
