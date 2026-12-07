import { z } from "zod";

import { prisma } from "@/lib/db/prisma";
import type {
  CornerPopupDto,
  CornerPopupUpsertPayload,
} from "@/types/admin/corner-popup";

const CORNER_POPUP_ID = "default";

export const cornerPopupUpsertSchema = z.object({
  active: z.boolean().default(true),
  title: z.string().trim().max(240).default(""),
  description: z.string().trim().max(2000).default(""),
  bodyHtml: z.string().max(20000).default(""),
  footerTitle: z.string().trim().max(300).default(""),
  buttonLabel: z.string().trim().max(120).default(""),
  buttonUrl: z.string().trim().max(2000).default(""),
});

const EMPTY_CORNER_POPUP: CornerPopupDto = {
  id: CORNER_POPUP_ID,
  active: true,
  title: "",
  description: "",
  bodyHtml: "",
  footerTitle: "",
  buttonLabel: "",
  buttonUrl: "",
};

export async function getCornerPopup(): Promise<CornerPopupDto> {
  try {
    const row = await prisma.cornerPopup.findUnique({
      where: { id: CORNER_POPUP_ID },
    });
    if (!row) return { ...EMPTY_CORNER_POPUP };
    return {
      id: row.id,
      active: row.active,
      title: row.title,
      description: row.description,
      bodyHtml: row.bodyHtml,
      footerTitle: row.footerTitle,
      buttonLabel: row.buttonLabel,
      buttonUrl: row.buttonUrl,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  } catch {
    return { ...EMPTY_CORNER_POPUP };
  }
}

export async function upsertCornerPopup(
  payload: CornerPopupUpsertPayload,
): Promise<CornerPopupDto> {
  const row = await prisma.cornerPopup.upsert({
    where: { id: CORNER_POPUP_ID },
    create: {
      id: CORNER_POPUP_ID,
      active: payload.active,
      title: payload.title,
      description: payload.description,
      bodyHtml: payload.bodyHtml,
      footerTitle: payload.footerTitle,
      buttonLabel: payload.buttonLabel,
      buttonUrl: payload.buttonUrl,
    },
    update: {
      active: payload.active,
      title: payload.title,
      description: payload.description,
      bodyHtml: payload.bodyHtml,
      footerTitle: payload.footerTitle,
      buttonLabel: payload.buttonLabel,
      buttonUrl: payload.buttonUrl,
    },
  });

  return {
    id: row.id,
    active: row.active,
    title: row.title,
    description: row.description,
    bodyHtml: row.bodyHtml,
    footerTitle: row.footerTitle,
    buttonLabel: row.buttonLabel,
    buttonUrl: row.buttonUrl,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
