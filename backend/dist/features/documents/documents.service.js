"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.documentsService = void 0;
const AppError_1 = require("../../shared/errors/AppError");
const documents_repository_1 = require("./documents.repository");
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
        const isOwner = doc.ownerId === userId;
        const isShared = doc.shares.some((s) => s.userId === userId);
        if (options.requireOwner && !isOwner) {
            throw AppError_1.AppError.forbidden("Forbidden: only the document owner can perform this action");
        }
        if (!isOwner && !isShared) {
            throw AppError_1.AppError.forbidden("Forbidden: you do not have access to this document");
        }
        return doc;
    },
    async createDocument(userId, input) {
        return documents_repository_1.documentsRepository.create({
            title: input.title || "Untitled document",
            content: input.content ?? "<p></p>",
            ownerId: userId,
        });
    },
    async updateDocument(documentId, userId, input) {
        const existing = await this.getAuthorizedDocument(documentId, userId);
        if (input.title !== undefined &&
            input.title !== existing.title &&
            existing.ownerId !== userId) {
            throw AppError_1.AppError.forbidden("Forbidden: only the document owner can rename this document");
        }
        return documents_repository_1.documentsRepository.updateById(documentId, {
            ...(input.title !== undefined ? { title: input.title } : {}),
            ...(input.content !== undefined ? { content: input.content } : {}),
        });
    },
    async deleteDocument(documentId, userId) {
        await this.getAuthorizedDocument(documentId, userId, {
            requireOwner: true,
        });
        await documents_repository_1.documentsRepository.deleteById(documentId);
        return { deleted: true, id: documentId };
    },
};
