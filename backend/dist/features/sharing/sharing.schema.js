"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shareDocumentSchema = void 0;
const zod_1 = require("zod");
exports.shareDocumentSchema = zod_1.z.object({
    userId: zod_1.z.string().min(1, "userId is required"),
});
