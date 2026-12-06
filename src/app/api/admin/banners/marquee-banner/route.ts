import { collectionHandlers } from "@/features/cms/handlers";
import { activeOrderPatchSchema, marqueeItemBodySchema, parseRecord } from "@/features/cms/parse";

const handlers = collectionHandlers({
  kind: "marquee-banner",
  message: "Marquee banner items",
  parse: parseRecord(marqueeItemBodySchema),
  patch: parseRecord(activeOrderPatchSchema),
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
