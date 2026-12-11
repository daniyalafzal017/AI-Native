import express from "express";
import cors from "cors";
import { env } from "./config/env";
import { mockAuthMiddleware } from "./shared/middleware/mock-auth.middleware";
import { errorHandler } from "./shared/middleware/error-handler";
import { authRouter } from "./features/auth/auth.routes";
import { documentsRouter } from "./features/documents/documents.routes";
import { importRouter } from "./features/file-import/import.routes";
import { sharingRouter } from "./features/sharing/sharing.routes";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(",").map((o) => o.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api", mockAuthMiddleware);
  app.use("/api/users", authRouter);
  app.use("/api/documents", importRouter);
  app.use("/api/documents", documentsRouter);
  app.use("/api/documents", sharingRouter);

  app.use(errorHandler);

  return app;
}

export const app = createApp();
