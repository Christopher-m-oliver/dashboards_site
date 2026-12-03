import { prisma } from "@/lib/prisma";
import { getTemplateById } from "@/data/templates";

export async function createDashboardFromTemplate(
  templateId: string,
  userId: string,
) {
  const template = getTemplateById(templateId);

  if (!template) {
    return null;
  }

  const category = await prisma.category.findUnique({
    where: { slug: template.categorySlug },
    select: { id: true },
  });

  const baseTime = Date.now();

  return prisma.dashboard.create({
    data: {
      title: template.title,
      description: template.description,
      userId,
      categoryId: category?.id ?? null,
      metrics: {
        create: template.metrics.map((metric, index) => ({
          name: metric.name,
          unit: metric.unit ?? null,
          valueType: metric.valueType,
          aggregation: metric.aggregation,
          createdAt: new Date(baseTime + index),
          ...(metric.goal !== undefined && {
            goal: {
              create: {
                targetValue: metric.goal,
                period: metric.goalPeriod ?? "TOTAL",
              },
            },
          }),
        })),
      },
    },
    select: { id: true },
  });
}