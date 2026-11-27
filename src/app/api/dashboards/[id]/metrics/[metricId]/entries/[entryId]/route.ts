import { NextRequest, NextResponse } from "next/server";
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

export async function GET(_request: NextRequest, { params }: Params) {
  const { id, metricId, entryId } = await params;

  const entry = await getMetricEntryById(id, metricId, entryId);

  if (!entry) {
    return NextResponse.json(
      { error: "Metric entry not found" },
      { status: 404 },
    );
  }

  return NextResponse.json({ data: entry });
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id, metricId, entryId } = await params;

  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const allowedFields = ["value", "recordedAt", "source"];
  const invalidFields = Object.keys(body).filter(
    (key) => !allowedFields.includes(key),
  );

  if (invalidFields.length > 0 || Object.keys(body).length === 0) {
    return NextResponse.json(
      { error: "Invalid or empty fields" },
      { status: 400 },
    );
  }

  if (
    body.value !== undefined &&
    (typeof body.value !== "number" || !Number.isFinite(body.value))
  ) {
    return NextResponse.json(
      { error: "value must be a finite number" },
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

  if (body.source !== undefined && typeof body.source !== "string") {
    return NextResponse.json(
      { error: "source must be a string" },
      { status: 400 },
    );
  }

  const entry = await updateMetricEntry(id, metricId, entryId, {
    value: body.value,
    recordedAt: body.recordedAt,
    source: body.source,
  });

  if (!entry) {
    return NextResponse.json(
      { error: "Metric entry not found" },
      { status: 404 },
    );
  }

  return NextResponse.json({ data: entry });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id, metricId, entryId } = await params;

  const deleted = await deleteMetricEntry(id, metricId, entryId);

  if (!deleted) {
    return NextResponse.json(
      { error: "Metric entry not found" },
      { status: 404 },
    );
  }

  return new NextResponse(null, { status: 204 });
}