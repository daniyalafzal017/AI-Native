"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ChevronDown,
  Download,
  Eye,
  FileCode2,
  FileText,
  History,
  MessageSquare,
  MessageSquarePlus,
  Pencil,
  Printer,
  Save,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/feedback/ErrorBanner";
import { useActiveUser } from "@/features/auth/hooks/useActiveUser";
import { documentsApi } from "@/features/documents/api/documents.api";
import type {
  DocumentAccessRole,
  DocumentDTO,
} from "@/features/documents/types/document.types";
import { importApi } from "@/features/file-import/api/import.api";
import { useDocumentPresence } from "@/features/presence/hooks/useDocumentPresence";
import { PresenceBar } from "@/features/presence/components/PresenceBar";
import { useDocumentComments } from "@/features/comments/hooks/useDocumentComments";
import { CommentsPanel } from "@/features/comments/components/CommentsPanel";
import { useDocumentVersions } from "@/features/versions/hooks/useDocumentVersions";
import { VersionHistoryPanel } from "@/features/versions/components/VersionHistoryPanel";
import type { SuperDocHandle, SuperDocMode } from "./SuperDocCanvas";
import { SaveStatusIndicator, type SaveStatus } from "./SaveStatusIndicator";
import { SourceFileBadge } from "./SourceFileBadge";
import {
  downloadMarkdownFile,
  exportDocumentToPdf,
  htmlToFallbackMarkdown,
} from "../utils/export-document";

const SuperDocCanvas = dynamic(
  () => import("./SuperDocCanvas").then((mod) => mod.SuperDocCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="h-[72vh] animate-pulse rounded-xl border border-slate-200 bg-white" />
    ),
  },
);

interface RichTextEditorProps {
  document: DocumentDTO;
  isOwner: boolean;
  onDocumentUpdated: (doc: DocumentDTO) => void;
  onOpenShare: () => void;
}

