import { apiFetch, getStoredActiveUserId } from "@/lib/api-client";
import { API_BASE_URL } from "@/lib/constants";

export type PresenceMode = "editing" | "suggesting" | "viewing";

export interface PresenceUserDTO {
  userId: string;
  name: string;
  email: string;
  avatarColor: string;
  mode: PresenceMode;
  lastSeenAt: number;
}

export const presenceApi = {
  heartbeat(documentId: string, mode: PresenceMode) {
    return apiFetch<{ active: PresenceUserDTO[] }>(
      `/documents/${documentId}/presence`,
      {
        method: "POST",
        body: JSON.stringify({ mode }),
      },
    );
  },

  list(documentId: string) {
    return apiFetch<{ active: PresenceUserDTO[] }>(
      `/documents/${documentId}/presence`,
    );
  },

  leave(documentId: string) {
    const activeId = getStoredActiveUserId();
    const headers: Record<string, string> = {};
    if (activeId) headers["x-user-id"] = activeId;

    return fetch(`${API_BASE_URL}/documents/${documentId}/presence`, {
      method: "DELETE",
      headers,
      keepalive: true,
    }).catch(() => undefined);
  },
};
