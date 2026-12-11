"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { documentsApi } from "../api/documents.api";

export function useDocumentMutations(onSuccess?: () => Promise<void> | void) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function createDocument() {
    setCreating(true);
    try {
      const { document } = await documentsApi.create({
        title: "Untitled document",
      });
      router.push(`/docs/${document.id}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create document",
      );
      setCreating(false);
    }
  }

  async function renameDocument(id: string, title: string) {
    const trimmed = title.trim();
    if (!trimmed) {
      toast.error("Document title cannot be empty");
      return false;
    }
    setRenaming(true);
    try {
      await documentsApi.update(id, { title: trimmed });
      toast.success("Document renamed");
      await onSuccess?.();
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Rename failed");
      return false;
    } finally {
      setRenaming(false);
    }
  }

  async function deleteDocument(id: string, title: string) {
    setDeleting(true);
    try {
      await documentsApi.remove(id);
      toast.success(`Deleted "${title}"`);
      await onSuccess?.();
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
      return false;
    } finally {
      setDeleting(false);
    }
  }

  return {
    creating,
    renaming,
    deleting,
    createDocument,
    renameDocument,
    deleteDocument,
  };
}
