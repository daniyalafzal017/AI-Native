"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.documentsRepository = exports.DOCUMENT_INCLUDE = void 0;
const db_1 = require("../../config/db");
exports.DOCUMENT_INCLUDE = {
    owner: {
        select: { id: true, name: true, email: true, avatarColor: true },
    },
    shares: {
        include: {
            user: {
                select: { id: true, name: true, email: true, avatarColor: true },
            },
        },
        orderBy: { createdAt: "asc" },
    },
};
exports.documentsRepository = {
    findOwnedByUser(userId) {
        return db_1.prisma.document.findMany({
            where: { ownerId: userId },
            include: exports.DOCUMENT_INCLUDE,
            orderBy: { updatedAt: "desc" },
        });
    },
    findSharedWithUser(userId) {
        return db_1.prisma.document.findMany({
            where: {
                ownerId: { not: userId },
                shares: { some: { userId } },
            },
            include: exports.DOCUMENT_INCLUDE,
            orderBy: { updatedAt: "desc" },
        });
    },
    findById(id) {
        return db_1.prisma.document.findUnique({
            where: { id },
            include: exports.DOCUMENT_INCLUDE,
        });
    },
    create(data) {
        return db_1.prisma.document.create({
            data,
            include: exports.DOCUMENT_INCLUDE,
        });
    },
    updateById(id, data) {
        return db_1.prisma.document.update({
            where: { id },
            data,
            include: exports.DOCUMENT_INCLUDE,
        });
    },
    deleteById(id) {
        return db_1.prisma.document.delete({
            where: { id },
        });
    },
};
