"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.importController = void 0;
const AppError_1 = require("../../shared/errors/AppError");
const mock_auth_middleware_1 = require("../../shared/middleware/mock-auth.middleware");
const markdown_parser_1 = require("./markdown.parser");
const import_service_1 = require("./import.service");
exports.importController = {
    async upload(req, res) {
        const user = (0, mock_auth_middleware_1.getRequestUser)(req);
        if (!req.file) {
            throw AppError_1.AppError.badRequest(`No file uploaded. ${markdown_parser_1.SUPPORTED_FORMATS_LABEL}`);
        }
        const document = await import_service_1.importService.importFile(user.id, req.file);
        res.status(201).json({ document });
    },
    async getSourceFile(req, res) {
        const user = (0, mock_auth_middleware_1.getRequestUser)(req);
        const id = String(req.params.id);
        const result = await import_service_1.importService.getSourceFileUrl(id, user.id);
        res.json(result);
    },
    async streamSourceFile(req, res) {
        const user = (0, mock_auth_middleware_1.getRequestUser)(req);
        const id = String(req.params.id);
        const { buffer, contentType, fileName } = await import_service_1.importService.getSourceFileBuffer(id, user.id);
        const safeName = fileName.replace(/"/g, "");
        res.setHeader("Content-Type", contentType);
        res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);
        res.send(buffer);
    },
    async saveDocx(req, res) {
        const user = (0, mock_auth_middleware_1.getRequestUser)(req);
        const id = String(req.params.id);
        if (!req.file) {
            throw AppError_1.AppError.badRequest("No .docx file provided to save");
        }
        const htmlOverride = typeof req.body?.html === "string" ? req.body.html : undefined;
        const document = await import_service_1.importService.saveDocxVersion(id, user.id, req.file, htmlOverride);
        res.json({ document });
    },
};
