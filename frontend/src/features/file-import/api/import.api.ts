import { apiFetch, getStoredActiveUserId } from "@/lib/api-client";
import { API_BASE_URL } from "@/lib/constants";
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

  async fetchSourceFileBlob(documentId: string): Promise<Blob> {
    const activeId = getStoredActiveUserId();
    const headers = new Headers();
    if (activeId) {
      headers.set("x-user-id", activeId);
    }

    const res = await fetch(
      `${API_BASE_URL}/documents/${documentId}/source-file/content`,
      {
        headers,
        cache: "no-store",
      },
    );

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(
        errData.error || `Failed to load document file (status ${res.status})`,
      );
    }
    return res.blob();
  },

  saveDocxBlob(
    documentId: string,
    blob: Blob,
    fileName: string,
    html?: string,
  ) {
    const formData = new FormData();
    formData.append(
      "file",
      new File([blob], fileName, {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }),
    );
    if (html) {
      formData.append("html", html);
    }
    return apiFetch<{ document: DocumentDTO }>(`/documents/${documentId}/docx`, {
      method: "PUT",
      body: formData,
    });
  },
};
