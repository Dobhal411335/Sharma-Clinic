export type CornerPopupDto = {
  id: string;
  active: boolean;
  title: string;
  description: string;
  bodyHtml: string;
  footerTitle: string;
  buttonLabel: string;
  buttonUrl: string;
  createdAt?: string;
  updatedAt?: string;
};

export type CornerPopupFormValues = {
  active: boolean;
  title: string;
  description: string;
  bodyHtml: string;
  footerTitle: string;
  buttonLabel: string;
  buttonUrl: string;
};

export type CornerPopupUpsertPayload = CornerPopupFormValues;
