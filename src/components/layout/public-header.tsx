import Link from "next/link";
import { Gauge } from "lucide-react";

import { Button } from "@/components/ui/button";

export function PublicHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-14 w-full max-w-360 items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Gauge className="size-4" />
          </span>

          <span className="text-sm font-semibold text-foreground">
            Dashboards
          </span>
        </Link>

        <nav className="flex items-center gap-2">
          <Button
            nativeButton={false}
            variant="ghost"
            render={<Link href="/login" />}
          >
            Entrar
          </Button>

          <Button
            nativeButton={false}
            render={<Link href="/register" />}
          >
            Criar conta
          </Button>
        </nav>
      </div>
    </header>
  );
}