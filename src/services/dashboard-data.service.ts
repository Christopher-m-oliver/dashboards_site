import { prisma } from "@/lib/prisma";

const ENTRY_LIMIT = 100;

export async function getDashboardData(id: string, userId: string) {
  const dashboard = await prisma.dashboard.findFirst({
    where: { id, userId },
    include: {
      category: true,
      metrics: {
        orderBy: { createdAt: "asc" },
        include: { goal: true },
      },
    },
  });

  if (!dashboard) {
    return null;
  }

  const entries = await prisma.metricEntry.findMany({
    where: {
      metric: {
        dashboardId: id,
        dashboard: { userId },
      },
    },
    orderBy: { recordedAt: "desc" },
    take: ENTRY_LIMIT,
  });

  return { dashboard, entries };
}