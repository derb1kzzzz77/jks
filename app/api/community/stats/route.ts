import { prisma } from "../../../../lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  try {
    const [members, posts, activeChallenges, submissions] =
      await Promise.all([
        prisma.user.count(),
        prisma.post.count(),
        prisma.challenge.count({
          where: {
            status: "ACTIVE",
          },
        }),
        prisma.submission.count(),
      ]);

    return Response.json({
      members,
      posts,
      activeChallenges,
      submissions,
    });
  } catch (error) {
    console.error("GET /api/community/stats failed:", error);

    return Response.json(
      { error: "Failed to load community stats" },
      { status: 500 },
    );
  }
}