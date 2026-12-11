"use client";

import React from "react";
import { TopNavbar } from "./TopNavbar";

interface AppShellProps {
  children: React.ReactNode;
  navLeftExtra?: React.ReactNode;
}

export function AppShell({ children, navLeftExtra }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <TopNavbar leftExtra={navLeftExtra} />
      {children}
    </div>
  );
}
