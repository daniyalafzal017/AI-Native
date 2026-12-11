import { apiFetch } from "@/lib/api-client";
import type { UsersResponse } from "../types/auth.types";

export const authApi = {
  getUsers(userId?: string) {
    return apiFetch<UsersResponse>("/users", { userId });
  },
};
