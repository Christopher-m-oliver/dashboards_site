import { Check, X } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  formatPeriodLabel,
  type GoalPeriod,
  type MetricProgress,
  type PeriodResult,
} from "@/lib/goal-progress";
import {
  formatMetricText,
  type MetricValueType,
} from "@/lib/metric-format";

const dayMonth = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "America/Sao_Paulo",
});

const suffixByPeriod: Record<GoalPeriod, string> = {
  TOTAL: "",
  DAILY: " / dia",
  WEEKLY: " / semana",
  MONTHLY: " / mês",
};

const nounByPeriod: Record<GoalPeriod, [string, string]> = {
  TOTAL: ["", ""],
  DAILY: ["dia", "dias"],
  WEEKLY: ["semana", "semanas"],
  MONTHLY: ["mês", "meses"],
};

export const goalPeriodLabels: Record<GoalPeriod, string> = {
  TOTAL: "meta",
  DAILY: "meta diária",
  WEEKLY: "meta semanal",
  MONTHLY: "meta mensal",
};

function PeriodMark({
  item,
  label,
  accentClass,
}: {
  item: PeriodResult;
  label: string;
  accentClass: string;
}) {
  if (item.reached) {
    return (
      <span
        role="img"
        aria-label={label}
        title={label}
        className={cn(
          "flex size-4 items-center justify-center",
          accentClass,
          item.current &&
            "outline-1 outline-offset-1 outline-foreground/50"
        )}
      >
        <Check className="size-3 text-white" strokeWidth={3} />
      </span>
    );
  }

  if (item.current) {
    return (
      <span
        role="img"
        aria-label={label}
        title={label}
        className="flex size-4 items-center justify-center border border-dashed border-foreground/50"
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="flex size-4 items-center justify-center border border-muted-foreground/50 text-muted-foreground"
    >
      <X className="size-3" strokeWidth={2.5} />
    </span>
  );
}

export function GoalProgress({
  progress,
  valueType,
  unit,
  accentClass,
}: {
  progress: MetricProgress;
  valueType: MetricValueType;
  unit?: string | null;
  accentClass: string;
}) {
  if (progress.target === null) {
    return (
      <p className="text-[11px] text-muted-foreground">
        Sem meta definida
      </p>
    );
  }

  const [singular, plural] = nounByPeriod[progress.period];
  const noun = progress.completedCount === 1 ? singular : plural;

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2 font-mono text-[11px] tabular-nums text-muted-foreground">
        <span>{progress.percent}% da meta</span>

        <span>
          {formatMetricText(progress.target, valueType, unit)}
          {suffixByPeriod[progress.period]}
        </span>
      </div>

      <div className="h-1 w-full bg-secondary">
        <div
          className={cn("h-full", accentClass)}
          style={{ width: `${Math.min(100, progress.percent)}%` }}
        />
      </div>

      {progress.reached && progress.reachedAt ? (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-foreground">
          <Check className="size-3.5 shrink-0" />
          <span>Meta atingida</span>

          <span className="font-mono font-normal text-muted-foreground">
            em {dayMonth.format(progress.reachedAt)}
          </span>
        </p>
      ) : null}

      {progress.history.length > 0 ? (
        <div className="mt-3">
          <div className="flex items-center gap-1.5">
            {progress.history.map((item) => {
              const status = item.reached
                ? "meta batida"
                : item.current
                  ? "em andamento"
                  : "meta não batida";

              const label = `${formatPeriodLabel(
                item.start,
                item.end,
                progress.period
              )}: ${
                item.value !== null
                  ? formatMetricText(item.value, valueType, unit)
                  : "sem registros"
              } (${status})`;

              return (
                <PeriodMark
                  key={item.start.toISOString()}
                  item={item}
                  label={label}
                  accentClass={accentClass}
                />
              );
            })}
          </div>

          {progress.completedCount > 0 ? (
            <p className="mt-2 text-[11px] text-muted-foreground">
              Meta batida em{" "}
              <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                {progress.reachedCount} de {progress.completedCount}
              </span>{" "}
              {noun}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}