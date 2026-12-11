import type { Request, Response } from "express";
import { getRequestUser } from "../../shared/middleware/mock-auth.middleware";
import { commentsService } from "./comments.service";

export const commentsController = {
  async list(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const comments = await commentsService.listComments(id, user.id);
    res.json({ comments });
  },

  async create(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const comment = await commentsService.createComment(
      id,
      user.id,
      req.body.content,
    );
    res.status(201).json({ comment });
  },

  async update(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const commentId = String(req.params.commentId);
    const comment = await commentsService.toggleResolved(
      id,
      commentId,
      user.id,
      req.body.resolved,
    );
    res.json({ comment });
  },

  async remove(req: Request, res: Response) {
    const user = getRequestUser(req);
    const id = String(req.params.id);
    const commentId = String(req.params.commentId);
    const result = await commentsService.deleteComment(id, commentId, user.id);
    res.json(result);
  },
};
