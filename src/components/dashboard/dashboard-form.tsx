"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CategoryOption {
  id: string;
  name: string;
}

interface DashboardFormProps {
  categories: CategoryOption[];
  mode?: "create" | "edit";
  dashboardId?: string;
  initial?: {
    title: string;
    description: string | null;
    categoryId: string | null;
  };
}

export function DashboardForm({
  categories,
  mode = "create",
  dashboardId,
  initial,
}: DashboardFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(
    initial?.description ?? ""
  );
  const [categoryId, setCategoryId] = useState(
    initial?.categoryId ?? ""
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const isEdit = mode === "edit" && Boolean(dashboardId);
  const cancelHref = isEdit ? `/dashboards/${dashboardId}` : "/dashboards";
  const canSubmit = title.trim().length > 0 && !pending;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit) {
      return;
    }

    setPending(true);
    setError(null);

    try {
      const response = await fetch(
        isEdit
          ? `/api/dashboards/${dashboardId}`
          : "/api/dashboards",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim() || null,
            categoryId: categoryId || null,
          }),
        }
      );

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        setError(
          payload?.error ?? "Não foi possível salvar o dashboard."
        );
        setPending(false);
        return;
      }

      const targetId = isEdit ? dashboardId : payload?.data?.id;

      router.push(
        targetId ? `/dashboards/${targetId}` : "/dashboards"
      );
      router.refresh();
    } catch {
      setError("Falha de conexão. Tente novamente.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <div className="grid gap-1.5">
        <label
          htmlFor="title"
          className="text-sm font-medium text-foreground"
        >
          Nome do dashboard
        </label>

        <Input
          id="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Ex.: Acompanhamento semanal"
          maxLength={120}
          required
        />
      </div>

      <div className="grid gap-1.5">
        <label
          htmlFor="category"
          className="text-sm font-medium text-foreground"
        >
          Categoria
        </label>

        <select
          id="category"
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="">Sem categoria</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-1.5">
        <label
          htmlFor="description"
          className="text-sm font-medium text-foreground"
        >
          Descrição
        </label>

        <textarea
          id="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={4}
          maxLength={500}
          placeholder="Opcional"
          className="min-h-24 w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={!canSubmit}>
          <Save className="size-4" />
          {pending
            ? "Salvando..."
            : isEdit
              ? "Salvar alterações"
              : "Criar dashboard"}
        </Button>

        <Button
          nativeButton={false}
          variant="outline"
          render={<Link href={cancelHref} />}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}