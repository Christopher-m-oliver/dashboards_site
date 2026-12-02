import { Prisma } from "@/generated/prisma/client";

import { getAdminAccess } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { createCategory } from "@/services/admin-category.service";

export async function GET() {
  try {
    const access = await getAdminAccess();

    if (!access.session) {
      return Response.json(
        { error: "Forbidden." },
        { status: access.status },
      );
    }

    const categories = await prisma.category.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        _count: {
          select: {
            dashboards: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    return Response.json({ data: categories });
  } catch (error) {
    console.error("Failed to fetch categories:", error);

    return Response.json(
      { error: "Failed to fetch categories." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const access = await getAdminAccess();

    if (!access.session) {
      return Response.json(
        { error: "Forbidden." },
        { status: access.status },
      );
    }

    const body: unknown = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return Response.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }

    const { name } = body as Record<string, unknown>;

    if (typeof name !== "string" || !name.trim()) {
      return Response.json(
        { error: "Category name is required." },
        { status: 400 },
      );
    }

    const category = await createCategory(name);

    return Response.json(
      { data: category },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json(
        { error: "Invalid JSON." },
        { status: 400 },
      );
    }

    if (
      error instanceof Error &&
      error.message === "INVALID_CATEGORY_NAME"
    ) {
      return Response.json(
        { error: "Invalid category name." },
        { status: 400 },
      );
    }

    if (
      error instanceof Error &&
      error.message === "CATEGORY_NAME_TOO_LONG"
    ) {
      return Response.json(
        { error: "Category name must have at most 50 characters." },
        { status: 400 },
      );
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return Response.json(
        { error: "A category with this name already exists." },
        { status: 409 },
      );
    }

    console.error("Failed to create category:", error);

    return Response.json(
      { error: "Failed to create category." },
      { status: 500 },
    );
  }
}