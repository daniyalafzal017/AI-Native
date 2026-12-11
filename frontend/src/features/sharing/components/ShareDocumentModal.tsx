"use client";

import React, { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { useActiveUser } from "@/features/auth/hooks/useActiveUser";
import type { DocumentDTO } from "@/features/documents/types/document.types";
import { useDocumentSharing } from "../hooks/useDocumentSharing";
import { CollaboratorList } from "./CollaboratorList";
import { UserAccessSelect } from "./UserAccessSelect";

interface ShareDocumentModalProps {
  open: boolean;
  onClose: () => void;
  document: DocumentDTO;
  onUpdated: (doc: DocumentDTO) => void;
}

export function ShareDocumentModal({
  open,
  onClose,
  document,
  onUpdated,
}: ShareDocumentModalProps) {
  const { users } = useActiveUser();
  const { busy, grantAccess, revokeAccess } = useDocumentSharing(
    document.id,
    onUpdated,
  );

  const sharedUserIds = new Set(document.shares.map((s) => s.userId));
  const availableUsers = users.filter(
    (u) => u.id !== document.ownerId && !sharedUserIds.has(u.id),
  );

  const [selectedUserId, setSelectedUserId] = useState("");
  const effectiveSelectedId =
    selectedUserId && availableUsers.some((u) => u.id === selectedUserId)
      ? selectedUserId
      : (availableUsers[0]?.id ?? "");

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Share "${document.title}"`}
      description="Collaborators with access can view and edit document content."
    >
      <div className="space-y-5">
        <UserAccessSelect
          availableUsers={availableUsers}
          selectedUserId={effectiveSelectedId}
          onSelectChange={setSelectedUserId}
          onGrant={async () => {
            await grantAccess(effectiveSelectedId);
            setSelectedUserId("");
          }}
          busy={busy}
        />

        <CollaboratorList
          owner={document.owner}
          shares={document.shares}
          busy={busy}
          onRevoke={revokeAccess}
        />
      </div>
    </Dialog>
  );
}
