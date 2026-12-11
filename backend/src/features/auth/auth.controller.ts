import type { Request, Response } from "express";
import { getRequestUser } from "../../shared/middleware/mock-auth.middleware";
import { authService } from "./auth.service";

export const authController = {
  async listUsers(req: Request, res: Response) {
    const users = await authService.listUsers();
    const activeUser = getRequestUser(req);
    res.json({ users, activeUser });
  },

  async getActive(req: Request, res: Response) {
    const activeUser = getRequestUser(req);
    res.json({ activeUser });
  },

  async register(req: Request, res: Response) {
    const user = await authService.register(req.body);
    res.status(201).json({ user });
  },

  async login(req: Request, res: Response) {
    const user = await authService.login(req.body);
    res.json({ user });
  },
};
