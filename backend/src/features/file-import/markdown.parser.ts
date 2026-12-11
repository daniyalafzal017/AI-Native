import mammoth from "mammoth";
import { marked } from "marked";
import WordExtractor from "word-extractor";
import { z } from "zod";
import { AppError } from "../../shared/errors/AppError";

export const MAX_IMPORT_FILE_SIZE = 2 * 1024 * 1024; // 2MB
export const ALLOWED_IMPORT_EXTENSIONS = [
  ".txt",
  ".md",
  ".doc",
  ".docx",
] as const;

export const SUPPORTED_FORMATS_LABEL =
  "Supported formats: .txt, .md, .doc, .docx (max 2MB)";

export function getFileExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf(".");
  if (lastDot === -1) return "";
  return fileName.slice(lastDot).toLowerCase();
}

export const importFileMetaSchema = z.object({
  fileName: z
    .string()
    .trim()
    .min(1, "File name is required")
    .refine(
      (name) => {
        const ext = getFileExtension(name);
        return (ALLOWED_IMPORT_EXTENSIONS as readonly string[]).includes(ext);
      },
      {
        message: `Unsupported file format. ${SUPPORTED_FORMATS_LABEL}`,
      },
    ),
  size: z
    .number()
    .int()
    .positive("Uploaded file is empty")
    .max(
      MAX_IMPORT_FILE_SIZE,
      `File exceeds the 2MB limit. ${SUPPORTED_FORMATS_LABEL}`,
    ),
});

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function plainTextToHtml(rawText: string): string {
  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  if (!normalized) return "<p></p>";

  const paragraphs = normalized.split(/\n{2,}/);
  return paragraphs
    .map((para) => {
      const lines = para.split("\n").map(escapeHtml).join("<br>");
      return `<p>${lines}</p>`;
    })
    .join("");
}

export async function parseImportedFileToHtml(
  fileName: string,
  buffer: Buffer,
): Promise<string> {
  const ext = getFileExtension(fileName);

  if (ext === ".md") {
    const normalized = buffer.toString("utf-8").replace(/\r\n/g, "\n").trim();
    if (!normalized) return "<p></p>";
    const html = marked.parse(normalized, { async: false });
    return typeof html === "string" && html.trim() ? html.trim() : "<p></p>";
  }

  if (ext === ".docx") {
    try {
      const result = await mammoth.convertToHtml({ buffer });
      return result.value.trim() || "<p></p>";
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw AppError.badRequest(
        "Unable to read .docx file. Please ensure it is a valid, unencrypted Word (.docx) document.",
      );
    }
  }

  if (ext === ".doc") {
    try {
      const extractor = new WordExtractor();
      const extracted = await extractor.extract(buffer);
      return plainTextToHtml(extracted.getBody() || "");
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw AppError.badRequest(
        "Unable to read .doc file. Please ensure it is a valid, unencrypted Word (.doc) document.",
      );
    }
  }

  return plainTextToHtml(buffer.toString("utf-8"));
}

export function deriveTitleFromFileName(fileName: string): string {
  const ext = getFileExtension(fileName);
  const base = ext ? fileName.slice(0, -ext.length) : fileName;
  const cleaned = base.replace(/[-_]+/g, " ").trim();
  return cleaned || "Imported Document";
}
