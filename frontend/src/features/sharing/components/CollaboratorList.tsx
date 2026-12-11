"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import { UserAvatarBadge } from "@/features/auth/components/UserAvatarBadge";
import type { UserDTO } from "@/features/auth/types/auth.types";
import type { DocumentShareDTO, ShareRole } from "../types/sharing.types";

interface CollaboratorListProps {
  owner: UserDTO;
  shares: DocumentShareDTO[];
  busy: boolean;
  onChangeRole: (userId: string, role: ShareRole) => void;
  onRevoke: (userId: string) => void;
}

export function CollaboratorList({
  owner,
  shares,
  busy,
  onChangeRole,
  onRevoke,
}: CollaboratorListProps) {
  return (
    <div className="space-y-2">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        People with access
      </div>

      <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
        <div className="flex items-center justify-between px-3 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <UserAvatarBadge user={owner} size="sm" />
            <div className="min-w-0">
              <div className="text-sm font-medium text-slate-800 truncate">
                {owner.name}
              </div>
              <div className="text-xs text-slate-500 truncate">
                {owner.email}
              </div>
            </div>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            Owner
          </span>
        </div>

        {shares.map((share) => (
          <div
            key={share.id}
            className="flex items-center justify-between gap-2 px-3 py-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <UserAvatarBadge user={share.user} size="sm" />
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-800 truncate">
                  {share.user.name}
                </div>
                <div className="text-xs text-slate-500 truncate">
                  {share.user.email}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <select
                value={share.role || "EDITOR"}
                disabled={busy}
                onChange={(e) =>
                  onChangeRole(share.userId, e.target.value as ShareRole)
                }
                aria-label={`Role for ${share.user.name}`}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="EDITOR">Editor</option>
                <option value="COMMENTER">Commenter</option>
                <option value="VIEWER">Viewer</option>
              </select>

              <button
                type="button"
                disabled={busy}
                onClick={() => onRevoke(share.userId)}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                title="Remove access"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
