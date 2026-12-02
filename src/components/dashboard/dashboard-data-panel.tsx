"use client";

import { Fragment, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  formatBrazilianDate,
  maskBrazilianDate,
  parseBrazilianDate,
} from "@/lib/entry-date";
import {
  aggregationOptions,
  goalPeriodOptions,
  type GoalPeriod,
  type MetricAggregation,
} from "@/lib/goal-progress";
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
  aggregation: MetricAggregation;
  goal: number | null;
  goalPeriod: GoalPeriod | null;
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
  initialMetricId?: string;
}

const valueTypeOptions: { value: MetricValueType; label: string }[] = [
  { value: "NUMBER", label: "Número" },
  { value: "CURRENCY", label: "Moeda (R$)" },
  { value: "PERCENTAGE", label: "Percentual" },
  { value: "DURATION", label: "Duração" },
];

const requestErrors: Record<number, string> = {
  400: "Dados inválidos. Confira os valores informados.",
  401: "Sessão expirada. Entre novamente.",
  404: "Item não encontrado.",
};

const selectClass =
  "h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50";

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

async function request(
  url: string,
  method: string,
  body?: unknown
): Promise<{ ok: boolean; error?: string }> {
  try {
    const response = await fetch(url, {
      method,
      ...(body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });

    if (response.ok) {
      return { ok: true };
    }

    return {
      ok: false,
      error:
        requestErrors[response.status] ??
        "Não foi possível concluir a operação.",
    };
  } catch {
    return { ok: false, error: "Falha de conexão. Tente novamente." };
  }
}

type RowAction = "aggregation" | "goal" | "remove" | "delete";

function MetricRow({
  dashboardId,
  metric,
  accentClass,
}: {
  dashboardId: string;
  metric: PanelMetric;
  accentClass: string;
}) {
  const router = useRouter();

  const [goalValue, setGoalValue] = useState(
    metric.goal !== null ? String(metric.goal).replace(".", ",") : ""
  );
  const [goalPeriod, setGoalPeriod] = useState<GoalPeriod>(
    metric.goalPeriod ?? "TOTAL"
  );
  const [pending, setPending] = useState<RowAction | null>(null);
  const [error, setError] = useState<string | null>(null);

  const parsed = parseNumber(goalValue);
  const unchanged =
    parsed === metric.goal &&
    goalPeriod === (metric.goalPeriod ?? "TOTAL");
  const canSaveGoal =
    parsed !== null && parsed > 0 && !unchanged && pending === null;
  const symbol = unitSymbol(metric.valueType, metric.unit, parsed ?? 2);
  const unit = displayUnit(metric.unit);
  const base = `/api/dashboards/${dashboardId}/metrics/${metric.id}`;

  async function run(
    kind: RowAction,
    action: () => Promise<{ ok: boolean; error?: string }>
  ) {
    setPending(kind);
    setError(null);

    const result = await action();

    setPending(null);

    if (!result.ok) {
      setError(result.error ?? "Não foi possível concluir a operação.");
      return;
    }

    router.refresh();
  }

  function handleDelete() {
    const confirmed = window.confirm(
      `Excluir a métrica "${metric.name}", todos os seus registros e a meta? Esta ação não pode ser desfeita.`
    );

    if (!confirmed) {
      return;
    }

    void run("delete", () => request(base, "DELETE"));
  }

  return (
    <div className="grid gap-3 px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-medium text-foreground">
            <span className={cn("size-1.5 shrink-0", accentClass)} />

            <span className="truncate">{metric.name}</span>
          </p>

          <p className="mt-0.5 pl-3.5 font-mono text-[11px] text-muted-foreground">
            {valueTypeOptions.find(
              (option) => option.value === metric.valueType
            )?.label ?? metric.valueType}
            {unit ? ` · ${unit}` : ""}
          </p>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Excluir métrica ${metric.name}`}
          onClick={handleDelete}
          disabled={pending !== null}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="grid gap-1.5">
          <label htmlFor={`agg-${metric.id}`} className="label-caps">
            Acumulação
          </label>

          <select
            id={`agg-${metric.id}`}
            value={metric.aggregation}
            disabled={pending !== null}
            onChange={(event) =>
              void run("aggregation", () =>
                request(base, "PATCH", {
                  aggregation: event.target.value,
                })
              )
            }
            className={cn(selectClass, "w-48")}
          >
            {aggregationOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor={`goal-${metric.id}`} className="label-caps">
            Meta
          </label>

          <div className="flex items-center gap-2">
            <Input
              id={`goal-${metric.id}`}
              value={goalValue}
              onChange={(event) => setGoalValue(event.target.value)}
              inputMode="decimal"
              placeholder="Sem meta"
              className="w-24"
            />

            {symbol ? (
              <span className="font-mono text-xs text-muted-foreground">
                {symbol}
              </span>
            ) : null}
          </div>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor={`period-${metric.id}`} className="label-caps">
            Período da meta
          </label>

          <select
            id={`period-${metric.id}`}
            value={goalPeriod}
            disabled={pending !== null}
            onChange={(event) =>
              setGoalPeriod(event.target.value as GoalPeriod)
            }
            className={cn(selectClass, "w-44")}
          >
            {goalPeriodOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={!canSaveGoal}
          onClick={() =>
            void run("goal", () =>
              request(`${base}/goal`, "PUT", {
                targetValue: parsed,
                period: goalPeriod,
              })
            )
          }
        >
          {pending === "goal" ? "Salvando..." : "Salvar meta"}
        </Button>

        {metric.goal !== null ? (
          <Button
            type="button"
            variant="ghost"
            disabled={pending !== null}
            onClick={() =>
              void run("remove", () => request(`${base}/goal`, "DELETE"))
            }
          >
            {pending === "remove" ? "Removendo..." : "Remover meta"}
          </Button>
        ) : null}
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
  initialMetricId,
}: DashboardDataPanelProps) {
  const router = useRouter();

  const [showMetricForm, setShowMetricForm] = useState(false);
  const [metricName, setMetricName] = useState("");
  const [metricUnit, setMetricUnit] = useState("");
  const [metricType, setMetricType] =
    useState<MetricValueType>("NUMBER");
  const [metricAggregation, setMetricAggregation] =
    useState<MetricAggregation>("LATEST");
  const [metricPending, setMetricPending] = useState(false);
  const [metricError, setMetricError] = useState<string | null>(null);

  const [entryMetricId, setEntryMetricId] = useState(
    initialMetricId ?? ""
  );
  const [entryValue, setEntryValue] = useState("");
  const [entryDate, setEntryDate] = useState("");
  const [entryPending, setEntryPending] = useState(false);
  const [entryError, setEntryError] = useState<string | null>(null);
  const [entrySaved, setEntrySaved] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editPending, setEditPending] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const metricsById = new Map(
    metrics.map((metric) => [metric.id, metric])
  );

  const selectedMetricId = metricsById.has(entryMetricId)
    ? entryMetricId
    : (metrics[0]?.id ?? "");

  const selectedMetric = metricsById.get(selectedMetricId);

  const parsedValue = parseNumber(entryValue);
  const parsedEntryDate =
    entryDate === "" ? null : parseBrazilianDate(entryDate);
  const entryDateInvalid = entryDate !== "" && parsedEntryDate === null;

  const selectedSymbol = selectedMetric
    ? unitSymbol(
        selectedMetric.valueType,
        selectedMetric.unit,
        parsedValue ?? 2
      )
    : null;

  const metricFormOpen = showMetricForm || metrics.length === 0;

  const canCreateMetric =
    metricName.trim().length > 0 && !metricPending;

  const canCreateEntry =
    selectedMetricId.length > 0 &&
    parsedValue !== null &&
    !entryDateInvalid &&
    !entryPending;

  function resetMetricForm() {
    setMetricName("");
    setMetricUnit("");
    setMetricType("NUMBER");
    setMetricAggregation("LATEST");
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
        aggregation: metricAggregation,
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
        ...(parsedEntryDate && {
          recordedAt: parsedEntryDate.toISOString(),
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

  function startEdit(entry: PanelEntry) {
    setEditingId(entry.id);
    setEditValue(String(entry.value).replace(".", ","));
    setEditDate(formatBrazilianDate(entry.recordedAt));
    setEditError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditError(null);
  }

  async function saveEdit(entry: PanelEntry) {
    const value = parseNumber(editValue);
    const dateChanged = editDate !== formatBrazilianDate(entry.recordedAt);
    const date = dateChanged ? parseBrazilianDate(editDate) : null;

    if (value === null || (dateChanged && date === null)) {
      setEditError(
        "Informe um valor numérico e uma data válida (dd/mm/aaaa, a partir de 2000 até hoje)."
      );
      return;
    }

    setEditPending(true);
    setEditError(null);

    const result = await request(
      `/api/dashboards/${dashboardId}/metrics/${entry.metricId}/entries/${entry.id}`,
      "PATCH",
      {
        value,
        ...(date && { recordedAt: date.toISOString() }),
      }
    );

    setEditPending(false);

    if (!result.ok) {
      setEditError(result.error ?? "Erro ao salvar o registro.");
      return;
    }

    setEditingId(null);
    router.refresh();
  }

  async function deleteEntry(entry: PanelEntry) {
    const confirmed = window.confirm(
      "Excluir este registro? Esta ação não pode ser desfeita."
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(entry.id);

    const result = await request(
      `/api/dashboards/${dashboardId}/metrics/${entry.metricId}/entries/${entry.id}`,
      "DELETE"
    );

    setDeletingId(null);

    if (!result.ok) {
      window.alert(result.error ?? "Erro ao excluir o registro.");
      return;
    }

    if (editingId === entry.id) {
      cancelEdit();
    }

    router.refresh();
  }

  function renderEditor(entry: PanelEntry) {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void saveEdit(entry);
        }}
        className="grid gap-3 bg-secondary/40 p-4 md:grid-cols-[1fr_1fr_auto] md:items-end"
      >
        <div className="grid gap-1.5">
          <label
            htmlFor="edit-value"
            className="text-xs font-medium text-foreground"
          >
            Valor
          </label>

          <Input
            id="edit-value"
            value={editValue}
            onChange={(event) => setEditValue(event.target.value)}
            inputMode="decimal"
          />
        </div>

        <div className="grid gap-1.5">
          <label
            htmlFor="edit-date"
            className="text-xs font-medium text-foreground"
          >
            Data
          </label>

          <Input
            id="edit-date"
            value={editDate}
            onChange={(event) =>
              setEditDate(maskBrazilianDate(event.target.value))
            }
            inputMode="numeric"
            placeholder="dd/mm/aaaa"
            maxLength={10}
          />
        </div>

        <div className="flex gap-2">
          <Button type="submit" disabled={editPending}>
            {editPending ? "Salvando..." : "Salvar"}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={cancelEdit}
            disabled={editPending}
          >
            Cancelar
          </Button>
        </div>

        {editError ? (
          <p
            role="alert"
            className="text-sm text-destructive md:col-span-3"
          >
            {editError}
          </p>
        ) : null}
      </form>
    );
  }

  function renderActions(entry: PanelEntry) {
    const busy = editPending || deletingId !== null;

    return (
      <div className="flex items-center justify-end gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Editar registro"
          onClick={() => startEdit(entry)}
          disabled={busy}
        >
          <Pencil className="size-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Excluir registro"
          onClick={() => void deleteEntry(entry)}
          disabled={busy}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    );
  }

  const metricsSection = (
    <section className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div>
          <h2 className="text-sm font-medium text-foreground">
            Métricas
          </h2>

          <p className="mt-0.5 text-xs text-muted-foreground">
            O que este dashboard acompanha, como acumula e qual a meta.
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
          {metrics.map((metric) => (
            <MetricRow
              key={`${metric.id}-${metric.aggregation}-${metric.goal ?? "none"}-${metric.goalPeriod ?? "none"}`}
              dashboardId={dashboardId}
              metric={metric}
              accentClass={accentClass}
            />
          ))}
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
          className="grid gap-4 border-t border-border bg-secondary/40 p-4 md:grid-cols-[1.4fr_1fr_1fr_1.2fr_auto] md:items-end"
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

          <div className="grid gap-1.5">
            <label
              htmlFor="metric-aggregation"
              className="text-xs font-medium text-foreground"
            >
              Acumulação
            </label>

            <select
              id="metric-aggregation"
              value={metricAggregation}
              onChange={(event) =>
                setMetricAggregation(
                  event.target.value as MetricAggregation
                )
              }
              className={selectClass}
            >
              {aggregationOptions.map((option) => (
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
              className="text-sm text-destructive md:col-span-5"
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
          className="grid gap-4 p-4 md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-start"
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
              value={entryDate}
              onChange={(event) =>
                setEntryDate(maskBrazilianDate(event.target.value))
              }
              inputMode="numeric"
              placeholder="dd/mm/aaaa"
              maxLength={10}
              aria-invalid={entryDateInvalid}
            />

            {entryDateInvalid ? (
              <p className="text-[11px] text-destructive">
                Use dd/mm/aaaa, entre 01/01/2000 e hoje.
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            className="w-full md:mt-5 md:w-auto"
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
            Ordenados pela data do registro, do mais recente ao mais
            antigo.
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
                <div key={entry.id}>
                  <div className="grid gap-2 px-4 py-3">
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
                      <span>{formatBrazilianDate(entry.recordedAt)}</span>
                      <span>{entry.source}</span>
                    </div>

                    {renderActions(entry)}
                  </div>

                  {editingId === entry.id ? renderEditor(entry) : null}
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
                  <th className="label-caps px-4 py-2.5 text-right">
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {entries.map((entry) => {
                  const metric = metricsById.get(entry.metricId);

                  return (
                    <Fragment key={entry.id}>
                      <tr>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                          {formatBrazilianDate(entry.recordedAt)}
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

                        <td className="px-4 py-2">
                          {renderActions(entry)}
                        </td>
                      </tr>

                      {editingId === entry.id ? (
                        <tr>
                          <td colSpan={5} className="p-0">
                            {renderEditor(entry)}
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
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