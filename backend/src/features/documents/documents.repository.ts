import { prisma } from "../../config/db";

export const DOCUMENT_INCLUDE = {
  owner: {
    select: { id: true, name: true, email: true, avatarColor: true },
  },
  shares: {
    include: {
      user: {
        select: { id: true, name: true, email: true, avatarColor: true },
      },
    },
    orderBy: { createdAt: "asc" as const },
  },
};

export const documentsRepository = {
  findOwnedByUser(userId: string) {
    return prisma.document.findMany({
      where: { ownerId: userId },
      include: DOCUMENT_INCLUDE,
      orderBy: { updatedAt: "desc" },
    });
  },

  findSharedWithUser(userId: string) {
    return prisma.document.findMany({
      where: {
        ownerId: { not: userId },
        shares: { some: { userId } },
      },
      include: DOCUMENT_INCLUDE,
      orderBy: { updatedAt: "desc" },
    });
  },

  findById(id: string) {
    return prisma.document.findUnique({
      where: { id },
      include: DOCUMENT_INCLUDE,
    });
  },

  create(data: {
    title: string;
    content: string;
    ownerId: string;
    sourceFileKey?: string;
    sourceFileName?: string;
    sourceFileSize?: number;
  }) {
    return prisma.document.create({
      data,
      include: DOCUMENT_INCLUDE,
    });
  },

  updateById(
    id: string,
    data: {
      title?: string;
      content?: string;
      sourceFileKey?: string;
      sourceFileName?: string;
      sourceFileSize?: number;
    },
  ) {
    return prisma.document.update({
      where: { id },
      data,
      include: DOCUMENT_INCLUDE,
    });
  },

  deleteById(id: string) {
    return prisma.document.delete({
      where: { id },
    });
  },
};
