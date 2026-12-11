import { prisma } from "./prisma";
import { HttpError } from "./api-response";
import { canAccessDocument, isDocumentOwner } from "./auth";

export const DOCUMENT_INCLUDE = {
  owner: {
    select: { id: true, name: true, email: true, avatarColor: true },
  },
  shares: {
    include: {
      user: {
        select: { id: true, name: true, email: true, avatarColor: true },
      },
    },
    orderBy: { createdAt: "asc" as const },
  },
};

export async function getAuthorizedDocument(
  documentId: string,
  userId: string,
  options: { requireOwner?: boolean } = {},
) {
  const doc = await prisma.document.findUnique({
    where: { id: documentId },
    include: DOCUMENT_INCLUDE,
  });

  if (!doc) {
    throw new HttpError(404, "Document not found");
  }

  if (options.requireOwner) {
    if (!isDocumentOwner(doc, userId)) {
      throw new HttpError(
        403,
        "Forbidden: only the document owner can perform this action",
      );
    }
  } else if (!canAccessDocument(doc, userId)) {
    throw new HttpError(
      403,
      "Forbidden: you do not have access to this document",
    );
  }

  return doc;
}
