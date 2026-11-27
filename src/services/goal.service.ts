import { prisma } from "@/lib/prisma";

const developmentUserEmail = "dev@dashboards.local";

export type UpsertGoalInput = {
  targetValue: number;
};

async function getOwnedMetric(
  dashboardId: string,
  metricId: string,
  email = developmentUserEmail,
) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) return null;

  return prisma.metric.findFirst({
    where: {
      id: metricId,
      dashboardId,
      dashboard: { userId: user.id },
    },
    select: { id: true },
  });
}

export async function getMetricGoal(
  dashboardId: string,
  metricId: string,
  email = developmentUserEmail,
) {
  const metric = await getOwnedMetric(dashboardId, metricId, email);

  if (!metric) return null;

  return prisma.goal.findUnique({
    where: { metricId },
  });
}

export async function upsertMetricGoal(
  dashboardId: string,
  metricId: string,
  input: UpsertGoalInput,
  email = developmentUserEmail,
) {
  const metric = await getOwnedMetric(dashboardId, metricId, email);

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
  email = developmentUserEmail,
) {
  const metric = await getOwnedMetric(dashboardId, metricId, email);

  if (!metric) return false;

  const result = await prisma.goal.deleteMany({
    where: { metricId },
  });

  return result.count > 0;
}
