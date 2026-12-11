"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, LogIn } from "lucide-react";
import { useActiveUser } from "../hooks/useActiveUser";
import { UserAvatarBadge } from "./UserAvatarBadge";

export function UserSwitcherDropdown() {
  const { users, activeUser, switchUser } = useActiveUser();
  const [open, setOpen] = useState(false);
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

  if (!activeUser) {
    return (
      <div className="h-9 w-36 animate-pulse rounded-lg bg-slate-100" />
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer"
        aria-label="Active User Switcher"
      >
        <span className="hidden sm:inline text-xs font-medium text-slate-400">
          Active User:
        </span>
        <UserAvatarBadge user={activeUser} size="xs" />
        <span className="font-medium text-slate-800 max-w-[120px] truncate">
          {activeUser.name}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>

      {open && (
        <div className="absolute right-0 mt-1.5 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg z-40">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Switch Account
          </div>
          <div className="max-h-60 overflow-y-auto">
            {users.map((u) => {
              const isActive = u.id === activeUser.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    if (!isActive) switchUser(u);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                    isActive
                      ? "bg-blue-50/80 text-blue-900"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <UserAvatarBadge user={u} size="sm" />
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

          <div className="my-1.5 border-t border-slate-100" />

          <Link
            href="/login"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50/70 transition-colors"
          >
            <LogIn className="h-4 w-4" />
            Sign in / Create account
          </Link>
        </div>
      )}
    </div>
  );
}
