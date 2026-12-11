import type { Request, Response } from "express";
import { AppError } from "../../shared/errors/AppError";
import { getRequestUser } from "../../shared/middleware/mock-auth.middleware";
import { SUPPORTED_FORMATS_LABEL } from "./markdown.parser";
import { importService } from "./import.service";

export const importController = {
  async upload(req: Request, res: Response) {
    const user = getRequestUser(req);
    if (!req.file) {
      throw AppError.badRequest(`No file uploaded. ${SUPPORTED_FORMATS_LABEL}`);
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

  async streamSourceFile(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const { buffer, contentType, fileName } =
      await importService.getSourceFileBuffer(id, user.id);
    const safeName = fileName.replace(/"/g, "");
    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);
    res.send(buffer);
  },

  async saveDocx(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    if (!req.file) {
      throw AppError.badRequest("No .docx file provided to save");
    }
    const htmlOverride =
      typeof req.body?.html === "string" ? req.body.html : undefined;
    const document = await importService.saveDocxVersion(
      id,
      user.id,
      req.file,
      htmlOverride,
    );
    res.json({ document });
  },
};
