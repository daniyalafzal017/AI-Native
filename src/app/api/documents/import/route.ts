import { prisma } from "@/lib/prisma";
import { getActiveUser } from "@/lib/auth";
import { DOCUMENT_INCLUDE } from "@/lib/document-service";
import { HttpError, handleApiError, jsonOk } from "@/lib/api-response";
import {
  deriveTitleFromFileName,
  getFileExtension,
  importFileSchema,
  parseImportedFileToHtml,
} from "@/lib/import-parser";
import { uploadSourceFile } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const activeUser = await getActiveUser(request);
    const formData = await request.formData();
    const fileEntry = formData.get("file");

    if (!fileEntry || !(fileEntry instanceof File)) {
      throw new HttpError(
        400,
        "No file uploaded. Supported formats: .txt, .md (max 2MB)",
      );
    }

    importFileSchema.parse({
      fileName: fileEntry.name,
      size: fileEntry.size,
    });

    const arrayBuffer = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const rawText = buffer.toString("utf-8");

    const ext = getFileExtension(fileEntry.name);
    const safeFileName = fileEntry.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const objectKey = `documents/${activeUser.id}/${Date.now()}-${safeFileName}`;
    const contentType = ext === ".md" ? "text/markdown" : "text/plain";

    await uploadSourceFile({
      key: objectKey,
      body: buffer,
      contentType,
    });

    const htmlContent = parseImportedFileToHtml(fileEntry.name, rawText);
    const title = deriveTitleFromFileName(fileEntry.name);

    const document = await prisma.document.create({
      data: {
        title,
        content: htmlContent,
        ownerId: activeUser.id,
        sourceFileKey: objectKey,
        sourceFileName: fileEntry.name,
        sourceFileSize: fileEntry.size,
      },
      include: DOCUMENT_INCLUDE,
    });

    return jsonOk({ document }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
