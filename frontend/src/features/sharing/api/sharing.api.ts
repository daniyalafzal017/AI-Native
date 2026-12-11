import { apiFetch } from "@/lib/api-client";
import type { DocumentDTO } from "@/features/documents/types/document.types";

export const sharingApi = {
  grantAccess(documentId: string, userId: string) {
    return apiFetch<{ document: DocumentDTO }>(
      `/documents/${documentId}/shares`,
      {
        method: "POST",
        body: JSON.stringify({ userId }),
      },
    );
  },

  revokeAccess(documentId: string, userId: string) {
    return apiFetch<{ document: DocumentDTO }>(
      `/documents/${documentId}/shares?userId=${encodeURIComponent(userId)}`,
      { method: "DELETE" },
    );
  },
};
