"use client";

import React from "react";
import Link from "next/link";
import {
  Clock,
  ExternalLink,
  Paperclip,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatarBadge } from "@/features/auth/components/UserAvatarBadge";
import { formatUpdatedAt } from "@/lib/format-date";
import type { DocumentDTO } from "../types/document.types";

interface DocumentCardProps {
  document: DocumentDTO;
  isOwner: boolean;
  activeUserId?: string;
  onRename: (doc: DocumentDTO) => void;
  onDelete: (doc: DocumentDTO) => void;
}

export function DocumentCard({
  document,
  isOwner,
  activeUserId,
  onRename,
  onDelete,
}: DocumentCardProps) {
  const myShare = !isOwner && activeUserId
    ? document.shares.find((s) => s.userId === activeUserId)
    : undefined;
  return (
    <div className="group flex flex-col gap-3 px-5 py-4 hover:bg-slate-50/70 transition-colors sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/docs/${document.id}`}
            className="text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors truncate"
          >
            {document.title}
          </Link>
          {document.sourceFileName && (
            <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
              <Paperclip className="h-3 w-3" />
              {document.sourceFileName}
            </span>
          )}
          {document.shares.length > 0 && isOwner && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
              <Users className="h-3 w-3" />
              Shared ({document.shares.length})
            </span>
          )}
          {myShare && (
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 capitalize">
              {(myShare.role || "EDITOR").toLowerCase()}
            </span>
          )}
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <UserAvatarBadge user={document.owner} size="xs" />
            <span>{isOwner ? "You" : document.owner.name}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Clock className="h-3 w-3" />
            Updated {formatUpdatedAt(document.updatedAt)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <Link href={`/docs/${document.id}`}>
          <Button size="sm" variant="secondary">
            <ExternalLink className="h-3.5 w-3.5" />
            Open
          </Button>
        </Link>
        {isOwner && (
          <>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onRename(document)}
              title="Rename document"
              aria-label={`Rename ${document.title}`}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onDelete(document)}
              title="Delete document"
              aria-label={`Delete ${document.title}`}
              className="text-slate-500 hover:text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
