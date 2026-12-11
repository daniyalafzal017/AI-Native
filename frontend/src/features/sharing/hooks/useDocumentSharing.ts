"use client";

import { useState } from "react";
import { toast } from "sonner";
import type {
  DocumentDTO,
  ShareRole,
} from "@/features/documents/types/document.types";
import { sharingApi } from "../api/sharing.api";

export function useDocumentSharing(
  documentId: string,
  onUpdated: (doc: DocumentDTO) => void,
) {
  const [busy, setBusy] = useState(false);

  async function grantAccess(userId: string, role: ShareRole = "EDITOR") {
    if (!userId) return;
    setBusy(true);
    try {
      const { document } = await sharingApi.grantAccess(
        documentId,
        userId,
        role,
      );
      toast.success(`Access granted (${role.toLowerCase()})`);
      onUpdated(document);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to share");
    } finally {
      setBusy(false);
    }
  }

  async function updateRole(userId: string, role: ShareRole) {
    setBusy(true);
    try {
      const { document } = await sharingApi.updateRole(
        documentId,
        userId,
        role,
      );
      toast.success(`Role updated to ${role.toLowerCase()}`);
      onUpdated(document);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update role");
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

  return { busy, grantAccess, updateRole, revokeAccess };
}
