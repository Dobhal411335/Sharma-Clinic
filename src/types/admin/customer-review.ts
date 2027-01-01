import type { SiteCode } from "@/types/admin/auth";
import type { ReviewTargetType } from "@/types/customer-reviews";

export type CustomerReviewDto = {
  id: string;
  siteCode: SiteCode;
  customerName: string;
  designation: string;
  description: string;
  rating: number;
  imageUrl: string;
  imagePublicId: string;
  active: boolean;
  order: number;
  targetType?: ReviewTargetType;
  doctorId?: string;
  doctorName?: string;
  createdAt: string;
  updatedAt: string;
};

export type CustomerReviewFormValues = {
  customerName: string;
  designation: string;
  description: string;
  rating: number;
  imageUrl: string;
  imagePublicId: string;
  active: boolean;
  order: string;
  targetType: ReviewTargetType;
  doctorId: string;
  doctorName: string;
};

export type CustomerReviewPayload = {
  customerName: string;
  designation: string;
  description: string;
  rating: number;
  imageUrl: string;
  imagePublicId: string;
  active: boolean;
  order?: number;
  targetType: ReviewTargetType;
  doctorId: string;
  doctorName: string;
};
