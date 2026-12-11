import type { Request, Response } from "express";
import { AppError } from "../../shared/errors/AppError";
import { getRequestUser } from "../../shared/middleware/mock-auth.middleware";
import { importService } from "./import.service";

export const importController = {
  async upload(req: Request, res: Response) {
    const user = getRequestUser(req);
    if (!req.file) {
      throw AppError.badRequest(
        "No file uploaded. Supported formats: .txt, .md, .doc, .docx (max 2MB)",
      );
    }

    const document = await importService.importFile(user.id, req.file);
    res.status(201).json({ document });
  },

  async getSourceFile(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const result = await importService.getSourceFileUrl(id, user.id);
    res.json(result);
  },
};
