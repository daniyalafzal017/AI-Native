"use client";

import React, { useState } from "react";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { importApi } from "@/features/file-import/api/import.api";

export function SourceFileBadge({
  documentId,
  sourceFileKey,
}: {
  documentId: string;
  sourceFileKey: string | null;
}) {
  const [loading, setLoading] = useState(false);

  if (!sourceFileKey) return null;

  async function handleOpen() {
    setLoading(true);
    try {
      const { url } = await importApi.getSourceFileUrl(documentId);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to open original file",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      size="sm"
      variant="secondary"
      onClick={handleOpen}
      disabled={loading}
    >
      <ExternalLink className="h-3.5 w-3.5" />
      {loading ? "Opening..." : "Original File ↗"}
    </Button>
  );
}
