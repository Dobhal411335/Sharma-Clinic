import { adminData, jsonBody, uploadMedia } from "@/services/api/admin-fetch";
import type { CustomerReviewDto, CustomerReviewPayload } from "@/types/admin/customer-review";

const base = "/api/admin/reviews";

export async function fetchCustomerReviews(): Promise<CustomerReviewDto[]> {
  return adminData<CustomerReviewDto[]>(base);
}

export async function createCustomerReview(
  body: CustomerReviewPayload,
): Promise<CustomerReviewDto> {
  return adminData<CustomerReviewDto>(base, jsonBody("POST", body));
}

export async function updateCustomerReview(
  reviewId: string,
  body: CustomerReviewPayload,
): Promise<CustomerReviewDto> {
  return adminData<CustomerReviewDto>(`${base}?id=${encodeURIComponent(reviewId)}`, jsonBody("PUT", body));
}

export async function patchCustomerReview(
  reviewId: string,
  body: { active?: boolean; order?: number },
): Promise<CustomerReviewDto> {
  return adminData<CustomerReviewDto>(
    `${base}?id=${encodeURIComponent(reviewId)}`,
    jsonBody("PATCH", body),
  );
}

export async function deleteCustomerReview(reviewId: string): Promise<void> {
  await adminData(`${base}?id=${encodeURIComponent(reviewId)}`, { method: "DELETE" });
}

export async function uploadCustomerReviewImage(
  file: File,
  _entityId?: string | null,
): Promise<{ url: string; publicId: string }> {
  return uploadMedia(file, "single-image");
}

export async function uploadPublicReviewImage(
  file: File,
): Promise<{ url: string; publicId: string }> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch("/api/reviews/upload", {
    method: "POST",
    body: formData,
  });
  const json = (await res.json()) as {
    success?: boolean;
    message?: string;
    data?: { url: string; publicId: string };
  };
  if (!res.ok || !json.success || !json.data) {
    throw new Error(json.message || "Could not upload image.");
  }
  return json.data;
}

export type SubmitPublicReviewInput = {
  customerName: string;
  designation: string;
  description: string;
  rating: number;
  imageUrl: string;
  imagePublicId: string;
  targetType: "LANDING" | "DOCTOR";
  doctorId: string;
  website?: string;
};

export async function submitPublicReview(
  body: SubmitPublicReviewInput,
): Promise<void> {
  const res = await fetch("/api/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await res.json()) as {
    success?: boolean;
    message?: string;
  };
  if (!res.ok || !json.success) {
    throw new Error(json.message || "Could not submit review.");
  }
}
