"use client";

import React, { useState } from "react";
import { UserPlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/TopNav";
import type { DocumentDTO, UserDTO } from "@/types/docs";

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  document: DocumentDTO;
  allUsers: UserDTO[];
  onUpdated: (doc: DocumentDTO) => void;
}

export function ShareModal({
  open,
  onClose,
  document,
  allUsers,
  onUpdated,
}: ShareModalProps) {
  const sharedUserIds = new Set(document.shares.map((s) => s.userId));
  const availableUsers = allUsers.filter(
    (u) => u.id !== document.ownerId && !sharedUserIds.has(u.id),
  );

  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [busy, setBusy] = useState(false);

  const effectiveSelectedId =
    selectedUserId && availableUsers.some((u) => u.id === selectedUserId)
      ? selectedUserId
      : availableUsers[0]?.id || "";

  async function handleGrantAccess(e: React.FormEvent) {
    e.preventDefault();
    if (!effectiveSelectedId) return;

    setBusy(true);
    try {
      const res = await fetch(`/api/documents/${document.id}/shares`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: effectiveSelectedId }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to share document");
      }
      toast.success("Access granted");
      setSelectedUserId("");
      onUpdated(data.document);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to share");
    } finally {
      setBusy(false);
    }
  }

  async function handleRevokeAccess(userId: string) {
    setBusy(true);
    try {
      const res = await fetch(
        `/api/documents/${document.id}/shares?userId=${encodeURIComponent(userId)}`,
        { method: "DELETE" },
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to revoke access");
      }
      toast.success("Access revoked");
      onUpdated(data.document);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to revoke");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Share "${document.title}"`}
      description="Collaborators with access can view and edit document content."
    >
      <div className="space-y-5">
        {availableUsers.length > 0 ? (
          <form onSubmit={handleGrantAccess} className="flex gap-2">
            <select
              value={effectiveSelectedId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
              disabled={busy}
            >
              {availableUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
            <Button type="submit" disabled={busy || !effectiveSelectedId}>
              <UserPlus className="h-4 w-4" />
              Share
            </Button>
          </form>
        ) : (
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
            All seeded users already have access to this document.
          </p>
        )}

        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            People with access
          </div>

          <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            <div className="flex items-center justify-between px-3 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <UserAvatar user={document.owner} size="sm" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-800 truncate">
                    {document.owner.name}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {document.owner.email}
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                Owner
              </span>
            </div>

            {document.shares.map((share) => (
              <div
                key={share.id}
                className="flex items-center justify-between px-3 py-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <UserAvatar user={share.user} size="sm" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-800 truncate">
                      {share.user.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {share.user.email}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleRevokeAccess(share.userId)}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
