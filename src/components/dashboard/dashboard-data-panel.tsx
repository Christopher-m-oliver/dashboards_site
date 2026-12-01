"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  displayUnit,
  formatMetricText,
  unitSymbol,
  type MetricValueType,
} from "@/lib/metric-format";

export interface PanelMetric {
  id: string;
  name: string;
  unit: string | null;
  valueType: MetricValueType;
  goal: number | null;
}

export interface PanelEntry {
  id: string;
  metricId: string;
  value: number;
  recordedAt: string;
  source: string;
}

interface DashboardDataPanelProps {
  dashboardId: string;
  metrics: PanelMetric[];
  entries: PanelEntry[];
  accentClass?: string;
}

const valueTypeOptions: { value: MetricValueType; label: string }[] = [
  { value: "NUMBER", label: "Número" },
  { value: "CURRENCY", label: "Moeda (R$)" },
  { value: "PERCENTAGE", label: "Percentual" },
  { value: "DURATION", label: "Duração" },
];

const selectClass =
  "h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

function parseNumber(raw: string) {
  const text = raw.trim().replace(/\s/g, "");

  if (!text) {
    return null;
  }

  let normalized = text;

  if (text.includes(",")) {
    normalized = text.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(text)) {
    normalized = text.replace(/\./g, "");
  }

  const value = Number(normalized);

  return Number.isFinite(value) ? value : null;
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(iso));
}

async function request(
  url: string,
  method: string,
  body: unknown
): Promise<{ ok: boolean; error?: string }> {
  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (response.ok) {
      return { ok: true };
    }

    const payload = await response.json().catch(() => null);

    return {
      ok: false,
      error: payload?.error ?? "Não foi possível concluir a operação.",
    };
  } catch {
    return { ok: false, error: "Falha de conexão. Tente novamente." };
  }
}

