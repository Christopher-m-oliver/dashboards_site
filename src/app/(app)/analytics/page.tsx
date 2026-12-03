import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowDownRight, ArrowUpRight, Database } from "lucide-react";

import { EntriesChart } from "@/components/charts/entries-chart";
import {
  MetricSelect,
  type MetricGroup,
} from "@/components/analytics/metric-select";
import {
  GoalProgress,
  goalPeriodLabels,
} from "@/components/dashboard/goal-progress";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { categoryStyles } from "@/lib/category-styles";
import { formatNumber } from "@/lib/format";
import {
  computeMetricProgress,
  periodScopeLabel,
} from "@/lib/goal-progress";
import { buildMetricSeries } from "@/lib/metric-series";
import {
  formatMetricDelta,
  formatMetricText,
} from "@/lib/metric-format";
import {
  getUserMetricAnalytics,
  listUserMetrics,
} from "@/services/analytics.service";
import type { CategoryKey } from "@/lib/category-key";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "America/Sao_Paulo",
});

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ metric?: string | string[] }>;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const metrics = await listUserMetrics(session.user.id);

  const header = (
    <header className="border-b border-border pb-5">
      <p className="label-caps mb-2">Análise</p>

      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Tendências e comparações
      </h1>

      <p className="mt-1.5 text-sm text-muted-foreground">
        Entenda o comportamento de cada métrica ao longo do tempo.
      </p>
    </header>
  );

  if (metrics.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-360 flex-col gap-7">
        {header}

        <section className="flex flex-col items-start gap-4 rounded-lg border border-border bg-card p-6">
          <div>
            <h2 className="text-sm font-medium text-foreground">
              Nenhuma métrica para analisar
            </h2>

            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Crie um dashboard com métricas e registre valores para ver
              médias, extremos e a evolução em relação às metas.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              nativeButton={false}
              render={<Link href="/dashboards/new" />}
            >
              Novo dashboard
            </Button>

            <Button
              nativeButton={false}
              variant="outline"
              render={<Link href="/templates" />}
            >
              Ver modelos
            </Button>
          </div>
        </section>
      </div>
    );
  }

  const params = await searchParams;
  const requested = Array.isArray(params.metric)
    ? params.metric[0]
    : params.metric;

  const selected =
    metrics.find((item) => item.id === requested) ??
    metrics.find((item) => item._count.entries > 0) ??
    metrics[0];

  const groups: MetricGroup[] = [];

  for (const item of metrics) {
    const group = groups.find(
      (candidate) => candidate.dashboardId === item.dashboard.id
    );

    if (group) {
      group.items.push({ id: item.id, name: item.name });
    } else {
      groups.push({
        dashboardId: item.dashboard.id,
        dashboardTitle: item.dashboard.title,
        items: [{ id: item.id, name: item.name }],
      });
    }
  }

  const metric = await getUserMetricAnalytics(
    selected.id,
    session.user.id
  );

  if (!metric) {
    redirect("/analytics");
  }

  const slug = metric.dashboard.category?.slug as CategoryKey | undefined;
  const style = slug ? categoryStyles[slug] : undefined;
  const color = style ? `var(--category-${slug})` : "var(--primary)";
  const dotClass = style?.dot ?? "bg-muted-foreground";

  const entries = metric.entries.map((entry) => ({
    value: Number(entry.value),
    recordedAt: entry.recordedAt,
  }));

  const target = metric.goal ? Number(metric.goal.targetValue) : null;
  const period = metric.goal?.period ?? "TOTAL";

  const selector = (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <MetricSelect groups={groups} value={metric.id} />

      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className={cn("size-2", dotClass)} />
        <span>{metric.dashboard.title}</span>
        <span className="text-border">/</span>
        <span>{metric.dashboard.category?.name ?? "Sem categoria"}</span>
      </p>
    </section>
  );

  if (entries.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-360 flex-col gap-7">
        {header}
        {selector}

        <section className="flex flex-col items-start gap-4 rounded-lg border border-border bg-card p-6">
          <div>
            <h2 className="text-sm font-medium text-foreground">
              {metric.name} ainda não tem registros
            </h2>

            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Registre ao menos um valor para ver as estatísticas desta
              métrica.
            </p>
          </div>

          <Button
            nativeButton={false}
            variant="outline"
            render={
              <Link
                href={`/dashboards/${metric.dashboard.id}/data?metric=${metric.id}`}
              />
            }
          >
            <Database className="size-4" />
            Ir para dados
          </Button>
        </section>
      </div>
    );
  }

  const progress = computeMetricProgress({
    entries,
    aggregation: metric.aggregation,
    period,
    target,
  });

  const series = buildMetricSeries({
    entries,
    aggregation: metric.aggregation,
    progress,
  });

  const values = entries.map((entry) => entry.value);
  const count = entries.length;
  const latest = entries[0];
  const first = entries[count - 1];

  const total =
    Math.round(values.reduce((sum, value) => sum + value, 0) * 10000) /
    10000;

  const average = total / count;

  const highest = entries.reduce((best, entry) =>
    entry.value > best.value ? entry : best
  );

  const lowest = entries.reduce((worst, entry) =>
    entry.value < worst.value ? entry : worst
  );

  const change = Math.round((latest.value - first.value) * 100) / 100;
  const changePercent =
    first.value !== 0 ? (change / Math.abs(first.value)) * 100 : null;

  const periodValue = progress.value ?? 0;

  return (
    <div className="mx-auto flex w-full max-w-360 flex-col gap-7">
      {header}
      {selector}

      <section
        aria-label="Indicadores"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="label-caps">Média por registro</p>

          <p className="mt-3 font-mono text-2xl font-medium tabular-nums text-foreground">
            {formatMetricText(average, metric.valueType, metric.unit)}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            em {count} {count === 1 ? "registro" : "registros"}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <p className="label-caps">Maior valor</p>

          <div className="mt-3 flex items-center gap-2">
            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />

            <p className="font-mono text-2xl font-medium tabular-nums text-foreground">
              {formatMetricText(
                highest.value,
                metric.valueType,
                metric.unit
              )}
            </p>
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            {dateFormatter.format(highest.recordedAt)}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <p className="label-caps">Menor valor</p>

          <div className="mt-3 flex items-center gap-2">
            <ArrowDownRight className="size-4 shrink-0 text-muted-foreground" />

            <p className="font-mono text-2xl font-medium tabular-nums text-foreground">
              {formatMetricText(
                lowest.value,
                metric.valueType,
                metric.unit
              )}
            </p>
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            {dateFormatter.format(lowest.recordedAt)}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <p className="label-caps">{goalPeriodLabels[period]}</p>

          <div className="mt-3">
            <GoalProgress
              progress={progress}
              valueType={metric.valueType}
              unit={metric.unit}
              accentClass={dotClass}
            />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="evolucao-heading"
        className="overflow-hidden rounded-lg border border-border bg-card"
      >
        <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
          <div className="min-w-0">
            <h2
              id="evolucao-heading"
              className="truncate text-sm font-medium text-foreground"
            >
              Evolução de {metric.name}
            </h2>

            <p className="mt-0.5 text-xs text-muted-foreground">
              {series.title}
              <span className="mx-1.5 text-border">/</span>
              {count} {count === 1 ? "registro" : "registros"}
            </p>
          </div>

          {target !== null ? (
            <div className="text-right">
              <p className="font-mono text-sm tabular-nums text-foreground">
                {formatMetricText(target, metric.valueType, metric.unit)}
              </p>

              <p className="label-caps">{goalPeriodLabels[period]}</p>
            </div>
          ) : null}
        </div>

        {series.points.length >= 2 ? (
          <div className="px-4 pb-3 pt-5">
            <EntriesChart
              data={series.points}
              goal={series.goal}
              color={color}
              ariaLabel={`${series.title} de ${metric.name}`}
              className="h-48 w-full sm:h-56 lg:h-64"
            />
          </div>
        ) : (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">
            Ainda não há pontos suficientes para o gráfico.
          </p>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-medium text-foreground">
            Leitura do período
          </h2>

          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Primeiro registro</dt>

              <dd className="mt-1 font-mono font-medium tabular-nums text-foreground">
                {formatMetricText(
                  first.value,
                  metric.valueType,
                  metric.unit
                )}{" "}
                <span className="font-normal text-muted-foreground">
                  em {dateFormatter.format(first.recordedAt)}
                </span>
              </dd>
            </div>

            <div>
              <dt className="text-muted-foreground">Último registro</dt>

              <dd className="mt-1 font-mono font-medium tabular-nums text-foreground">
                {formatMetricText(
                  latest.value,
                  metric.valueType,
                  metric.unit
                )}{" "}
                <span className="font-normal text-muted-foreground">
                  em {dateFormatter.format(latest.recordedAt)}
                </span>
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-medium text-foreground">
            Destaques
          </h2>

          <div className="mt-4 space-y-3 text-sm text-muted-foreground">
            {metric.aggregation === "SUM" ? (
              <p>
                Ao todo foram acumulados{" "}
                <span className="font-mono text-foreground">
                  {formatMetricText(total, metric.valueType, metric.unit)}
                </span>{" "}
                em {count} {count === 1 ? "registro" : "registros"}.
              </p>
            ) : count < 2 ? (
              <p>
                Com apenas um registro ainda não é possível comparar a
                evolução.
              </p>
            ) : (
              <p>
                Do primeiro ao último registro, o valor variou{" "}
                <span className="font-mono text-foreground">
                  {formatMetricDelta(
                    change,
                    metric.valueType,
                    metric.unit
                  )}
                </span>
                {changePercent !== null ? (
                  <>
                    {" "}
                    (
                    <span className="font-mono text-foreground">
                      {changePercent > 0 ? "+" : ""}
                      {formatNumber(changePercent, {
                        maximumFractionDigits: 1,
                      })}
                      %
                    </span>
                    )
                  </>
                ) : null}
                .
              </p>
            )}

            <p>
              O maior valor registrado foi{" "}
              <span className="font-mono text-foreground">
                {formatMetricText(
                  highest.value,
                  metric.valueType,
                  metric.unit
                )}
              </span>{" "}
              em {dateFormatter.format(highest.recordedAt)}.
            </p>

            {progress.target !== null ? (
              <p>
                Considerando {periodScopeLabel(period, metric.aggregation)},
                o valor é{" "}
                <span className="font-mono text-foreground">
                  {formatMetricText(
                    periodValue,
                    metric.valueType,
                    metric.unit
                  )}
                </span>
                , o que corresponde a{" "}
                <span className="font-mono text-foreground">
                  {progress.percent}%
                </span>{" "}
                da meta.
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}