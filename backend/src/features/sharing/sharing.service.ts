import { prisma } from "../../config/db";
import { AppError } from "../../shared/errors/AppError";
import { documentsRepository } from "../documents/documents.repository";
import { documentsService } from "../documents/documents.service";
import type { ShareRoleValue } from "./sharing.schema";

export const sharingService = {
  async grantAccess(
    documentId: string,
    ownerId: string,
    targetUserId: string,
    role: ShareRoleValue = "EDITOR",
  ) {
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
      update: { role },
      create: {
        documentId,
        userId: targetUserId,
        role,
      },
    });

    return documentsRepository.findById(documentId);
  },

  async updateRole(
    documentId: string,
    ownerId: string,
    targetUserId: string,
    role: ShareRoleValue,
  ) {
    await documentsService.getAuthorizedDocument(documentId, ownerId, {
      requireOwner: true,
    });

    const existing = await prisma.documentShare.findUnique({
      where: {
        documentId_userId: {
          documentId,
          userId: targetUserId,
        },
      },
    });

    if (!existing) {
      throw AppError.notFound("Collaborator share not found");
    }

    await prisma.documentShare.update({
      where: {
        documentId_userId: {
          documentId,
          userId: targetUserId,
        },
      },
      data: { role },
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
