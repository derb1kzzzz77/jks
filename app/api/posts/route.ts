import { auth } from "../../../auth";
import { prisma } from "../../../lib/prisma";
import { rateLimit } from "../../../lib/rate-limit";

export const runtime = "nodejs";

async function getAuthenticatedUser() {
  const session = await auth();

  const userId = String(
    (session?.user as { id?: string } | undefined)?.id || "",
  );

  if (!userId) {
    return null;
  }

  return prisma.user.findUnique({
    where: {
      id: userId,
    },
  });
}

export async function GET() {
  try {
    const currentUser = await getAuthenticatedUser();

    const posts = await prisma.post.findMany({
      orderBy: {
        createdAt: "desc",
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
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
        likes: currentUser
          ? {
              where: {
                userId: currentUser.id,
              },
              select: {
                id: true,
              },
            }
          : undefined,
      },
    });

    return Response.json(
      posts.map((post) => {
        const { likes, ...rest } = post;

        return {
          ...rest,
          likedByYou: currentUser
            ? likes.length > 0
            : false,
        };
      }),
    );
  } catch (error) {
    console.error("GET /api/posts failed:", error);

    return Response.json(
      {
        error: "Failed to load posts",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const author = await getAuthenticatedUser();

    if (!author) {
      return Response.json(
        {
          error: "Authentication required",
        },
        { status: 401 },
      );
    }

    const rl = rateLimit(
      `post:${author.id}`,
      20,
      60 * 1000,
    );

    if (!rl.allowed) {
      return Response.json(
        {
          error:
            "Posting too fast. Try again in a moment.",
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

    const content =
      typeof body.content === "string"
        ? body.content.trim()
        : "";

    if (!content) {
      return Response.json(
        {
          error: "Content is required",
        },
        { status: 400 },
      );
    }

    const post = await prisma.post.create({
      data: {
        title:
          typeof body.title === "string" &&
          body.title.trim()
            ? body.title.trim()
            : "New community post",
        content,
        category:
          typeof body.category === "string" &&
          body.category.trim()
            ? body.category.trim().toUpperCase()
            : "NEW",
        authorId: author.id,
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
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    });

    await prisma.user.update({
      where: {
        id: author.id,
      },
      data: {
        rep: {
          increment: 10,
        },
      },
    });

    return Response.json(
      {
        ...post,
        likedByYou: false,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/posts failed:", error);

    return Response.json(
      {
        error: "Failed to create post",
      },
      { status: 500 },
    );
  }
}