export type MetricAggregation = "LATEST" | "SUM";
export type GoalPeriod = "TOTAL" | "DAILY" | "WEEKLY" | "MONTHLY";

type RecurringPeriod = Exclude<GoalPeriod, "TOTAL">;

export interface ProgressEntry {
  value: number;
  recordedAt: Date;
}

export interface PeriodResult {
  start: Date;
  end: Date;
  value: number | null;
  reached: boolean;
  current: boolean;
}

export interface MetricProgress {
  period: GoalPeriod;
  aggregation: MetricAggregation;
  target: number | null;
  value: number | null;
  percent: number;
  reached: boolean;
  reachedAt: Date | null;
  history: PeriodResult[];
  completedCount: number;
  reachedCount: number;
}

export const aggregationOptions: {
  value: MetricAggregation;
  label: string;
}[] = [
  { value: "LATEST", label: "Último valor" },
  { value: "SUM", label: "Soma dos registros" },
];

export const goalPeriodOptions: {
  value: GoalPeriod;
  label: string;
}[] = [
  { value: "TOTAL", label: "Total, sem reinício" },
  { value: "DAILY", label: "Diária" },
  { value: "WEEKLY", label: "Semanal" },
  { value: "MONTHLY", label: "Mensal" },
];

const HISTORY_LIMIT = 8;
const OFFSET_MS = 3 * 60 * 60 * 1000;

const dayMonthFormat = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "America/Sao_Paulo",
});

const monthYearFormat = new Intl.DateTimeFormat("pt-BR", {
  month: "short",
  year: "numeric",
  timeZone: "America/Sao_Paulo",
});

function toLocal(date: Date) {
  return new Date(date.getTime() - OFFSET_MS);
}

function fromLocal(date: Date) {
  return new Date(date.getTime() + OFFSET_MS);
}

function round(value: number) {
  return Math.round(value * 10000) / 10000;
}

function startOfPeriodLocal(local: Date, period: RecurringPeriod) {
  const year = local.getUTCFullYear();
  const month = local.getUTCMonth();
  const day = local.getUTCDate();

  if (period === "DAILY") {
    return new Date(Date.UTC(year, month, day));
  }

  if (period === "WEEKLY") {
    const sinceMonday = (local.getUTCDay() + 6) % 7;
    return new Date(Date.UTC(year, month, day - sinceMonday));
  }

  return new Date(Date.UTC(year, month, 1));
}

function shiftPeriodLocal(
  startLocal: Date,
  period: RecurringPeriod,
  amount: number
) {
  const year = startLocal.getUTCFullYear();
  const month = startLocal.getUTCMonth();
  const day = startLocal.getUTCDate();

  if (period === "DAILY") {
    return new Date(Date.UTC(year, month, day + amount));
  }

  if (period === "WEEKLY") {
    return new Date(Date.UTC(year, month, day + amount * 7));
  }

  return new Date(Date.UTC(year, month + amount, 1));
}

function entriesBetween(
  entries: ProgressEntry[],
  start: Date,
  end: Date
) {
  return entries.filter((entry) => {
    const time = entry.recordedAt.getTime();
    return time >= start.getTime() && time < end.getTime();
  });
}

function aggregate(
  entries: ProgressEntry[],
  aggregation: MetricAggregation
) {
  if (entries.length === 0) {
    return null;
  }

  if (aggregation === "SUM") {
    return round(entries.reduce((total, entry) => total + entry.value, 0));
  }

  return entries[entries.length - 1].value;
}

function findReachedAt(
  entries: ProgressEntry[],
  aggregation: MetricAggregation,
  goal: number
) {
  if (entries.length === 0) {
    return null;
  }

  if (aggregation === "SUM") {
    let total = 0;

    for (const entry of entries) {
      total += entry.value;

      if (total >= goal) {
        return entry.recordedAt;
      }
    }

    return null;
  }

  return entries[entries.length - 1].recordedAt;
}

function toPercent(value: number | null, goal: number | null) {
  if (goal === null) {
    return 0;
  }

  return Math.round(((value ?? 0) / goal) * 100);
}

export function computeMetricProgress({
  entries,
  aggregation,
  period,
  target,
  now = new Date(),
}: {
  entries: ProgressEntry[];
  aggregation: MetricAggregation;
  period: GoalPeriod;
  target: number | null;
  now?: Date;
}): MetricProgress {
  const sorted = [...entries].sort(
    (a, b) => a.recordedAt.getTime() - b.recordedAt.getTime()
  );

  const goal = target !== null && target > 0 ? target : null;

  if (period === "TOTAL") {
    const value = aggregate(sorted, aggregation);
    const reached = goal !== null && value !== null && value >= goal;

    return {
      period,
      aggregation,
      target: goal,
      value,
      percent: toPercent(value, goal),
      reached,
      reachedAt:
        reached && goal !== null
          ? findReachedAt(sorted, aggregation, goal)
          : null,
      history: [],
      completedCount: 0,
      reachedCount: 0,
    };
  }

  const currentStartLocal = startOfPeriodLocal(toLocal(now), period);
  const currentStart = fromLocal(currentStartLocal);
  const currentEnd = fromLocal(
    shiftPeriodLocal(currentStartLocal, period, 1)
  );

  const inWindow = entriesBetween(sorted, currentStart, currentEnd);
  const value = aggregate(inWindow, aggregation);
  const reached = goal !== null && value !== null && value >= goal;

  const history: PeriodResult[] = [];

  if (goal !== null && sorted.length > 0) {
    const firstLocal = startOfPeriodLocal(
      toLocal(sorted[0].recordedAt),
      period
    );

    const limitLocal = shiftPeriodLocal(
      currentStartLocal,
      period,
      -(HISTORY_LIMIT - 1)
    );

    let cursor =
      firstLocal.getTime() > limitLocal.getTime()
        ? firstLocal
        : limitLocal;

    while (cursor.getTime() <= currentStartLocal.getTime()) {
      const next = shiftPeriodLocal(cursor, period, 1);
      const start = fromLocal(cursor);
      const end = fromLocal(next);

      const periodValue = aggregate(
        entriesBetween(sorted, start, end),
        aggregation
      );

      history.push({
        start,
        end,
        value: periodValue,
        reached: periodValue !== null && periodValue >= goal,
        current: cursor.getTime() === currentStartLocal.getTime(),
      });

      cursor = next;
    }
  }

  const completed = history.filter((item) => !item.current);

  return {
    period,
    aggregation,
    target: goal,
    value,
    percent: toPercent(value, goal),
    reached,
    reachedAt:
      reached && goal !== null
        ? findReachedAt(inWindow, aggregation, goal)
        : null,
    history,
    completedCount: completed.length,
    reachedCount: completed.filter((item) => item.reached).length,
  };
}

export function periodScopeLabel(
  period: GoalPeriod,
  aggregation: MetricAggregation
) {
  if (period === "DAILY") {
    return "hoje";
  }

  if (period === "WEEKLY") {
    return "nesta semana";
  }

  if (period === "MONTHLY") {
    return "neste mês";
  }

  return aggregation === "SUM" ? "total acumulado" : "último registro";
}

export function formatPeriodLabel(
  start: Date,
  end: Date,
  period: GoalPeriod
) {
  if (period === "DAILY") {
    return dayMonthFormat.format(start);
  }

  if (period === "WEEKLY") {
    return `${dayMonthFormat.format(start)} a ${dayMonthFormat.format(
      new Date(end.getTime() - 1)
    )}`;
  }

  if (period === "MONTHLY") {
    return monthYearFormat.format(start);
  }

  return "Total";
}