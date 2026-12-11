import { apiFetch } from "@/lib/api-client";
import type { DocumentDTO, DocumentListResponse } from "../types/document.types";

export const documentsApi = {
  list() {
    return apiFetch<DocumentListResponse>("/documents");
  },

  getById(id: string) {
    return apiFetch<{ document: DocumentDTO }>(`/documents/${id}`);
  },

  create(payload: { title?: string; content?: string } = {}) {
    return apiFetch<{ document: DocumentDTO }>("/documents", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  update(id: string, payload: { title?: string; content?: string }) {
    return apiFetch<{ document: DocumentDTO }>(`/documents/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  remove(id: string) {
    return apiFetch<{ deleted: boolean; id: string }>(`/documents/${id}`, {
      method: "DELETE",
    });
  },
};
