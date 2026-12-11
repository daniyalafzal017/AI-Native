import { Router } from "express";
import { asyncHandler } from "../../shared/utils/async-handler";
import { versionsController } from "./versions.controller";

export const versionsRouter = Router();

versionsRouter.get("/:id/versions", asyncHandler(versionsController.list));
versionsRouter.post(
  "/:id/versions/:versionId/restore",
  asyncHandler(versionsController.restore),
);
