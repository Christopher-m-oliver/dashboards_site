import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const categories = await prisma.category.count();

    return Response.json({
      status: "ok",
      database: "connected",
      categories,
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    return Response.json(
      {
        status: "error",
        database: "disconnected",
      },
      { status: 503 },
    );
  }
}