"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { commentsApi } from "../api/comments.api";
import type { DocumentCommentDTO } from "../types/comment.types";

export function useDocumentComments(documentId: string) {
  const [comments, setComments] = useState<DocumentCommentDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const refresh = useCallback(async () => {
    if (!documentId) return;
    setLoading(true);
    try {
      const res = await commentsApi.list(documentId);
      setComments(res.comments);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load comments",
      );
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function addComment(content: string) {
    const trimmed = content.trim();
    if (!trimmed) return false;
    setSubmitting(true);
    try {
      const { comment } = await commentsApi.create(documentId, trimmed);
      setComments((prev) => [comment, ...prev]);
      toast.success("Comment added");
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add comment");
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleResolved(commentId: string, resolved: boolean) {
    try {
      const { comment } = await commentsApi.toggleResolved(
        documentId,
        commentId,
        resolved,
      );
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? comment : c)),
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update comment",
      );
    }
  }

  async function deleteComment(commentId: string) {
    try {
      await commentsApi.remove(documentId, commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      toast.success("Comment deleted");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete comment",
      );
    }
  }

  return {
    comments,
    loading,
    submitting,
    refresh,
    addComment,
    toggleResolved,
    deleteComment,
  };
}
