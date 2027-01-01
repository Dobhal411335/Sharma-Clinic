import { z } from "zod";

export const MEDICINE_REQUEST_STATUSES = [
  "NEW",
  "IN_REVIEW",
  "COMPLETED",
  "CLOSED",
] as const;

export type MedicineRequestStatus = (typeof MEDICINE_REQUEST_STATUSES)[number];

export const medicineRequestFormSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required.").max(120),
  lastName: z.string().trim().min(1, "Last name is required.").max(120),
  contactNumber: z
    .string()
    .trim()
    .min(7, "Please enter a valid contact number.")
    .max(30, "Contact number is too long."),
  email: z.string().trim().email("Please enter a valid email address.").max(320),
  contactAddress: z
    .string()
    .trim()
    .min(5, "Please include your house number, street, city and PIN code.")
    .max(1000),
  requiredMedicine: z
    .string()
    .trim()
    .min(2, "Please mention the medicine name, strength, and quantity.")
    .max(3000),
  additionalInfo: z.string().trim().max(3000).optional().default(""),
});

export type MedicineRequestFormInput = z.infer<typeof medicineRequestFormSchema>;

export const MEDICINE_PRESCRIPTION_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;

export const MEDICINE_PRESCRIPTION_MAX_BYTES = 5 * 1024 * 1024;

export interface MedicineRequestDto {
  id: string;
  firstName: string;
  lastName: string;
  contactNumber: string;
  email: string;
  contactAddress: string;
  requiredMedicine: string;
  additionalInfo: string;
  prescriptionUrl: string;
  prescriptionPublicId: string;
  prescriptionFileName: string;
  prescriptionMimeType: string;
  status: MedicineRequestStatus;
  createdAt: string;
  updatedAt: string;
}
