
import { prisma } from "@/lib/prisma";

export type UpsertGoalInput = {
  targetValue: number;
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
    },
    update: {
      targetValue: input.targetValue,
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
