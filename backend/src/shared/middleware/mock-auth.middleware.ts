import type { NextFunction, Request, Response } from "express";
import { prisma } from "../../config/db";
import { AppError } from "../errors/AppError";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
}

declare global {
  namespace Express {
    interface Request {
      activeUser?: AuthenticatedUser;
    }
  }
}

export const DEFAULT_USER_EMAIL = "alice@ajaia.test";

export async function mockAuthMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  try {
    const headerUserId = req.header("x-user-id")?.trim();

    if (headerUserId) {
      const user = await prisma.user.findUnique({
        where: { id: headerUserId },
        select: { id: true, name: true, email: true, avatarColor: true },
      });
      if (!user) {
        throw AppError.notFound("Active user specified in x-user-id not found");
      }
      req.activeUser = user;
      next();
      return;
    }

    const fallback = await prisma.user.findUnique({
      where: { email: DEFAULT_USER_EMAIL },
      select: { id: true, name: true, email: true, avatarColor: true },
    });

    if (!fallback) {
      throw new AppError(
        500,
        "Seeded users not found. Please run `npm run db:seed`.",
      );
    }

    req.activeUser = fallback;
    next();
  } catch (err) {
    next(err);
  }
}

export function getRequestUser(req: Request): AuthenticatedUser {
  if (!req.activeUser) {
    throw new AppError(500, "Active user missing on request");
  }
  return req.activeUser;
}
