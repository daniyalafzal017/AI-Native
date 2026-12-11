"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useActiveUser } from "@/features/auth/hooks/useActiveUser";
import { documentsApi } from "../api/documents.api";
import type { DocumentDTO } from "../types/document.types";

export function useDocuments() {
  const { activeUser } = useActiveUser();
  const [owned, setOwned] = useState<DocumentDTO[]>([]);
  const [shared, setShared] = useState<DocumentDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!activeUser) return;
    setLoading(true);
    try {
      const data = await documentsApi.list();
      setOwned(data.owned);
      setShared(data.shared);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load documents",
      );
    } finally {
      setLoading(false);
    }
  }, [activeUser]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { owned, shared, loading, refresh };
}
