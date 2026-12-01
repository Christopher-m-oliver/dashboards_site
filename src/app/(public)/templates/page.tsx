import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import {
  BookOpen,
  Dumbbell,
  Landmark,
  ListChecks,
  type LucideIcon,
} from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { PublicHeader } from "@/components/layout/public-header";
import { UseTemplateButton } from "@/components/dashboard/use-template-button";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { categoryStyles } from "@/lib/category-styles";
import { formatNumber } from "@/lib/format";
import { unitSymbol } from "@/lib/metric-format";
import {
  dashboardTemplates,
  type TemplateMetric,
} from "@/data/templates";

export const metadata: Metadata = {
  title: "Modelos | Dashboards",
  description:
    "Explore modelos prontos de dashboards para fitness, finanças, produtividade e estudos.",
};

const icons: Record<string, LucideIcon> = {
  fitness: Dumbbell,
  finance: Landmark,
  productivity: ListChecks,
  study: BookOpen,
};

function metricDetail(metric: TemplateMetric) {
  const parts: string[] = [];

  const unit = unitSymbol(metric.valueType, metric.unit);

  if (unit) {
    parts.push(unit);
  }

  if (metric.goal !== undefined) {
    parts.push(`meta ${formatNumber(metric.goal)}`);
  }

  return parts.join(" · ");
}

async function getViewer() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!user) {
    return null;
  }

  return { isAdmin: user.role === "ADMIN" };
}

function TemplateLibrary({
  authenticated,
}: {
  authenticated: boolean;
}) {
  return (
    <div className="mx-auto flex w-full max-w-360 flex-col gap-7">
      <header className="border-b border-border pb-5">
        <p className="label-caps mb-2">Biblioteca</p>

        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Modelos
        </h1>

        <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
          Comece com uma estrutura pronta. As métricas e metas são
          criadas junto com o dashboard e podem ser ajustadas depois.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {dashboardTemplates.map((template) => {
          const Icon = icons[template.id] ?? ListChecks;
          const style = categoryStyles[template.categorySlug];

          return (
            <article
              key={template.id}
              className="flex flex-col justify-between gap-6 rounded-lg border border-border bg-card p-5"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex size-9 items-center justify-center rounded-md bg-secondary">
                    <Icon className={cn("size-4", style.text)} />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={cn("size-2", style.dot)} />

                    <span className="text-xs text-muted-foreground">
                      {template.category}
                    </span>
                  </div>
                </div>

                <h2 className="text-base font-medium text-foreground">
                  {template.title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {template.description}
                </p>

                <div className="mt-4 divide-y divide-border border-y border-border">
                  {template.metrics.map((metric) => (
                    <div
                      key={metric.name}
                      className="flex items-baseline justify-between gap-4 py-2"
                    >
                      <span className="text-sm text-foreground">
                        {metric.name}
                      </span>

                      <span className="font-mono text-[11px] text-muted-foreground">
                        {metricDetail(metric)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {authenticated ? (
                <UseTemplateButton templateId={template.id} />
              ) : (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <Button
                    nativeButton={false}
                    variant="outline"
                    render={<Link href="/register" />}
                  >
                    Criar conta para usar este modelo
                  </Button>

                  <Link
                    href="/login"
                    className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Já tenho conta
                  </Link>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default async function TemplatesPage() {
  const viewer = await getViewer();

  if (viewer) {
    return (
      <AppShell isAdmin={viewer.isAdmin}>
        <TemplateLibrary authenticated />
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />

      <main className="p-4">
        <TemplateLibrary authenticated={false} />
      </main>
    </div>
  );
}