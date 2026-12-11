import { prisma } from "@/lib/prisma";
import { canAccessDocument, getActiveUser } from "@/lib/auth";
import { DOCUMENT_INCLUDE } from "@/lib/document-service";
import { DocumentEditorClient } from "@/components/DocumentEditorClient";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function DocumentPage({ params }: PageProps) {
  const { id } = await params;

  const [users, activeUser, doc] = await Promise.all([
    prisma.user.findMany({
      select: { id: true, name: true, email: true, avatarColor: true },
      orderBy: { email: "asc" },
    }),
    getActiveUser(),
    prisma.document.findUnique({
      where: { id },
      include: DOCUMENT_INCLUDE,
    }),
  ]);

  let initialAccessError: string | null = null;
  let authorizedDoc = null;

  if (!doc) {
    initialAccessError = "Document not found.";
  } else if (!canAccessDocument(doc, activeUser.id)) {
    initialAccessError =
      "You do not have permission to view this document. Switch to the owner or request access.";
  } else {
    authorizedDoc = JSON.parse(JSON.stringify(doc));
  }

  return (
    <DocumentEditorClient
      documentId={id}
      initialDocument={authorizedDoc}
      initialAccessError={initialAccessError}
      initialUsers={users}
      initialActiveUser={{
        id: activeUser.id,
        name: activeUser.name,
        email: activeUser.email,
        avatarColor: activeUser.avatarColor,
      }}
    />
  );
}
