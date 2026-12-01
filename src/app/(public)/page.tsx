import Link from "next/link";

import { PublicHeader } from "@/components/layout/public-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { categoryStyles } from "@/lib/category-styles";
import { dashboardTemplates } from "@/data/templates";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicHeader />

      <main className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-16 px-4 py-12 sm:py-16">
        <section className="max-w-2xl">
          <p className="text-sm font-medium text-primary">
            Dashboards
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Suas métricas em um só lugar.
          </h1>

          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
            Crie dashboards personalizados para acompanhar dados de fitness,
            finanças, produtividade, estudos e outras áreas importantes para você.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            <Button
              size="xl"
              className="w-full sm:w-fit"
              nativeButton={false}
              render={<Link href="/templates" />}
            >
              Explorar modelos
            </Button>

            <div className="grid grid-cols-2 gap-3 sm:flex">
              <Button
                size="xl"
                variant="outline"
                nativeButton={false}
                render={<Link href="/register" />}
              >
                Criar conta
              </Button>

              <Button
                size="xl"
                variant="ghost"
                nativeButton={false}
                render={<Link href="/login" />}
              >
                Entrar
              </Button>
            </div>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            Os modelos podem ser consultados sem criar conta.
          </p>
        </section>

        <section aria-labelledby="areas-heading">
          <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-border pb-3">
            <h2
              id="areas-heading"
              className="text-sm font-medium text-foreground"
            >
              O que você pode acompanhar
            </h2>

            <Link
              href="/templates"
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              Ver todos os modelos
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {dashboardTemplates.map((template) => {
              const style = categoryStyles[template.categorySlug];
              const visible = template.metrics.slice(0, 3);
              const hidden = template.metrics.length - visible.length;

              return (
                <Link
                  key={template.id}
                  href="/templates"
                  className="group flex flex-col gap-4 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-secondary/40"
                >
                  <div className="flex items-center gap-2">
                    <span className={cn("size-2", style.dot)} />

                    <span className="text-xs text-muted-foreground">
                      {template.category}
                    </span>
                  </div>

                  <h3 className="text-base font-medium text-foreground">
                    {template.title}
                  </h3>

                  <ul className="divide-y divide-border border-y border-border">
                    {visible.map((metric) => (
                      <li
                        key={metric.name}
                        className="py-1.5 text-sm text-foreground"
                      >
                        {metric.name}
                      </li>
                    ))}
                  </ul>

                  {hidden > 0 ? (
                    <p className="font-mono text-[11px] text-muted-foreground">
                      + {hidden} {hidden === 1 ? "métrica" : "métricas"}
                    </p>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}