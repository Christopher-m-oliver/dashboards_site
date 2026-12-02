import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import {
  DashboardDataPanel,
  type PanelEntry,
  type PanelMetric,
} from "@/components/dashboard/dashboard-data-panel";
import { auth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { categoryStyles } from "@/lib/category-styles";
import { getDashboardById } from "@/services/dashboard.service";
import type { CategoryKey } from "@/lib/category-key";

export default async function DashboardDataPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ metric?: string | string[] }>;
}) {
  const { id } = await params;
  const query = await searchParams;

  const requestedMetric = Array.isArray(query.metric)
    ? query.metric[0]
    : query.metric;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const dashboard = await getDashboardById(id, session.user.id);

  if (!dashboard) {
    notFound();
  }

  const slug = dashboard.category?.slug as CategoryKey | undefined;
  const dotClass = slug
    ? (categoryStyles[slug]?.dot ?? "bg-muted-foreground")
    : "bg-muted-foreground";

  const orderedMetrics = [...dashboard.metrics].sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime()
  );

  const metrics: PanelMetric[] = orderedMetrics.map((metric) => ({
    id: metric.id,
    name: metric.name,
    unit: metric.unit,
    valueType: metric.valueType,
    aggregation: metric.aggregation,
    goal: metric.goal ? Number(metric.goal.targetValue) : null,
    goalPeriod: metric.goal ? metric.goal.period : null,
  }));

  const entries: PanelEntry[] = dashboard.metrics
    .flatMap((metric) =>
      metric.entries.map((entry) => ({
        id: entry.id,
        metricId: metric.id,
        value: Number(entry.value),
        recordedAt: entry.recordedAt.toISOString(),
        source: entry.source,
      }))
    )
    .sort(
      (a, b) =>
        new Date(b.recordedAt).getTime() -
        new Date(a.recordedAt).getTime()
    )
    .slice(0, 100);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-7">
      <header className="border-b border-border pb-5">
        <Link
          href={`/dashboards/${id}`}
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar ao dashboard
        </Link>

        <p className="label-caps mb-2">Dados</p>

        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Gerenciar dados
        </h1>

        <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className={cn("size-2", dotClass)} />
          <span>{dashboard.title}</span>
          <span className="text-border">/</span>
          <span>{dashboard.category?.name ?? "Sem categoria"}</span>
        </p>
      </header>

      <DashboardDataPanel
        dashboardId={dashboard.id}
        metrics={metrics}
        entries={entries}
        accentClass={dotClass}
        initialMetricId={requestedMetric}
      />
    </div>
  );
}