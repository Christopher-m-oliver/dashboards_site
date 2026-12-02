import { Prisma } from "@/generated/prisma/client";

import { getAdminAccess } from "@/lib/admin-auth";
import {
  deleteCategory,
  updateCategory,
} from "@/services/admin-category.service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: Request,
  context: RouteContext,
) {
  try {
    const access = await getAdminAccess();

    if (!access.session) {
      return Response.json(
        { error: "Forbidden." },
        { status: access.status },
      );
    }

    const { id } = await context.params;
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

    const category = await updateCategory(id, name);

    return Response.json({ data: category });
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
      error instanceof Error &&
      error.message === "CATEGORY_NAME_CONFLICT"
    ) {
      return Response.json(
        { error: "A category with this name already exists." },
        { status: 409 },
      );
    }

    if (
      error instanceof Error &&
      error.message === "CATEGORY_NOT_FOUND"
    ) {
      return Response.json(
        { error: "Category not found." },
        { status: 404 },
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

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return Response.json(
        { error: "Category not found." },
        { status: 404 },
      );
    }

    console.error("Failed to update category:", error);

    return Response.json(
      { error: "Failed to update category." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext,
) {
  try {
    const access = await getAdminAccess();

    if (!access.session) {
      return Response.json(
        { error: "Forbidden." },
        { status: access.status },
      );
    }

    const { id } = await context.params;

    await deleteCategory(id);

    return Response.json({ success: true });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "CATEGORY_NOT_FOUND"
    ) {
      return Response.json(
        { error: "Category not found." },
        { status: 404 },
      );
    }

    if (
      error instanceof Error &&
      error.message === "CATEGORY_IN_USE"
    ) {
      return Response.json(
        { error: "Category has linked dashboards." },
        { status: 409 },
      );
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return Response.json(
        { error: "Category not found." },
        { status: 404 },
      );
    }

    console.error("Failed to delete category:", error);

    return Response.json(
      { error: "Failed to delete category." },
      { status: 500 },
    );
  }
}