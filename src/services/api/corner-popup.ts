import { adminData, jsonBody } from "@/services/api/admin-fetch";
import type {
  CornerPopupDto,
  CornerPopupUpsertPayload,
} from "@/types/admin/corner-popup";

const base = "/api/admin/banners/corner-popup";

export async function fetchCornerPopupConfig(): Promise<CornerPopupDto> {
  return adminData<CornerPopupDto>(base);
}

export async function upsertCornerPopupConfig(
  body: CornerPopupUpsertPayload,
): Promise<CornerPopupDto> {
  return adminData<CornerPopupDto>(base, jsonBody("PUT", body));
}
