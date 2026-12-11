import { prisma } from "../../config/db";
import { AppError } from "../../shared/errors/AppError";
import { documentsRepository } from "../documents/documents.repository";
import { documentsService } from "../documents/documents.service";

export const sharingService = {
  async grantAccess(documentId: string, ownerId: string, targetUserId: string) {
    const doc = await documentsService.getAuthorizedDocument(
      documentId,
      ownerId,
      { requireOwner: true },
    );

    if (targetUserId === doc.ownerId) {
      throw AppError.badRequest("Owner already has full access to this document");
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });
    if (!targetUser) {
      throw AppError.notFound("Target user not found");
    }

    await prisma.documentShare.upsert({
      where: {
        documentId_userId: {
          documentId,
          userId: targetUserId,
        },
      },
      update: {},
      create: {
        documentId,
        userId: targetUserId,
      },
    });

    return documentsRepository.findById(documentId);
  },

  async revokeAccess(
    documentId: string,
    ownerId: string,
    targetUserId: string,
  ) {
    await documentsService.getAuthorizedDocument(documentId, ownerId, {
      requireOwner: true,
    });

    await prisma.documentShare.deleteMany({
      where: {
        documentId,
        userId: targetUserId,
      },
    });

    return documentsRepository.findById(documentId);
  },
};
