"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Download, Eye, Pencil, Save, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/feedback/ErrorBanner";
import { useActiveUser } from "@/features/auth/hooks/useActiveUser";
import { documentsApi } from "@/features/documents/api/documents.api";
import type { DocumentDTO } from "@/features/documents/types/document.types";
import { importApi } from "@/features/file-import/api/import.api";
import type { SuperDocHandle } from "./SuperDocCanvas";
import { SaveStatusIndicator, type SaveStatus } from "./SaveStatusIndicator";
import { SourceFileBadge } from "./SourceFileBadge";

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

  const [title, setTitle] = useState(document.title);
  const [lastSavedTitle, setLastSavedTitle] = useState(document.title);
  const [documentMode, setDocumentMode] = useState<"editing" | "viewing">(
    "editing",
  );
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");

  const isDocxDocument = Boolean(
    document.sourceFileKey &&
      document.sourceFileName?.toLowerCase().endsWith(".docx"),
  );

  const [docxFile, setDocxFile] = useState<File | null>(null);
  const [loadingBinary, setLoadingBinary] = useState(isDocxDocument);
  const [loadError, setLoadError] = useState<string | null>(null);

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
  }, [document.id, isDocxDocument, document.sourceFileName]); // eslint-disable-line react-hooks/exhaustive-deps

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

      setSaveStatus("saved");
      toast.success("Document saved");
    } catch (err) {
      setSaveStatus("error");
      toast.error(err instanceof Error ? err.message : "Failed to save");
    }
  }

  async function handleDownloadDocx() {
    try {
      await editorHandleRef.current?.downloadDocx(title || document.title);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to export .docx",
      );
    }
  }

  return (
    <>
      <div className="sticky top-14 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
                    Shared by {document.owner.name}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <SaveStatusIndicator status={saveStatus} />

              {/* SuperDoc Edit / View Mode Toggle */}
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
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

              <Button
                size="sm"
                variant="secondary"
                onClick={handleDownloadDocx}
                disabled={loadingBinary}
              >
                <Download className="h-3.5 w-3.5" />
                Download .docx
              </Button>

              <Button
                size="sm"
                variant="secondary"
                onClick={handleSave}
                disabled={saveStatus === "saving" || loadingBinary}
              >
                <Save className="h-3.5 w-3.5" />
                Save
              </Button>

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

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {loadError && (
          <div className="mb-4">
            <ErrorBanner message={loadError} />
          </div>
        )}

        {loadingBinary ? (
          <div className="h-[72vh] animate-pulse rounded-xl border border-slate-200 bg-white" />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <SuperDocCanvas
              key={`${document.id}:${docxFile ? "docx" : "html"}`}
              docxFile={docxFile}
              initialHtml={isDocxDocument ? undefined : document.content}
              documentMode={documentMode}
              user={
                activeUser
                  ? { name: activeUser.name, email: activeUser.email }
                  : undefined
              }
              onDirty={() => setSaveStatus("unsaved")}
              onError={(msg) => setLoadError(msg)}
              handleRef={editorHandleRef}
            />
          </div>
        )}
      </main>
    </>
  );
}
