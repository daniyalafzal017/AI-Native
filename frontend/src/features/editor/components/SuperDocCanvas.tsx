"use client";

import React, { useImperativeHandle, useRef } from "react";
import {
  SuperDocEditor,
  type SuperDocInstance,
  type SuperDocRef,
} from "@superdoc-dev/react";
import "@superdoc-dev/react/style.css";

export type SuperDocMode = "editing" | "suggesting" | "viewing";

export interface SuperDocHandle {
  exportDocxBlob: () => Promise<Blob | null>;
  downloadDocx: (fileName: string) => Promise<void>;
  getHtml: () => Promise<string | null>;
  getMarkdown: () => Promise<string | null>;
}

interface SuperDocCanvasProps {
  docxFile?: File | null;
  initialHtml?: string;
  documentMode: SuperDocMode;
  user?: { name: string; email: string };
  onReady?: () => void;
  onDirty?: () => void;
  onError?: (message: string) => void;
  handleRef: React.RefObject<SuperDocHandle | null>;
}

export function SuperDocCanvas({
  docxFile,
  initialHtml,
  documentMode,
  user,
  onReady,
  onDirty,
  onError,
  handleRef,
}: SuperDocCanvasProps) {
  const superdocRef = useRef<SuperDocRef>(null);
  const instanceRef = useRef<SuperDocInstance | null>(null);
  const hydratingHtmlRef = useRef(false);

  useImperativeHandle(
    handleRef,
    () => ({
      async exportDocxBlob() {
        const instance =
          superdocRef.current?.getInstance() ?? instanceRef.current;
        if (!instance) return null;
        return instance.export({
          exportType: ["docx"],
          triggerDownload: false,
        });
      },

      async downloadDocx(fileName: string) {
        const instance =
          superdocRef.current?.getInstance() ?? instanceRef.current;
        if (!instance) return;
        const cleanName =
          fileName.replace(/\.docx$/i, "").trim() || "document";
        await instance.export({
          exportType: ["docx"],
          exportedName: cleanName,
          triggerDownload: true,
        });
      },

      async getHtml() {
        const instance =
          superdocRef.current?.getInstance() ?? instanceRef.current;
        const docApi = instance?.activeEditor?.doc;
        if (!docApi?.getHtml) return null;
        const html = await docApi.getHtml({});
        return typeof html === "string" ? html : null;
      },

      async getMarkdown() {
        const instance =
          superdocRef.current?.getInstance() ?? instanceRef.current;
        const docApi = instance?.activeEditor?.doc;
        if (!docApi?.getMarkdown) return null;
        const md = await docApi.getMarkdown({});
        return typeof md === "string" ? md : null;
      },
    }),
    [],
  );

  async function handleReady(superdoc: SuperDocInstance) {
    instanceRef.current = superdoc;

    const trimmedHtml = initialHtml?.trim();
    const shouldHydrateHtml =
      !docxFile && trimmedHtml && trimmedHtml !== "<p></p>";

    if (shouldHydrateHtml && superdoc.activeEditor?.doc?.insert) {
      hydratingHtmlRef.current = true;
      try {
        await superdoc.activeEditor.doc.clearContent?.({});
        await superdoc.activeEditor.doc.insert({
          type: "html",
          value: trimmedHtml,
        });
      } catch (err) {
        console.error("Failed to hydrate HTML into SuperDoc:", err);
      } finally {
        setTimeout(() => {
          hydratingHtmlRef.current = false;
        }, 150);
      }
    }

    onReady?.();
  }

  return (
    <div className="superdoc-host min-h-[74vh] bg-slate-100/70">
      <SuperDocEditor
        ref={superdocRef}
        document={docxFile ?? undefined}
        documentMode={documentMode}
        user={user}
        onReady={({ superdoc }) => {
          void handleReady(superdoc);
        }}
        onEditorUpdate={() => {
          if (!hydratingHtmlRef.current) {
            onDirty?.();
          }
        }}
        onContentError={(evt) => {
          console.error("SuperDoc content error:", evt);
          onError?.("Failed to parse document content in SuperDoc.");
        }}
        renderLoading={() => (
          <div className="flex h-[70vh] items-center justify-center text-sm text-slate-500">
            Loading SuperDoc editor...
          </div>
        )}
        style={{ minHeight: "74vh", width: "100%" }}
      />
    </div>
  );
}
