import { ACTIVE_USER_STORAGE_KEY, API_BASE_URL } from "./constants";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getStoredActiveUserId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACTIVE_USER_STORAGE_KEY);
}

export function setStoredActiveUserId(userId: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACTIVE_USER_STORAGE_KEY, userId);
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { userId?: string } = {},
): Promise<T> {
  const { userId, headers: customHeaders, ...rest } = options;
  const activeId = userId ?? getStoredActiveUserId();

  const headers = new Headers(customHeaders);
  if (activeId) {
    headers.set("x-user-id", activeId);
  }
  if (
    rest.body &&
    !(rest.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
    cache: "no-store",
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, data.error || "Request failed");
  }
  return data as T;
}
