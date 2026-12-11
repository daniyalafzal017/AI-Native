import { Router } from "express";
import multer from "multer";
import { asyncHandler } from "../../shared/utils/async-handler";
import { MAX_IMPORT_FILE_SIZE } from "./markdown.parser";
import { importController } from "./import.controller";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMPORT_FILE_SIZE,
  },
});

export const importRouter = Router();

importRouter.post(
  "/import",
  upload.single("file"),
  asyncHandler(importController.upload),
);
importRouter.get(
  "/:id/source-file",
  asyncHandler(importController.getSourceFile),
);
importRouter.get(
  "/:id/source-file/content",
  asyncHandler(importController.streamSourceFile),
);
importRouter.put(
  "/:id/docx",
  upload.single("file"),
  asyncHandler(importController.saveDocx),
);
