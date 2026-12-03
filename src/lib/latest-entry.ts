export function findLatestEntry<
  M extends { entries: { recordedAt: Date }[] },
>(metrics: M[]) {
  let best: { metric: M; entry: M["entries"][number] } | null = null;

  for (const metric of metrics) {
    const entry = metric.entries[0];

    if (!entry) {
      continue;
    }

    if (
      !best ||
      entry.recordedAt.getTime() > best.entry.recordedAt.getTime()
    ) {
      best = { metric, entry };
    }
  }

  return best;
}