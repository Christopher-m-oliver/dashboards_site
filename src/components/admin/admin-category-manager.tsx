
"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Category = {
  id: string;
  name: string;
  slug: string;
  _count: {
    dashboards: number;
  };
};

type CategoriesResponse = {
  data: Category[];
  error?: string;
};

export function AdminCategoryManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/categories", {
        cache: "no-store",
      });

      const result: CategoriesResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error ?? "Não foi possível carregar as categorias.",
        );
      }

      if (!Array.isArray(result.data)) {
        throw new Error("A resposta da API possui um formato inválido.");
      }

      setCategories(result.data);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocorreu um erro ao carregar as categorias.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchCategories() {
      try {
        const response = await fetch("/api/admin/categories", {
          cache: "no-store",
        });

        const result: CategoriesResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error ?? "Não foi possível carregar as categorias.",
          );
        }

        if (!Array.isArray(result.data)) {
          throw new Error("A resposta da API possui um formato inválido.");
        }

        if (!cancelled) {
          setCategories(result.data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Ocorreu um erro ao carregar as categorias.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  function resetForm() {
    setName("");
    setEditingId(null);
    setError(null);
  }

  function startEditing(category: Category) {
    setEditingId(category.id);
    setName(category.name);
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Informe o nome da categoria.");
      return;
    }

    if (trimmedName.length > 50) {
      setError("O nome da categoria deve ter no máximo 50 caracteres.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const isEditing = Boolean(editingId);
      const url = isEditing
        ? `/api/admin/categories/${editingId}`
        : "/api/admin/categories";
      const method = isEditing ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: trimmedName }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        if (response.status === 409) {
          throw new Error("Já existe uma categoria com esse nome ou slug.");
        }

        throw new Error(
          result?.error ||
            (isEditing
              ? "Não foi possível atualizar a categoria."
              : "Não foi possível criar a categoria."),
        );
      }

      resetForm();
      await loadCategories();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocorreu um erro ao salvar a categoria.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category: Category) {
    if (category._count.dashboards > 0) {
      setError(
        "Não é possível excluir uma categoria que possui dashboards vinculados.",
      );
      return;
    }

    const confirmed = window.confirm(
      `Deseja realmente excluir a categoria "${category.name}"?`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(category.id);
    setError(null);

    try {
      const response = await fetch(
        `/api/admin/categories/${category.id}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        if (response.status === 409) {
          throw new Error(
            "Esta categoria possui dashboards vinculados e não pode ser excluída.",
          );
        }

        throw new Error(
          result?.error || "Não foi possível excluir a categoria.",
        );
      }

      if (editingId === category.id) {
        resetForm();
      }

      await loadCategories();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocorreu um erro ao excluir a categoria.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-md border border-[#E3E5EB] bg-white p-5">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-[#14171F]">
            {editingId ? "Editar categoria" : "Nova categoria"}
          </h2>

          <p className="mt-1 text-sm text-[#8A8F9C]">
            {editingId
              ? "Altere o nome da categoria. O identificador (slug) permanece o mesmo."
              : "Crie categorias para organizar os dashboards dos usuários."}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="flex-1">
            <Input
              placeholder="Nome da categoria"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={saving}
              maxLength={50}
              required
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={saving || !name.trim()}>
              <Plus className="size-4" />
              {saving
                ? "Salvando..."
                : editingId
                  ? "Salvar alterações"
                  : "Adicionar"}
            </Button>

            {editingId && (
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                disabled={saving}
              >
                <X className="size-4" />
                Cancelar
              </Button>
            )}
          </div>
        </form>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-[#D14343]/30 bg-[#D14343]/5 p-3 text-sm text-[#D14343]"
        >
          {error}
        </div>
      )}

      <section className="rounded-md border border-[#E3E5EB] bg-white">
        <div className="flex items-center justify-between border-b border-[#E3E5EB] px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#14171F]">
              Categorias cadastradas
            </h2>

            <p className="mt-1 text-sm text-[#8A8F9C]">
              {categories.length}{" "}
              {categories.length === 1 ? "categoria" : "categorias"}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setLoading(true);
              void loadCategories();
            }}
            disabled={loading}
          >
            Atualizar
          </Button>
        </div>

        {loading ? (
          <div className="px-5 py-10 text-center text-sm text-[#8A8F9C]">
            Carregando categorias...
          </div>
        ) : categories.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm text-[#14171F]">
              Nenhuma categoria cadastrada.
            </p>

            <p className="mt-1 text-sm text-[#8A8F9C]">
              Utilize o formulário acima para criar a primeira categoria.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E3E5EB]">
            {categories.map((category) => {
              const isDeleting = deletingId === category.id;
              const isInUse = category._count.dashboards > 0;

              return (
                <div
                  key={category.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#14171F]">
                      {category.name}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8A8F9C]">
                      <span>{category.slug}</span>
                      <span>
                        {category._count.dashboards}{" "}
                        {category._count.dashboards === 1
                          ? "dashboard"
                          : "dashboards"}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => startEditing(category)}
                      disabled={saving || deletingId !== null}
                      aria-label={`Editar ${category.name}`}
                    >
                      <Pencil className="size-4" />
                      Editar
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void handleDelete(category)}
                      disabled={isInUse || deletingId !== null || saving}
                      aria-label={`Excluir ${category.name}`}
                      title={
                        isInUse
                          ? "Categoria vinculada a dashboards"
                          : "Excluir categoria"
                      }
                      className="text-[#D14343] hover:bg-[#D14343]/5 hover:text-[#D14343] disabled:text-[#8A8F9C]"
                    >
                      <Trash2 className="size-4" />
                      {isDeleting ? "Excluindo..." : "Excluir"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
