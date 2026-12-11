"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { FileText, ChevronDown, Check } from "lucide-react";
import { toast } from "sonner";
import type { UserDTO } from "@/types/docs";

interface TopNavProps {
  users: UserDTO[];
  activeUser: UserDTO;
  onUserChanged: (user: UserDTO) => void;
  leftExtra?: React.ReactNode;
}

export function UserAvatar({
  user,
  size = "sm",
}: {
  user: UserDTO;
  size?: "xs" | "sm" | "md";
}) {
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const sizeClass =
    size === "xs"
      ? "h-5 w-5 text-[10px]"
      : size === "md"
        ? "h-8 w-8 text-xs"
        : "h-6 w-6 text-[11px]";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${sizeClass}`}
      style={{ backgroundColor: user.avatarColor }}
    >
      {initials}
    </span>
  );
}

export function TopNav({
  users,
  activeUser,
  onUserChanged,
  leftExtra,
}: TopNavProps) {
  const [open, setOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleSelectUser(user: UserDTO) {
    if (user.id === activeUser.id) {
      setOpen(false);
      return;
    }
    setSwitching(true);
    try {
      const res = await fetch("/api/users/active", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to switch user");
      }
      setOpen(false);
      toast.success(`Switched active user to ${user.name}`);
      onUserChanged(data.activeUser);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to switch user");
    } finally {
      setSwitching(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2 text-slate-900 hover:opacity-85 transition-opacity shrink-0"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-2xs">
              <FileText className="h-4 w-4" />
            </div>
            <span className="font-semibold tracking-tight text-base">
              CollabDocs
            </span>
          </Link>
          {leftExtra}
        </div>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            disabled={switching}
            onClick={() => setOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer"
            aria-label="Active User Switcher"
          >
            <span className="hidden sm:inline text-xs font-medium text-slate-400">
              Active User:
            </span>
            <UserAvatar user={activeUser} size="xs" />
            <span className="font-medium text-slate-800 max-w-[120px] truncate">
              {activeUser.name}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {open && (
            <div className="absolute right-0 mt-1.5 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
              <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Switch Account
              </div>
              {users.map((u) => {
                const isActive = u.id === activeUser.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleSelectUser(u)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                      isActive
                        ? "bg-blue-50/80 text-blue-900"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserAvatar user={u} size="sm" />
                      <div className="min-w-0">
                        <div className="font-medium truncate">{u.name}</div>
                        <div className="text-xs text-slate-500 truncate">
                          {u.email}
                        </div>
                      </div>
                    </div>
                    {isActive && (
                      <Check className="h-4 w-4 text-blue-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
