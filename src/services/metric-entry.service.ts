import { prisma } from "@/lib/prisma";

const developmentUserEmail = "dev@dashboards.local";

export type CreateMetricEntryInput = {
  value: number;
  recordedAt?: string;
  source?: string;
};

export type UpdateMetricEntryInput = {
  value?: number;
  recordedAt?: string;
  source?: string;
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

export async function getMetricEntries(
  dashboardId: string,
  metricId: string,
  email = developmentUserEmail,
) {
  const metric = await getOwnedMetric(dashboardId, metricId, email);

  if (!metric) return null;

  return prisma.metricEntry.findMany({
    where: { metricId },
    orderBy: { recordedAt: "desc" },
  });
}

export async function getMetricEntryById(
  dashboardId: string,
  metricId: string,
  entryId: string,
  email = developmentUserEmail,
) {
  const metric = await getOwnedMetric(dashboardId, metricId, email);

  if (!metric) return null;

  return prisma.metricEntry.findFirst({
    where: { id: entryId, metricId },
  });
}

export async function createMetricEntry(
  dashboardId: string,
  metricId: string,
  input: CreateMetricEntryInput,
  email = developmentUserEmail,
) {
  const metric = await getOwnedMetric(dashboardId, metricId, email);

  if (!metric) return null;

  return prisma.metricEntry.create({
    data: {
      value: input.value,
      recordedAt: input.recordedAt
        ? new Date(input.recordedAt)
        : undefined,
      source: input.source?.trim() || "manual",
      metricId,
    },
  });
}

export async function updateMetricEntry(
  dashboardId: string,
  metricId: string,
  entryId: string,
  input: UpdateMetricEntryInput,
  email = developmentUserEmail,
) {
  const metric = await getOwnedMetric(dashboardId, metricId, email);

  if (!metric) return null;

  const entry = await prisma.metricEntry.findFirst({
    where: { id: entryId, metricId },
    select: { id: true },
  });

  if (!entry) return null;

  return prisma.metricEntry.update({
    where: { id: entryId },
    data: {
      ...(input.value !== undefined && { value: input.value }),
      ...(input.recordedAt !== undefined && {
        recordedAt: new Date(input.recordedAt),
      }),
      ...(input.source !== undefined && {
        source: input.source.trim(),
      }),
    },
  });
}

export async function deleteMetricEntry(
  dashboardId: string,
  metricId: string,
  entryId: string,
  email = developmentUserEmail,
) {
  const metric = await getOwnedMetric(dashboardId, metricId, email);

  if (!metric) return false;

  const result = await prisma.metricEntry.deleteMany({
    where: { id: entryId, metricId },
  });

  return result.count > 0;
}
