import { prisma } from "@/lib/prisma";

export type UpsertGoalInput = {
  targetValue: number;
  period?: "TOTAL" | "DAILY" | "WEEKLY" | "MONTHLY";
};

async function getOwnedMetric(
  dashboardId: string,
  metricId: string,
  userId: string,
) {
  return prisma.metric.findFirst({
    where: {
      id: metricId,
      dashboardId,
      dashboard: { userId },
    },
    select: { id: true },
  });
}

export async function getMetricGoal(
  dashboardId: string,
  metricId: string,
  userId: string,
) {
  const metric = await getOwnedMetric(dashboardId, metricId, userId);

  if (!metric) return null;

  return prisma.goal.findUnique({
    where: { metricId },
  });
}

export async function upsertMetricGoal(
  dashboardId: string,
  metricId: string,
  input: UpsertGoalInput,
  userId: string,
) {
  const metric = await getOwnedMetric(dashboardId, metricId, userId);

  if (!metric) return null;

  return prisma.goal.upsert({
    where: { metricId },
    create: {
      metricId,
      targetValue: input.targetValue,
      period: input.period ?? "TOTAL",
    },
    update: {
      targetValue: input.targetValue,
      ...(input.period !== undefined && { period: input.period }),
    },
  });
}

export async function deleteMetricGoal(
  dashboardId: string,
  metricId: string,
  userId: string,
) {
  const metric = await getOwnedMetric(dashboardId, metricId, userId);

  if (!metric) return false;

  const result = await prisma.goal.deleteMany({
    where: { metricId },
  });

  return result.count > 0;
}