"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.documentsService = void 0;
exports.getUserDocumentRole = getUserDocumentRole;
const AppError_1 = require("../../shared/errors/AppError");
const documents_repository_1 = require("./documents.repository");
const versions_service_1 = require("../versions/versions.service");
function getUserDocumentRole(doc, userId) {
    if (doc.ownerId === userId)
        return "OWNER";
    const share = doc.shares.find((s) => s.userId === userId);
    if (!share)
        return null;
    if (share.role === "VIEWER" ||
        share.role === "COMMENTER" ||
        share.role === "EDITOR") {
        return share.role;
    }
    return "EDITOR";
}
exports.documentsService = {
    async listForUser(userId) {
        const [owned, shared] = await Promise.all([
            documents_repository_1.documentsRepository.findOwnedByUser(userId),
            documents_repository_1.documentsRepository.findSharedWithUser(userId),
        ]);
        return { owned, shared };
    },
    async getAuthorizedDocument(documentId, userId, options = {}) {
        const doc = await documents_repository_1.documentsRepository.findById(documentId);
        if (!doc) {
            throw AppError_1.AppError.notFound("Document not found");
        }
        const role = getUserDocumentRole(doc, userId);
        if (options.requireOwner && role !== "OWNER") {
            throw AppError_1.AppError.forbidden("Forbidden: only the document owner can perform this action");
        }
        if (!role) {
            throw AppError_1.AppError.forbidden("Forbidden: you do not have access to this document");
        }
        if (options.allowedRoles && !options.allowedRoles.includes(role)) {
            throw AppError_1.AppError.forbidden(`Forbidden: insufficient permissions (${role}) for this action`);
        }
        return doc;
    },
    async createDocument(userId, input) {
        const created = await documents_repository_1.documentsRepository.create({
            title: input.title || "Untitled document",
            content: input.content ?? "<p></p>",
            ownerId: userId,
        });
        await versions_service_1.versionsService.recordVersion(created.id, userId, {
            title: created.title,
            content: created.content,
            sourceFileKey: created.sourceFileKey,
            summary: "Document created",
        });
        return created;
    },
    async updateDocument(documentId, userId, input) {
        const existing = await this.getAuthorizedDocument(documentId, userId, {
            allowedRoles: ["OWNER", "EDITOR"],
        });
        if (input.title !== undefined &&
            input.title !== existing.title &&
            existing.ownerId !== userId) {
            throw AppError_1.AppError.forbidden("Forbidden: only the document owner can rename this document");
        }
        const updated = await documents_repository_1.documentsRepository.updateById(documentId, {
            ...(input.title !== undefined ? { title: input.title } : {}),
            ...(input.content !== undefined ? { content: input.content } : {}),
        });
        if (input.content !== undefined) {
            await versions_service_1.versionsService.recordVersion(updated.id, userId, {
                title: updated.title,
                content: updated.content,
                sourceFileKey: updated.sourceFileKey,
                summary: "Saved document changes",
            });
        }
        return updated;
    },
    async deleteDocument(documentId, userId) {
        await this.getAuthorizedDocument(documentId, userId, {
            requireOwner: true,
        });
        await documents_repository_1.documentsRepository.deleteById(documentId);
        return { deleted: true, id: documentId };
    },
};
