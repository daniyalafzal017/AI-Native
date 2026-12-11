"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  MessageSquare,
  RotateCcw,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatarBadge } from "@/features/auth/components/UserAvatarBadge";
import { formatUpdatedAt } from "@/lib/format-date";
import type { DocumentCommentDTO } from "../types/comment.types";

interface CommentsPanelProps {
  comments: DocumentCommentDTO[];
  loading: boolean;
  submitting: boolean;
  canComment: boolean;
  isOwner: boolean;
  currentUserId?: string;
  onAdd: (content: string) => Promise<boolean>;
  onToggleResolved: (id: string, resolved: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onClose: () => void;
}

export function CommentsPanel({
  comments,
  loading,
  submitting,
  canComment,
  isOwner,
  currentUserId,
  onAdd,
  onToggleResolved,
  onDelete,
  onClose,
}: CommentsPanelProps) {
  const [filter, setFilter] = useState<"open" | "resolved">("open");
  const [draft, setDraft] = useState("");

  const openCount = comments.filter((c) => !c.resolved).length;
  const resolvedCount = comments.length - openCount;
  const filtered = comments.filter((c) =>
    filter === "open" ? !c.resolved : c.resolved,
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ok = await onAdd(draft);
    if (ok) setDraft("");
  }

  return (
    <aside className="w-full lg:w-80 shrink-0 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col max-h-[76vh]">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">Comments</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          aria-label="Close comments panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex gap-1 border-b border-slate-100 px-4 py-2">
        <button
          type="button"
          onClick={() => setFilter("open")}
          className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
            filter === "open"
              ? "bg-blue-50 text-blue-700"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Open ({openCount})
        </button>
        <button
          type="button"
          onClick={() => setFilter("resolved")}
          className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
            filter === "resolved"
              ? "bg-blue-50 text-blue-700"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Resolved ({resolvedCount})
        </button>
      </div>

      {canComment ? (
        <form
          onSubmit={handleSubmit}
          className="border-b border-slate-100 p-3 space-y-2"
        >
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a comment..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none resize-none"
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={submitting || !draft.trim()}
            >
              <Send className="h-3 w-3" />
              {submitting ? "Posting..." : "Comment"}
            </Button>
          </div>
        </form>
      ) : (
        <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-500">
          View-only access: ask the owner for Commenter or Editor access to post
          comments.
        </div>
      )}

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {loading ? (
          <div className="p-4 text-xs text-slate-400">Loading comments...</div>
        ) : filtered.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            No {filter} comments yet.
          </div>
        ) : (
          filtered.map((comment) => {
            const canDelete = isOwner || comment.authorId === currentUserId;
            return (
              <div key={comment.id} className="p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <UserAvatarBadge user={comment.author} size="xs" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 truncate">
                        {comment.author.name}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {formatUpdatedAt(comment.createdAt)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {canComment && (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleResolved(comment.id, !comment.resolved)
                        }
                        title={
                          comment.resolved
                            ? "Reopen comment"
                            : "Resolve comment"
                        }
                        className="rounded p-1 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 cursor-pointer"
                      >
                        {comment.resolved ? (
                          <RotateCcw className="h-3.5 w-3.5" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(comment.id)}
                        title="Delete comment"
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {comment.content}
                </p>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
