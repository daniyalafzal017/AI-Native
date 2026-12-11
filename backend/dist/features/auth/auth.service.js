"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = void 0;
const db_1 = require("../../config/db");
const AppError_1 = require("../../shared/errors/AppError");
exports.authService = {
    async listUsers() {
        return db_1.prisma.user.findMany({
            select: { id: true, name: true, email: true, avatarColor: true },
            orderBy: { email: "asc" },
        });
    },
    async getUserById(userId) {
        const user = await db_1.prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, name: true, email: true, avatarColor: true },
        });
        if (!user) {
            throw AppError_1.AppError.notFound("User not found");
        }
        return user;
    },
};
