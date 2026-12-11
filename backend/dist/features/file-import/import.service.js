"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.importService = void 0;
const storage_1 = require("../../config/storage");
const AppError_1 = require("../../shared/errors/AppError");
const documents_repository_1 = require("../documents/documents.repository");
const documents_service_1 = require("../documents/documents.service");
const markdown_parser_1 = require("./markdown.parser");
exports.importService = {
    async importFile(userId, file) {
        markdown_parser_1.importFileMetaSchema.parse({
            fileName: file.originalname,
            size: file.size,
        });
        const ext = (0, markdown_parser_1.getFileExtension)(file.originalname);
        const safeFileName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
        const objectKey = `documents/${userId}/${Date.now()}-${safeFileName}`;
        const contentType = ext === ".md" ? "text/markdown" : "text/plain";
        await (0, storage_1.uploadSourceFile)({
            key: objectKey,
            body: file.buffer,
            contentType,
        });
        const rawText = file.buffer.toString("utf-8");
        const htmlContent = (0, markdown_parser_1.parseImportedFileToHtml)(file.originalname, rawText);
        const title = (0, markdown_parser_1.deriveTitleFromFileName)(file.originalname);
        return documents_repository_1.documentsRepository.create({
            title,
            content: htmlContent,
            ownerId: userId,
            sourceFileKey: objectKey,
            sourceFileName: file.originalname,
            sourceFileSize: file.size,
        });
    },
    async getSourceFileUrl(documentId, userId) {
        const doc = await documents_service_1.documentsService.getAuthorizedDocument(documentId, userId);
        if (!doc.sourceFileKey) {
            throw AppError_1.AppError.notFound("This document does not have an original source file");
        }
        const url = await (0, storage_1.getSourceFilePresignedUrl)(doc.sourceFileKey, doc.sourceFileName);
        return {
            url,
            fileName: doc.sourceFileName,
        };
    },
};
