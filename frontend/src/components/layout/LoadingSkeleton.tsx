import React from "react";

export function LoadingSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="divide-y divide-slate-100">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center justify-between px-5 py-4 animate-pulse"
        >
          <div className="space-y-2 flex-1">
            <div className="h-4 w-56 rounded bg-slate-200/80" />
            <div className="h-3 w-36 rounded bg-slate-100" />
          </div>
          <div className="h-8 w-20 rounded-md bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
