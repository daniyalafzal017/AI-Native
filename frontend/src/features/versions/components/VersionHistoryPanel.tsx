"use client";

import React, { useState } from "react";
import { History, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatarBadge } from "@/features/auth/components/UserAvatarBadge";
import { formatUpdatedAt } from "@/lib/format-date";
import type { DocumentVersionDTO } from "../types/version.types";

interface VersionHistoryPanelProps {
  versions: DocumentVersionDTO[];
  loading: boolean;
  restoringId: string | null;
  canRestore: boolean;
  onRestore: (versionId: string) => Promise<void>;
  onClose: () => void;
}

function stripHtmlPreview(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140);
}

export function VersionHistoryPanel({
  versions,
  loading,
  restoringId,
  canRestore,
  onRestore,
  onClose,
}: VersionHistoryPanelProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <aside className="w-full lg:w-80 shrink-0 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col max-h-[76vh]">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Version History
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          aria-label="Close version history"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {loading ? (
          <div className="p-4 text-xs text-slate-400">Loading versions...</div>
        ) : versions.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            No saved versions yet. Save the document to create a snapshot.
          </div>
        ) : (
          versions.map((v, idx) => {
            const isLatest = idx === 0;
            const expanded = expandedId === v.id;
            return (
              <div key={v.id} className="p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <UserAvatarBadge user={v.createdBy} size="xs" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-slate-900">
                          v{v.versionNumber}
                        </span>
                        {isLatest && (
                          <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                            Current
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {v.createdBy.name} · {formatUpdatedAt(v.createdAt)}
                      </div>
                    </div>
                  </div>

                  {canRestore && !isLatest && (
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={restoringId !== null}
                      onClick={() => void onRestore(v.id)}
                      className="h-7 px-2 text-[11px]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {restoringId === v.id ? "Restoring..." : "Restore"}
                    </Button>
                  )}
                </div>

                {v.summary && (
                  <div className="text-xs font-medium text-slate-700">
                    {v.summary}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : v.id)}
                  className="text-[11px] font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  {expanded ? "Hide preview" : "Preview snapshot"}
                </button>

                {expanded && (
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-[11px] text-slate-600">
                    <div className="font-semibold text-slate-800 mb-1">
                      {v.title}
                    </div>
                    <p className="line-clamp-4">
                      {stripHtmlPreview(v.content) || "(Empty document)"}
                    </p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
