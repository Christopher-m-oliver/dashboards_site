import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { DashboardForm } from "@/components/dashboard/dashboard-form";
import { DeleteDashboardButton } from "@/components/dashboard/delete-dashboard-button";
import { auth } from "@/lib/auth";
import { getDashboardById } from "@/services/dashboard.service";
import { listCategories } from "@/services/category.service";

export default async function EditDashboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const [dashboard, categories] = await Promise.all([
    getDashboardById(id, session.user.id),
    listCategories(),
  ]);

  if (!dashboard) {
    notFound();
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-7">
      <header className="border-b border-border pb-5">
        <Link
          href={`/dashboards/${id}`}
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar ao dashboard
        </Link>

        <p className="label-caps mb-2">Configuração</p>

        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Editar dashboard
        </h1>

        <p className="mt-1.5 text-sm text-muted-foreground">
          Altere o nome, a categoria e a descrição do painel.
        </p>
      </header>

      <section className="rounded-lg border border-border bg-card p-5">
        <div className="mb-6">
          <h2 className="text-sm font-medium text-foreground">
            Informações gerais
          </h2>
        </div>

        <DashboardForm
          mode="edit"
          dashboardId={dashboard.id}
          categories={categories}
          initial={{
            title: dashboard.title,
            description: dashboard.description,
            categoryId: dashboard.categoryId,
          }}
        />
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="text-sm font-medium text-foreground">
          Excluir dashboard
        </h2>

        <p className="mt-1 mb-4 text-xs text-muted-foreground">
          Remove o dashboard, suas métricas, registros e metas de
          forma permanente.
        </p>

        <DeleteDashboardButton dashboardId={dashboard.id} />
      </section>
    </div>
  );
}