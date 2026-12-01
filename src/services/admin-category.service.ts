
import { prisma } from "@/lib/prisma";

function createSlug(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function createCategory(name: string) {
  const normalizedName = name.trim();
  const slug = createSlug(normalizedName);

  if (!slug) {
    throw new Error("INVALID_CATEGORY_NAME");
  }

  return prisma.category.create({
    data: {
      name: normalizedName,
      slug,
    },
    select: {
      id: true,
      name: true,
      slug: true,
    },
  });
}

export async function updateCategory(id: string, name: string) {
  const normalizedName = name.trim();
  const slug = createSlug(normalizedName);

  if (!slug) {
    throw new Error("INVALID_CATEGORY_NAME");
  }

  return prisma.category.update({
    where: { id },
    data: {
      name: normalizedName,
      slug,
    },
    select: {
      id: true,
      name: true,
      slug: true,
    },
  });
}

export async function deleteCategory(id: string) {
  return prisma.category.delete({
    where: { id },
  });
}
