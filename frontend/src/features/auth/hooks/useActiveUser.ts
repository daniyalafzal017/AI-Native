"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { toast } from "sonner";
import {
  getStoredActiveUserId,
  setStoredActiveUserId,
} from "@/lib/api-client";
import { authApi } from "../api/auth.api";
import type { UserDTO } from "../types/auth.types";

interface AuthContextValue {
  users: UserDTO[];
  activeUser: UserDTO | null;
  loading: boolean;
  switchUser: (user: UserDTO) => void;
  authenticateUser: (user: UserDTO) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [activeUser, setActiveUser] = useState<UserDTO | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const storedId = getStoredActiveUserId() ?? undefined;
        const data = await authApi.getUsers(storedId);
        if (cancelled) return;
        setUsers(data.users);
        setActiveUser(data.activeUser);
        setStoredActiveUserId(data.activeUser.id);
      } catch (err) {
        if (!cancelled) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load users",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const switchUser = useCallback((user: UserDTO) => {
    setStoredActiveUserId(user.id);
    setActiveUser(user);
    toast.success(`Switched active user to ${user.name}`);
  }, []);

  const authenticateUser = useCallback((user: UserDTO) => {
    setStoredActiveUserId(user.id);
    setActiveUser(user);
    setUsers((prev) => {
      const exists = prev.some((u) => u.id === user.id);
      if (exists) return prev;
      return [...prev, user].sort((a, b) => a.email.localeCompare(b.email));
    });
  }, []);

  return React.createElement(
    AuthContext.Provider,
    {
      value: {
        users,
        activeUser,
        loading,
        switchUser,
        authenticateUser,
      },
    },
    children,
  );
}

export function useActiveUser() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useActiveUser must be used within AuthProvider");
  }
  return ctx;
}
