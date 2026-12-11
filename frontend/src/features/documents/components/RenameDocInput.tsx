"use client";

import React, { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DocumentDTO } from "../types/document.types";

interface RenameDocInputProps {
  document: DocumentDTO | null;
  busy: boolean;
  onClose: () => void;
  onSubmit: (id: string, title: string) => Promise<boolean>;
}

export function RenameDocInput({
  document,
  busy,
  onClose,
  onSubmit,
}: RenameDocInputProps) {
  const [value, setValue] = useState("");

  useEffect(() => {
    if (document) setValue(document.title);
  }, [document]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!document) return;
    const ok = await onSubmit(document.id, value);
    if (ok) onClose();
  }

  return (
    <Dialog
      open={Boolean(document)}
      onClose={onClose}
      title="Rename Document"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Document title"
          autoFocus
        />
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Saving..." : "Save Title"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
