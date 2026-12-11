import { prisma } from "@/lib/prisma";
import { getActiveUser } from "@/lib/auth";
import { handleApiError, jsonOk } from "@/lib/api-response";

export async function GET(request: Request) {
  try {
    const [users, activeUser] = await Promise.all([
      prisma.user.findMany({
        select: { id: true, name: true, email: true, avatarColor: true },
        orderBy: { email: "asc" },
      }),
      getActiveUser(request),
    ]);

    return jsonOk({ users, activeUser });
  } catch (err) {
    return handleApiError(err);
  }
}
