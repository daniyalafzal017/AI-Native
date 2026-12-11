"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.revokeShareSchema = exports.updateShareRoleSchema = exports.shareDocumentSchema = exports.shareRoleSchema = void 0;
const zod_1 = require("zod");
exports.shareRoleSchema = zod_1.z.enum(["VIEWER", "COMMENTER", "EDITOR"]);
exports.shareDocumentSchema = zod_1.z.object({
    userId: zod_1.z.string().min(1, "userId is required"),
    role: exports.shareRoleSchema.default("EDITOR"),
});
exports.updateShareRoleSchema = zod_1.z.object({
    userId: zod_1.z.string().min(1, "userId is required"),
    role: exports.shareRoleSchema,
});
exports.revokeShareSchema = zod_1.z.object({
    userId: zod_1.z.string().min(1, "userId is required"),
});
