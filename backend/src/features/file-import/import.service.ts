import {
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
  parseImportedFileToHtml,
} from "./markdown.parser";

const CONTENT_TYPES: Record<string, string> = {
  ".md": "text/markdown",
  ".txt": "text/plain",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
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
};
