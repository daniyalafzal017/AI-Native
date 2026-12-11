import { AppError } from "../../shared/errors/AppError";
import { documentsRepository } from "./documents.repository";
import type {
  CreateDocumentInput,
  UpdateDocumentInput,
} from "./documents.schema";
import { versionsService } from "../versions/versions.service";

export type DocumentAccessRole = "OWNER" | "EDITOR" | "COMMENTER" | "VIEWER";

export function getUserDocumentRole(
  doc: { ownerId: string; shares: Array<{ userId: string; role: string }> },
  userId: string,
): DocumentAccessRole | null {
  if (doc.ownerId === userId) return "OWNER";
  const share = doc.shares.find((s) => s.userId === userId);
  if (!share) return null;
  if (
    share.role === "VIEWER" ||
    share.role === "COMMENTER" ||
    share.role === "EDITOR"
  ) {
    return share.role;
  }
  return "EDITOR";
}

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
    options: { requireOwner?: boolean; allowedRoles?: DocumentAccessRole[] } = {},
  ) {
    const doc = await documentsRepository.findById(documentId);
    if (!doc) {
      throw AppError.notFound("Document not found");
    }

    const role = getUserDocumentRole(doc, userId);

    if (options.requireOwner && role !== "OWNER") {
      throw AppError.forbidden(
        "Forbidden: only the document owner can perform this action",
      );
    }

    if (!role) {
      throw AppError.forbidden(
        "Forbidden: you do not have access to this document",
      );
    }

    if (options.allowedRoles && !options.allowedRoles.includes(role)) {
      throw AppError.forbidden(
        `Forbidden: insufficient permissions (${role}) for this action`,
      );
    }

    return doc;
  },

  async createDocument(userId: string, input: CreateDocumentInput) {
    const created = await documentsRepository.create({
      title: input.title || "Untitled document",
      content: input.content ?? "<p></p>",
      ownerId: userId,
    });

    await versionsService.recordVersion(created.id, userId, {
      title: created.title,
      content: created.content,
      sourceFileKey: created.sourceFileKey,
      summary: "Document created",
    });

    return created;
  },

  async updateDocument(
    documentId: string,
    userId: string,
    input: UpdateDocumentInput,
  ) {
    const existing = await this.getAuthorizedDocument(documentId, userId, {
      allowedRoles: ["OWNER", "EDITOR"],
    });

    if (
      input.title !== undefined &&
      input.title !== existing.title &&
      existing.ownerId !== userId
    ) {
      throw AppError.forbidden(
        "Forbidden: only the document owner can rename this document",
      );
    }

    const updated = await documentsRepository.updateById(documentId, {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.content !== undefined ? { content: input.content } : {}),
    });

    if (input.content !== undefined) {
      await versionsService.recordVersion(updated.id, userId, {
        title: updated.title,
        content: updated.content,
        sourceFileKey: updated.sourceFileKey,
        summary: "Saved document changes",
      });
    }

    return updated;
  },

  async deleteDocument(documentId: string, userId: string) {
    await this.getAuthorizedDocument(documentId, userId, {
      requireOwner: true,
    });
    await documentsRepository.deleteById(documentId);
    return { deleted: true, id: documentId };
  },
};
