import type { Request, Response } from "express";
import { getRequestUser } from "../../shared/middleware/mock-auth.middleware";
import { revokeShareSchema } from "./sharing.schema";
import { sharingService } from "./sharing.service";

export const sharingController = {
  async grant(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const document = await sharingService.grantAccess(
      id,
      user.id,
      req.body.userId,
      req.body.role,
    );
    res.json({ document });
  },

  async updateRole(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const document = await sharingService.updateRole(
      id,
      user.id,
      req.body.userId,
      req.body.role,
    );
    res.json({ document });
  },

  async revoke(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const queryUserId =
      typeof req.query.userId === "string" ? req.query.userId : undefined;
    const { userId } = revokeShareSchema.parse(
      queryUserId ? { userId: queryUserId } : (req.body ?? {}),
    );

    const document = await sharingService.revokeAccess(id, user.id, userId);
    res.json({ document });
  },
};