export function RichTextEditor({
  document,
  isOwner,
  onDocumentUpdated,
  onOpenShare,
}: RichTextEditorProps) {
  const { activeUser } = useActiveUser();
  const editorHandleRef = useRef<SuperDocHandle | null>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  const effectiveRole: DocumentAccessRole = useMemo(() => {
    if (isOwner) return "OWNER";
    const share = document.shares.find((s) => s.userId === activeUser?.id);
    return share?.role ?? "VIEWER";
  }, [isOwner, document.shares, activeUser?.id]);

  const canEditContent =
    effectiveRole === "OWNER" || effectiveRole === "EDITOR";
  const canComment =
    effectiveRole === "OWNER" ||
    effectiveRole === "EDITOR" ||
    effectiveRole === "COMMENTER";

  const defaultMode: SuperDocMode = canEditContent
    ? "editing"
    : effectiveRole === "COMMENTER"
      ? "suggesting"
      : "viewing";

  const [title, setTitle] = useState(document.title);
  const [lastSavedTitle, setLastSavedTitle] = useState(document.title);
  const [documentMode, setDocumentMode] = useState<SuperDocMode>(defaultMode);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [sidePanel, setSidePanel] = useState<"comments" | "versions" | null>(
    null,
  );
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [versionReloadKey, setVersionReloadKey] = useState(0);

  const { activeUsers } = useDocumentPresence(document.id, documentMode);
  const {
    comments,
    loading: commentsLoading,
    submitting: commentSubmitting,
    addComment,
    toggleResolved,
    deleteComment,
  } = useDocumentComments(document.id);
  const {
    versions,
    loading: versionsLoading,
    restoringId,
    refresh: refreshVersions,
    restoreVersion,
  } = useDocumentVersions(document.id);

  const openCommentsCount = comments.filter((c) => !c.resolved).length;

  const isDocxDocument = Boolean(
    document.sourceFileKey &&
      document.sourceFileName?.toLowerCase().endsWith(".docx"),
  );

  const [docxFile, setDocxFile] = useState<File | null>(null);
  const [loadingBinary, setLoadingBinary] = useState(isDocxDocument);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    setDocumentMode(defaultMode);
  }, [defaultMode, document.id]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(e.target as Node)
      ) {
        setExportMenuOpen(false);
      }
    }
    window.addEventListener("mousedown", handleOutside);
    return () => window.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    setTitle(document.title);
    setLastSavedTitle(document.title);
    setSaveStatus("saved");
    setLoadError(null);

    if (!isDocxDocument) {
      setDocxFile(null);
      setLoadingBinary(false);
      return;
    }

    let cancelled = false;
    setLoadingBinary(true);

    importApi
      .fetchSourceFileBlob(document.id)
      .then((blob) => {
        if (cancelled) return;
        const file = new File(
          [blob],
          document.sourceFileName || `${document.title}.docx`,
          {
            type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          },
        );
        setDocxFile(file);
      })
      .catch((err) => {
        if (cancelled) return;
        const msg =
          err instanceof Error ? err.message : "Failed to load .docx file";
        setLoadError(msg);
        toast.error(msg);
      })
      .finally(() => {
        if (!cancelled) setLoadingBinary(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    document.id,
    isDocxDocument,
    document.sourceFileName,
    document.sourceFileKey,
    versionReloadKey,
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleTitleCommit() {
    if (!isOwner) return;
    const trimmed = title.trim();
    if (!trimmed) {
      setTitle(lastSavedTitle);
      toast.error("Title cannot be empty");
      return;
    }
    if (trimmed === lastSavedTitle) return;

    setSaveStatus("saving");
    try {
      const { document: updated } = await documentsApi.update(document.id, {
        title: trimmed,
      });
      setLastSavedTitle(updated.title);
      setTitle(updated.title);
      onDocumentUpdated(updated);
      setSaveStatus("saved");
    } catch (err) {
      setSaveStatus("error");
      toast.error(err instanceof Error ? err.message : "Failed to rename");
    }
  }

  async function handleSave() {
    if (!canEditContent) return;
    setSaveStatus("saving");
    try {
      const trimmedTitle = title.trim();
      if (isOwner && trimmedTitle && trimmedTitle !== lastSavedTitle) {
        const { document: renamed } = await documentsApi.update(document.id, {
          title: trimmedTitle,
        });
        setLastSavedTitle(renamed.title);
      }

      const [blob, html] = await Promise.all([
        editorHandleRef.current?.exportDocxBlob() ?? Promise.resolve(null),
        editorHandleRef.current?.getHtml() ?? Promise.resolve(null),
      ]);

      if (blob && blob.size > 0) {
        const safeName = `${(trimmedTitle || document.title || "document").replace(/\.docx$/i, "")}.docx`;
        const { document: saved } = await importApi.saveDocxBlob(
          document.id,
          blob,
          safeName,
          html ?? undefined,
        );
        onDocumentUpdated(saved);
      } else if (html !== null) {
        const { document: saved } = await documentsApi.update(document.id, {
          content: html,
        });
        onDocumentUpdated(saved);
      }

      await refreshVersions();
      setSaveStatus("saved");
      toast.success("Document saved");
    } catch (err) {
      setSaveStatus("error");
      toast.error(err instanceof Error ? err.message : "Failed to save");
    }
  }

  async function handleDownloadDocx() {
    setExportMenuOpen(false);
    try {
      await editorHandleRef.current?.downloadDocx(title || document.title);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to export .docx",
      );
    }
  }

  async function handleDownloadMarkdown() {
    setExportMenuOpen(false);
    try {
      const md = await editorHandleRef.current?.getMarkdown();
      if (md && md.trim()) {
        downloadMarkdownFile(title || document.title, md);
        return;
      }
      const html =
        (await editorHandleRef.current?.getHtml()) || document.content;
      downloadMarkdownFile(
        title || document.title,
        htmlToFallbackMarkdown(html),
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to export Markdown",
      );
    }
  }

  async function handleExportPdf() {
    setExportMenuOpen(false);
    try {
      const html =
        (await editorHandleRef.current?.getHtml()) || document.content;
      exportDocumentToPdf(title || document.title, html);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to export PDF");
    }
  }

  return (
    <>
      <div className="sticky top-14 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              {isOwner ? (
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={handleTitleCommit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.currentTarget.blur();
                    }
                  }}
                  aria-label="Document title"
                  className="w-full max-w-md rounded-md border border-transparent px-2 py-1 text-lg font-semibold text-slate-900 hover:border-slate-200 focus:border-blue-500 focus:bg-white focus:outline-none truncate"
                />
              ) : (
                <div className="flex items-center gap-2 min-w-0">
                  <h1 className="text-lg font-semibold text-slate-900 truncate px-1">
                    {document.title}
                  </h1>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {effectiveRole.toLowerCase()} · {document.owner.name}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <PresenceBar
                activeUsers={activeUsers}
                currentUserId={activeUser?.id}
              />

              {canEditContent && <SaveStatusIndicator status={saveStatus} />}

              {/* Mode Switcher: Edit / Suggest / View (respects user's role) */}
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                {canEditContent && (
                  <button
                    type="button"
                    onClick={() => setDocumentMode("editing")}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      documentMode === "editing"
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                )}

                {canComment && (
                  <button
                    type="button"
                    onClick={() => setDocumentMode("suggesting")}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      documentMode === "suggesting"
                        ? "bg-white text-amber-700 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <MessageSquarePlus className="h-3 w-3" />
                    Suggest
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setDocumentMode("viewing")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    documentMode === "viewing"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  View
                </button>
              </div>

              <SourceFileBadge
                documentId={document.id}
                sourceFileKey={document.sourceFileKey}
              />

              {/* Export Dropdown (.docx, .md, .pdf) */}
              <div className="relative" ref={exportMenuRef}>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setExportMenuOpen((p) => !p)}
                  disabled={loadingBinary}
                >
                  <Download className="h-3.5 w-3.5" />
                  Export
                  <ChevronDown className="h-3 w-3 text-slate-400" />
                </Button>

                {exportMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-48 rounded-xl border border-slate-200 bg-white p-1 shadow-lg z-40">
                    <button
                      type="button"
                      onClick={() => void handleDownloadDocx()}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5 text-blue-600" />
                      Word (.docx)
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDownloadMarkdown()}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <FileCode2 className="h-3.5 w-3.5 text-indigo-600" />
                      Markdown (.md)
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleExportPdf()}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Printer className="h-3.5 w-3.5 text-rose-600" />
                      Print / PDF (.pdf)
                    </button>
                  </div>
                )}
              </div>

              <Button
                size="sm"
                variant={sidePanel === "comments" ? "default" : "secondary"}
                onClick={() =>
                  setSidePanel((p) => (p === "comments" ? null : "comments"))
                }
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Comments
                {openCommentsCount > 0 && (
                  <span className="ml-0.5 rounded-full bg-blue-100 px-1.5 text-[10px] font-semibold text-blue-700">
                    {openCommentsCount}
                  </span>
                )}
              </Button>

              <Button
                size="sm"
                variant={sidePanel === "versions" ? "default" : "secondary"}
                onClick={() =>
                  setSidePanel((p) => (p === "versions" ? null : "versions"))
                }
              >
                <History className="h-3.5 w-3.5" />
                History
              </Button>

              {canEditContent && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleSave}
                  disabled={saveStatus === "saving" || loadingBinary}
                >
                  <Save className="h-3.5 w-3.5" />
                  Save
                </Button>
              )}

              {isOwner && (
                <Button size="sm" onClick={onOpenShare}>
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                  {document.shares.length > 0 && (
                    <span className="ml-0.5 rounded-full bg-blue-500 px-1.5 text-[10px]">
                      {document.shares.length}
                    </span>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {loadError && (
          <div className="mb-4">
            <ErrorBanner message={loadError} />
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-5 items-start">
          <div className="flex-1 min-w-0 w-full">
            {loadingBinary ? (
              <div className="h-[72vh] animate-pulse rounded-xl border border-slate-200 bg-white" />
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                <SuperDocCanvas
                  key={`${document.id}:${versionReloadKey}:${docxFile ? "docx" : "html"}`}
                  docxFile={docxFile}
                  initialHtml={isDocxDocument ? undefined : document.content}
                  documentMode={documentMode}
                  user={
                    activeUser
                      ? { name: activeUser.name, email: activeUser.email }
                      : undefined
                  }
                  onDirty={() => {
                    if (canEditContent) setSaveStatus("unsaved");
                  }}
                  onError={(msg) => setLoadError(msg)}
                  handleRef={editorHandleRef}
                />
              </div>
            )}
          </div>

          {sidePanel === "comments" && (
            <CommentsPanel
              comments={comments}
              loading={commentsLoading}
              submitting={commentSubmitting}
              canComment={canComment}
              isOwner={isOwner}
              currentUserId={activeUser?.id}
              onAdd={addComment}
              onToggleResolved={toggleResolved}
              onDelete={deleteComment}
              onClose={() => setSidePanel(null)}
            />
          )}

          {sidePanel === "versions" && (
            <VersionHistoryPanel
              versions={versions}
              loading={versionsLoading}
              restoringId={restoringId}
              canRestore={canEditContent}
              onRestore={async (versionId) => {
                await restoreVersion(versionId, (restoredDoc) => {
                  onDocumentUpdated(restoredDoc);
                  setVersionReloadKey((k) => k + 1);
                  setSaveStatus("saved");
                });
              }}
              onClose={() => setSidePanel(null)}
            />
          )}
        </div>
      </main>
    </>
  );
}
