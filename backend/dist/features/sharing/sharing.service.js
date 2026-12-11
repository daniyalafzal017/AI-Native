"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sharingService = void 0;
const db_1 = require("../../config/db");
const AppError_1 = require("../../shared/errors/AppError");
const documents_repository_1 = require("../documents/documents.repository");
const documents_service_1 = require("../documents/documents.service");
exports.sharingService = {
    async grantAccess(documentId, ownerId, targetUserId) {
        const doc = await documents_service_1.documentsService.getAuthorizedDocument(documentId, ownerId, { requireOwner: true });
        if (targetUserId === doc.ownerId) {
            throw AppError_1.AppError.badRequest("Owner already has full access to this document");
        }
        const targetUser = await db_1.prisma.user.findUnique({
            where: { id: targetUserId },
        });
        if (!targetUser) {
            throw AppError_1.AppError.notFound("Target user not found");
        }
        await db_1.prisma.documentShare.upsert({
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
        return documents_repository_1.documentsRepository.findById(documentId);
    },
    async revokeAccess(documentId, ownerId, targetUserId) {
        await documents_service_1.documentsService.getAuthorizedDocument(documentId, ownerId, {
            requireOwner: true,
        });
        await db_1.prisma.documentShare.deleteMany({
            where: {
                documentId,
                userId: targetUserId,
            },
        });
        return documents_repository_1.documentsRepository.findById(documentId);
    },
};
