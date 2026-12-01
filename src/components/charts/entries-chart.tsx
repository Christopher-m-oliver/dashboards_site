import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/format";

export interface ChartPoint {
  label: string;
  value: number;
}

const WIDTH = 640;
const HEIGHT = 176;

const PADDING_LEFT = 54;
const PADDING_RIGHT = 28;
const PADDING_TOP = 16;
const PADDING_BOTTOM = 4;

function niceCeil(value: number) {
  if (value <= 0) {
    return 1;
  }

  const exponent = Math.floor(Math.log10(value));
  const base = 10 ** exponent;
  const fraction = value / base;

  const nice =
    fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;

  return nice * base;
}

export function EntriesChart({
  data,
  goal,
  goalLabel = "Meta",
  color = "var(--primary)",
  ariaLabel,
  className,
}: {
  data: ChartPoint[];
  goal?: number | null;
  goalLabel?: string;
  color?: string;
  ariaLabel: string;
  className?: string;
}) {
  const values = data.map((point) => point.value);

  const allValues =
    goal !== undefined && goal !== null
      ? [...values, goal]
      : values;

  const min = Math.min(0, ...allValues);
  const max = niceCeil(Math.max(...allValues));
  const range = max - min || 1;

  const chartWidth = WIDTH - PADDING_LEFT - PADDING_RIGHT;
  const chartHeight = HEIGHT - PADDING_TOP - PADDING_BOTTOM;

  const step =
    data.length > 1 ? chartWidth / (data.length - 1) : 0;

  const toY = (value: number) =>
    PADDING_TOP + chartHeight * (1 - (value - min) / range);

  const points = data.map((point, index) => ({
    x:
      data.length > 1
        ? PADDING_LEFT + index * step
        : PADDING_LEFT + chartWidth / 2,
    y: toY(point.value),
    label: point.label,
    value: point.value,
  }));

  const path = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
    )
    .join(" ");

  const guideValues = [max, (max + min) / 2, min];

  const goalY =
    goal !== undefined && goal !== null ? toY(goal) : null;

  const labelEvery = Math.max(1, Math.ceil(data.length / 8));

  const lineEnd = WIDTH - PADDING_RIGHT + 12;

  return (
    <div className="overflow-x-auto">
      <svg
        role="img"
        aria-label={ariaLabel}
        viewBox={`0 0 ${WIDTH} ${HEIGHT + 24}`}
        className={cn("min-w-[520px]", className)}
        preserveAspectRatio="xMidYMid meet"
      >
        {guideValues.map((value, index) => {
          const y = toY(value);

          return (
            <g key={`${value}-${index}`}>
              <line
                x1={PADDING_LEFT}
                x2={lineEnd}
                y1={y}
                y2={y}
                className="stroke-border"
                strokeWidth={1}
              />

              <text
                x={PADDING_LEFT - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-muted-foreground font-mono text-[11px]"
              >
                {formatNumber(value, { maximumFractionDigits: 2 })}
              </text>
            </g>
          );
        })}

        {goalY !== null ? (
          <>
            <line
              x1={PADDING_LEFT}
              x2={lineEnd}
              y1={goalY}
              y2={goalY}
              className="stroke-muted-foreground"
              strokeWidth={1}
              strokeDasharray="4 4"
            />

            <text
              x={lineEnd}
              y={goalY - 6}
              textAnchor="end"
              className="fill-muted-foreground font-mono text-[11px]"
            >
              {goalLabel}
            </text>
          </>
        ) : null}

        {points.length > 1 ? (
          <path
            d={path}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        ) : null}

        {points.map((point, index) => (
          <circle
            key={`${point.label}-${index}`}
            cx={point.x}
            cy={point.y}
            r={3}
            fill={color}
          >
            <title>{`${point.label}: ${formatNumber(point.value, {
              maximumFractionDigits: 2,
            })}`}</title>
          </circle>
        ))}

        {points.map((point, index) =>
          index % labelEvery === 0 ? (
            <text
              key={`${point.label}-${index}-label`}
              x={point.x}
              y={HEIGHT + 17}
              textAnchor="middle"
              className="fill-muted-foreground text-[12px]"
            >
              {point.label}
            </text>
          ) : null
        )}
      </svg>
    </div>
  );
}