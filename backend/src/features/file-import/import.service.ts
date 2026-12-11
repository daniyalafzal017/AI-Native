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
    const safeFileName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    const objectKey = `documents/${userId}/${Date.now()}-${safeFileName}`;
    const contentType = ext === ".md" ? "text/markdown" : "text/plain";

    await uploadSourceFile({
      key: objectKey,
      body: file.buffer,
      contentType,
    });

    const rawText = file.buffer.toString("utf-8");
    const htmlContent = parseImportedFileToHtml(file.originalname, rawText);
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
