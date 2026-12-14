import { collectionHandlers } from "@/features/cms/handlers";
import { activePatchSchema, galleryBodySchema, parseRecord } from "@/features/cms/parse";

const handlers = collectionHandlers({
  kind: "anonymized-case-studies",
  message: "Anonymized clinical case studies",
  parse: parseRecord(galleryBodySchema),
  patch: parseRecord(activePatchSchema),
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
