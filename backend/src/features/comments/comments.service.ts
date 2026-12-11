import { prisma } from "../../config/db";
import { AppError } from "../../shared/errors/AppError";
import { documentsService } from "../documents/documents.service";

const COMMENT_AUTHOR_SELECT = {
  id: true,
  name: true,
  email: true,
  avatarColor: true,
};

export const commentsService = {
  async listComments(documentId: string, userId: string) {
    await documentsService.getAuthorizedDocument(documentId, userId);

    return prisma.documentComment.findMany({
      where: { documentId },
      include: {
        author: { select: COMMENT_AUTHOR_SELECT },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async createComment(documentId: string, userId: string, content: string) {
    await documentsService.getAuthorizedDocument(documentId, userId, {
      allowedRoles: ["OWNER", "EDITOR", "COMMENTER"],
    });

    return prisma.documentComment.create({
      data: {
        documentId,
        authorId: userId,
        content,
      },
      include: {
        author: { select: COMMENT_AUTHOR_SELECT },
      },
    });
  },

  async toggleResolved(
    documentId: string,
    commentId: string,
    userId: string,
    resolved: boolean,
  ) {
    await documentsService.getAuthorizedDocument(documentId, userId, {
      allowedRoles: ["OWNER", "EDITOR", "COMMENTER"],
    });

    const existing = await prisma.documentComment.findUnique({
      where: { id: commentId },
    });
    if (!existing || existing.documentId !== documentId) {
      throw AppError.notFound("Comment not found");
    }

    return prisma.documentComment.update({
      where: { id: commentId },
      data: { resolved },
      include: {
        author: { select: COMMENT_AUTHOR_SELECT },
      },
    });
  },

  async deleteComment(documentId: string, commentId: string, userId: string) {
    const doc = await documentsService.getAuthorizedDocument(
      documentId,
      userId,
    );

    const existing = await prisma.documentComment.findUnique({
      where: { id: commentId },
    });
    if (!existing || existing.documentId !== documentId) {
      throw AppError.notFound("Comment not found");
    }

    if (doc.ownerId !== userId && existing.authorId !== userId) {
      throw AppError.forbidden(
        "Forbidden: only the document owner or comment author can delete this comment",
      );
    }

    await prisma.documentComment.delete({ where: { id: commentId } });
    return { deleted: true, id: commentId };
  },
};
