"use client";

import React from "react";
import type { PresenceUserDTO } from "../api/presence.api";

const MODE_LABELS: Record<PresenceUserDTO["mode"], string> = {
  editing: "Editing",
  suggesting: "Suggesting",
  viewing: "Viewing",
};

export function PresenceBar({
  activeUsers,
  currentUserId,
}: {
  activeUsers: PresenceUserDTO[];
  currentUserId?: string;
}) {
  if (activeUsers.length === 0) return null;

  return (
    <div
      className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-1"
      title={activeUsers
        .map((u) => `${u.name} (${MODE_LABELS[u.mode]})`)
        .join(", ")}
    >
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </span>

      <div className="flex -space-x-1.5">
        {activeUsers.slice(0, 4).map((u) => {
          const initials = u.name
            .split(" ")
            .map((p) => p[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
          const isMe = u.userId === currentUserId;
          return (
            <span
              key={u.userId}
              title={`${u.name}${isMe ? " (You)" : ""} — ${MODE_LABELS[u.mode]}`}
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-semibold text-white ring-2 ring-white"
              style={{ backgroundColor: u.avatarColor }}
            >
              {initials}
            </span>
          );
        })}
      </div>

      <span className="text-[11px] font-medium text-emerald-800">
        {activeUsers.length} online
      </span>
    </div>
  );
}
