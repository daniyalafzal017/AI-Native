"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.importService = void 0;
const storage_1 = require("../../config/storage");
const AppError_1 = require("../../shared/errors/AppError");
const documents_repository_1 = require("../documents/documents.repository");
const documents_service_1 = require("../documents/documents.service");
const versions_service_1 = require("../versions/versions.service");
const markdown_parser_1 = require("./markdown.parser");
const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const CONTENT_TYPES = {
    ".md": "text/markdown",
    ".txt": "text/plain",
    ".docx": DOCX_MIME,
};
exports.importService = {
    async importFile(userId, file) {
        markdown_parser_1.importFileMetaSchema.parse({
            fileName: file.originalname,
            size: file.size,
        });
        const ext = (0, markdown_parser_1.getFileExtension)(file.originalname);
        const htmlContent = await (0, markdown_parser_1.parseImportedFileToHtml)(file.originalname, file.buffer);
        const safeFileName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
        const objectKey = `documents/${userId}/${Date.now()}-${safeFileName}`;
        const contentType = CONTENT_TYPES[ext] || "application/octet-stream";
        await (0, storage_1.uploadSourceFile)({
            key: objectKey,
            body: file.buffer,
            contentType,
        });
        const title = (0, markdown_parser_1.deriveTitleFromFileName)(file.originalname);
        const created = await documents_repository_1.documentsRepository.create({
            title,
            content: htmlContent,
            ownerId: userId,
            sourceFileKey: objectKey,
            sourceFileName: file.originalname,
            sourceFileSize: file.size,
        });
        await versions_service_1.versionsService.recordVersion(created.id, userId, {
            title: created.title,
            content: created.content,
            sourceFileKey: created.sourceFileKey,
            summary: `Imported ${file.originalname}`,
        });
        return created;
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
    async getSourceFileBuffer(documentId, userId) {
        const doc = await documents_service_1.documentsService.getAuthorizedDocument(documentId, userId);
        if (!doc.sourceFileKey) {
            throw AppError_1.AppError.notFound("This document does not have an original source file");
        }
        const { buffer, contentType } = await (0, storage_1.downloadSourceFile)(doc.sourceFileKey);
        return {
            buffer,
            contentType,
            fileName: doc.sourceFileName || "document.docx",
        };
    },
    async saveDocxVersion(documentId, userId, file, htmlOverride) {
        const doc = await documents_service_1.documentsService.getAuthorizedDocument(documentId, userId, { allowedRoles: ["OWNER", "EDITOR"] });
        if (file.size <= 0 || file.size > markdown_parser_1.MAX_IMPORT_FILE_SIZE) {
            throw AppError_1.AppError.badRequest(`Invalid .docx file size. ${markdown_parser_1.SUPPORTED_FORMATS_LABEL}`);
        }
        const safeTitle = (doc.title || "document").replace(/[^a-zA-Z0-9._-]/g, "_");
        // Always store a fresh timestamped key so previous versions stay immutable
        const objectKey = `documents/${userId}/${Date.now()}-${safeTitle}.docx`;
        await (0, storage_1.uploadSourceFile)({
            key: objectKey,
            body: file.buffer,
            contentType: DOCX_MIME,
        });
        let extractedHtml = htmlOverride || doc.content;
        try {
            extractedHtml = await (0, markdown_parser_1.parseImportedFileToHtml)("document.docx", file.buffer);
        }
        catch {
            extractedHtml = htmlOverride || doc.content;
        }
        const nextFileName = doc.sourceFileName && doc.sourceFileName.toLowerCase().endsWith(".docx")
            ? doc.sourceFileName
            : `${safeTitle}.docx`;
        const updated = await documents_repository_1.documentsRepository.updateById(documentId, {
            content: extractedHtml,
            sourceFileKey: objectKey,
            sourceFileName: nextFileName,
            sourceFileSize: file.size,
        });
        await versions_service_1.versionsService.recordVersion(updated.id, userId, {
            title: updated.title,
            content: updated.content,
            sourceFileKey: updated.sourceFileKey,
            summary: "Saved SuperDoc (.docx) revision",
        });
        return updated;
    },
};
