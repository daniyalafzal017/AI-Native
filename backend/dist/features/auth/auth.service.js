"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = void 0;
const db_1 = require("../../config/db");
const AppError_1 = require("../../shared/errors/AppError");
const password_util_1 = require("./password.util");
const AVATAR_COLORS = [
    "#2563eb",
    "#059669",
    "#7c3aed",
    "#db2777",
    "#d97706",
    "#0891b2",
    "#4f46e5",
];
const USER_PUBLIC_SELECT = {
    id: true,
    name: true,
    email: true,
    avatarColor: true,
};
exports.authService = {
    async listUsers() {
        return db_1.prisma.user.findMany({
            select: USER_PUBLIC_SELECT,
            orderBy: { email: "asc" },
        });
    },
    async getUserById(userId) {
        const user = await db_1.prisma.user.findUnique({
            where: { id: userId },
            select: USER_PUBLIC_SELECT,
        });
        if (!user) {
            throw AppError_1.AppError.notFound("User not found");
        }
        return user;
    },
    async register(input) {
        const existing = await db_1.prisma.user.findUnique({
            where: { email: input.email },
        });
        if (existing) {
            throw AppError_1.AppError.badRequest("An account with this email already exists");
        }
        const colorIndex = Math.abs(input.email.charCodeAt(0)) % AVATAR_COLORS.length;
        const user = await db_1.prisma.user.create({
            data: {
                name: input.name,
                email: input.email,
                passwordHash: (0, password_util_1.hashPassword)(input.password),
                avatarColor: AVATAR_COLORS[colorIndex],
            },
            select: USER_PUBLIC_SELECT,
        });
        return user;
    },
    async login(input) {
        const user = await db_1.prisma.user.findUnique({
            where: { email: input.email },
        });
        if (!user || !user.passwordHash) {
            throw AppError_1.AppError.unauthorized("Invalid email or password");
        }
        const valid = (0, password_util_1.verifyPassword)(input.password, user.passwordHash);
        if (!valid) {
            throw AppError_1.AppError.unauthorized("Invalid email or password");
        }
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            avatarColor: user.avatarColor,
        };
    },
};
