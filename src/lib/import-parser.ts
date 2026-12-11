import { marked } from "marked";
import { z } from "zod";

export const MAX_IMPORT_FILE_SIZE = 2 * 1024 * 1024; // 2MB
export const ALLOWED_IMPORT_EXTENSIONS = [".txt", ".md"] as const;

export function getFileExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf(".");
  if (lastDot === -1) return "";
  return fileName.slice(lastDot).toLowerCase();
}

export const importFileSchema = z.object({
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
        message: "Unsupported file format. Supported formats: .txt, .md (max 2MB)",
      },
    ),
  size: z
    .number()
    .int()
    .positive("Uploaded file is empty")
    .max(
      MAX_IMPORT_FILE_SIZE,
      "File exceeds the 2MB limit. Supported formats: .txt, .md (max 2MB)",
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

export function parseImportedFileToHtml(
  fileName: string,
  rawText: string,
): string {
  const ext = getFileExtension(fileName);
  const normalized = rawText.replace(/\r\n/g, "\n").trim();

  if (!normalized) {
    return "<p></p>";
  }

  if (ext === ".md") {
    const html = marked.parse(normalized, { async: false });
    return typeof html === "string" && html.trim() ? html.trim() : "<p></p>";
  }

  // Plain .txt -> clean paragraph HTML
  const paragraphs = normalized.split(/\n{2,}/);
  return paragraphs
    .map((para) => {
      const lines = para.split("\n").map(escapeHtml).join("<br>");
      return `<p>${lines}</p>`;
    })
    .join("");
}

export function deriveTitleFromFileName(fileName: string): string {
  const ext = getFileExtension(fileName);
  const base = ext ? fileName.slice(0, -ext.length) : fileName;
  const cleaned = base.replace(/[-_]+/g, " ").trim();
  return cleaned || "Imported Document";
}
