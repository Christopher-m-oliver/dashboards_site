
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { isValidEntryDateString } from "@/lib/entry-date";
import {
  createMetricEntry,
  getMetricEntries,
} from "@/services/metric-entry.service";

type Params = {
  params: Promise<{
    id: string;
    metricId: string;
  }>;
};

export async function GET(_request: NextRequest, { params }: Params) {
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

    const { id, metricId } = await params;

    const entries = await getMetricEntries(
      id,
      metricId,
      session.user.id,
    );

    if (!entries) {
      return NextResponse.json(
        { error: "Dashboard or metric not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: entries });
  } catch (error) {
    console.error("Error fetching metric entries:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest, { params }: Params) {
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

    const { id, metricId } = await params;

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
    const allowedFields = ["value", "recordedAt", "source"];

    if (
      Object.keys(input).length === 0 ||
      Object.keys(input).some(
        (key) => !allowedFields.includes(key),
      )
    ) {
      return NextResponse.json(
        { error: "Invalid fields." },
        { status: 400 },
      );
    }

    if (
      typeof input.value !== "number" ||
      !Number.isFinite(input.value)
    ) {
      return NextResponse.json(
        { error: "A valid numeric value is required." },
        { status: 400 },
      );
    }

    if (
      input.recordedAt !== undefined &&
      (typeof input.recordedAt !== "string" ||
        !isValidEntryDateString(input.recordedAt))
    ) {
      return NextResponse.json(
        { error: "Invalid recordedAt date." },
        { status: 400 },
      );
    }

    if (
      input.source !== undefined &&
      typeof input.source !== "string"
    ) {
      return NextResponse.json(
        { error: "Source must be a string." },
        { status: 400 },
      );
    }

    const entry = await createMetricEntry(
      id,
      metricId,
      {
        value: input.value,
        recordedAt: input.recordedAt as string | undefined,
        source: input.source as string | undefined,
      },
      session.user.id,
    );

    if (!entry) {
      return NextResponse.json(
        { error: "Dashboard or metric not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: entry }, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON." },
        { status: 400 },
      );
    }

    console.error("Error creating metric entry:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}
