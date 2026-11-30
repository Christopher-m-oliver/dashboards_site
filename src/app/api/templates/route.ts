import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { createDashboardFromTemplate } from "@/services/template.service";

export async function POST(request: NextRequest) {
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

    const { templateId } = body as Record<string, unknown>;

    if (typeof templateId !== "string" || !templateId.trim()) {
      return NextResponse.json(
        { error: "templateId is required." },
        { status: 400 },
      );
    }

    const dashboard = await createDashboardFromTemplate(
      templateId,
      session.user.id,
    );

    if (!dashboard) {
      return NextResponse.json(
        { error: "Template not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: dashboard }, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON." },
        { status: 400 },
      );
    }

    console.error("Error creating dashboard from template:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}