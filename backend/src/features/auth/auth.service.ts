import { prisma } from "../../config/db";
import { AppError } from "../../shared/errors/AppError";
import type { LoginInput, RegisterInput } from "./auth.schema";
import { hashPassword, verifyPassword } from "./password.util";

const AVATAR_COLORS = [
  "#2563eb",
  "#059669",
  "#7c3aed",
  "#db2777",
  "#d97706",
  "#0891b2",
  "#4f46e5",
];

const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  avatarColor: true,
};

export const authService = {
  async listUsers() {
    return prisma.user.findMany({
      select: USER_PUBLIC_SELECT,
      orderBy: { email: "asc" },
    });
  },

  async getUserById(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: USER_PUBLIC_SELECT,
    });
    if (!user) {
      throw AppError.notFound("User not found");
    }
    return user;
  },

  async register(input: RegisterInput) {
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
    });
    if (existing) {
      throw AppError.badRequest("An account with this email already exists");
    }

    const colorIndex = Math.abs(input.email.charCodeAt(0)) % AVATAR_COLORS.length;
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: hashPassword(input.password),
        avatarColor: AVATAR_COLORS[colorIndex],
      },
      select: USER_PUBLIC_SELECT,
    });

    return user;
  },

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!user || !user.passwordHash) {
      throw AppError.unauthorized("Invalid email or password");
    }

    const valid = verifyPassword(input.password, user.passwordHash);
    if (!valid) {
      throw AppError.unauthorized("Invalid email or password");
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarColor: user.avatarColor,
    };
  },
};
