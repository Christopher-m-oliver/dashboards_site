import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import {
  createMetric,
  getDashboardMetrics,
  type CreateMetricInput,
} from "@/services/metric.service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const valueTypes = [
  "NUMBER",
  "CURRENCY",
  "PERCENTAGE",
  "DURATION",
];

const aggregations = ["LATEST", "SUM"];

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
    const metrics = await getDashboardMetrics(id, session.user.id);

    if (!metrics) {
      return NextResponse.json(
        { error: "Dashboard not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: metrics });
  } catch (error) {
    console.error("Error fetching metrics:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}

export async function POST(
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
    const allowedFields = ["name", "unit", "valueType", "aggregation"];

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
      typeof input.name !== "string" ||
      !input.name.trim()
    ) {
      return NextResponse.json(
        { error: "Name must be a non-empty string." },
        { status: 400 },
      );
    }

    if (
      input.unit !== undefined &&
      input.unit !== null &&
      typeof input.unit !== "string"
    ) {
      return NextResponse.json(
        { error: "Unit must be a string or null." },
        { status: 400 },
      );
    }

    if (
      input.valueType !== undefined &&
      !valueTypes.includes(input.valueType as string)
    ) {
      return NextResponse.json(
        { error: "Invalid metric value type." },
        { status: 400 },
      );
    }

    if (
      input.aggregation !== undefined &&
      !aggregations.includes(input.aggregation as string)
    ) {
      return NextResponse.json(
        { error: "Invalid metric aggregation." },
        { status: 400 },
      );
    }

    const metric = await createMetric(
      id,
      {
        name: input.name,
        unit: input.unit as string | null | undefined,
        valueType: input.valueType as CreateMetricInput["valueType"],
        aggregation: input.aggregation as CreateMetricInput["aggregation"],
      },
      session.user.id,
    );

    if (!metric) {
      return NextResponse.json(
        { error: "Dashboard not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { data: metric },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON." },
        { status: 400 },
      );
    }

    console.error("Error creating metric:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}