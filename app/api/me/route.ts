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
      { authenticated: false },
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
      avatar: true,
      rep: true,
      level: true,
      createdAt: true,
    },
  });

  if (!user) {
    return Response.json(
      { authenticated: false },
      { status: 401 },
    );
  }

  return Response.json({
    authenticated: true,
    user,
  });
}