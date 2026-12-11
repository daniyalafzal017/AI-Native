"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { DocumentDTO } from "@/features/documents/types/document.types";
import { sharingApi } from "../api/sharing.api";

export function useDocumentSharing(
  documentId: string,
  onUpdated: (doc: DocumentDTO) => void,
) {
  const [busy, setBusy] = useState(false);

  async function grantAccess(userId: string) {
    if (!userId) return;
    setBusy(true);
    try {
      const { document } = await sharingApi.grantAccess(documentId, userId);
      toast.success("Access granted");
      onUpdated(document);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to share");
    } finally {
      setBusy(false);
    }
  }

  async function revokeAccess(userId: string) {
    setBusy(true);
    try {
      const { document } = await sharingApi.revokeAccess(documentId, userId);
      toast.success("Access revoked");
      onUpdated(document);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to revoke");
    } finally {
      setBusy(false);
    }
  }

  return { busy, grantAccess, revokeAccess };
}
