"use client";

import React, { useRef } from "react";
import { FileText, Upload } from "lucide-react";

interface FileDropzoneProps {
  selectedFile: File | null;
  onSelectFile: (file: File | null) => void;
}

export function FileDropzone({
  selectedFile,
  onSelectFile,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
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
        Supported formats: .txt, .md, .doc, .docx (max 2MB)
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
        accept=".txt,.md,.doc,.docx,text/plain,text/markdown,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={(e) => onSelectFile(e.target.files?.[0] ?? null)}
        className="hidden"
      />
    </div>
  );
}
