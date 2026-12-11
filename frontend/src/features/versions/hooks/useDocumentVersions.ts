"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { DocumentDTO } from "@/features/documents/types/document.types";
import { versionsApi } from "../api/versions.api";
import type { DocumentVersionDTO } from "../types/version.types";

export function useDocumentVersions(documentId: string) {
  const [versions, setVersions] = useState<DocumentVersionDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!documentId) return;
    setLoading(true);
    try {
      const res = await versionsApi.list(documentId);
      setVersions(res.versions);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load version history",
      );
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function restoreVersion(
    versionId: string,
    onRestored: (doc: DocumentDTO) => void,
  ) {
    setRestoringId(versionId);
    try {
      const res = await versionsApi.restore(documentId, versionId);
      toast.success(`Restored document to v${res.restoredFrom}`);
      onRestored(res.document);
      await refresh();
      return true;
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to restore version",
      );
      return false;
    } finally {
      setRestoringId(null);
    }
  }

  return {
    versions,
    loading,
    restoringId,
    refresh,
    restoreVersion,
  };
}
