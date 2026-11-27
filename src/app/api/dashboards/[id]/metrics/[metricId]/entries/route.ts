import { NextRequest, NextResponse } from "next/server";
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
  const { id, metricId } = await params;

  const entries = await getMetricEntries(id, metricId);

  if (!entries) {
    return NextResponse.json(
      { error: "Dashboard or metric not found" },
      { status: 404 },
    );
  }

  return NextResponse.json({ data: entries });
}

export async function POST(request: NextRequest, { params }: Params) {
  const { id, metricId } = await params;

  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (
    typeof body.value !== "number" ||
    !Number.isFinite(body.value)
  ) {
    return NextResponse.json(
      { error: "A valid numeric value is required" },
      { status: 400 },
    );
  }

  if (
    body.recordedAt !== undefined &&
    (typeof body.recordedAt !== "string" ||
      !Number.isFinite(Date.parse(body.recordedAt)))
  ) {
    return NextResponse.json(
      { error: "Invalid recordedAt date" },
      { status: 400 },
    );
  }

  if (
    body.source !== undefined &&
    typeof body.source !== "string"
  ) {
    return NextResponse.json(
      { error: "source must be a string" },
      { status: 400 },
    );
  }

  const entry = await createMetricEntry(id, metricId, {
    value: body.value,
    recordedAt: body.recordedAt,
    source: body.source,
  });

  if (!entry) {
    return NextResponse.json(
      { error: "Dashboard or metric not found" },
      { status: 404 },
    );
  }

  return NextResponse.json({ data: entry }, { status: 201 });
}
