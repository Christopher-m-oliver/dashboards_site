"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

export function UseTemplateButton({
  templateId,
}: {
  templateId: string;
}) {
  const router = useRouter();

  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setPending(true);
    setError(null);

    try {
      const response = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.data?.id) {
        setError(
          payload?.error ?? "Não foi possível criar o dashboard."
        );
        setPending(false);
        return;
      }

      router.push(`/dashboards/${payload.data.id}/data`);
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
        variant="outline"
        onClick={handleClick}
        disabled={pending}
      >
        {pending ? "Criando..." : "Usar modelo"}
      </Button>

      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}