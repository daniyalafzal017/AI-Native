"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.importFileMetaSchema = exports.ALLOWED_IMPORT_EXTENSIONS = exports.MAX_IMPORT_FILE_SIZE = void 0;
exports.getFileExtension = getFileExtension;
exports.parseImportedFileToHtml = parseImportedFileToHtml;
exports.deriveTitleFromFileName = deriveTitleFromFileName;
const marked_1 = require("marked");
const zod_1 = require("zod");
exports.MAX_IMPORT_FILE_SIZE = 2 * 1024 * 1024; // 2MB
exports.ALLOWED_IMPORT_EXTENSIONS = [".txt", ".md"];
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
        message: "Unsupported file format. Supported formats: .txt, .md (max 2MB)",
    }),
    size: zod_1.z
        .number()
        .int()
        .positive("Uploaded file is empty")
        .max(exports.MAX_IMPORT_FILE_SIZE, "File exceeds the 2MB limit. Supported formats: .txt, .md (max 2MB)"),
});
function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
function parseImportedFileToHtml(fileName, rawText) {
    const ext = getFileExtension(fileName);
    const normalized = rawText.replace(/\r\n/g, "\n").trim();
    if (!normalized) {
        return "<p></p>";
    }
    if (ext === ".md") {
        const html = marked_1.marked.parse(normalized, { async: false });
        return typeof html === "string" && html.trim() ? html.trim() : "<p></p>";
    }
    const paragraphs = normalized.split(/\n{2,}/);
    return paragraphs
        .map((para) => {
        const lines = para.split("\n").map(escapeHtml).join("<br>");
        return `<p>${lines}</p>`;
    })
        .join("");
}
function deriveTitleFromFileName(fileName) {
    const ext = getFileExtension(fileName);
    const base = ext ? fileName.slice(0, -ext.length) : fileName;
    const cleaned = base.replace(/[-_]+/g, " ").trim();
    return cleaned || "Imported Document";
}
