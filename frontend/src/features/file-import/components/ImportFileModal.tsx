"use client";

import React from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/feedback/ErrorBanner";
import type { DocumentDTO } from "@/features/documents/types/document.types";
import { useFileImport } from "../hooks/useFileImport";
import { FileDropzone } from "./FileDropzone";

interface ImportFileModalProps {
  open: boolean;
  onClose: () => void;
  onImported: (doc: DocumentDTO) => void;
}

export function ImportFileModal({
  open,
  onClose,
  onImported,
}: ImportFileModalProps) {
  const { selectedFile, error, uploading, selectFile, reset, submit } =
    useFileImport((doc) => {
      onClose();
      onImported(doc);
    });

  function handleClose() {
    if (uploading) return;
    reset();
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submit();
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Import Document"
      description="Upload a text, Markdown, or Word (.doc/.docx) file to Neon Object Storage and open it in the editor."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FileDropzone selectedFile={selectedFile} onSelectFile={selectFile} />

        {error && <ErrorBanner message={error} />}

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={uploading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={uploading || !selectedFile}>
            {uploading ? "Importing..." : "Import & Open"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
