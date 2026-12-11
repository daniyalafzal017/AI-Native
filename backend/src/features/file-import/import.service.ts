import {
  downloadSourceFile,
  getSourceFilePresignedUrl,
  uploadSourceFile,
} from "../../config/storage";
import { AppError } from "../../shared/errors/AppError";
import { documentsRepository } from "../documents/documents.repository";
import { documentsService } from "../documents/documents.service";
import {
  deriveTitleFromFileName,
  getFileExtension,
  importFileMetaSchema,
  MAX_IMPORT_FILE_SIZE,
  parseImportedFileToHtml,
  SUPPORTED_FORMATS_LABEL,
} from "./markdown.parser";

const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const CONTENT_TYPES: Record<string, string> = {
  ".md": "text/markdown",
  ".txt": "text/plain",
  ".docx": DOCX_MIME,
};

export const importService = {
  async importFile(
    userId: string,
    file: { originalname: string; buffer: Buffer; size: number },
  ) {
    importFileMetaSchema.parse({
      fileName: file.originalname,
      size: file.size,
    });

    const ext = getFileExtension(file.originalname);
    const htmlContent = await parseImportedFileToHtml(
      file.originalname,
      file.buffer,
    );

    const safeFileName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    const objectKey = `documents/${userId}/${Date.now()}-${safeFileName}`;
    const contentType = CONTENT_TYPES[ext] || "application/octet-stream";

    await uploadSourceFile({
      key: objectKey,
      body: file.buffer,
      contentType,
    });

    const title = deriveTitleFromFileName(file.originalname);

    return documentsRepository.create({
      title,
      content: htmlContent,
      ownerId: userId,
      sourceFileKey: objectKey,
      sourceFileName: file.originalname,
      sourceFileSize: file.size,
    });
  },

  async getSourceFileUrl(documentId: string, userId: string) {
    const doc = await documentsService.getAuthorizedDocument(
      documentId,
      userId,
    );

    if (!doc.sourceFileKey) {
      throw AppError.notFound(
        "This document does not have an original source file",
      );
    }

    const url = await getSourceFilePresignedUrl(
      doc.sourceFileKey,
      doc.sourceFileName,
    );

    return {
      url,
      fileName: doc.sourceFileName,
    };
  },

  async getSourceFileBuffer(documentId: string, userId: string) {
    const doc = await documentsService.getAuthorizedDocument(
      documentId,
      userId,
    );

    if (!doc.sourceFileKey) {
      throw AppError.notFound(
        "This document does not have an original source file",
      );
    }

    const { buffer, contentType } = await downloadSourceFile(
      doc.sourceFileKey,
    );

    return {
      buffer,
      contentType,
      fileName: doc.sourceFileName || "document.docx",
    };
  },

  async saveDocxVersion(
    documentId: string,
    userId: string,
    file: { buffer: Buffer; originalname: string; size: number },
    htmlOverride?: string,
  ) {
    const doc = await documentsService.getAuthorizedDocument(
      documentId,
      userId,
    );

    if (file.size <= 0 || file.size > MAX_IMPORT_FILE_SIZE) {
      throw AppError.badRequest(
        `Invalid .docx file size. ${SUPPORTED_FORMATS_LABEL}`,
      );
    }

    const safeTitle = (doc.title || "document").replace(/[^a-zA-Z0-9._-]/g, "_");
    const objectKey =
      doc.sourceFileKey && doc.sourceFileKey.toLowerCase().endsWith(".docx")
        ? doc.sourceFileKey
        : `documents/${userId}/${Date.now()}-${safeTitle}.docx`;

    await uploadSourceFile({
      key: objectKey,
      body: file.buffer,
      contentType: DOCX_MIME,
    });

    let extractedHtml = htmlOverride || doc.content;
    try {
      extractedHtml = await parseImportedFileToHtml("document.docx", file.buffer);
    } catch {
      extractedHtml = htmlOverride || doc.content;
    }

    const nextFileName =
      doc.sourceFileName && doc.sourceFileName.toLowerCase().endsWith(".docx")
        ? doc.sourceFileName
        : `${safeTitle}.docx`;

    return documentsRepository.updateById(documentId, {
      content: extractedHtml,
      sourceFileKey: objectKey,
      sourceFileName: nextFileName,
      sourceFileSize: file.size,
    });
  },
};
