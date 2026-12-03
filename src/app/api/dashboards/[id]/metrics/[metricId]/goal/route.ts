import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import {
  deleteMetricGoal,
  getMetricGoal,
  upsertMetricGoal,
  type UpsertGoalInput,
} from "@/services/goal.service";

type Params = {
  params: Promise<{
    id: string;
    metricId: string;
  }>;
};

const periods = ["TOTAL", "DAILY", "WEEKLY", "MONTHLY"];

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

    const { id, metricId } = await params;

    const goal = await getMetricGoal(
      id,
      metricId,
      session.user.id,
    );

    if (!goal) {
      return NextResponse.json(
        { error: "Goal, dashboard or metric not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: goal });
  } catch (error) {
    console.error("Error fetching metric goal:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}

export async function PUT(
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
    const allowedFields = ["targetValue", "period"];

    if (
      !("targetValue" in input) ||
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
      typeof input.targetValue !== "number" ||
      !Number.isFinite(input.targetValue) ||
      input.targetValue <= 0
    ) {
      return NextResponse.json(
        { error: "targetValue must be a positive number." },
        { status: 400 },
      );
    }

    if (
      input.period !== undefined &&
      !periods.includes(input.period as string)
    ) {
      return NextResponse.json(
        { error: "Invalid goal period." },
        { status: 400 },
      );
    }

    const goal = await upsertMetricGoal(
      id,
      metricId,
      {
        targetValue: input.targetValue,
        period: input.period as UpsertGoalInput["period"],
      },
      session.user.id,
    );

    if (!goal) {
      return NextResponse.json(
        { error: "Dashboard or metric not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: goal });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON." },
        { status: 400 },
      );
    }

    console.error("Error updating metric goal:", error);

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

    const { id, metricId } = await params;

    const deleted = await deleteMetricGoal(
      id,
      metricId,
      session.user.id,
    );

    if (!deleted) {
      return NextResponse.json(
        { error: "Goal not found." },
        { status: 404 },
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting metric goal:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}