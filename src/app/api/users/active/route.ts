import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ACTIVE_USER_COOKIE } from "@/lib/auth";
import { HttpError, handleApiError, jsonOk } from "@/lib/api-response";

const setActiveUserSchema = z.object({
  userId: z.string().min(1, "userId is required"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId } = setActiveUserSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, avatarColor: true },
    });

    if (!user) {
      throw new HttpError(404, "User not found");
    }

    const response = jsonOk({ activeUser: user });
    response.cookies.set(ACTIVE_USER_COOKIE, user.id, {
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
