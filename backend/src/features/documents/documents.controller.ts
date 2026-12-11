import type { Request, Response } from "express";
import { getRequestUser } from "../../shared/middleware/mock-auth.middleware";
import { documentsService } from "./documents.service";

export const documentsController = {
  async list(req: Request, res: Response) {
    const user = getRequestUser(req);
    const { owned, shared } = await documentsService.listForUser(user.id);
    res.json({ owned, shared, activeUser: user });
  },

  async getById(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const document = await documentsService.getAuthorizedDocument(id, user.id);
    res.json({ document });
  },

  async create(req: Request, res: Response) {
    const user = getRequestUser(req);
    const document = await documentsService.createDocument(user.id, req.body);
    res.status(201).json({ document });
  },

  async update(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const document = await documentsService.updateDocument(
      id,
      user.id,
      req.body,
    );
    res.json({ document });
  },

  async remove(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const result = await documentsService.deleteDocument(id, user.id);
    res.json(result);
  },
};
