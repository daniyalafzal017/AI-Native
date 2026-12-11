"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.importController = void 0;
const AppError_1 = require("../../shared/errors/AppError");
const mock_auth_middleware_1 = require("../../shared/middleware/mock-auth.middleware");
const import_service_1 = require("./import.service");
exports.importController = {
    async upload(req, res) {
        const user = (0, mock_auth_middleware_1.getRequestUser)(req);
        if (!req.file) {
            throw AppError_1.AppError.badRequest("No file uploaded. Supported formats: .txt, .md, .doc, .docx (max 2MB)");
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
};
