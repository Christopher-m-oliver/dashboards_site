import { prisma } from "@/lib/prisma";

const developmentUserEmail = "dev@dashboards.local";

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
  input: UpdateDashboardInput,
  email = developmentUserEmail,
) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) {
    return null;
  }

  const dashboard = await prisma.dashboard.findFirst({
    where: {
      id,
      userId: user.id,
    },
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

  return getDashboardById(id, email);
}

export async function deleteDashboard(
  id: string,
  email = developmentUserEmail,
) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) {
    return false;
  }

  const result = await prisma.dashboard.deleteMany({
    where: {
      id,
      userId: user.id,
    },
  });

  return result.count > 0;
}

export async function getUserDashboards(
  email = developmentUserEmail,
) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) return [];

  return prisma.dashboard.findMany({
    where: { userId: user.id },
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
  email = developmentUserEmail,
) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) return null;

  return prisma.dashboard.findFirst({
    where: {
      id,
      userId: user.id,
    },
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
  email = developmentUserEmail,
) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) {
    throw new Error("DEVELOPMENT_USER_NOT_FOUND");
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

  return prisma.dashboard.create({
    data: {
      title: input.title,
      description: input.description?.trim() || null,
      categoryId: input.categoryId || null,
      userId: user.id,
    },
    include: {
      category: true,
      metrics: true,
    },
  });
}