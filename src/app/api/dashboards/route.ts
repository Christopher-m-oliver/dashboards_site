
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import {
  createDashboard,
  getUserDashboards,
} from "@/services/dashboard.service";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return Response.json(
        { error: "Unauthorized." },
        { status: 401 },
      );
    }

    const dashboards = await getUserDashboards(session.user.id);

    return Response.json({
      data: dashboards,
    });
  } catch (error) {
    console.error("Failed to fetch dashboards:", error);

    return Response.json(
      { error: "Failed to fetch dashboards." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return Response.json(
        { error: "Unauthorized." },
        { status: 401 },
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

    const { title, description, categoryId } = body as Record<
      string,
      unknown
    >;

    if (typeof title !== "string" || !title.trim()) {
      return Response.json(
        { error: "Title is required." },
        { status: 400 },
      );
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return Response.json(
        { error: "Invalid description." },
        { status: 400 },
      );
    }

    if (
      categoryId !== undefined &&
      categoryId !== null &&
      typeof categoryId !== "string"
    ) {
      return Response.json(
        { error: "Invalid categoryId." },
        { status: 400 },
      );
    }

    const dashboard = await createDashboard(
      {
        title: title.trim(),
        description: description as string | null | undefined,
        categoryId: categoryId as string | null | undefined,
      },
      session.user.id,
    );

    return Response.json(
      { data: dashboard },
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
      error.message === "CATEGORY_NOT_FOUND"
    ) {
      return Response.json(
        { error: "Category not found." },
        { status: 404 },
      );
    }

    console.error("Failed to create dashboard:", error);

    return Response.json(
      { error: "Failed to create dashboard." },
      { status: 500 },
    );
  }
}
