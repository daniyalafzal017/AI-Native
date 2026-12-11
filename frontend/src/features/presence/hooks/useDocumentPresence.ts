"use client";

import { useEffect, useState } from "react";
import { useActiveUser } from "@/features/auth/hooks/useActiveUser";
import {
  presenceApi,
  type PresenceMode,
  type PresenceUserDTO,
} from "../api/presence.api";

export function useDocumentPresence(documentId: string, mode: PresenceMode) {
  const { activeUser } = useActiveUser();
  const [activeUsers, setActiveUsers] = useState<PresenceUserDTO[]>([]);

  useEffect(() => {
    if (!activeUser || !documentId) return;
    let cancelled = false;

    async function beat() {
      try {
        const res = await presenceApi.heartbeat(documentId, mode);
        if (!cancelled) setActiveUsers(res.active);
      } catch {
        // Presence polling is non-fatal
      }
    }

    void beat();
    const interval = setInterval(() => {
      void beat();
    }, 5000);

    const handlePageHide = () => {
      void presenceApi.leave(documentId);
    };
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      cancelled = true;
      clearInterval(interval);
      window.removeEventListener("pagehide", handlePageHide);
      void presenceApi.leave(documentId);
    };
  }, [activeUser, documentId, mode]);

  return { activeUsers };
}
