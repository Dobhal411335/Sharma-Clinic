import { adminData, jsonBody } from "@/services/api/admin-fetch";
import type {
  MarqueeBannerItem,
  MarqueeBannerPayload,
} from "@/types/marquee-banner";

const base = "/api/admin/banners/marquee-banner";

export async function fetchMarqueeItems(): Promise<MarqueeBannerItem[]> {
  return adminData<MarqueeBannerItem[]>(base);
}

export async function createMarqueeItem(
  body: MarqueeBannerPayload,
): Promise<MarqueeBannerItem> {
  return adminData<MarqueeBannerItem>(base, jsonBody("POST", body));
}

export async function updateMarqueeItem(
  id: string,
  body: MarqueeBannerPayload,
): Promise<MarqueeBannerItem> {
  return adminData<MarqueeBannerItem>(
    `${base}?id=${encodeURIComponent(id)}`,
    jsonBody("PUT", body),
  );
}

export async function patchMarqueeItem(
  id: string,
  body: { active?: boolean; order?: number },
): Promise<MarqueeBannerItem> {
  return adminData<MarqueeBannerItem>(
    `${base}?id=${encodeURIComponent(id)}`,
    jsonBody("PATCH", body),
  );
}

export async function deleteMarqueeItem(id: string): Promise<void> {
  await adminData(`${base}?id=${encodeURIComponent(id)}`, { method: "DELETE" });
}
