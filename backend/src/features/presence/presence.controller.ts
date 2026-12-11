import type { Request, Response } from "express";
import { getRequestUser } from "../../shared/middleware/mock-auth.middleware";
import { presenceService } from "./presence.service";

export const presenceController = {
  async list(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const active = await presenceService.listActive(id, user.id);
    res.json({ active });
  },

  async heartbeat(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const active = await presenceService.heartbeat(id, user, req.body.mode);
    res.json({ active });
  },

  async leave(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const result = await presenceService.leave(id, user.id);
    res.json(result);
  },
};
