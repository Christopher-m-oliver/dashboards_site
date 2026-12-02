import type {
  MetricAggregation,
  MetricProgress,
  ProgressEntry,
} from "@/lib/goal-progress";

export interface SeriesPoint {
  label: string;
  value: number;
}

export interface MetricSeries {
  points: SeriesPoint[];
  title: string;
  goal: number | null;
}

const MAX_POINTS = 30;

const shortDate = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "America/Sao_Paulo",
});

const periodTitles = {
  DAILY: "Total por dia",
  WEEKLY: "Total por semana",
  MONTHLY: "Total por mês",
} as const;

function round(value: number) {
  return Math.round(value * 10000) / 10000;
}

export function buildMetricSeries({
  entries,
  aggregation,
  progress,
}: {
  entries: ProgressEntry[];
  aggregation: MetricAggregation;
  progress: MetricProgress;
}): MetricSeries {
  const sorted = [...entries].sort(
    (a, b) => a.recordedAt.getTime() - b.recordedAt.getTime()
  );

  const period = progress.period;

  if (aggregation === "SUM" && period !== "TOTAL") {
    return {
      points: progress.history.map((item) => ({
        label: shortDate.format(item.start),
        value: item.value ?? 0,
      })),
      title: periodTitles[period],
      goal: progress.target,
    };
  }

  if (aggregation === "SUM") {
    let total = 0;

    const points = sorted.map((entry) => {
      total = round(total + entry.value);

      return {
        label: shortDate.format(entry.recordedAt),
        value: total,
      };
    });

    return {
      points: points.slice(-MAX_POINTS),
      title: "Total acumulado",
      goal: progress.target,
    };
  }

  return {
    points: sorted.slice(-MAX_POINTS).map((entry) => ({
      label: shortDate.format(entry.recordedAt),
      value: entry.value,
    })),
    title: "Valores registrados",
    goal: progress.target,
  };
}