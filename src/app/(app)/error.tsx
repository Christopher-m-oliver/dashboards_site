"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-7">
      <header className="border-b border-border pb-5">
        <p className="label-caps mb-2">Erro</p>

        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Algo deu errado
        </h1>

        <p className="mt-1.5 text-sm text-muted-foreground">
          Não foi possível carregar esta página. Tente novamente ou
          volte para a visão geral.
        </p>

        {error.digest ? (
          <p className="mt-3 font-mono text-[11px] text-muted-foreground">
            Referência: {error.digest}
          </p>
        ) : null}
      </header>

      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={reset}>
          Tentar novamente
        </Button>

        <Button
          nativeButton={false}
          variant="outline"
          render={<Link href="/dashboard" />}
        >
          Ir para a visão geral
        </Button>
      </div>
    </div>
  );
}