import { prisma } from "@/lib/prisma";

const developmentUserEmail = "dev@dashboards.local";

export type CreateMetricInput = {
  name: string;
  unit?: string | null;
  valueType?: "NUMBER" | "CURRENCY" | "PERCENTAGE" | "DURATION";
};

export type UpdateMetricInput = {
  name?: string;
  unit?: string | null;
  valueType?: "NUMBER" | "CURRENCY" | "PERCENTAGE" | "DURATION";
};

async function getOwnedDashboard(
  dashboardId: string,
  email = developmentUserEmail,
) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) return null;

  return prisma.dashboard.findFirst({
    where: {
      id: dashboardId,
      userId: user.id,
    },
    select: { id: true },
  });
}

export async function getDashboardMetrics(
  dashboardId: string,
  email = developmentUserEmail,
) {
  const dashboard = await getOwnedDashboard(dashboardId, email);

  if (!dashboard) return null;

  return prisma.metric.findMany({
    where: { dashboardId },
    include: {
      entries: {
        orderBy: { recordedAt: "desc" },
        take: 1,
      },
      goal: true,
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function getMetricById(
  dashboardId: string,
  metricId: string,
  email = developmentUserEmail,
) {
  const dashboard = await getOwnedDashboard(dashboardId, email);

  if (!dashboard) return null;

  return prisma.metric.findFirst({
    where: {
      id: metricId,
      dashboardId,
    },
    include: {
      entries: {
        orderBy: { recordedAt: "desc" },
      },
      goal: true,
    },
  });
}

export async function createMetric(
  dashboardId: string,
  input: CreateMetricInput,
  email = developmentUserEmail,
) {
  const dashboard = await getOwnedDashboard(dashboardId, email);

  if (!dashboard) return null;

  return prisma.metric.create({
    data: {
      name: input.name.trim(),
      unit: input.unit?.trim() || null,
      valueType: input.valueType ?? "NUMBER",
      dashboardId,
    },
    include: {
      entries: true,
      goal: true,
    },
  });
}

export async function updateMetric(
  dashboardId: string,
  metricId: string,
  input: UpdateMetricInput,
  email = developmentUserEmail,
) {
  const dashboard = await getOwnedDashboard(dashboardId, email);

  if (!dashboard) return null;

  const metric = await prisma.metric.findFirst({
    where: {
      id: metricId,
      dashboardId,
    },
    select: { id: true },
  });

  if (!metric) return null;

  return prisma.metric.update({
    where: { id: metricId },
    data: {
      ...(input.name !== undefined && {
        name: input.name.trim(),
      }),
      ...(input.unit !== undefined && {
        unit: input.unit?.trim() || null,
      }),
      ...(input.valueType !== undefined && {
        valueType: input.valueType,
      }),
    },
    include: {
      entries: true,
      goal: true,
    },
  });
}

export async function deleteMetric(
  dashboardId: string,
  metricId: string,
  email = developmentUserEmail,
) {
  const dashboard = await getOwnedDashboard(dashboardId, email);

  if (!dashboard) return false;

  const result = await prisma.metric.deleteMany({
    where: {
      id: metricId,
      dashboardId,
    },
  });

  return result.count > 0;
}
