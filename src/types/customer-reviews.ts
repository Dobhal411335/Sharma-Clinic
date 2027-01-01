export type ReviewTargetType = "LANDING" | "DOCTOR";

export type CustomerReview = {
  id: string;
  siteCode: "IN" | "COM";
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
