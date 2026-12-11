import { Router } from "express";
import { asyncHandler } from "../../shared/utils/async-handler";
import { validateBody } from "../../shared/middleware/validate.middleware";
import { shareDocumentSchema } from "./sharing.schema";
import { sharingController } from "./sharing.controller";

export const sharingRouter = Router();

sharingRouter.post(
  "/:id/shares",
  validateBody(shareDocumentSchema),
  asyncHandler(sharingController.grant),
);
sharingRouter.delete("/:id/shares", asyncHandler(sharingController.revoke));
