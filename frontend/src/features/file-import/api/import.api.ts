import { apiFetch } from "@/lib/api-client";
import type { DocumentDTO } from "@/features/documents/types/document.types";

export const importApi = {
  uploadFile(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    return apiFetch<{ document: DocumentDTO }>("/documents/import", {
      method: "POST",
      body: formData,
    });
  },

  getSourceFileUrl(documentId: string) {
    return apiFetch<{ url: string; fileName: string | null }>(
      `/documents/${documentId}/source-file`,
    );
  },
};
