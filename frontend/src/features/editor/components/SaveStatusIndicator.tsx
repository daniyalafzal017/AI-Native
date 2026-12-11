import React from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

export type SaveStatus = "saved" | "saving" | "unsaved" | "error";

export function SaveStatusIndicator({ status }: { status: SaveStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2 text-xs text-slate-500">
      {status === "saving" && (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
          <span>Saving...</span>
        </>
      )}
      {status === "saved" && (
        <>
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          <span>Saved</span>
        </>
      )}
      {status === "unsaved" && (
        <span className="text-amber-600">Unsaved changes</span>
      )}
      {status === "error" && <span className="text-red-600">Save failed</span>}
    </span>
  );
}
