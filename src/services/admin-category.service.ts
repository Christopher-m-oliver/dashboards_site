import { prisma } from "@/lib/prisma";

const MAX_NAME_LENGTH = 50;

const categorySelect = {
  id: true,
  name: true,
  slug: true,
} as const;

function createSlug(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeName(name: string) {
  const normalized = name.trim().replace(/\s+/g, " ");
  const slug = createSlug(normalized);

  if (!normalized || !slug) {
    throw new Error("INVALID_CATEGORY_NAME");
  }

  if (normalized.length > MAX_NAME_LENGTH) {
    throw new Error("CATEGORY_NAME_TOO_LONG");
  }

  return { name: normalized, slug };
}

export async function createCategory(name: string) {
  const normalized = normalizeName(name);

  return prisma.category.create({
    data: {
      name: normalized.name,
      slug: normalized.slug,
    },
    select: categorySelect,
  });
}

export async function updateCategory(id: string, name: string) {
  const normalized = normalizeName(name);

  const existing = await prisma.category.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    throw new Error("CATEGORY_NOT_FOUND");
  }

  const conflict = await prisma.category.findFirst({
    where: {
      slug: normalized.slug,
      id: { not: id },
    },
    select: { id: true },
  });

  if (conflict) {
    throw new Error("CATEGORY_NAME_CONFLICT");
  }

  return prisma.category.update({
    where: { id },
    data: { name: normalized.name },
    select: categorySelect,
  });
}

export async function deleteCategory(id: string) {
  const result = await prisma.category.deleteMany({
    where: {
      id,
      dashboards: { none: {} },
    },
  });

  if (result.count > 0) {
    return;
  }

  const existing = await prisma.category.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    throw new Error("CATEGORY_NOT_FOUND");
  }

  throw new Error("CATEGORY_IN_USE");
}