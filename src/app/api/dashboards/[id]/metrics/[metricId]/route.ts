import { NextRequest, NextResponse } from "next/server";
import {
  deleteMetric,
  getMetricById,
  updateMetric,
  type UpdateMetricInput,
} from "@/services/metric.service";

type RouteContext = {
  params: Promise<{
    id: string;
    metricId: string;
  }>;
};

const valueTypes = [
  "NUMBER",
  "CURRENCY",
  "PERCENTAGE",
  "DURATION",
];

export async function GET(
  _request: NextRequest,
  context: RouteContext,
) {
  try {
    const { id, metricId } = await context.params;
    const metric = await getMetricById(id, metricId);

    if (!metric) {
      return NextResponse.json(
        { error: "Metric not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: metric });
  } catch (error) {
    console.error("Error fetching metric:", error);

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
    const { id, metricId } = await context.params;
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
    const allowedFields = ["name", "unit", "valueType"];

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
      "name" in input &&
      (typeof input.name !== "string" || !input.name.trim())
    ) {
      return NextResponse.json(
        { error: "Name must be a non-empty string." },
        { status: 400 },
      );
    }

    if (
      "unit" in input &&
      input.unit !== null &&
      typeof input.unit !== "string"
    ) {
      return NextResponse.json(
        { error: "Unit must be a string or null." },
        { status: 400 },
      );
    }

    if (
      "valueType" in input &&
      !valueTypes.includes(input.valueType as string)
    ) {
      return NextResponse.json(
        { error: "Invalid metric value type." },
        { status: 400 },
      );
    }

    const metric = await updateMetric(id, metricId, {
      ...(input.name !== undefined && {
        name: input.name as string,
      }),
      ...(input.unit !== undefined && {
        unit: input.unit as string | null,
      }),
      ...(input.valueType !== undefined && {
        valueType: input.valueType as UpdateMetricInput["valueType"],
      }),
    });

    if (!metric) {
      return NextResponse.json(
        { error: "Metric not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: metric });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON." },
        { status: 400 },
      );
    }

    console.error("Error updating metric:", error);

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
    const { id, metricId } = await context.params;
    const deleted = await deleteMetric(id, metricId);

    if (!deleted) {
      return NextResponse.json(
        { error: "Metric not found." },
        { status: 404 },
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting metric:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}
