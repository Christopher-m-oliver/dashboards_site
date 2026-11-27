import { NextRequest, NextResponse } from "next/server";
import {
  deleteMetricGoal,
  getMetricGoal,
  upsertMetricGoal,
} from "@/services/goal.service";

type Params = {
  params: Promise<{
    id: string;
    metricId: string;
  }>;
};

export async function GET(_request: NextRequest, { params }: Params) {
  const { id, metricId } = await params;

  const goal = await getMetricGoal(id, metricId);

  if (!goal) {
    return NextResponse.json(
      { error: "Goal, dashboard or metric not found" },
      { status: 404 },
    );
  }

  return NextResponse.json({ data: goal });
}

export async function PUT(request: NextRequest, { params }: Params) {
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
    typeof body.targetValue !== "number" ||
    !Number.isFinite(body.targetValue)
  ) {
    return NextResponse.json(
      { error: "targetValue must be a finite number" },
      { status: 400 },
    );
  }

  const goal = await upsertMetricGoal(id, metricId, {
    targetValue: body.targetValue,
  });

  if (!goal) {
    return NextResponse.json(
      { error: "Dashboard or metric not found" },
      { status: 404 },
    );
  }

  return NextResponse.json({ data: goal });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id, metricId } = await params;

  const deleted = await deleteMetricGoal(id, metricId);

  if (!deleted) {
    return NextResponse.json(
      { error: "Goal not found" },
      { status: 404 },
    );
  }

  return new NextResponse(null, { status: 204 });
}
