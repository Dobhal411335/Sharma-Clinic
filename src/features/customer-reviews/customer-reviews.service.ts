import { cache } from "react";

import type { CustomerReview } from "@/types/customer-reviews";

function isDisplayableReview(item: CustomerReview): boolean {
  return (
    Boolean(item.active) &&
    Boolean(item.customerName) &&
    Boolean(item.description) &&
    item.rating >= 1 &&
    item.rating <= 5
  );
}

/**
 * Active landing-page customer reviews (legacy items without targetType default to LANDING).
 */
export const getCustomerReviews = cache(async (): Promise<CustomerReview[]> => {
  try {
    const { listItems } = await import("@/features/cms/store");
    const items = (await listItems("review")) as unknown as CustomerReview[];
    return items.filter(
      (item) =>
        isDisplayableReview(item) &&
        (item.targetType ?? "LANDING") === "LANDING",
    );
  } catch {
    return [];
  }
});

/**
 * Active reviews targeted to a specific doctor profile.
 */
export const getDoctorCustomerReviews = cache(
  async (doctorIds: string | string[]): Promise<CustomerReview[]> => {
    const idSet = new Set(
      (Array.isArray(doctorIds) ? doctorIds : [doctorIds])
        .map((id) => id.trim())
        .filter(Boolean),
    );
    if (idSet.size === 0) return [];

    try {
      const { listItems } = await import("@/features/cms/store");
      const items = (await listItems("review")) as unknown as CustomerReview[];
      return items.filter(
        (item) =>
          isDisplayableReview(item) &&
          item.targetType === "DOCTOR" &&
          Boolean(item.doctorId) &&
          idSet.has(item.doctorId!),
      );
    } catch {
      return [];
    }
  },
);
