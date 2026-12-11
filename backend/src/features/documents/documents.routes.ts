import { Router } from "express";
import { asyncHandler } from "../../shared/utils/async-handler";
import { validateBody } from "../../shared/middleware/validate.middleware";
import {
  createDocumentSchema,
  updateDocumentSchema,
} from "./documents.schema";
import { documentsController } from "./documents.controller";

export const documentsRouter = Router();

documentsRouter.get("/", asyncHandler(documentsController.list));
documentsRouter.post(
  "/",
  validateBody(createDocumentSchema),
  asyncHandler(documentsController.create),
);
documentsRouter.get("/:id", asyncHandler(documentsController.getById));
documentsRouter.patch(
  "/:id",
  validateBody(updateDocumentSchema),
  asyncHandler(documentsController.update),
);
documentsRouter.delete("/:id", asyncHandler(documentsController.remove));
