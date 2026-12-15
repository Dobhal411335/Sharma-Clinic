export const ENQUIRY_STATUSES = [
  "NEW",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export type EnquirySource = "WEBSITE_IN" | "WEBSITE_COM" | "ADMIN" | "OTHER";

export type EnquiryCreatePayload = {
  name: string;
  email: string;
  phone: string;
  message: string;
  subject?: string;
  website?: string;
};

export interface EnquiryDto {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  source: EnquirySource;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
}
