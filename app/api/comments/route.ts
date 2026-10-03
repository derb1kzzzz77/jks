import { auth } from "../../../auth";
import { prisma } from "../../../lib/prisma";
import { rateLimit } from "../../../lib/rate-limit";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const postId =
      url.searchParams.get("postId")?.trim() || "";

    if (!postId) {
      return Response.json(
        {
          error: "postId is required",
        },
        { status: 400 },
      );
    }

    const comments = await prisma.comment.findMany({
      where: {
        postId,
      },
      orderBy: {
        createdAt: "asc",
      },
      include: {
        author: {
          select: {
            username: true,
            displayName: true,
            rep: true,
            level: true,
          },
        },
      },
    });

    return Response.json(comments);
  } catch (error) {
    console.error("GET /api/comments failed:", error);

    return Response.json(
      {
        error: "Failed to load comments",
      },
      { status: 500 },
    );
  }
}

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
      `comment:${userId}`,
      30,
      60 * 1000,
    );

    if (!rl.allowed) {
      return Response.json(
        {
          error:
            "Commenting too fast. Try again in a moment.",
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

    const content =
      typeof body.content === "string"
        ? body.content.trim()
        : "";

    if (!postId || !content) {
      return Response.json(
        {
          error: "Post and comment are required",
        },
        { status: 400 },
      );
    }

    if (content.length > 1000) {
      return Response.json(
        {
          error: "Comment is too long",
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

    const comment = await prisma.$transaction(async (tx) => {
      const created = await tx.comment.create({
        data: {
          content,
          authorId: userId,
          postId,
        },
        include: {
          author: {
            select: {
              username: true,
              displayName: true,
              rep: true,
              level: true,
            },
          },
        },
      });

      await tx.user.update({
        where: {
          id: userId,
        },
        data: {
          rep: {
            increment: 3,
          },
        },
      });

      return created;
    });

    return Response.json(
      {
        ...comment,
        repAwarded: 3,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/comments failed:", error);

    return Response.json(
      {
        error: "Failed to create comment",
      },
      { status: 500 },
    );
  }
}