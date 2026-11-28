
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { prisma } from "../src/lib/prisma";

const categories = [
  { name: "Fitness", slug: "fitness" },
  { name: "Finanças", slug: "financas" },
  { name: "Estudos", slug: "estudos" },
  { name: "Produtividade", slug: "produtividade" },
];

async function main() {
  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name },
      create: category,
    });
  }

  const email = "dev@dashboards.local";
  const name = "Development User";
  const password = "development-only-password";

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      passwordHash: null,
      role: "ADMIN",
    },
    create: {
      name,
      email,
      role: "ADMIN",
    },
  });

  const existingAccount = await prisma.account.findFirst({
    where: {
      userId: user.id,
      providerId: "credential",
    },
    select: { id: true },
  });

  if (existingAccount) {
    await prisma.account.update({
      where: { id: existingAccount.id },
      data: {
        accountId: user.id,
        password: passwordHash,
      },
    });
  } else {
    await prisma.account.create({
      data: {
        id: randomUUID(),
        accountId: user.id,
        providerId: "credential",
        userId: user.id,
        password: passwordHash,
      },
    });
  }

  const fitnessCategory = await prisma.category.findUniqueOrThrow({
    where: { slug: "fitness" },
  });

  await prisma.dashboard.upsert({
    where: { id: "development-dashboard" },
    update: {},
    create: {
      id: "development-dashboard",
      title: "Acompanhamento semanal",
      description: "Dashboard de demonstração.",
      userId: user.id,
      categoryId: fitnessCategory.id,
    },
  });

  console.log("Seed executado com sucesso.");
}

main()
  .catch((error) => {
    console.error("Erro ao executar seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
