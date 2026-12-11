"use client";

import React from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import { UserSwitcherDropdown } from "@/features/auth/components/UserSwitcherDropdown";

interface TopNavbarProps {
  leftExtra?: React.ReactNode;
}

export function TopNavbar({ leftExtra }: TopNavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-slate-900 hover:opacity-85 transition-opacity shrink-0"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-2xs">
              <FileText className="h-4 w-4" />
            </div>
            <span className="font-semibold tracking-tight text-base">
              Ajaia Docs
            </span>
          </Link>
          {leftExtra}
        </div>

        <UserSwitcherDropdown />
      </div>
    </header>
  );
}
