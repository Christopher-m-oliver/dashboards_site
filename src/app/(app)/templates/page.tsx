import {
  BookOpen,
  Dumbbell,
  Landmark,
  ListChecks,
  type LucideIcon,
} from "lucide-react";

import { UseTemplateButton } from "@/components/dashboard/use-template-button";
import { cn } from "@/lib/utils";
import { categoryStyles } from "@/lib/category-styles";
import { formatNumber } from "@/lib/format";
import { unitSymbol } from "@/lib/metric-format";
import {
  dashboardTemplates,
  type TemplateMetric,
} from "@/data/templates";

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

export default function TemplatesPage() {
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

              <UseTemplateButton templateId={template.id} />
            </article>
          );
        })}
      </div>
    </div>
  );
}