import { apiFetch } from "@/lib/api-client";
import type { DocumentDTO } from "@/features/documents/types/document.types";
import type { DocumentVersionDTO } from "../types/version.types";

export const versionsApi = {
  list(documentId: string) {
    return apiFetch<{ versions: DocumentVersionDTO[] }>(
      `/documents/${documentId}/versions`,
    );
  },

  restore(documentId: string, versionId: string) {
    return apiFetch<{ document: DocumentDTO; restoredFrom: number }>(
      `/documents/${documentId}/versions/${versionId}/restore`,
      { method: "POST" },
    );
  },
};
