"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_USER_EMAIL = void 0;
exports.mockAuthMiddleware = mockAuthMiddleware;
exports.getRequestUser = getRequestUser;
const db_1 = require("../../config/db");
const AppError_1 = require("../errors/AppError");
exports.DEFAULT_USER_EMAIL = "alice@ajaia.test";
async function mockAuthMiddleware(req, _res, next) {
    try {
        const headerUserId = req.header("x-user-id")?.trim();
        if (headerUserId) {
            const user = await db_1.prisma.user.findUnique({
                where: { id: headerUserId },
                select: { id: true, name: true, email: true, avatarColor: true },
            });
            if (!user) {
                throw AppError_1.AppError.notFound("Active user specified in x-user-id not found");
            }
            req.activeUser = user;
            next();
            return;
        }
        const fallback = await db_1.prisma.user.findUnique({
            where: { email: exports.DEFAULT_USER_EMAIL },
            select: { id: true, name: true, email: true, avatarColor: true },
        });
        if (!fallback) {
            throw new AppError_1.AppError(500, "Seeded users not found. Please run `npm run db:seed`.");
        }
        req.activeUser = fallback;
        next();
    }
    catch (err) {
        next(err);
    }
}
function getRequestUser(req) {
    if (!req.activeUser) {
        throw new AppError_1.AppError(500, "Active user missing on request");
    }
    return req.activeUser;
}
