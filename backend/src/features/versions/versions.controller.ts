import type { Request, Response } from "express";
import { getRequestUser } from "../../shared/middleware/mock-auth.middleware";
import { versionsService } from "./versions.service";

export const versionsController = {
  async list(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const versions = await versionsService.listVersions(id, user.id);
    res.json({ versions });
  },

  async restore(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const versionId = String(req.params.versionId);
    const result = await versionsService.restoreVersion(id, versionId, user.id);
    res.json(result);
  },
};
