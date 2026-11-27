
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import {
  deleteDashboard,
  getDashboardById,
  updateDashboard,
} from "@/services/dashboard.service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: NextRequest,
  context: RouteContext,
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 },
      );
    }

    const { id } = await context.params;
    const dashboard = await getDashboardById(id, session.user.id);

    if (!dashboard) {
      return NextResponse.json(
        { error: "Dashboard not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: dashboard });
  } catch (error) {
    console.error("Error fetching dashboard:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 },
      );
    }

    const { id } = await context.params;
    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }

    const input = body as Record<string, unknown>;

    const allowedFields = ["title", "description", "categoryId"];
    const hasUnknownField = Object.keys(input).some(
      (key) => !allowedFields.includes(key),
    );

    if (hasUnknownField || Object.keys(input).length === 0) {
      return NextResponse.json(
        { error: "Invalid fields." },
        { status: 400 },
      );
    }

    if (
      "title" in input &&
      (typeof input.title !== "string" || !input.title.trim())
    ) {
      return NextResponse.json(
        { error: "Title must be a non-empty string." },
        { status: 400 },
      );
    }

    if (
      "description" in input &&
      input.description !== null &&
      typeof input.description !== "string"
    ) {
      return NextResponse.json(
        { error: "Description must be a string or null." },
        { status: 400 },
      );
    }

    if (
      "categoryId" in input &&
      input.categoryId !== null &&
      typeof input.categoryId !== "string"
    ) {
      return NextResponse.json(
        { error: "Category ID must be a string or null." },
        { status: 400 },
      );
    }

    const dashboard = await updateDashboard(
      id,
      session.user.id,
      {
        ...(input.title !== undefined && {
          title: input.title as string,
        }),
        ...(input.description !== undefined && {
          description: input.description as string | null,
        }),
        ...(input.categoryId !== undefined && {
          categoryId: input.categoryId as string | null,
        }),
      },
    );

    if (!dashboard) {
      return NextResponse.json(
        { error: "Dashboard not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: dashboard });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON." },
        { status: 400 },
      );
    }

    if (
      error instanceof Error &&
      error.message === "CATEGORY_NOT_FOUND"
    ) {
      return NextResponse.json(
        { error: "Category not found." },
        { status: 404 },
      );
    }

    console.error("Error updating dashboard:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext,
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 },
      );
    }

    const { id } = await context.params;
    const deleted = await deleteDashboard(id, session.user.id);

    if (!deleted) {
      return NextResponse.json(
        { error: "Dashboard not found." },
        { status: 404 },
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting dashboard:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}
