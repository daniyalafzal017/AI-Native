"use client";

import { useState } from "react";
import { toast } from "sonner";
import { MAX_IMPORT_FILE_SIZE } from "@/lib/constants";
import type { DocumentDTO } from "@/features/documents/types/document.types";
import { importApi } from "../api/import.api";

export function validateImportFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  const validExt = [".txt", ".md", ".doc", ".docx"].some((ext) =>
    lower.endsWith(ext),
  );
  if (!validExt) {
    return "Unsupported file format. Supported formats: .txt, .md, .doc, .docx (max 2MB)";
  }
  if (file.size === 0) {
    return "The selected file is empty.";
  }
  if (file.size > MAX_IMPORT_FILE_SIZE) {
    return "File exceeds the 2MB limit. Supported formats: .txt, .md, .doc, .docx (max 2MB)";
  }
  return null;
}

export function useFileImport(onImported: (doc: DocumentDTO) => void) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  function selectFile(file: File | null) {
    if (!file) {
      setSelectedFile(null);
      setError(null);
      return;
    }
    setSelectedFile(file);
    setError(validateImportFile(file));
  }

  function reset() {
    setSelectedFile(null);
    setError(null);
  }

  async function submit() {
    if (!selectedFile) {
      setError("Please select a .txt, .md, .doc, or .docx file to import.");
      return false;
    }
    setUploading(true);
    setError(null);
    try {
      const { document } = await importApi.uploadFile(selectedFile);
      toast.success(`Imported "${document.title}"`);
      reset();
      onImported(document);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to import file";
      setError(msg);
      toast.error(msg);
      return false;
    } finally {
      setUploading(false);
    }
  }

  return {
    selectedFile,
    error,
    uploading,
    selectFile,
    reset,
    submit,
  };
}