function GoalField({
  dashboardId,
  metric,
}: {
  dashboardId: string;
  metric: PanelMetric;
}) {
  const router = useRouter();

  const [value, setValue] = useState(
    metric.goal !== null ? String(metric.goal).replace(".", ",") : ""
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsed = parseNumber(value);
  const canSave = parsed !== null && parsed !== metric.goal && !pending;
  const symbol = unitSymbol(metric.valueType, metric.unit, parsed ?? 2);

  async function handleSave() {
    if (parsed === null) {
      return;
    }

    setPending(true);
    setError(null);

    const result = await request(
      `/api/dashboards/${dashboardId}/metrics/${metric.id}/goal`,
      "PUT",
      { targetValue: parsed }
    );

    setPending(false);

    if (!result.ok) {
      setError(result.error ?? "Erro ao salvar a meta.");
      return;
    }

    router.refresh();
  }

  return (
    <div className="grid w-full gap-1.5 sm:w-auto">
      <div className="flex items-center gap-2">
        <label
          htmlFor={`goal-${metric.id}`}
          className="label-caps shrink-0"
        >
          Meta
        </label>

        <Input
          id={`goal-${metric.id}`}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          inputMode="decimal"
          placeholder="Sem meta"
          className="min-w-0 flex-1 sm:w-24 sm:flex-none"
        />

        {symbol ? (
          <span className="shrink-0 font-mono text-xs text-muted-foreground">
            {symbol}
          </span>
        ) : null}

        <Button
          type="button"
          variant="outline"
          className="shrink-0"
          onClick={handleSave}
          disabled={!canSave}
        >
          {pending ? "Salvando..." : "Salvar"}
        </Button>
      </div>

      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function DashboardDataPanel({
  dashboardId,
  metrics,
  entries,
  accentClass = "bg-muted-foreground",
}: DashboardDataPanelProps) {
  const router = useRouter();

  const [showMetricForm, setShowMetricForm] = useState(false);
  const [metricName, setMetricName] = useState("");
  const [metricUnit, setMetricUnit] = useState("");
  const [metricType, setMetricType] =
    useState<MetricValueType>("NUMBER");
  const [metricPending, setMetricPending] = useState(false);
  const [metricError, setMetricError] = useState<string | null>(null);

  const [entryMetricId, setEntryMetricId] = useState("");
  const [entryValue, setEntryValue] = useState("");
  const [entryDate, setEntryDate] = useState("");
  const [entryPending, setEntryPending] = useState(false);
  const [entryError, setEntryError] = useState<string | null>(null);
  const [entrySaved, setEntrySaved] = useState(false);

  const metricsById = new Map(
    metrics.map((metric) => [metric.id, metric])
  );

  const selectedMetricId = metricsById.has(entryMetricId)
    ? entryMetricId
    : (metrics[0]?.id ?? "");

  const selectedMetric = metricsById.get(selectedMetricId);

  const selectedSymbol = selectedMetric
    ? unitSymbol(
        selectedMetric.valueType,
        selectedMetric.unit,
        parseNumber(entryValue) ?? 2
      )
    : null;

  const parsedValue = parseNumber(entryValue);

  const metricFormOpen = showMetricForm || metrics.length === 0;

  const canCreateMetric =
    metricName.trim().length > 0 && !metricPending;

  const canCreateEntry =
    selectedMetricId.length > 0 &&
    parsedValue !== null &&
    !entryPending;

  function resetMetricForm() {
    setMetricName("");
    setMetricUnit("");
    setMetricType("NUMBER");
    setMetricError(null);
  }

  async function handleCreateMetric(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canCreateMetric) {
      return;
    }

    setMetricPending(true);
    setMetricError(null);

    const result = await request(
      `/api/dashboards/${dashboardId}/metrics`,
      "POST",
      {
        name: metricName.trim(),
        unit: metricUnit.trim() || null,
        valueType: metricType,
      }
    );

    setMetricPending(false);

    if (!result.ok) {
      setMetricError(result.error ?? "Erro ao criar a métrica.");
      return;
    }

    resetMetricForm();
    setShowMetricForm(false);
    router.refresh();
  }

  async function handleCreateEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canCreateEntry || parsedValue === null) {
      return;
    }

    setEntryPending(true);
    setEntryError(null);
    setEntrySaved(false);

    const result = await request(
      `/api/dashboards/${dashboardId}/metrics/${selectedMetricId}/entries`,
      "POST",
      {
        value: parsedValue,
        source: "manual",
        ...(entryDate && {
          recordedAt: new Date(
            `${entryDate}T12:00:00-03:00`
          ).toISOString(),
        }),
      }
    );

    setEntryPending(false);

    if (!result.ok) {
      setEntryError(result.error ?? "Erro ao registrar o valor.");
      return;
    }

    setEntryValue("");
    setEntryDate("");
    setEntrySaved(true);
    router.refresh();
  }

  const metricsSection = (
    <section className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div>
          <h2 className="text-sm font-medium text-foreground">
            Métricas
          </h2>

          <p className="mt-0.5 text-xs text-muted-foreground">
            O que este dashboard acompanha, com unidade e meta.
          </p>
        </div>

        {metrics.length > 0 ? (
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => {
              if (showMetricForm) {
                resetMetricForm();
              }

              setShowMetricForm((current) => !current);
            }}
          >
            {showMetricForm ? (
              <>
                <X className="size-4" />
                Cancelar
              </>
            ) : (
              <>
                <Plus className="size-4" />
                Nova métrica
              </>
            )}
          </Button>
        ) : null}
      </div>

      {metrics.length > 0 ? (
        <div className="divide-y divide-border">
          {metrics.map((metric) => {
            const unit = displayUnit(metric.unit);

            return (
              <div
                key={metric.id}
                className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <span
                      className={cn("size-1.5 shrink-0", accentClass)}
                    />

                    <span className="truncate">{metric.name}</span>
                  </p>

                  <p className="mt-0.5 pl-3.5 font-mono text-[11px] text-muted-foreground">
                    {valueTypeOptions.find(
                      (option) => option.value === metric.valueType
                    )?.label ?? metric.valueType}
                    {unit ? ` · ${unit}` : ""}
                  </p>
                </div>

                <GoalField
                  key={`${metric.id}-${metric.goal ?? "none"}`}
                  dashboardId={dashboardId}
                  metric={metric}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <p className="px-4 py-4 text-sm text-muted-foreground">
          Este dashboard ainda não tem métricas. Crie a primeira para
          começar a registrar valores.
        </p>
      )}

      {metricFormOpen ? (
        <form
          onSubmit={handleCreateMetric}
          className="grid gap-4 border-t border-border bg-secondary/40 p-4 md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-end"
        >
          <div className="grid gap-1.5">
            <label
              htmlFor="metric-name"
              className="text-xs font-medium text-foreground"
            >
              Nome da métrica
            </label>

            <Input
              id="metric-name"
              value={metricName}
              onChange={(event) => setMetricName(event.target.value)}
              placeholder="Ex.: Horas de estudo"
              maxLength={80}
            />
          </div>

          <div className="grid gap-1.5">
            <label
              htmlFor="metric-unit"
              className="text-xs font-medium text-foreground"
            >
              Unidade
            </label>

            <Input
              id="metric-unit"
              value={metricUnit}
              onChange={(event) => setMetricUnit(event.target.value)}
              placeholder="Ex.: hrs, kg, min"
              maxLength={20}
            />
          </div>

          <div className="grid gap-1.5">
            <label
              htmlFor="metric-type"
              className="text-xs font-medium text-foreground"
            >
              Tipo de valor
            </label>

            <select
              id="metric-type"
              value={metricType}
              onChange={(event) =>
                setMetricType(event.target.value as MetricValueType)
              }
              className={selectClass}
            >
              {valueTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <Button
            type="submit"
            className="w-full md:w-auto"
            disabled={!canCreateMetric}
          >
            <Plus className="size-4" />
            {metricPending ? "Criando..." : "Criar métrica"}
          </Button>

          {metricError ? (
            <p
              role="alert"
              className="text-sm text-destructive md:col-span-4"
            >
              {metricError}
            </p>
          ) : null}
        </form>
      ) : null}
    </section>
  );

  const entrySection = (
    <section className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-medium text-foreground">
          Novo registro
        </h2>

        <p className="mt-0.5 text-xs text-muted-foreground">
          Escolha a métrica e informe a medição.
        </p>
      </div>

      {metrics.length === 0 ? (
        <p className="px-4 py-6 text-sm text-muted-foreground">
          Crie uma métrica para começar a registrar valores.
        </p>
      ) : (
        <form
          onSubmit={handleCreateEntry}
          className="grid gap-4 p-4 md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-end"
        >
          <div className="grid gap-1.5">
            <label
              htmlFor="entry-metric"
              className="text-xs font-medium text-foreground"
            >
              Métrica
            </label>

            <select
              id="entry-metric"
              value={selectedMetricId}
              onChange={(event) => {
                setEntryMetricId(event.target.value);
                setEntrySaved(false);
              }}
              className={selectClass}
            >
              {metrics.map((metric) => (
                <option key={metric.id} value={metric.id}>
                  {metric.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-1.5">
            <label
              htmlFor="entry-value"
              className="text-xs font-medium text-foreground"
            >
              Valor{selectedSymbol ? ` (${selectedSymbol})` : ""}
            </label>

            <Input
              id="entry-value"
              value={entryValue}
              onChange={(event) => {
                setEntryValue(event.target.value);
                setEntrySaved(false);
              }}
              inputMode="decimal"
              placeholder="Ex.: 76,8"
            />
          </div>

          <div className="grid gap-1.5">
            <label
              htmlFor="entry-date"
              className="text-xs font-medium text-foreground"
            >
              Data (opcional)
            </label>

            <Input
              id="entry-date"
              type="date"
              value={entryDate}
              onChange={(event) => setEntryDate(event.target.value)}
            />
          </div>

          <Button
            type="submit"
            className="w-full md:w-auto"
            disabled={!canCreateEntry}
          >
            <Plus className="size-4" />
            {entryPending ? "Salvando..." : "Registrar"}
          </Button>

          {entryError ? (
            <p
              role="alert"
              className="text-sm text-destructive md:col-span-4"
            >
              {entryError}
            </p>
          ) : null}

          {entrySaved ? (
            <p
              role="status"
              className="text-sm text-muted-foreground md:col-span-4"
            >
              Registro salvo.
            </p>
          ) : null}
        </form>
      )}
    </section>
  );

  const recordsSection = (
    <section className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
        <div>
          <h2 className="text-sm font-medium text-foreground">
            Registros
          </h2>

          <p className="mt-0.5 text-xs text-muted-foreground">
            Mais recentes primeiro.
          </p>
        </div>

        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {entries.length}
        </span>
      </div>

      {entries.length === 0 ? (
        <p className="px-4 py-6 text-sm text-muted-foreground">
          Nenhum registro ainda.
        </p>
      ) : (
        <>
          <div className="divide-y divide-border sm:hidden">
            {entries.map((entry) => {
              const metric = metricsById.get(entry.metricId);

              return (
                <div key={entry.id} className="grid gap-2 px-4 py-3">
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="flex min-w-0 items-center gap-2 text-sm font-medium text-foreground">
                      <span
                        className={cn("size-1.5 shrink-0", accentClass)}
                      />

                      <span className="truncate">
                        {metric?.name ?? "Métrica"}
                      </span>
                    </p>

                    <p className="whitespace-nowrap font-mono text-sm tabular-nums text-foreground">
                      {formatMetricText(
                        entry.value,
                        metric?.valueType ?? "NUMBER",
                        metric?.unit
                      )}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 font-mono text-[11px] text-muted-foreground">
                    <span>{formatDate(entry.recordedAt)}</span>
                    <span>{entry.source}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/60">
                <tr>
                  <th className="label-caps px-4 py-2.5">Data</th>
                  <th className="label-caps px-4 py-2.5">Métrica</th>
                  <th className="label-caps px-4 py-2.5">Valor</th>
                  <th className="label-caps px-4 py-2.5">Origem</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {entries.map((entry) => {
                  const metric = metricsById.get(entry.metricId);

                  return (
                    <tr key={entry.id}>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        {formatDate(entry.recordedAt)}
                      </td>

                      <td className="px-4 py-3 text-foreground">
                        <span className="flex items-center gap-2">
                          <span
                            className={cn(
                              "size-1.5 shrink-0",
                              accentClass
                            )}
                          />

                          {metric?.name ?? "Métrica"}
                        </span>
                      </td>

                      <td className="px-4 py-3 font-mono tabular-nums text-foreground">
                        {formatMetricText(
                          entry.value,
                          metric?.valueType ?? "NUMBER",
                          metric?.unit
                        )}
                      </td>

                      <td className="px-4 py-3 text-muted-foreground">
                        {entry.source}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );

  return (
    <div className="flex flex-col gap-7">
      {metrics.length === 0 ? (
        <>
          {metricsSection}
          {entrySection}
          {recordsSection}
        </>
      ) : (
        <>
          {entrySection}
          {recordsSection}
          {metricsSection}
        </>
      )}
    </div>
  );
}