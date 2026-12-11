import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getActiveUser } from "@/lib/auth";
import { DOCUMENT_INCLUDE } from "@/lib/document-service";
import { handleApiError, jsonOk } from "@/lib/api-response";

const createDocumentSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title cannot be empty")
    .max(200, "Title must be 200 characters or fewer")
    .optional(),
  content: z.string().optional(),
});

export async function GET(request: Request) {
  try {
    const activeUser = await getActiveUser(request);

    const [owned, shared] = await Promise.all([
      prisma.document.findMany({
        where: { ownerId: activeUser.id },
        include: DOCUMENT_INCLUDE,
        orderBy: { updatedAt: "desc" },
      }),
      prisma.document.findMany({
        where: {
          ownerId: { not: activeUser.id },
          shares: { some: { userId: activeUser.id } },
        },
        include: DOCUMENT_INCLUDE,
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    return jsonOk({ owned, shared, activeUser });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const activeUser = await getActiveUser(request);
    const body = await request.json().catch(() => ({}));
    const parsed = createDocumentSchema.parse(body);

    const document = await prisma.document.create({
      data: {
        title: parsed.title || "Untitled document",
        content: parsed.content ?? "<p></p>",
        ownerId: activeUser.id,
      },
      include: DOCUMENT_INCLUDE,
    });

    return jsonOk({ document }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
