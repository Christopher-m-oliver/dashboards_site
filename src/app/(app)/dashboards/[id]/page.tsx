import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Database,
  Minus,
  Pencil,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { EntriesChart } from "@/components/charts/entries-chart";
import { auth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { categoryStyles } from "@/lib/category-styles";
import { formatRelativeTime } from "@/lib/format";
import {
  formatMetricDelta,
  formatMetricText,
  formatMetricValue,
  formatShortDate,
} from "@/lib/metric-format";
import { getDashboardById } from "@/services/dashboard.service";
import type { CategoryKey } from "@/data/overview-mock";

export default async function DashboardDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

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
  const categoryStyle = slug ? categoryStyles[slug] : undefined;

  const color = categoryStyle
    ? `var(--category-${slug})`
    : "var(--primary)";

  const dotClass = categoryStyle?.dot ?? "bg-muted-foreground";

  const readings = dashboard.metrics.map((metric) => {
    const entries = metric.entries.map((entry) => ({
      value: Number(entry.value),
      recordedAt: entry.recordedAt,
    }));

    const latest = entries[0];
    const previous = entries[1];
    const target = metric.goal ? Number(metric.goal.targetValue) : null;

    const diff =
      latest && previous
        ? Math.round((latest.value - previous.value) * 100) / 100
        : null;

    const chartData = entries
      .slice(0, 30)
      .reverse()
      .map((entry) => ({
        label: formatShortDate(entry.recordedAt),
        value: entry.value,
      }));

    return {
      metric,
      entries,
      latest,
      target,
      diff,
      chartData,
    };
  });

  const lastUpdate = dashboard.updatedAt.toISOString();

  return (
    <div className="mx-auto flex w-full max-w-360 flex-col gap-7">
      <header className="border-b border-border pb-5">
        <Link
          href="/dashboards"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar aos dashboards
        </Link>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="label-caps mb-2">Dashboard</p>

            <div className="flex items-center gap-2.5">
              <span className={cn("size-2", dotClass)} />

              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {dashboard.title}
              </h1>
            </div>

            <p className="mt-1.5 text-sm text-muted-foreground">
              {dashboard.category?.name ?? "Sem categoria"}
              <span className="mx-1.5 text-border">/</span>
              atualizado {formatRelativeTime(lastUpdate)}
            </p>

            {dashboard.description ? (
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                {dashboard.description}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              className="w-full sm:w-auto"
              nativeButton={false}
              variant="outline"
              render={<Link href={`/dashboards/${id}/data`} />}
            >
              <Database className="size-4" />
              Dados
            </Button>

            <Button
              className="w-full sm:w-auto"
              nativeButton={false}
              render={<Link href={`/dashboards/${id}/edit`} />}
            >
              <Pencil className="size-4" />
              Editar
            </Button>
          </div>
        </div>
      </header>

      {readings.length === 0 ? (
        <section className="flex flex-col items-start gap-4 rounded-lg border border-border bg-card p-6">
          <div>
            <h2 className="text-sm font-medium text-foreground">
              Nenhuma métrica neste dashboard
            </h2>

            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Adicione métricas e registros para acompanhar a evolução
              dos seus dados.
            </p>
          </div>

          <Button
            nativeButton={false}
            variant="outline"
            render={<Link href={`/dashboards/${id}/data`} />}
          >
            <Database className="size-4" />
            Ir para dados
          </Button>
        </section>
      ) : (
        <>
          <section aria-labelledby="metricas-heading">
            <h2 id="metricas-heading" className="sr-only">
              Métricas
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {readings.map(
                ({ metric, latest, target, diff }) => {
                  const formatted = latest
                    ? formatMetricValue(
                        latest.value,
                        metric.valueType,
                        metric.unit
                      )
                    : null;

                  const DeltaIcon =
                    diff === null || diff === 0
                      ? Minus
                      : diff > 0
                        ? TrendingUp
                        : TrendingDown;

                  const percent =
                    latest && target && target > 0
                      ? Math.min(
                          100,
                          Math.round((latest.value / target) * 100)
                        )
                      : null;

                  return (
                    <div
                      key={metric.id}
                      className="flex min-w-0 flex-col justify-between gap-5 rounded-lg border border-border bg-card p-4"
                    >
                      <span className="label-caps truncate">
                        {metric.name}
                      </span>

                      <div>
                        {formatted ? (
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-mono text-2xl font-medium leading-none tracking-tight tabular-nums text-foreground">
                              {formatted.number}
                            </span>

                            {formatted.unit ? (
                              <span className="font-mono text-xs text-muted-foreground">
                                {formatted.unit}
                              </span>
                            ) : null}
                          </div>
                        ) : (
                          <p className="font-mono text-2xl leading-none text-muted-foreground">
                            —
                          </p>
                        )}

                        <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground">
                          {latest && diff !== null ? (
                            <>
                              <DeltaIcon className="size-3.5 shrink-0" />

                              <span className="font-mono font-medium tabular-nums text-foreground">
                                {formatMetricDelta(
                                  diff,
                                  metric.valueType,
                                  metric.unit
                                )}
                              </span>

                              <span>desde o registro anterior</span>
                            </>
                          ) : latest ? (
                            <span>Primeiro registro</span>
                          ) : (
                            <span>Sem registros</span>
                          )}
                        </p>

                        {percent !== null && target !== null ? (
                          <div className="mt-3">
                            <div className="mb-1.5 flex items-baseline justify-between gap-2 font-mono text-[11px] tabular-nums text-muted-foreground">
                              <span>{percent}% da meta</span>

                              <span>
                                {formatMetricText(
                                  target,
                                  metric.valueType,
                                  metric.unit
                                )}
                              </span>
                            </div>

                            <div className="h-1 w-full bg-secondary">
                              <div
                                className={cn("h-full", dotClass)}
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </section>

          <section
            aria-labelledby="evolucao-heading"
            className="grid gap-4 xl:grid-cols-2"
          >
            <h2 id="evolucao-heading" className="sr-only">
              Evolução
            </h2>

            {readings.map(
              ({ metric, entries, target, chartData }) => (
                <div
                  key={metric.id}
                  className="overflow-hidden rounded-lg border border-border bg-card"
                >
                  <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-medium text-foreground">
                        {metric.name}
                      </h3>

                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {entries.length}{" "}
                        {entries.length === 1
                          ? "registro"
                          : "registros"}
                      </p>
                    </div>

                    {target !== null ? (
                      <div className="text-right">
                        <p className="font-mono text-sm tabular-nums text-foreground">
                          {formatMetricText(
                            target,
                            metric.valueType,
                            metric.unit
                          )}
                        </p>

                        <p className="label-caps">meta</p>
                      </div>
                    ) : null}
                  </div>

                  {chartData.length >= 2 ? (
                    <div className="px-4 pb-3 pt-5">
                      <EntriesChart
                        data={chartData}
                        goal={target}
                        color={color}
                        ariaLabel={`Evolução de ${metric.name}`}
                        className="h-48 w-full sm:h-56"
                      />
                    </div>
                  ) : (
                    <p className="px-4 py-10 text-center text-sm text-muted-foreground">
                      {chartData.length === 0
                        ? "Nenhum registro ainda."
                        : "Adicione ao menos dois registros para ver a evolução."}
                    </p>
                  )}
                </div>
              )
            )}
          </section>
        </>
      )}
    </div>
  );
}