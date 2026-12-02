import { prisma } from "@/lib/prisma";

export async function listUserMetrics(userId: string) {
  return prisma.metric.findMany({
    where: { dashboard: { userId } },
    select: {
      id: true,
      name: true,
      dashboard: {
        select: { id: true, title: true },
      },
      _count: {
        select: { entries: true },
      },
    },
    orderBy: [
      { dashboard: { updatedAt: "desc" } },
      { createdAt: "asc" },
    ],
  });
}

export async function getUserMetricAnalytics(
  metricId: string,
  userId: string,
) {
  return prisma.metric.findFirst({
    where: {
      id: metricId,
      dashboard: { userId },
    },
    include: {
      dashboard: {
        select: {
          id: true,
          title: true,
          category: {
            select: { name: true, slug: true },
          },
        },
      },
      entries: {
        orderBy: { recordedAt: "desc" },
        take: 500,
      },
      goal: true,
    },
  });
}