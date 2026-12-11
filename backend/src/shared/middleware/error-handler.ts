import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { AppError } from "../errors/AppError";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    const firstMessage = err.issues[0]?.message || "Validation failed";
    res.status(400).json({
      error: firstMessage,
      details: err.issues,
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      res.status(400).json({
        error:
          "File exceeds the 2MB limit. Supported formats: .txt, .md, .doc, .docx (max 2MB)",
      });
      return;
    }
    res.status(400).json({ error: err.message });
    return;
  }

  console.error("Unhandled backend error:", err);
  res.status(500).json({ error: "Internal server error" });
}
