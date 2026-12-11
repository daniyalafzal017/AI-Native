"use client";

import React from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UserDTO } from "@/features/auth/types/auth.types";

interface UserAccessSelectProps {
  availableUsers: UserDTO[];
  selectedUserId: string;
  onSelectChange: (userId: string) => void;
  onGrant: () => void;
  busy: boolean;
}

export function UserAccessSelect({
  availableUsers,
  selectedUserId,
  onSelectChange,
  onGrant,
  busy,
}: UserAccessSelectProps) {
  if (availableUsers.length === 0) {
    return (
      <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
        All seeded users already have access to this document.
      </p>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onGrant();
      }}
      className="flex gap-2"
    >
      <select
        value={selectedUserId}
        onChange={(e) => onSelectChange(e.target.value)}
        className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
        disabled={busy}
      >
        {availableUsers.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name} ({u.email})
          </option>
        ))}
      </select>
      <Button type="submit" disabled={busy || !selectedUserId}>
        <UserPlus className="h-4 w-4" />
        Share
      </Button>
    </form>
  );
}
