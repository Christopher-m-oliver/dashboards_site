"use client";

import { useRouter } from "next/navigation";

export interface MetricGroup {
  dashboardId: string;
  dashboardTitle: string;
  items: { id: string; name: string }[];
}

export function MetricSelect({
  groups,
  value,
}: {
  groups: MetricGroup[];
  value: string;
}) {
  const router = useRouter();

  return (
    <div className="grid gap-1.5">
      <label
        htmlFor="analytics-metric"
        className="text-xs font-medium text-foreground"
      >
        Métrica
      </label>

      <select
        id="analytics-metric"
        value={value}
        onChange={(event) =>
          router.push(
            `/analytics?metric=${encodeURIComponent(event.target.value)}`
          )
        }
        className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-80"
      >
        {groups.map((group) => (
          <optgroup key={group.dashboardId} label={group.dashboardTitle}>
            {group.items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}