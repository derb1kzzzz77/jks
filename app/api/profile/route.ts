import { auth } from "../../../auth";
import { prisma } from "../../../lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth();

  const userId = String(
    (session?.user as { id?: string } | undefined)?.id || "",
  );

  if (!userId) {
    return Response.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      username: true,
      displayName: true,
      bio: true,
      rep: true,
      level: true,
      createdAt: true,
      posts: {
        orderBy: {
          createdAt: "desc",
        },
        take: 10,
        select: {
          id: true,
          title: true,
          content: true,
          createdAt: true,
          category: true,
        },
      },
      _count: {
        select: {
          posts: true,
          comments: true,
          likes: true,
          submissions: true,
        },
      },
    },
  });

  if (!user) {
    return Response.json(
      { error: "User not found" },
      { status: 404 },
    );
  }

  return Response.json(user);
}