import { collectionHandlers } from "@/features/cms/handlers";
import { activeOrderPatchSchema, ourServiceBodySchema, parseRecord } from "@/features/cms/parse";

const handlers = collectionHandlers({
  kind: "our-service",
  message: "Our services",
  parse: parseRecord(ourServiceBodySchema),
  patch: parseRecord(activeOrderPatchSchema),
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
