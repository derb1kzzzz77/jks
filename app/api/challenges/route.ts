import { prisma } from "../../../lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  try {
    const challenges = await prisma.challenge.findMany({
      orderBy: [
        {
          status: "asc",
        },
        {
          createdAt: "desc",
        },
      ],
      include: {
        _count: {
          select: {
            participants: true,
            submissions: true,
          },
        },
      },
    });

    return Response.json(challenges);
  } catch (error) {
    console.error("GET /api/challenges failed:", error);

    return Response.json(
      { error: "Failed to load challenges" },
      { status: 500 },
    );
  }
}