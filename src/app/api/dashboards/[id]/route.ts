
import { getDashboardById } from "@/services/dashboard.service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: Request,
  { params }: RouteContext,
) {
  try {
    const { id } = await params;

    const dashboard = await getDashboardById(id);

    if (!dashboard) {
      return Response.json(
        { error: "Dashboard not found." },
        { status: 404 },
      );
    }

    return Response.json({
      data: dashboard,
    });
  } catch (error) {
    console.error("Failed to fetch dashboard:", error);

    return Response.json(
      { error: "Failed to fetch dashboard." },
      { status: 500 },
    );
  }
}
