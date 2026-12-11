"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Upload,
  FileText,
  Users,
  Pencil,
  Trash2,
  ExternalLink,
  Paperclip,
  Clock,
  FolderOpen,
} from "lucide-react";
import { toast } from "sonner";
import { TopNav, UserAvatar } from "@/components/TopNav";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ImportModal } from "@/components/ImportModal";
import type { DocumentDTO, UserDTO } from "@/types/docs";

interface DashboardClientProps {
  initialUsers: UserDTO[];
  initialActiveUser: UserDTO;
  initialOwned: DocumentDTO[];
  initialShared: DocumentDTO[];
}

function formatUpdatedAt(iso: string) {
  const date = new Date(iso);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function DashboardClient({
  initialUsers,
  initialActiveUser,
  initialOwned,
  initialShared,
}: DashboardClientProps) {
  const router = useRouter();
  const [users] = useState<UserDTO[]>(initialUsers);
  const [activeUser, setActiveUser] = useState<UserDTO>(initialActiveUser);
  const [owned, setOwned] = useState<DocumentDTO[]>(initialOwned);
  const [shared, setShared] = useState<DocumentDTO[]>(initialShared);
  const [activeTab, setActiveTab] = useState<"owned" | "shared">("owned");
  const [creating, setCreating] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<DocumentDTO | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renaming, setRenaming] = useState(false);

  const refreshDocuments = useCallback(async () => {
    try {
      const res = await fetch("/api/documents", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load documents");
      setOwned(data.owned);
      setShared(data.shared);
      if (data.activeUser) setActiveUser(data.activeUser);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to refresh documents",
      );
    }
  }, []);

  async function handleUserChanged(nextUser: UserDTO) {
    setActiveUser(nextUser);
    await refreshDocuments();
  }

  async function handleCreateDocument() {
    setCreating(true);
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Untitled document" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create document");
      }
      router.push(`/documents/${data.document.id}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create document",
      );
      setCreating(false);
    }
  }

  function openRenameModal(doc: DocumentDTO) {
    setRenameTarget(doc);
    setRenameValue(doc.title);
  }

  async function handleRenameSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!renameTarget) return;
    const trimmed = renameValue.trim();
    if (!trimmed) {
      toast.error("Document title cannot be empty");
      return;
    }

    setRenaming(true);
    try {
      const res = await fetch(`/api/documents/${renameTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to rename document");
      toast.success("Document renamed");
      setRenameTarget(null);
      await refreshDocuments();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Rename failed");
    } finally {
      setRenaming(false);
    }
  }

  async function handleDelete(doc: DocumentDTO) {
    if (!window.confirm(`Delete "${doc.title}"? This cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/documents/${doc.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete document");
      toast.success(`Deleted "${doc.title}"`);
      await refreshDocuments();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  }

  const displayedDocs = activeTab === "owned" ? owned : shared;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <TopNav
        users={users}
        activeUser={activeUser}
        onUserChanged={handleUserChanged}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Documents
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Create, import, and collaborate on documents in real time.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Button
              variant="secondary"
              onClick={() => setImportOpen(true)}
            >
              <Upload className="h-4 w-4" />
              Import File
            </Button>
            <Button onClick={handleCreateDocument} disabled={creating}>
              <Plus className="h-4 w-4" />
              {creating ? "Creating..." : "New Document"}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Left Navigation Sidebar */}
          <aside className="w-full lg:w-56 shrink-0">
            <nav className="flex lg:flex-col gap-1">
              <button
                type="button"
                onClick={() => setActiveTab("owned")}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === "owned"
                    ? "bg-white text-blue-700 shadow-2xs border border-slate-200"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <FileText className="h-4 w-4" />
                  My Documents
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    activeTab === "owned"
                      ? "bg-blue-50 text-blue-700"
                      : "bg-slate-200/70 text-slate-600"
                  }`}
                >
                  {owned.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("shared")}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === "shared"
                    ? "bg-white text-blue-700 shadow-2xs border border-slate-200"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Users className="h-4 w-4" />
                  Shared with Me
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    activeTab === "shared"
                      ? "bg-blue-50 text-blue-700"
                      : "bg-slate-200/70 text-slate-600"
                  }`}
                >
                  {shared.length}
                </span>
              </button>
            </nav>
          </aside>

          {/* Document List */}
          <section className="flex-1 min-w-0">
            <div className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-800">
                  {activeTab === "owned" ? "My Documents" : "Shared with Me"}
                </h2>
                <span className="text-xs text-slate-400">
                  {displayedDocs.length}{" "}
                  {displayedDocs.length === 1 ? "document" : "documents"}
                </span>
              </div>

              {displayedDocs.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <FolderOpen className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-medium text-slate-700">
                    {activeTab === "owned"
                      ? "No documents yet"
                      : "Nothing shared with you yet"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 max-w-xs">
                    {activeTab === "owned"
                      ? "Create a new document or import a .txt / .md file to get started."
                      : "When a teammate shares a document with you, it will appear here."}
                  </p>
                  {activeTab === "owned" && (
                    <div className="mt-4 flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setImportOpen(true)}
                      >
                        Import File
                      </Button>
                      <Button size="sm" onClick={handleCreateDocument}>
                        New Document
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {displayedDocs.map((doc) => {
                    const isOwner = doc.ownerId === activeUser.id;
                    return (
                      <div
                        key={doc.id}
                        className="group flex flex-col gap-3 px-5 py-4 hover:bg-slate-50/70 transition-colors sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/documents/${doc.id}`}
                              className="text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors truncate"
                            >
                              {doc.title}
                            </Link>
                            {doc.sourceFileName && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                                <Paperclip className="h-3 w-3" />
                                {doc.sourceFileName}
                              </span>
                            )}
                            {doc.shares.length > 0 && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                                <Users className="h-3 w-3" />
                                Shared ({doc.shares.length})
                              </span>
                            )}
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                              <UserAvatar user={doc.owner} size="xs" />
                              <span>
                                {isOwner ? "You" : doc.owner.name}
                              </span>
                            </span>
                            <span className="inline-flex items-center gap-1 text-slate-400">
                              <Clock className="h-3 w-3" />
                              Updated {formatUpdatedAt(doc.updatedAt)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <Link href={`/documents/${doc.id}`}>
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
                                onClick={() => openRenameModal(doc)}
                                title="Rename document"
                                aria-label={`Rename ${doc.title}`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => handleDelete(doc)}
                                title="Delete document"
                                aria-label={`Delete ${doc.title}`}
                                className="text-slate-500 hover:text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={(doc) => router.push(`/documents/${doc.id}`)}
      />

      <Dialog
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Rename Document"
      >
        <form onSubmit={handleRenameSubmit} className="space-y-4">
          <input
            type="text"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            placeholder="Document title"
            autoFocus
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setRenameTarget(null)}
              disabled={renaming}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={renaming}>
              {renaming ? "Saving..." : "Save Title"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
