import express from "express";
import cors from "cors";
import { env } from "./config/env";
import { mockAuthMiddleware } from "./shared/middleware/mock-auth.middleware";
import { errorHandler } from "./shared/middleware/error-handler";
import { authRouter } from "./features/auth/auth.routes";
import { documentsRouter } from "./features/documents/documents.routes";
import { importRouter } from "./features/file-import/import.routes";
import { sharingRouter } from "./features/sharing/sharing.routes";
import { commentsRouter } from "./features/comments/comments.routes";
import { versionsRouter } from "./features/versions/versions.routes";
import { presenceRouter } from "./features/presence/presence.routes";

export function createApp() {
  const app = express();

  const allowedOrigins = env.CORS_ORIGIN.split(",").map((o) => o.trim());
  const allowAllOrigins = allowedOrigins.includes("*");

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowAllOrigins || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "x-user-id"],
    }),
  );
  app.use(express.json({ limit: "2mb" }));

  app.get("/", (_req, res) => {
    res.json({ ok: true, service: "ajaia-backend" });
  });

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api", mockAuthMiddleware);
  app.use("/api/users", authRouter);
  app.use("/api/documents", importRouter);
  app.use("/api/documents", documentsRouter);
  app.use("/api/documents", sharingRouter);
  app.use("/api/documents", commentsRouter);
  app.use("/api/documents", versionsRouter);
  app.use("/api/documents", presenceRouter);

  app.use(errorHandler);

  return app;
}

export const app = createApp();
