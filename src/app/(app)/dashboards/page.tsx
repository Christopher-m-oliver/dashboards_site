import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowRight, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { categoryStyles } from "@/lib/category-styles";
import {
  formatNumber,
  formatRelativeTime,
} from "@/lib/format";
import { getUserDashboards } from "@/services/dashboard.service";
import type { CategoryKey } from "@/data/overview-mock";

type DashboardRow = Awaited<
  ReturnType<typeof getUserDashboards>
>[number];

function getStat(dashboard: DashboardRow) {
  const metric = dashboard.metrics.find(
    (item) => item.entries.length > 0
  );

  if (!metric) {
    return null;
  }

  const value = Number(metric.entries[0].value);

  if (metric.valueType === "CURRENCY") {
    return formatNumber(value, {
      style: "currency",
      currency: "BRL",
    });
  }

  if (metric.valueType === "PERCENTAGE") {
    return `${formatNumber(value)}%`;
  }

  const formatted = formatNumber(value);

  return metric.unit ? `${formatted} ${metric.unit}` : formatted;
}

export default async function DashboardsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const dashboards = await getUserDashboards(session.user.id);

  return (
    <div className="mx-auto flex w-full max-w-360 flex-col gap-7">
      <header className="flex flex-col gap-5 border-b border-border pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
            Workspace
          </p>

          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Meus dashboards
          </h1>

          <p className="mt-1.5 text-sm text-muted-foreground">
            Acesse e organize seus painéis de acompanhamento.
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

      {dashboards.length === 0 ? (
        <section className="flex flex-col items-start gap-4 rounded-lg border border-border bg-card p-6">
          <div>
            <h2 className="text-sm font-medium text-foreground">
              Nenhum dashboard ainda
            </h2>

            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Crie um dashboard do zero ou comece a partir de um modelo
              pronto.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              nativeButton={false}
              render={<Link href="/dashboards/new" />}
            >
              <Plus className="size-4" />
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
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {dashboards.map((dashboard) => {
            const categoryStyle = dashboard.category
              ? categoryStyles[dashboard.category.slug as CategoryKey]
              : undefined;

            const stat = getStat(dashboard);

            return (
              <Link
                key={dashboard.id}
                href={`/dashboards/${dashboard.id}`}
                className="group flex min-h-44 flex-col justify-between rounded-lg border border-border bg-card p-4 transition-colors hover:bg-secondary/40"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "size-2",
                          categoryStyle?.dot ?? "bg-muted-foreground"
                        )}
                      />

                      <span className="text-xs text-muted-foreground">
                        {dashboard.category?.name ?? "Sem categoria"}
                      </span>
                    </div>

                    <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </div>

                  <h2 className="text-base font-medium text-foreground">
                    {dashboard.title}
                  </h2>

                  {dashboard.description ? (
                    <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                      {dashboard.description}
                    </p>
                  ) : null}
                </div>

                <div>
                  <p
                    className={cn(
                      "font-mono text-xl font-medium tabular-nums",
                      stat ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {stat ?? "Sem registros"}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Atualizado{" "}
                    {formatRelativeTime(dashboard.updatedAt.toISOString())}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}