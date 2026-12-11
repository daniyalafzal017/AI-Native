"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading1,
  Heading2,
  Pilcrow,
  List,
  ListOrdered,
  Save,
  Share2,
  ExternalLink,
  CheckCircle2,
  Loader2,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { TopNav } from "@/components/TopNav";
import { Button } from "@/components/ui/button";
import { ShareModal } from "@/components/ShareModal";
import type { DocumentDTO, UserDTO } from "@/types/docs";

interface DocumentEditorClientProps {
  documentId: string;
  initialDocument: DocumentDTO | null;
  initialAccessError?: string | null;
  initialUsers: UserDTO[];
  initialActiveUser: UserDTO;
}

type SaveStatus = "saved" | "saving" | "unsaved" | "error";

export function DocumentEditorClient({
  documentId,
  initialDocument,
  initialAccessError = null,
  initialUsers,
  initialActiveUser,
}: DocumentEditorClientProps) {
  const [users] = useState<UserDTO[]>(initialUsers);
  const [activeUser, setActiveUser] = useState<UserDTO>(initialActiveUser);
  const [doc, setDoc] = useState<DocumentDTO | null>(initialDocument);
  const [accessError, setAccessError] = useState<string | null>(
    initialAccessError,
  );
  const [title, setTitle] = useState(initialDocument?.title ?? "");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [shareOpen, setShareOpen] = useState(false);
  const [openingSource, setOpeningSource] = useState(false);

  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedContentRef = useRef<string>(initialDocument?.content ?? "");
  const lastSavedTitleRef = useRef<string>(initialDocument?.title ?? "");

  const isOwner = doc ? doc.ownerId === activeUser.id : false;

  const persistChanges = useCallback(
    async (payload: { title?: string; content?: string }) => {
      if (!doc) return;
      setSaveStatus("saving");
      try {
        const res = await fetch(`/api/documents/${doc.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to save changes");
        }
        setDoc(data.document);
        if (payload.content !== undefined) {
          lastSavedContentRef.current = payload.content;
        }
        if (payload.title !== undefined) {
          lastSavedTitleRef.current = data.document.title;
          setTitle(data.document.title);
        }
        setSaveStatus("saved");
      } catch (err) {
        setSaveStatus("error");
        toast.error(err instanceof Error ? err.message : "Failed to save");
      }
    },
    [doc],
  );

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2] },
      }),
      Underline,
      Placeholder.configure({
        placeholder: "Start writing your document...",
      }),
    ],
    content: initialDocument?.content ?? "<p></p>",
    editable: Boolean(initialDocument),
    onUpdate: ({ editor: currentEditor }) => {
      const html = currentEditor.getHTML();
      if (html === lastSavedContentRef.current) return;

      setSaveStatus("unsaved");
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
      autoSaveTimerRef.current = setTimeout(() => {
        persistChanges({ content: html });
      }, 1000);
    },
  });

  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);

  async function handleUserChanged(nextUser: UserDTO) {
    setActiveUser(nextUser);
    try {
      const res = await fetch(`/api/documents/${documentId}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setDoc(null);
        setAccessError(
          data.error || "You do not have access to this document.",
        );
        return;
      }
      setAccessError(null);
      setDoc(data.document);
      setTitle(data.document.title);
      lastSavedTitleRef.current = data.document.title;
      lastSavedContentRef.current = data.document.content;
      if (editor && editor.getHTML() !== data.document.content) {
        editor.commands.setContent(data.document.content);
      }
    } catch {
      toast.error("Failed to reload document for selected user");
    }
  }

  async function handleTitleCommit() {
    if (!doc || !isOwner) return;
    const trimmed = title.trim();
    if (!trimmed) {
      setTitle(lastSavedTitleRef.current);
      toast.error("Title cannot be empty");
      return;
    }
    if (trimmed === lastSavedTitleRef.current) return;
    await persistChanges({ title: trimmed });
  }

  function handleTitleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      e.currentTarget.blur();
    }
  }

  async function handleManualSave() {
    if (!editor || !doc) return;
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    const html = editor.getHTML();
    const payload: { title?: string; content: string } = { content: html };
    const trimmedTitle = title.trim();
    if (isOwner && trimmedTitle && trimmedTitle !== lastSavedTitleRef.current) {
      payload.title = trimmedTitle;
    }
    await persistChanges(payload);
    toast.success("Document saved");
  }

  async function handleOpenOriginalFile() {
    if (!doc) return;
    setOpeningSource(true);
    try {
      const res = await fetch(`/api/documents/${doc.id}/source-file`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to fetch source file link");
      }
      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to open original file",
      );
    } finally {
      setOpeningSource(false);
    }
  }

  if (accessError || !doc) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <TopNav
          users={users}
          activeUser={activeUser}
          onUserChanged={handleUserChanged}
        />
        <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900">
            Access Restricted
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {accessError || "Document not found or you do not have access."}
          </p>
          <Link href="/" className="mt-6">
            <Button>
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <TopNav
        users={users}
        activeUser={activeUser}
        onUserChanged={handleUserChanged}
        leftExtra={
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>
        }
      />

      {/* Document Header & Sticky Formatting Toolbar */}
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
                  onKeyDown={handleTitleKeyDown}
                  aria-label="Document title"
                  className="w-full max-w-md rounded-md border border-transparent px-2 py-1 text-lg font-semibold text-slate-900 hover:border-slate-200 focus:border-blue-500 focus:bg-white focus:outline-none truncate"
                />
              ) : (
                <div className="flex items-center gap-2 min-w-0">
                  <h1 className="text-lg font-semibold text-slate-900 truncate px-1">
                    {doc.title}
                  </h1>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    Shared by {doc.owner.name}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {/* Save Status Indicator */}
              <span className="inline-flex items-center gap-1.5 px-2 text-xs text-slate-500">
                {saveStatus === "saving" && (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                    <span>Saving...</span>
                  </>
                )}
                {saveStatus === "saved" && (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Saved</span>
                  </>
                )}
                {saveStatus === "unsaved" && (
                  <span className="text-amber-600">Unsaved changes</span>
                )}
                {saveStatus === "error" && (
                  <span className="text-red-600">Save failed</span>
                )}
              </span>

              {doc.sourceFileKey && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleOpenOriginalFile}
                  disabled={openingSource}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {openingSource ? "Opening..." : "Original File ↗"}
                </Button>
              )}

              <Button
                size="sm"
                variant="secondary"
                onClick={handleManualSave}
                disabled={saveStatus === "saving"}
              >
                <Save className="h-3.5 w-3.5" />
                Save
              </Button>

              {isOwner && (
                <Button size="sm" onClick={() => setShareOpen(true)}>
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                  {doc.shares.length > 0 && (
                    <span className="ml-0.5 rounded-full bg-blue-500 px-1.5 text-[10px]">
                      {doc.shares.length}
                    </span>
                  )}
                </Button>
              )}
            </div>
          </div>

          {/* Formatting Toolbar */}
          {editor && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1 border-t border-slate-100 pt-2.5">
              <ToolbarButton
                active={editor.isActive("bold")}
                onClick={() => editor.chain().focus().toggleBold().run()}
                label="Bold"
              >
                <Bold className="h-4 w-4" />
              </ToolbarButton>
              <ToolbarButton
                active={editor.isActive("italic")}
                onClick={() => editor.chain().focus().toggleItalic().run()}
                label="Italic"
              >
                <Italic className="h-4 w-4" />
              </ToolbarButton>
              <ToolbarButton
                active={editor.isActive("underline")}
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                label="Underline"
              >
                <UnderlineIcon className="h-4 w-4" />
              </ToolbarButton>

              <div className="mx-1.5 h-5 w-px bg-slate-200" />

              <ToolbarButton
                active={editor.isActive("heading", { level: 1 })}
                onClick={() =>
                  editor.chain().focus().toggleHeading({ level: 1 }).run()
                }
                label="Heading 1"
              >
                <Heading1 className="h-4 w-4" />
              </ToolbarButton>
              <ToolbarButton
                active={editor.isActive("heading", { level: 2 })}
                onClick={() =>
                  editor.chain().focus().toggleHeading({ level: 2 }).run()
                }
                label="Heading 2"
              >
                <Heading2 className="h-4 w-4" />
              </ToolbarButton>
              <ToolbarButton
                active={
                  editor.isActive("paragraph") &&
                  !editor.isActive("heading", { level: 1 }) &&
                  !editor.isActive("heading", { level: 2 })
                }
                onClick={() => editor.chain().focus().setParagraph().run()}
                label="Normal Text"
              >
                <Pilcrow className="h-4 w-4" />
              </ToolbarButton>

              <div className="mx-1.5 h-5 w-px bg-slate-200" />

              <ToolbarButton
                active={editor.isActive("bulletList")}
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                label="Bulleted List"
              >
                <List className="h-4 w-4" />
              </ToolbarButton>
              <ToolbarButton
                active={editor.isActive("orderedList")}
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                label="Numbered List"
              >
                <ListOrdered className="h-4 w-4" />
              </ToolbarButton>
            </div>
          )}
        </div>
      </div>

      {/* Document Page Canvas */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-xs sm:p-12">
          <EditorContent editor={editor} />
        </div>
      </main>

      {isOwner && (
        <ShareModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          document={doc}
          allUsers={users}
          onUpdated={(updatedDoc) => setDoc(updatedDoc)}
        />
      )}
    </div>
  );
}

function ToolbarButton({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
        active
          ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      {children}
    </button>
  );
}
