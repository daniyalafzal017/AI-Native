"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.importFileMetaSchema = exports.SUPPORTED_FORMATS_LABEL = exports.ALLOWED_IMPORT_EXTENSIONS = exports.MAX_IMPORT_FILE_SIZE = void 0;
exports.getFileExtension = getFileExtension;
exports.parseImportedFileToHtml = parseImportedFileToHtml;
exports.deriveTitleFromFileName = deriveTitleFromFileName;
const mammoth_1 = __importDefault(require("mammoth"));
const marked_1 = require("marked");
const word_extractor_1 = __importDefault(require("word-extractor"));
const zod_1 = require("zod");
const AppError_1 = require("../../shared/errors/AppError");
exports.MAX_IMPORT_FILE_SIZE = 2 * 1024 * 1024; // 2MB
exports.ALLOWED_IMPORT_EXTENSIONS = [
    ".txt",
    ".md",
    ".doc",
    ".docx",
];
exports.SUPPORTED_FORMATS_LABEL = "Supported formats: .txt, .md, .doc, .docx (max 2MB)";
function getFileExtension(fileName) {
    const lastDot = fileName.lastIndexOf(".");
    if (lastDot === -1)
        return "";
    return fileName.slice(lastDot).toLowerCase();
}
exports.importFileMetaSchema = zod_1.z.object({
    fileName: zod_1.z
        .string()
        .trim()
        .min(1, "File name is required")
        .refine((name) => {
        const ext = getFileExtension(name);
        return exports.ALLOWED_IMPORT_EXTENSIONS.includes(ext);
    }, {
        message: `Unsupported file format. ${exports.SUPPORTED_FORMATS_LABEL}`,
    }),
    size: zod_1.z
        .number()
        .int()
        .positive("Uploaded file is empty")
        .max(exports.MAX_IMPORT_FILE_SIZE, `File exceeds the 2MB limit. ${exports.SUPPORTED_FORMATS_LABEL}`),
});
function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
function plainTextToHtml(rawText) {
    const normalized = rawText.replace(/\r\n/g, "\n").trim();
    if (!normalized)
        return "<p></p>";
    const paragraphs = normalized.split(/\n{2,}/);
    return paragraphs
        .map((para) => {
        const lines = para.split("\n").map(escapeHtml).join("<br>");
        return `<p>${lines}</p>`;
    })
        .join("");
}
async function parseImportedFileToHtml(fileName, buffer) {
    const ext = getFileExtension(fileName);
    if (ext === ".md") {
        const normalized = buffer.toString("utf-8").replace(/\r\n/g, "\n").trim();
        if (!normalized)
            return "<p></p>";
        const html = marked_1.marked.parse(normalized, { async: false });
        return typeof html === "string" && html.trim() ? html.trim() : "<p></p>";
    }
    if (ext === ".docx") {
        try {
            const result = await mammoth_1.default.convertToHtml({ buffer });
            return result.value.trim() || "<p></p>";
        }
        catch (err) {
            if (err instanceof AppError_1.AppError)
                throw err;
            throw AppError_1.AppError.badRequest("Unable to read .docx file. Please ensure it is a valid, unencrypted Word (.docx) document.");
        }
    }
    if (ext === ".doc") {
        try {
            const extractor = new word_extractor_1.default();
            const extracted = await extractor.extract(buffer);
            return plainTextToHtml(extracted.getBody() || "");
        }
        catch (err) {
            if (err instanceof AppError_1.AppError)
                throw err;
            throw AppError_1.AppError.badRequest("Unable to read .doc file. Please ensure it is a valid, unencrypted Word (.doc) document.");
        }
    }
    return plainTextToHtml(buffer.toString("utf-8"));
}
function deriveTitleFromFileName(fileName) {
    const ext = getFileExtension(fileName);
    const base = ext ? fileName.slice(0, -ext.length) : fileName;
    const cleaned = base.replace(/[-_]+/g, " ").trim();
    return cleaned || "Imported Document";
}
