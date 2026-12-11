"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { ErrorBanner } from "@/components/feedback/ErrorBanner";
import { useActiveUser } from "@/features/auth/hooks/useActiveUser";
import { useDocuments } from "@/features/documents/hooks/useDocuments";
import { useDocumentMutations } from "@/features/documents/hooks/useDocumentMutations";
import {
  OwnedVsSharedTabs,
  type DocumentTab,
} from "@/features/documents/components/OwnedVsSharedTabs";
import { DocumentList } from "@/features/documents/components/DocumentList";
import { CreateDocButton } from "@/features/documents/components/CreateDocButton";
import { RenameDocInput } from "@/features/documents/components/RenameDocInput";
import { ImportFileModal } from "@/features/file-import/components/ImportFileModal";
import type { DocumentDTO } from "@/features/documents/types/document.types";

export default function DashboardPage() {
  const router = useRouter();
  const { activeUser } = useActiveUser();
  const { owned, shared, loading, error, refresh } = useDocuments();
  const {
    creating,
    renaming,
    deleting,
    createDocument,
    renameDocument,
    deleteDocument,
  } = useDocumentMutations(refresh);

  const [activeTab, setActiveTab] = useState<DocumentTab>("owned");
  const [importOpen, setImportOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<DocumentDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentDTO | null>(null);

  const displayedDocs = activeTab === "owned" ? owned : shared;

  return (
    <AppShell>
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
            <Button variant="secondary" onClick={() => setImportOpen(true)}>
              <Upload className="h-4 w-4" />
              Import File
            </Button>
            <CreateDocButton creating={creating} onCreate={createDocument} />
          </div>
        </div>

        {error && (
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-red-200 bg-red-50/60 p-3">
            <ErrorBanner message={error} />
            <Button size="sm" variant="secondary" onClick={refresh}>
              Retry
            </Button>
          </div>
        )}

        <div className="flex flex-col gap-6 lg:flex-row">
          <OwnedVsSharedTabs
            activeTab={activeTab}
            onChange={setActiveTab}
            ownedCount={owned.length}
            sharedCount={shared.length}
          />

          <DocumentList
            documents={displayedDocs}
            activeTab={activeTab}
            activeUserId={activeUser?.id ?? ""}
            loading={loading || !activeUser}
            onRename={setRenameTarget}
            onDelete={setDeleteTarget}
            emptyAction={
              <>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setImportOpen(true)}
                >
                  Import File
                </Button>
                <CreateDocButton
                  size="sm"
                  creating={creating}
                  onCreate={createDocument}
                />
              </>
            }
          />
        </div>
      </main>

      <ImportFileModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={(doc) => router.push(`/docs/${doc.id}`)}
      />

      <RenameDocInput
        document={renameTarget}
        busy={renaming}
        onClose={() => setRenameTarget(null)}
        onSubmit={renameDocument}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          const ok = await deleteDocument(deleteTarget.id, deleteTarget.title);
          if (ok) setDeleteTarget(null);
        }}
        title="Delete Document"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        busy={deleting}
      />
    </AppShell>
  );
}
