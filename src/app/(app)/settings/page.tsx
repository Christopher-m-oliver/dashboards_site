import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { ProfileForm } from "@/components/settings/profile-form";
import { auth } from "@/lib/auth";
import { formatBrazilianDate } from "@/lib/entry-date";
import { prisma } from "@/lib/prisma";

const roleLabels = {
  USER: "Usuário",
  ADMIN: "Administrador",
} as const;

export default async function SettingsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-7">
      <header className="border-b border-border pb-5">
        <p className="label-caps mb-2">Conta</p>

        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Configurações
        </h1>

        <p className="mt-1.5 text-sm text-muted-foreground">
          Gerencie as informações da sua conta.
        </p>
      </header>

      <section
        id="conta"
        className="scroll-mt-20 rounded-lg border border-border bg-card p-5"
      >
        <div className="mb-6">
          <h2 className="text-sm font-medium text-foreground">
            Perfil
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Informações exibidas na sua conta.
          </p>
        </div>

        <ProfileForm name={user.name} email={user.email} />
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="text-sm font-medium text-foreground">Acesso</h2>

        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="label-caps">Perfil de acesso</dt>

            <dd className="mt-1.5 text-foreground">
              {roleLabels[user.role]}
            </dd>
          </div>

          <div>
            <dt className="label-caps">Conta criada em</dt>

            <dd className="mt-1.5 font-mono text-foreground">
              {formatBrazilianDate(user.createdAt)}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-xs text-muted-foreground">
          O perfil de acesso é definido pelo sistema e não pode ser
          alterado por esta página.
        </p>
      </section>
    </div>
  );
}