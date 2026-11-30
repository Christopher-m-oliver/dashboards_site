
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowRight, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { categoryStyles } from "@/lib/category-styles";
import { formatRelativeTime } from "@/lib/format";
import { formatMetricText } from "@/lib/metric-format";
import { getUserDashboards } from "@/services/dashboard.service";

export default async function Home() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const dashboards = await getUserDashboards(session.user.id);

  const metrics = dashboards.flatMap((dashboard) =>
    dashboard.metrics.map((metric) => ({
      ...metric,
      dashboardId: dashboard.id,
      dashboardTitle: dashboard.title,
    }))
  );

  const trackedMetrics = metrics.filter(
    (metric) => metric.entries.length > 0
  );

  const recentEntries = trackedMetrics
    .flatMap((metric) =>
      metric.entries.map((entry) => ({
        ...entry,
        metricId: metric.id,
        metricName: metric.name,
        valueType: metric.valueType,
        unit: metric.unit,
        dashboardId: metric.dashboardId,
        dashboardTitle: metric.dashboardTitle,
      }))
    )
    .sort(
      (a, b) =>
        b.recordedAt.getTime() - a.recordedAt.getTime()
    )
    .slice(0, 6);

  return (
    <div className="mx-auto flex w-full max-w-360 flex-col gap-7">
      <header className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
            Workspace
          </p>

          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Visão geral
          </h1>

          <p className="mt-1.5 text-sm text-muted-foreground">
            Resumo dos seus indicadores e atividades.
          </p>
        </div>

        <Button
          nativeButton={false}
          className="w-full sm:w-auto"
          render={<Link href="/dashboards/new" />}
        >
          <Plus className="size-4" />
          Novo dashboard
        </Button>
      </header>

      <section aria-label="Resumo dos indicadores">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">
              Dashboards
            </p>

            <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-foreground">
              {dashboards.length}
            </p>
          </div>

          <div className="border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">
              Métricas cadastradas
            </p>

            <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-foreground">
              {metrics.length}
            </p>
          </div>

          <div className="border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">
              Métricas com registros
            </p>

            <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-foreground">
              {trackedMetrics.length}
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="dashboards-heading"
        className="overflow-hidden rounded-lg border border-border bg-card"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <h2
              id="dashboards-heading"
              className="text-sm font-medium text-foreground"
            >
              Meus dashboards
            </h2>

            <p className="mt-0.5 text-xs text-muted-foreground">
              Acesse seus painéis de acompanhamento.
            </p>
          </div>

          <Link
            href="/dashboards"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Ver todos
          </Link>
        </div>

        {dashboards.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm font-medium text-foreground">
              Nenhum dashboard criado
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Crie seu primeiro painel para começar a acompanhar seus
              indicadores.
            </p>

            <Button
              nativeButton={false}
              className="mt-4"
              render={<Link href="/dashboards/new" />}
            >
              <Plus className="size-4" />
              Criar dashboard
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {dashboards.slice(0, 5).map((dashboard) => {
              const categoryStyle = dashboard.category
                ? categoryStyles[
                    dashboard.category.slug as keyof typeof categoryStyles
                  ]
                : undefined;

              const latestMetric = dashboard.metrics.find(
                (metric) => metric.entries.length > 0
              );

              const latestEntry = latestMetric?.entries[0];

              return (
                <Link
                  key={dashboard.id}
                  href={`/dashboards/${dashboard.id}`}
                  className="flex flex-col gap-3 px-4 py-3 transition-colors hover:bg-secondary/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`size-2 shrink-0 ${
                          categoryStyle?.dot ?? "bg-muted-foreground"
                        }`}
                      />

                      <h3 className="truncate text-sm font-medium text-foreground">
                        {dashboard.title}
                      </h3>
                    </div>

                    <p className="mt-1 pl-4 text-xs text-muted-foreground">
                      {dashboard.category?.name ?? "Sem categoria"}
                      {" · "}
                      {dashboard.metrics.length} métricas
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <div className="sm:text-right">
                      <p className="font-mono text-sm font-medium tabular-nums text-foreground">
                        {latestMetric && latestEntry
                          ? formatMetricText(
                              Number(latestEntry.value),
                              latestMetric.valueType,
                              latestMetric.unit
                            )
                          : "Sem registros"}
                      </p>

                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {latestEntry
                          ? `${latestMetric.name} · ${formatRelativeTime(
                              latestEntry.recordedAt.toISOString()
                            )}`
                          : "Nenhuma atividade"}
                      </p>
                    </div>

                    <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section
        aria-labelledby="activity-heading"
        className="overflow-hidden rounded-lg border border-border bg-card"
      >
        <div className="border-b border-border px-4 py-3">
          <h2
            id="activity-heading"
            className="text-sm font-medium text-foreground"
          >
            Atividade recente
          </h2>

          <p className="mt-0.5 text-xs text-muted-foreground">
            Últimos registros das suas métricas.
          </p>
        </div>

        {recentEntries.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            Seus registros aparecerão aqui quando você começar a
            acompanhar métricas.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {recentEntries.map((entry) => (
              <Link
                key={entry.id}
                href={`/dashboards/${entry.dashboardId}/data`}
                className="flex flex-col gap-2 px-4 py-3 transition-colors hover:bg-secondary/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {entry.metricName}
                  </p>

                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {entry.dashboardTitle}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="font-mono text-sm font-medium tabular-nums text-foreground">
                    {formatMetricText(
                      Number(entry.value),
                      entry.valueType,
                      entry.unit
                    )}
                  </span>

                  <span className="text-xs text-muted-foreground">
                    {formatRelativeTime(entry.recordedAt.toISOString())}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
