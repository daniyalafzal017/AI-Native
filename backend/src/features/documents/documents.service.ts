import { AppError } from "../../shared/errors/AppError";
import { documentsRepository } from "./documents.repository";
import type {
  CreateDocumentInput,
  UpdateDocumentInput,
} from "./documents.schema";

export const documentsService = {
  async listForUser(userId: string) {
    const [owned, shared] = await Promise.all([
      documentsRepository.findOwnedByUser(userId),
      documentsRepository.findSharedWithUser(userId),
    ]);
    return { owned, shared };
  },

  async getAuthorizedDocument(
    documentId: string,
    userId: string,
    options: { requireOwner?: boolean } = {},
  ) {
    const doc = await documentsRepository.findById(documentId);
    if (!doc) {
      throw AppError.notFound("Document not found");
    }

    const isOwner = doc.ownerId === userId;
    const isShared = doc.shares.some((s) => s.userId === userId);

    if (options.requireOwner && !isOwner) {
      throw AppError.forbidden(
        "Forbidden: only the document owner can perform this action",
      );
    }

    if (!isOwner && !isShared) {
      throw AppError.forbidden(
        "Forbidden: you do not have access to this document",
      );
    }

    return doc;
  },

  async createDocument(userId: string, input: CreateDocumentInput) {
    return documentsRepository.create({
      title: input.title || "Untitled document",
      content: input.content ?? "<p></p>",
      ownerId: userId,
    });
  },

  async updateDocument(
    documentId: string,
    userId: string,
    input: UpdateDocumentInput,
  ) {
    const existing = await this.getAuthorizedDocument(documentId, userId);

    if (
      input.title !== undefined &&
      input.title !== existing.title &&
      existing.ownerId !== userId
    ) {
      throw AppError.forbidden(
        "Forbidden: only the document owner can rename this document",
      );
    }

    return documentsRepository.updateById(documentId, {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.content !== undefined ? { content: input.content } : {}),
    });
  },

  async deleteDocument(documentId: string, userId: string) {
    await this.getAuthorizedDocument(documentId, userId, {
      requireOwner: true,
    });
    await documentsRepository.deleteById(documentId);
    return { deleted: true, id: documentId };
  },
};
