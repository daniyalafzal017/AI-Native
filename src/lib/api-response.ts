import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class HttpError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    {
      error: message,
      ...(details !== undefined ? { details } : {}),
    },
    { status },
  );
}

export function handleApiError(err: unknown) {
  if (err instanceof HttpError) {
    return jsonError(err.message, err.status, err.details);
  }
  if (err instanceof ZodError) {
    const firstIssue = err.issues[0]?.message || "Validation failed";
    return jsonError(firstIssue, 400, err.issues);
  }
  console.error("Unhandled API error:", err);
  return jsonError("Internal server error", 500);
}
