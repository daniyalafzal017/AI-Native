import type { AuthenticatedUser } from "../../shared/middleware/mock-auth.middleware";
import { documentsService } from "../documents/documents.service";
import type { PresenceMode } from "./presence.schema";

export interface PresenceEntry {
  userId: string;
  name: string;
  email: string;
  avatarColor: string;
  mode: PresenceMode;
  lastSeenAt: number;
}

const PRESENCE_TTL_MS = 20_000;
const presenceStore = new Map<string, Map<string, PresenceEntry>>();

function pruneAndGetActive(documentId: string): PresenceEntry[] {
  const docMap = presenceStore.get(documentId);
  if (!docMap) return [];

  const now = Date.now();
  for (const [uid, entry] of docMap.entries()) {
    if (now - entry.lastSeenAt > PRESENCE_TTL_MS) {
      docMap.delete(uid);
    }
  }
  if (docMap.size === 0) {
    presenceStore.delete(documentId);
    return [];
  }

  return Array.from(docMap.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}

export const presenceService = {
  async heartbeat(
    documentId: string,
    user: AuthenticatedUser,
    mode: PresenceMode,
  ) {
    await documentsService.getAuthorizedDocument(documentId, user.id);

    let docMap = presenceStore.get(documentId);
    if (!docMap) {
      docMap = new Map();
      presenceStore.set(documentId, docMap);
    }

    docMap.set(user.id, {
      userId: user.id,
      name: user.name,
      email: user.email,
      avatarColor: user.avatarColor,
      mode,
      lastSeenAt: Date.now(),
    });

    return pruneAndGetActive(documentId);
  },

  async listActive(documentId: string, userId: string) {
    await documentsService.getAuthorizedDocument(documentId, userId);
    return pruneAndGetActive(documentId);
  },

  async leave(documentId: string, userId: string) {
    const docMap = presenceStore.get(documentId);
    if (docMap) {
      docMap.delete(userId);
      if (docMap.size === 0) {
        presenceStore.delete(documentId);
      }
    }
    return { left: true };
  },
};
