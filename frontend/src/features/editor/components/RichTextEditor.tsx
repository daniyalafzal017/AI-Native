"use client";

import React, { useEffect, useState } from "react";
import { EditorContent } from "@tiptap/react";
import { Save, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { DocumentDTO } from "@/features/documents/types/document.types";
import { useAutoSave } from "../hooks/useAutoSave";
import { useEditorConfig } from "../hooks/useEditorConfig";
import { serializeEditorHtml } from "../utils/editor-serializers";
import { EditorToolbar } from "./EditorToolbar";
import { SaveStatusIndicator } from "./SaveStatusIndicator";
import { SourceFileBadge } from "./SourceFileBadge";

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
  const [title, setTitle] = useState(document.title);
  const {
    status,
    lastSavedTitleRef,
    lastSavedContentRef,
    scheduleContentSave,
    saveImmediately,
  } = useAutoSave(document, onDocumentUpdated);

  const editor = useEditorConfig({
    initialContent: document.content,
    editable: true,
    onContentChange: scheduleContentSave,
  });

  useEffect(() => {
    setTitle(document.title);
    lastSavedTitleRef.current = document.title;
    lastSavedContentRef.current = document.content;
    if (editor && editor.getHTML() !== document.content) {
      editor.commands.setContent(document.content);
    }
  }, [document.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleTitleCommit() {
    if (!isOwner) return;
    const trimmed = title.trim();
    if (!trimmed) {
      setTitle(lastSavedTitleRef.current);
      toast.error("Title cannot be empty");
      return;
    }
    if (trimmed === lastSavedTitleRef.current) return;
    await saveImmediately({ title: trimmed });
  }

  async function handleManualSave() {
    const html = serializeEditorHtml(editor);
    const payload: { title?: string; content: string } = { content: html };
    const trimmedTitle = title.trim();
    if (isOwner && trimmedTitle && trimmedTitle !== lastSavedTitleRef.current) {
      payload.title = trimmedTitle;
    }
    await saveImmediately(payload);
    toast.success("Document saved");
  }

  return (
    <>
      <div className="sticky top-14 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto max-w-5xl px-4 py-3 sm:px-6">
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
              <SaveStatusIndicator status={status} />

              <SourceFileBadge
                documentId={document.id}
                sourceFileKey={document.sourceFileKey}
              />

              <Button
                size="sm"
                variant="secondary"
                onClick={handleManualSave}
                disabled={status === "saving"}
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

          <EditorToolbar editor={editor} />
        </div>
      </div>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-xs sm:p-12">
          <EditorContent editor={editor} />
        </div>
      </main>
    </>
  );
}
