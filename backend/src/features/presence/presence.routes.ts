import { Router } from "express";
import { asyncHandler } from "../../shared/utils/async-handler";
import { validateBody } from "../../shared/middleware/validate.middleware";
import { presenceHeartbeatSchema } from "./presence.schema";
import { presenceController } from "./presence.controller";

export const presenceRouter = Router();

presenceRouter.get("/:id/presence", asyncHandler(presenceController.list));
presenceRouter.post(
  "/:id/presence",
  validateBody(presenceHeartbeatSchema),
  asyncHandler(presenceController.heartbeat),
);
presenceRouter.delete(
  "/:id/presence",
  asyncHandler(presenceController.leave),
);
