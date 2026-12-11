import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getActiveUser, isDocumentOwner } from "@/lib/auth";
import { DOCUMENT_INCLUDE, getAuthorizedDocument } from "@/lib/document-service";
import { HttpError, handleApiError, jsonOk } from "@/lib/api-response";

const updateDocumentSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title cannot be empty")
      .max(200, "Title must be 200 characters or fewer")
      .optional(),
    content: z.string().optional(),
  })
  .refine((data) => data.title !== undefined || data.content !== undefined, {
    message: "At least one of title or content must be provided",
  });

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const activeUser = await getActiveUser(request);
    const document = await getAuthorizedDocument(id, activeUser.id);
    return jsonOk({ document });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const activeUser = await getActiveUser(request);
    const existing = await getAuthorizedDocument(id, activeUser.id);

    const body = await request.json();
    const parsed = updateDocumentSchema.parse(body);

    if (
      parsed.title !== undefined &&
      parsed.title !== existing.title &&
      !isDocumentOwner(existing, activeUser.id)
    ) {
      throw new HttpError(
        403,
        "Forbidden: only the document owner can rename this document",
      );
    }

    const updated = await prisma.document.update({
      where: { id },
      data: {
        ...(parsed.title !== undefined ? { title: parsed.title } : {}),
        ...(parsed.content !== undefined ? { content: parsed.content } : {}),
      },
      include: DOCUMENT_INCLUDE,
    });

    return jsonOk({ document: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const activeUser = await getActiveUser(request);
    await getAuthorizedDocument(id, activeUser.id, { requireOwner: true });

    await prisma.document.delete({ where: { id } });
    return jsonOk({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}
