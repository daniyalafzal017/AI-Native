"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { documentsApi } from "@/features/documents/api/documents.api";
import type { DocumentDTO } from "@/features/documents/types/document.types";

export type SaveStatus = "saved" | "saving" | "unsaved" | "error";

export function useAutoSave(
  doc: DocumentDTO | null,
  onSaved: (updated: DocumentDTO) => void,
) {
  const [status, setStatus] = useState<SaveStatus>("saved");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedContentRef = useRef<string>(doc?.content ?? "");
  const lastSavedTitleRef = useRef<string>(doc?.title ?? "");

  useEffect(() => {
    if (doc) {
      lastSavedContentRef.current = doc.content;
      lastSavedTitleRef.current = doc.title;
      setStatus("saved");
    }
  }, [doc?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const persist = useCallback(
    async (payload: { title?: string; content?: string }) => {
      if (!doc) return;
      setStatus("saving");
      try {
        const { document: updated } = await documentsApi.update(
          doc.id,
          payload,
        );
        if (payload.content !== undefined) {
          lastSavedContentRef.current = payload.content;
        }
        if (payload.title !== undefined) {
          lastSavedTitleRef.current = updated.title;
        }
        onSaved(updated);
        setStatus("saved");
      } catch (err) {
        setStatus("error");
        toast.error(err instanceof Error ? err.message : "Failed to save");
      }
    },
    [doc, onSaved],
  );

  const scheduleContentSave = useCallback(
    (html: string) => {
      if (html === lastSavedContentRef.current) return;
      setStatus("unsaved");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        persist({ content: html });
      }, 1000);
    },
    [persist],
  );

  const saveImmediately = useCallback(
    async (payload: { title?: string; content?: string }) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      await persist(payload);
    },
    [persist],
  );

  return {
    status,
    lastSavedTitleRef,
    lastSavedContentRef,
    scheduleContentSave,
    saveImmediately,
  };
}
