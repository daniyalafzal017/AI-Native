import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getActiveUser } from "@/lib/auth";
import { DOCUMENT_INCLUDE, getAuthorizedDocument } from "@/lib/document-service";
import { HttpError, handleApiError, jsonOk } from "@/lib/api-response";

const shareInputSchema = z.object({
  userId: z.string().min(1, "userId is required"),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const activeUser = await getActiveUser(request);
    const document = await getAuthorizedDocument(id, activeUser.id, {
      requireOwner: true,
    });

    const body = await request.json();
    const { userId } = shareInputSchema.parse(body);

    if (userId === document.ownerId) {
      throw new HttpError(400, "Owner already has full access to this document");
    }

    const targetUser = await prisma.user.findUnique({ where: { id: userId } });
    if (!targetUser) {
      throw new HttpError(404, "Target user not found");
    }

    await prisma.documentShare.upsert({
      where: {
        documentId_userId: {
          documentId: id,
          userId,
        },
      },
      update: {},
      create: {
        documentId: id,
        userId,
      },
    });

    const updated = await prisma.document.findUnique({
      where: { id },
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

    const { searchParams } = new URL(request.url);
    const queryUserId = searchParams.get("userId");
    const body = queryUserId ? { userId: queryUserId } : await request.json();
    const { userId } = shareInputSchema.parse(body);

    await prisma.documentShare.deleteMany({
      where: {
        documentId: id,
        userId,
      },
    });

    const updated = await prisma.document.findUnique({
      where: { id },
      include: DOCUMENT_INCLUDE,
    });

    return jsonOk({ document: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
