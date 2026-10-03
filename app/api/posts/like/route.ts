import { auth } from "../../../../auth";
import { prisma } from "../../../../lib/prisma";
import { rateLimit } from "../../../../lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const session = await auth();

    const userId = String(
      (session?.user as { id?: string } | undefined)?.id || "",
    );

    if (!userId) {
      return Response.json(
        {
          error: "Authentication required",
        },
        { status: 401 },
      );
    }

    const rl = rateLimit(
      `like:${userId}`,
      60,
      60 * 1000,
    );

    if (!rl.allowed) {
      return Response.json(
        {
          error:
            "Too many likes. Try again in a moment.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rl.retryAfter),
          },
        },
      );
    }

    const body = await request.json();

    const postId =
      typeof body.postId === "string"
        ? body.postId.trim()
        : "";

    if (!postId) {
      return Response.json(
        {
          error: "postId is required",
        },
        { status: 400 },
      );
    }

    const post = await prisma.post.findUnique({
      where: {
        id: postId,
      },
      select: {
        id: true,
        authorId: true,
      },
    });

    if (!post) {
      return Response.json(
        {
          error: "Post not found",
        },
        { status: 404 },
      );
    }

    if (post.authorId === userId) {
      return Response.json(
        {
          error: "You cannot like your own post",
        },
        { status: 400 },
      );
    }

    const existing = await prisma.like.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    let liked = false;

    await prisma.$transaction(async (tx) => {
      if (existing) {
        await tx.like.delete({
          where: {
            id: existing.id,
          },
        });

        await tx.user.update({
          where: {
            id: post.authorId,
          },
          data: {
            rep: {
              decrement: 2,
            },
          },
        });
      } else {
        await tx.like.create({
          data: {
            userId,
            postId,
          },
        });

        await tx.user.update({
          where: {
            id: post.authorId,
          },
          data: {
            rep: {
              increment: 2,
            },
          },
        });

        liked = true;
      }
    });

    const likes = await prisma.like.count({
      where: {
        postId,
      },
    });

    return Response.json({
      ok: true,
      liked,
      likes,
    });
  } catch (error) {
    console.error("POST /api/posts/like failed:", error);

    return Response.json(
      {
        error: "Failed to update like",
      },
      { status: 500 },
    );
  }
}