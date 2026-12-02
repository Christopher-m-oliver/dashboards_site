
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { isValidEntryDateString } from "@/lib/entry-date";
import {
  deleteMetricEntry,
  getMetricEntryById,
  updateMetricEntry,
} from "@/services/metric-entry.service";

type Params = {
  params: Promise<{
    id: string;
    metricId: string;
    entryId: string;
  }>;
};

export async function GET(
  _request: NextRequest,
  { params }: Params,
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

    const { id, metricId, entryId } = await params;

    const entry = await getMetricEntryById(
      id,
      metricId,
      entryId,
      session.user.id,
    );

    if (!entry) {
      return NextResponse.json(
        { error: "Metric entry not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: entry });
  } catch (error) {
    console.error("Error fetching metric entry:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: Params,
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

    const { id, metricId, entryId } = await params;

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
        { error: "Invalid or empty fields." },
        { status: 400 },
      );
    }

    if (
      input.value !== undefined &&
      (typeof input.value !== "number" ||
        !Number.isFinite(input.value))
    ) {
      return NextResponse.json(
        { error: "Value must be a finite number." },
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

    const entry = await updateMetricEntry(
      id,
      metricId,
      entryId,
      {
        ...(input.value !== undefined && {
          value: input.value as number,
        }),
        ...(input.recordedAt !== undefined && {
          recordedAt: input.recordedAt as string,
        }),
        ...(input.source !== undefined && {
          source: input.source as string,
        }),
      },
      session.user.id,
    );

    if (!entry) {
      return NextResponse.json(
        { error: "Metric entry not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: entry });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON." },
        { status: 400 },
      );
    }

    console.error("Error updating metric entry:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: Params,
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

    const { id, metricId, entryId } = await params;

    const deleted = await deleteMetricEntry(
      id,
      metricId,
      entryId,
      session.user.id,
    );

    if (!deleted) {
      return NextResponse.json(
        { error: "Metric entry not found." },
        { status: 404 },
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting metric entry:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}
