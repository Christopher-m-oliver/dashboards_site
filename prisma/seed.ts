import bcrypt from "bcryptjs";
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

  const passwordHash = await bcrypt.hash(
    "development-only-password",
    10,
  );

  const user = await prisma.user.upsert({
    where: { email: "dev@dashboards.local" },
    update: { name: "Development User" },
    create: {
      name: "Development User",
      email: "dev@dashboards.local",
      passwordHash,
    },
  });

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
  