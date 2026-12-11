import React from "react";
import type { UserDTO } from "../types/auth.types";

export function UserAvatarBadge({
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
