"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const multer_1 = __importDefault(require("multer"));
const zod_1 = require("zod");
const AppError_1 = require("../errors/AppError");
function errorHandler(err, _req, res, _next) {
    if (err instanceof AppError_1.AppError) {
        res.status(err.statusCode).json({
            error: err.message,
            ...(err.details !== undefined ? { details: err.details } : {}),
        });
        return;
    }
    if (err instanceof zod_1.ZodError) {
        const firstMessage = err.issues[0]?.message || "Validation failed";
        res.status(400).json({
            error: firstMessage,
            details: err.issues,
        });
        return;
    }
    if (err instanceof multer_1.default.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            res.status(400).json({
                error: "File exceeds the 2MB limit. Supported formats: .txt, .md, .doc, .docx (max 2MB)",
            });
            return;
        }
        res.status(400).json({ error: err.message });
        return;
    }
    console.error("Unhandled backend error:", err);
    res.status(500).json({ error: "Internal server error" });
}
