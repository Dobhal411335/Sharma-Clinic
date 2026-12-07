import { revalidatePath } from "next/cache";
import { ZodError } from "zod";

import {
  jsonData,
  jsonMessage,
  readJson,
  requestId,
  requireCmsAdmin,
  zodMessage,
} from "@/features/cms/http";
import {
  createAdminWebpage,
  deleteAdminWebpage,
  getAdminWebpage,
  listAdminWebpages,
  patchAdminWebpageMeta,
  updateAdminWebpageContent,
  WebpageServiceError,
} from "@/features/webpages/webpage.admin.service";
import {
  normalizeWebpageContentInput,
  normalizeWebpageCreateInput,
  webpageContentPatchBodySchema,
  webpageCreateBodySchema,
  webpageMetaPatchBodySchema,
} from "@/features/webpages/webpage.validation";

function revalidateStorefront() {
  revalidatePath("/", "layout");
}

function handleError(error: unknown) {
  if (error instanceof ZodError) {
    return jsonMessage(400, zodMessage(error));
  }
  if (error instanceof WebpageServiceError) {
    return jsonMessage(error.status, error.message);
  }
  throw error;
}

export async function GET(request: Request) {
  const authResult = await requireCmsAdmin();
  if (!authResult.ok) return authResult.response;
  try {
    const id = requestId(request);
    if (id) {
      const webpage = await getAdminWebpage(id);
      return jsonData(webpage, "Webpages");
    }
    const webpages = await listAdminWebpages();
    return jsonData(webpages, "Webpages");
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireCmsAdmin();
  if (!authResult.ok) return authResult.response;
  const payload = await readJson(request);
  if (!payload.ok) return payload.response;
  try {
    const body = webpageCreateBodySchema.parse(
      normalizeWebpageCreateInput(payload.body),
    );
    const created = await createAdminWebpage(body);
    revalidateStorefront();
    return jsonData(created, "Created", 201);
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: Request) {
  const authResult = await requireCmsAdmin();
  if (!authResult.ok) return authResult.response;
  const id = requestId(request);
  if (!id) return jsonMessage(400, "Missing id query parameter.");
  const payload = await readJson(request);
  if (!payload.ok) return payload.response;
  try {
    const body = webpageContentPatchBodySchema.parse(
      normalizeWebpageContentInput(payload.body),
    );
    const updated = await updateAdminWebpageContent(id, body);
    revalidateStorefront();
    return jsonData(updated, "Updated");
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request) {
  const authResult = await requireCmsAdmin();
  if (!authResult.ok) return authResult.response;
  const id = requestId(request);
  if (!id) return jsonMessage(400, "Missing id query parameter.");
  const payload = await readJson(request);
  if (!payload.ok) return payload.response;
  try {
    const body = webpageMetaPatchBodySchema.parse(
      normalizeWebpageCreateInput(payload.body),
    );
    const updated = await patchAdminWebpageMeta(id, body);
    revalidateStorefront();
    return jsonData(updated, "Updated");
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: Request) {
  const authResult = await requireCmsAdmin();
  if (!authResult.ok) return authResult.response;
  const id = requestId(request);
  if (!id) return jsonMessage(400, "Missing id query parameter.");
  try {
    await deleteAdminWebpage(id);
    revalidateStorefront();
    return jsonData({ id }, "Deleted");
  } catch (error) {
    return handleError(error);
  }
}
