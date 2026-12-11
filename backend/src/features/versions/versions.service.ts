import { prisma } from "../../config/db";
import { AppError } from "../../shared/errors/AppError";
import { documentsRepository } from "../documents/documents.repository";
import { documentsService } from "../documents/documents.service";

const VERSION_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  avatarColor: true,
};

export const versionsService = {
  async recordVersion(
    documentId: string,
    userId: string,
    data: {
      title: string;
      content: string;
      sourceFileKey?: string | null;
      summary?: string;
    },
  ) {
    const latest = await prisma.documentVersion.findFirst({
      where: { documentId },
      orderBy: { versionNumber: "desc" },
      select: { versionNumber: true },
    });

    const nextVersion = (latest?.versionNumber ?? 0) + 1;

    return prisma.documentVersion.create({
      data: {
        documentId,
        versionNumber: nextVersion,
        title: data.title,
        content: data.content,
        sourceFileKey: data.sourceFileKey ?? null,
        summary: data.summary ?? null,
        createdById: userId,
      },
      include: {
        createdBy: { select: VERSION_USER_SELECT },
      },
    });
  },

  async listVersions(documentId: string, userId: string) {
    await documentsService.getAuthorizedDocument(documentId, userId);

    return prisma.documentVersion.findMany({
      where: { documentId },
      include: {
        createdBy: { select: VERSION_USER_SELECT },
      },
      orderBy: { versionNumber: "desc" },
    });
  },

  async restoreVersion(documentId: string, versionId: string, userId: string) {
    const doc = await documentsService.getAuthorizedDocument(
      documentId,
      userId,
      { allowedRoles: ["OWNER", "EDITOR"] },
    );

    const version = await prisma.documentVersion.findUnique({
      where: { id: versionId },
    });

    if (!version || version.documentId !== documentId) {
      throw AppError.notFound("Document version not found");
    }

    const isOwner = doc.ownerId === userId;
    const nextTitle = isOwner ? version.title : doc.title;

    const updated = await documentsRepository.updateById(documentId, {
      title: nextTitle,
      content: version.content,
      ...(version.sourceFileKey !== null
        ? { sourceFileKey: version.sourceFileKey }
        : {}),
    });

    await this.recordVersion(documentId, userId, {
      title: updated.title,
      content: updated.content,
      sourceFileKey: updated.sourceFileKey,
      summary: `Restored from v${version.versionNumber}`,
    });

    return {
      document: updated,
      restoredFrom: version.versionNumber,
    };
  },
};
