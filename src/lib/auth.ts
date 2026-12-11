import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { HttpError } from "./api-response";

export const ACTIVE_USER_COOKIE = "active_user_id";
export const ACTIVE_USER_HEADER = "x-active-user-id";
export const DEFAULT_USER_EMAIL = "alice@ajaia.test";

export async function getActiveUser(request?: Request) {
  const headerUserId = request?.headers.get(ACTIVE_USER_HEADER)?.trim();
  let cookieUserId: string | undefined;

  if (!headerUserId) {
    try {
      const cookieStore = await cookies();
      cookieUserId = cookieStore.get(ACTIVE_USER_COOKIE)?.value?.trim();
    } catch {
      // cookies() is unavailable outside Next.js request context (e.g., Vitest)
    }
  }

  const targetId = headerUserId || cookieUserId;

  if (targetId) {
    const user = await prisma.user.findUnique({ where: { id: targetId } });
    if (user) return user;
    if (headerUserId) {
      throw new HttpError(404, "Active user not found");
    }
  }

  const fallback = await prisma.user.findUnique({
    where: { email: DEFAULT_USER_EMAIL },
  });
  if (!fallback) {
    throw new HttpError(
      500,
      "Seeded users not found. Please run `npx prisma db seed`.",
    );
  }
  return fallback;
}

export function canAccessDocument(
  doc: { ownerId: string; shares: Array<{ userId: string }> },
  userId: string,
): boolean {
  if (doc.ownerId === userId) return true;
  return doc.shares.some((share) => share.userId === userId);
}

export function isDocumentOwner(
  doc: { ownerId: string },
  userId: string,
): boolean {
  return doc.ownerId === userId;
}
