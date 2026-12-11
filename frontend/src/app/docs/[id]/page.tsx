"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { useActiveUser } from "@/features/auth/hooks/useActiveUser";
import { documentsApi } from "@/features/documents/api/documents.api";
import type { DocumentDTO } from "@/features/documents/types/document.types";
import { RichTextEditor } from "@/features/editor/components/RichTextEditor";
import { ShareDocumentModal } from "@/features/sharing/components/ShareDocumentModal";

export default function DocumentEditorPage() {
  const params = useParams<{ id: string }>();
  const documentId = params.id;
  const { activeUser } = useActiveUser();

  const [doc, setDoc] = useState<DocumentDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    if (!activeUser || !documentId) return;
    let cancelled = false;
    setLoading(true);
    setAccessError(null);

    documentsApi
      .getById(documentId)
      .then((res) => {
        if (!cancelled) setDoc(res.document);
      })
      .catch((err) => {
        if (!cancelled) {
          setDoc(null);
          setAccessError(
            err instanceof Error
              ? err.message
              : "You do not have access to this document.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeUser, documentId]);

  const dashboardLink = (
    <Link
      href="/dashboard"
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      Dashboard
    </Link>
  );

  if (loading || !activeUser) {
    return (
      <AppShell navLeftExtra={dashboardLink}>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
          <div className="h-96 animate-pulse rounded-xl border border-slate-200 bg-white p-8" />
        </main>
      </AppShell>
    );
  }

  if (accessError || !doc) {
    return (
      <AppShell navLeftExtra={dashboardLink}>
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
          <Link href="/dashboard" className="mt-6">
            <Button>
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </main>
      </AppShell>
    );
  }

  const isOwner = doc.ownerId === activeUser.id;

  return (
    <AppShell navLeftExtra={dashboardLink}>
      <RichTextEditor
        document={doc}
        isOwner={isOwner}
        onDocumentUpdated={setDoc}
        onOpenShare={() => setShareOpen(true)}
      />

      {isOwner && (
        <ShareDocumentModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          document={doc}
          onUpdated={setDoc}
        />
      )}
    </AppShell>
  );
}
