"use client";

import React from "react";
import { EmptyState } from "@/components/layout/EmptyState";
import { LoadingSkeleton } from "@/components/layout/LoadingSkeleton";
import { DocumentCard } from "./DocumentCard";
import type { DocumentDTO } from "../types/document.types";
import type { DocumentTab } from "./OwnedVsSharedTabs";

interface DocumentListProps {
  documents: DocumentDTO[];
  activeTab: DocumentTab;
  activeUserId: string;
  loading: boolean;
  emptyAction?: React.ReactNode;
  onRename: (doc: DocumentDTO) => void;
  onDelete: (doc: DocumentDTO) => void;
}

export function DocumentList({
  documents,
  activeTab,
  activeUserId,
  loading,
  emptyAction,
  onRename,
  onDelete,
}: DocumentListProps) {
  return (
    <section className="flex-1 min-w-0">
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">
            {activeTab === "owned" ? "My Documents" : "Shared with Me"}
          </h2>
          <span className="text-xs text-slate-400">
            {documents.length}{" "}
            {documents.length === 1 ? "document" : "documents"}
          </span>
        </div>

        {loading ? (
          <LoadingSkeleton rows={3} />
        ) : documents.length === 0 ? (
          <EmptyState
            title={
              activeTab === "owned"
                ? "No documents yet"
                : "Nothing shared with you yet"
            }
            description={
              activeTab === "owned"
                ? "Create a new document or import a .txt / .md file to get started."
                : "When a teammate shares a document with you, it will appear here."
            }
            action={activeTab === "owned" ? emptyAction : undefined}
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {documents.map((doc) => (
              <DocumentCard
                key={doc.id}
                document={doc}
                isOwner={doc.ownerId === activeUserId}
                activeUserId={activeUserId}
                onRename={onRename}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
