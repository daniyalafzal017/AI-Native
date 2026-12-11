import { apiFetch } from "@/lib/api-client";
import type {
  DocumentDTO,
  ShareRole,
} from "@/features/documents/types/document.types";

export const sharingApi = {
  grantAccess(documentId: string, userId: string, role: ShareRole = "EDITOR") {
    return apiFetch<{ document: DocumentDTO }>(
      `/documents/${documentId}/shares`,
      {
        method: "POST",
        body: JSON.stringify({ userId, role }),
      },
    );
  },

  updateRole(documentId: string, userId: string, role: ShareRole) {
    return apiFetch<{ document: DocumentDTO }>(
      `/documents/${documentId}/shares`,
      {
        method: "PATCH",
        body: JSON.stringify({ userId, role }),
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
