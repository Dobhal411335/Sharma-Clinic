export type MarqueeBannerItem = {
  id: string;
  name: string;
  url: string;
  active: boolean;
  order: number;
};

export type MarqueeBannerPayload = Omit<MarqueeBannerItem, "id">;

export type MarqueeBannerFormValues = {
  name: string;
  url: string;
  active: boolean;
  order: string;
};
