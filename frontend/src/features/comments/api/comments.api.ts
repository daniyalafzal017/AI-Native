import { apiFetch } from "@/lib/api-client";
import type { DocumentCommentDTO } from "../types/comment.types";

export const commentsApi = {
  list(documentId: string) {
    return apiFetch<{ comments: DocumentCommentDTO[] }>(
      `/documents/${documentId}/comments`,
    );
  },

  create(documentId: string, content: string) {
    return apiFetch<{ comment: DocumentCommentDTO }>(
      `/documents/${documentId}/comments`,
      {
        method: "POST",
        body: JSON.stringify({ content }),
      },
    );
  },

  toggleResolved(documentId: string, commentId: string, resolved: boolean) {
    return apiFetch<{ comment: DocumentCommentDTO }>(
      `/documents/${documentId}/comments/${commentId}`,
      {
        method: "PATCH",
        body: JSON.stringify({ resolved }),
      },
    );
  },

  remove(documentId: string, commentId: string) {
    return apiFetch<{ deleted: boolean; id: string }>(
      `/documents/${documentId}/comments/${commentId}`,
      { method: "DELETE" },
    );
  },
};
