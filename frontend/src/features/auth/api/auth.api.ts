import { apiFetch } from "@/lib/api-client";
import type {
  AuthUserResponse,
  LoginPayload,
  RegisterPayload,
  UsersResponse,
} from "../types/auth.types";

export const authApi = {
  getUsers(userId?: string) {
    return apiFetch<UsersResponse>("/users", { userId });
  },

  login(payload: LoginPayload) {
    return apiFetch<AuthUserResponse>("/users/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  register(payload: RegisterPayload) {
    return apiFetch<AuthUserResponse>("/users/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
