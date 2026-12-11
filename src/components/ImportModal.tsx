"use client";

import React, { useState, useRef } from "react";
import { Upload, FileText, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { DocumentDTO } from "@/types/docs";

interface ImportModalProps {
  open: boolean;
  onClose: () => void;
  onImported: (doc: DocumentDTO) => void;
}

const MAX_BYTES = 2 * 1024 * 1024;

export function ImportModal({ open, onClose, onImported }: ImportModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function validateFile(file: File): string | null {
    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".txt") && !lower.endsWith(".md")) {
      return "Unsupported file format. Supported formats: .txt, .md (max 2MB)";
    }
    if (file.size === 0) {
      return "The selected file is empty.";
    }
    if (file.size > MAX_BYTES) {
      return "File exceeds the 2MB limit. Supported formats: .txt, .md (max 2MB)";
    }
    return null;
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setSelectedFile(null);
      setError(null);
      return;
    }
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      setSelectedFile(file);
    } else {
      setError(null);
      setSelectedFile(file);
    }
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFile) {
      setError("Please select a .txt or .md file to import.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    setUploading(true);
    setError(null);
    try {
      const res = await fetch("/api/documents/import", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || "Failed to import file";
        setError(msg);
        toast.error(msg);
        return;
      }

      toast.success(`Imported "${data.document.title}"`);
      setSelectedFile(null);
      if (inputRef.current) inputRef.current.value = "";
      onClose();
      onImported(data.document);
    } catch {
      const msg = "Network error while uploading file";
      setError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  }

  function handleClose() {
    if (uploading) return;
    setSelectedFile(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
    onClose();
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Import Document"
      description="Upload a text or Markdown file to Neon Object Storage and open it in the editor."
    >
      <form onSubmit={handleUpload} className="space-y-4">
        <div
          onClick={() => inputRef.current?.click()}
          className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-colors cursor-pointer"
        >
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Upload className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-slate-700">
            {selectedFile ? selectedFile.name : "Click to choose a file"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Supported formats: .txt, .md (max 2MB)
          </p>
          {selectedFile && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs text-slate-600 border border-slate-200">
              <FileText className="h-3.5 w-3.5 text-blue-600" />
              <span>{(selectedFile.size / 1024).toFixed(1)} KB</span>
            </div>
          )}
          <input
            ref={inputRef}
            type="file"
            accept=".txt,.md,text/plain,text/markdown"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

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
