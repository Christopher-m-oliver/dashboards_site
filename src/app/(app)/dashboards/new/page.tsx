import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { DashboardForm } from "@/components/dashboard/dashboard-form";
import { listCategories } from "@/services/category.service";

export default async function NewDashboardPage() {
  const categories = await listCategories();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-7">
      <header className="border-b border-border pb-5">
        <Link
          href="/dashboards"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar aos dashboards
        </Link>

        <p className="mb-2 text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
          Workspace
        </p>

        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Novo dashboard
        </h1>

        <p className="mt-1.5 text-sm text-muted-foreground">
          Defina o nome e a categoria. As métricas são adicionadas depois.
        </p>
      </header>

      <section className="rounded-lg border border-border bg-card p-5">
        <DashboardForm categories={categories} />
      </section>
    </div>
  );
}