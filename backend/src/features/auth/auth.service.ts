import { prisma } from "../../config/db";
import { AppError } from "../../shared/errors/AppError";

export const authService = {
  async listUsers() {
    return prisma.user.findMany({
      select: { id: true, name: true, email: true, avatarColor: true },
      orderBy: { email: "asc" },
    });
  },

  async getUserById(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, avatarColor: true },
    });
    if (!user) {
      throw AppError.notFound("User not found");
    }
    return user;
  },
};
