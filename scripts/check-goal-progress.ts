import assert from "node:assert/strict";

import { computeMetricProgress } from "../src/lib/goal-progress";

const entry = (value: number, iso: string) => ({
  value,
  recordedAt: new Date(iso),
});

const now = new Date("2026-12-02T15:00:00Z");

const books = [
  entry(1, "2026-11-12T15:00:00Z"),
  entry(9, "2026-12-01T15:00:00Z"),
  entry(2, "2026-12-01T16:00:00Z"),
];

const accumulated = computeMetricProgress({
  entries: books,
  aggregation: "SUM",
  period: "TOTAL",
  target: 10,
  now,
});

assert.equal(accumulated.value, 12);
assert.equal(accumulated.percent, 120);
assert.equal(accumulated.reached, true);
assert.equal(accumulated.reachedAt?.toISOString(), "2026-12-01T15:00:00.000Z");

const latest = computeMetricProgress({
  entries: books,
  aggregation: "LATEST",
  period: "TOTAL",
  target: 10,
  now,
});

assert.equal(latest.value, 2);
assert.equal(latest.percent, 20);
assert.equal(latest.reached, false);

const weekly = computeMetricProgress({
  entries: [
    entry(6, "2026-11-25T15:00:00Z"),
    entry(5, "2026-11-26T15:00:00Z"),
    entry(3, "2026-12-01T15:00:00Z"),
  ],
  aggregation: "SUM",
  period: "WEEKLY",
  target: 10,
  now,
});

assert.equal(weekly.value, 3);
assert.equal(weekly.percent, 30);
assert.equal(weekly.reached, false);
assert.equal(weekly.history.length, 2);
assert.equal(weekly.history[0].value, 11);
assert.equal(weekly.history[0].reached, true);
assert.equal(weekly.history[1].current, true);
assert.equal(weekly.completedCount, 1);
assert.equal(weekly.reachedCount, 1);

const daily = computeMetricProgress({
  entries: [entry(5, "2026-12-02T02:00:00Z")],
  aggregation: "SUM",
  period: "DAILY",
  target: 5,
  now,
});

assert.equal(daily.value, null);
assert.equal(daily.history.length, 2);
assert.equal(daily.history[0].value, 5);
assert.equal(daily.history[0].reached, true);
assert.equal(daily.reachedCount, 1);

const withoutGoal = computeMetricProgress({
  entries: books,
  aggregation: "SUM",
  period: "WEEKLY",
  target: null,
  now,
});

assert.equal(withoutGoal.target, null);
assert.equal(withoutGoal.reached, false);
assert.equal(withoutGoal.history.length, 0);

console.log("goal-progress: ok");