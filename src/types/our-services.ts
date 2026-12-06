export type OurServiceItem = {
  id: string;
  title: string;
  description: string;
  buttonUrl: string;
  imageUrl: string;
  imagePublicId: string;
  active: boolean;
  order: number;
};

export type OurServicePayload = Omit<OurServiceItem, "id">;

export type OurServiceFormValues = {
  title: string;
  description: string;
  buttonUrl: string;
  imageUrl: string;
  imagePublicId: string;
  active: boolean;
  order: string;
};
