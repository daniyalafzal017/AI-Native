"use client";

import React from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UserDTO } from "@/features/auth/types/auth.types";
import type { ShareRole } from "../types/sharing.types";

interface UserAccessSelectProps {
  availableUsers: UserDTO[];
  selectedUserId: string;
  selectedRole: ShareRole;
  onSelectChange: (userId: string) => void;
  onRoleChange: (role: ShareRole) => void;
  onGrant: () => void;
  busy: boolean;
}

export function UserAccessSelect({
  availableUsers,
  selectedUserId,
  selectedRole,
  onSelectChange,
  onRoleChange,
  onGrant,
  busy,
}: UserAccessSelectProps) {
  if (availableUsers.length === 0) {
    return (
      <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
        All registered users already have access to this document.
      </p>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onGrant();
      }}
      className="flex flex-col sm:flex-row gap-2"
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

      <select
        value={selectedRole}
        onChange={(e) => onRoleChange(e.target.value as ShareRole)}
        aria-label="Permission role"
        className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
        disabled={busy}
      >
        <option value="EDITOR">Editor</option>
        <option value="COMMENTER">Commenter</option>
        <option value="VIEWER">Viewer</option>
      </select>

      <Button type="submit" disabled={busy || !selectedUserId}>
        <UserPlus className="h-4 w-4" />
        Share
      </Button>
    </form>
  );
}
