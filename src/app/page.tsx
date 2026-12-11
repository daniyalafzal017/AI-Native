import { prisma } from "@/lib/prisma";
import { getActiveUser } from "@/lib/auth";
import { DOCUMENT_INCLUDE } from "@/lib/document-service";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [users, activeUser] = await Promise.all([
    prisma.user.findMany({
      select: { id: true, name: true, email: true, avatarColor: true },
      orderBy: { email: "asc" },
    }),
    getActiveUser(),
  ]);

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

  return (
    <DashboardClient
      initialUsers={users}
      initialActiveUser={{
        id: activeUser.id,
        name: activeUser.name,
        email: activeUser.email,
        avatarColor: activeUser.avatarColor,
      }}
      initialOwned={JSON.parse(JSON.stringify(owned))}
      initialShared={JSON.parse(JSON.stringify(shared))}
    />
  );
}
