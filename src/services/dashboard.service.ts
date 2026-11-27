
import { prisma } from "@/lib/prisma";

type CreateDashboardInput = {
  title: string;
  description?: string | null;
  categoryId?: string | null;
};

export type UpdateDashboardInput = {
  title?: string;
  description?: string | null;
  categoryId?: string | null;
};

export async function updateDashboard(
  id: string,
  userId: string,
  input: UpdateDashboardInput,
) {
  const dashboard = await prisma.dashboard.findFirst({
    where: { id, userId },
    select: { id: true },
  });

  if (!dashboard) {
    return null;
  }

  if (input.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: input.categoryId },
      select: { id: true },
    });

    if (!category) {
      throw new Error("CATEGORY_NOT_FOUND");
    }
  }

  const data = {
    ...(input.title !== undefined && {
      title: input.title,
    }),
    ...(input.description !== undefined && {
      description: input.description?.trim() || null,
    }),
    ...(input.categoryId !== undefined && {
      categoryId: input.categoryId,
    }),
  };

  await prisma.dashboard.update({
    where: { id },
    data,
  });

  return getDashboardById(id, userId);
}

export async function deleteDashboard(
  id: string,
  userId: string,
) {
  const result = await prisma.dashboard.deleteMany({
    where: { id, userId },
  });

  return result.count > 0;
}

export async function getUserDashboards(userId: string) {
  return prisma.dashboard.findMany({
    where: { userId },
    include: {
      category: true,
      metrics: {
        include: {
          entries: {
            orderBy: { recordedAt: "desc" },
            take: 1,
          },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getDashboardById(
  id: string,
  userId: string,
) {
  return prisma.dashboard.findFirst({
    where: { id, userId },
    include: {
      category: true,
      metrics: {
        include: {
          entries: {
            orderBy: { recordedAt: "desc" },
          },
          goal: true,
        },
      },
    },
  });
}

export async function createDashboard(
  input: CreateDashboardInput,
  userId: string,
) {
  if (input.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: input.categoryId },
      select: { id: true },
    });

    if (!category) {
      throw new Error("CATEGORY_NOT_FOUND");
    }
  }

  return prisma.dashboard.create({
    data: {
      title: input.title,
      description: input.description?.trim() || null,
      categoryId: input.categoryId || null,
      userId,
    },
    include: {
      category: true,
      metrics: true,
    },
  });
}
