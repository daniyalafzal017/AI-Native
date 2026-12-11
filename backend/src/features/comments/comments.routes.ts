import { Router } from "express";
import { asyncHandler } from "../../shared/utils/async-handler";
import { validateBody } from "../../shared/middleware/validate.middleware";
import { createCommentSchema, updateCommentSchema } from "./comments.schema";
import { commentsController } from "./comments.controller";

export const commentsRouter = Router();

commentsRouter.get("/:id/comments", asyncHandler(commentsController.list));
commentsRouter.post(
  "/:id/comments",
  validateBody(createCommentSchema),
  asyncHandler(commentsController.create),
);
commentsRouter.patch(
  "/:id/comments/:commentId",
  validateBody(updateCommentSchema),
  asyncHandler(commentsController.update),
);
commentsRouter.delete(
  "/:id/comments/:commentId",
  asyncHandler(commentsController.remove),
);
