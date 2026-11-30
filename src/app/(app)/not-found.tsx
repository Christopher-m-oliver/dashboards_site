import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function AppNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-7">
      <header className="border-b border-border pb-5">
        <p className="label-caps mb-2">Erro 404</p>

        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Página não encontrada
        </h1>

        <p className="mt-1.5 text-sm text-muted-foreground">
          O endereço não existe ou o dashboard foi removido.
        </p>
      </header>

      <div>
        <Button
          nativeButton={false}
          variant="outline"
          render={<Link href="/dashboards" />}
        >
          <ArrowLeft className="size-4" />
          Voltar aos dashboards
        </Button>
      </div>
    </div>
  );
}