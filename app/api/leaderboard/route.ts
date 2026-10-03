import { auth } from "../../../auth";
import { prisma } from "../../../lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await auth();

    const currentUserId = String(
      (session?.user as { id?: string } | undefined)?.id || "",
    );

    const users = await prisma.user.findMany({
      orderBy: [
        {
          rep: "desc",
        },
        {
          createdAt: "asc",
        },
      ],
      take: 50,
      select: {
        id: true,
        username: true,
        displayName: true,
        rep: true,
        level: true,
      },
    });

    return Response.json(
      users.map((user, index) => ({
        ...user,
        rank: index + 1,
        isCurrentUser:
          currentUserId !== "" && user.id === currentUserId,
      })),
    );
  } catch (error) {
    console.error("GET /api/leaderboard failed:", error);

    return Response.json(
      { error: "Failed to load leaderboard" },
      { status: 500 },
    );
  }
}