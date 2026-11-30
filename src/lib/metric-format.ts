import { formatNumber } from "@/lib/format";

export type MetricValueType =
  | "NUMBER"
  | "CURRENCY"
  | "PERCENTAGE"
  | "DURATION";

export interface FormattedMetricValue {
  number: string;
  unit: string | null;
}

const hourAliases = new Set(["h", "hr", "hrs", "hora", "horas"]);

export function displayUnit(
  unit: string | null | undefined,
  value: number = 2
) {
  const trimmed = unit?.trim();

  if (!trimmed) {
    return null;
  }

  if (hourAliases.has(trimmed.toLowerCase())) {
    return Math.abs(value) === 1 ? "hr" : "hrs";
  }

  return trimmed;
}

export function unitSymbol(
  valueType: MetricValueType,
  unit: string | null | undefined,
  value: number = 2
) {
  if (valueType === "CURRENCY") {
    return "R$";
  }

  if (valueType === "PERCENTAGE") {
    return "%";
  }

  return displayUnit(unit, value);
}

export function formatMetricValue(
  value: number,
  valueType: MetricValueType,
  unit?: string | null
): FormattedMetricValue {
  if (valueType === "CURRENCY") {
    return {
      number: formatNumber(value, {
        style: "currency",
        currency: "BRL",
      }),
      unit: null,
    };
  }

  if (valueType === "PERCENTAGE") {
    return {
      number: formatNumber(value, { maximumFractionDigits: 2 }),
      unit: "%",
    };
  }

  return {
    number: formatNumber(value, { maximumFractionDigits: 2 }),
    unit: displayUnit(unit, value),
  };
}

export function formatMetricText(
  value: number,
  valueType: MetricValueType,
  unit?: string | null
) {
  const formatted = formatMetricValue(value, valueType, unit);

  if (!formatted.unit) {
    return formatted.number;
  }

  if (formatted.unit === "%") {
    return `${formatted.number}%`;
  }

  return `${formatted.number} ${formatted.unit}`;
}

export function formatMetricDelta(
  diff: number,
  valueType: MetricValueType,
  unit?: string | null
) {
  const sign = diff > 0 ? "+" : diff < 0 ? "-" : "";

  return `${sign}${formatMetricText(Math.abs(diff), valueType, unit)}`;
}

export function formatShortDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  }).format(date);
}