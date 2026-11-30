"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

export function DeleteDashboardButton({
  dashboardId,
}: {
  dashboardId: string;
}) {
  const router = useRouter();

  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Excluir este dashboard e todos os seus registros? Esta ação não pode ser desfeita."
    );

    if (!confirmed) {
      return;
    }

    setPending(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/dashboards/${dashboardId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        setError("Não foi possível excluir o dashboard.");
        setPending(false);
        return;
      }

      router.push("/dashboards");
      router.refresh();
    } catch {
      setError("Falha de conexão. Tente novamente.");
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        type="button"
        variant="destructive"
        onClick={handleDelete}
        disabled={pending}
      >
        <Trash2 className="size-4" />
        {pending ? "Excluindo..." : "Excluir dashboard"}
      </Button>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}