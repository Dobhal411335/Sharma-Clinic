import { z } from "zod";

import type {
  CustomerReviewFormValues,
  CustomerReviewPayload,
} from "@/types/admin/customer-review";

const optionalImageUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || /^https?:\/\//i.test(val),
    "Please upload a valid customer image",
  );

export const customerReviewFormSchema = z
  .object({
    customerName: z.string().trim().min(1, "Customer name is required").max(120),
    designation: z.string().trim().max(160),
    description: z
      .string()
      .trim()
      .min(1, "Review description is required")
      .max(2000),
    rating: z
      .number()
      .int()
      .min(1, "Rating must be at least 1")
      .max(5, "Rating cannot exceed 5"),
    imageUrl: optionalImageUrlSchema,
    imagePublicId: z.string().trim().max(500),
    active: z.boolean(),
    order: z.string().trim(),
    targetType: z.enum(["LANDING", "DOCTOR"]).default("LANDING"),
    doctorId: z.string().trim().max(120).default(""),
    doctorName: z.string().trim().max(200).default(""),
  })
  .superRefine((value, ctx) => {
    if (value.targetType === "DOCTOR" && !value.doctorId.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["doctorId"],
        message: "Please select a doctor",
      });
    }
  });

export const publicReviewFormSchema = z
  .object({
    customerName: z.string().trim().min(1, "Your name is required").max(120),
    designation: z.string().trim().max(160).default(""),
    description: z
      .string()
      .trim()
      .min(5, "Please write a brief review (at least 5 characters)")
      .max(2000),
    rating: z
      .coerce
      .number()
      .int()
      .min(1, "Rating must be at least 1")
      .max(5, "Rating cannot exceed 5"),
    imageUrl: optionalImageUrlSchema.default(""),
    imagePublicId: z.string().trim().max(500).default(""),
    targetType: z.enum(["LANDING", "DOCTOR"]).default("LANDING"),
    doctorId: z.string().trim().max(120).default(""),
    /** Honeypot — must stay empty. */
    website: z.string().trim().max(200).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.targetType === "DOCTOR" && !value.doctorId.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["doctorId"],
        message: "Please select a doctor",
      });
    }
  });

export type CustomerReviewFormErrors = Partial<
  Record<
    | "customerName"
    | "designation"
    | "description"
    | "rating"
    | "imageUrl"
    | "order"
    | "active"
    | "targetType"
    | "doctorId",
    string
  >
>;

export function validateCustomerReviewForm(
  values: CustomerReviewFormValues,
):
  | { success: true; data: CustomerReviewFormValues }
  | { success: false; errors: CustomerReviewFormErrors } {
  const result = customerReviewFormSchema.safeParse(values);
  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors;
    return {
      success: false,
      errors: {
        customerName: fieldErrors.customerName?.[0],
        designation: fieldErrors.designation?.[0],
        description: fieldErrors.description?.[0],
        rating: fieldErrors.rating?.[0],
        imageUrl: fieldErrors.imageUrl?.[0],
        order: fieldErrors.order?.[0],
        active: fieldErrors.active?.[0],
        targetType: fieldErrors.targetType?.[0],
        doctorId: fieldErrors.doctorId?.[0],
      },
    };
  }
  return { success: true, data: result.data };
}

export function toCustomerReviewPayload(
  values: CustomerReviewFormValues,
  fallbackOrder: number,
): CustomerReviewPayload {
  const order =
    values.order.trim() === "" ? fallbackOrder : Number(values.order);
  const isDoctorTarget = values.targetType === "DOCTOR";

  return {
    customerName: values.customerName.trim(),
    designation: values.designation.trim(),
    description: values.description.trim(),
    rating: values.rating,
    imageUrl: values.imageUrl.trim(),
    imagePublicId: values.imagePublicId.trim(),
    active: values.active,
    order: Number.isFinite(order) ? order : fallbackOrder,
    targetType: values.targetType,
    doctorId: isDoctorTarget ? values.doctorId.trim() : "",
    doctorName: isDoctorTarget ? values.doctorName.trim() : "",
  };
}
