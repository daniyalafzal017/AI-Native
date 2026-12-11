"use client";

import React from "react";
import { FileText, Users } from "lucide-react";

export type DocumentTab = "owned" | "shared";

interface OwnedVsSharedTabsProps {
  activeTab: DocumentTab;
  onChange: (tab: DocumentTab) => void;
  ownedCount: number;
  sharedCount: number;
}

export function OwnedVsSharedTabs({
  activeTab,
  onChange,
  ownedCount,
  sharedCount,
}: OwnedVsSharedTabsProps) {
  return (
    <aside className="w-full lg:w-56 shrink-0">
      <nav className="flex lg:flex-col gap-1">
        <button
          type="button"
          onClick={() => onChange("owned")}
          className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
            activeTab === "owned"
              ? "bg-white text-blue-700 shadow-2xs border border-slate-200"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <FileText className="h-4 w-4" />
            My Documents
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              activeTab === "owned"
                ? "bg-blue-50 text-blue-700"
                : "bg-slate-200/70 text-slate-600"
            }`}
          >
            {ownedCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChange("shared")}
          className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
            activeTab === "shared"
              ? "bg-white text-blue-700 shadow-2xs border border-slate-200"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Users className="h-4 w-4" />
            Shared with Me
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              activeTab === "shared"
                ? "bg-blue-50 text-blue-700"
                : "bg-slate-200/70 text-slate-600"
            }`}
          >
            {sharedCount}
          </span>
        </button>
      </nav>
    </aside>
  );
}
