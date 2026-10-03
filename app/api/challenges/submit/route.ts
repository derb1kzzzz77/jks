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
      `challenge-submit:${userId}`,
      10,
      60 * 1000,
    );

    if (!rl.allowed) {
      return Response.json(
        {
          error:
            "Too many submissions. Try again later.",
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

    const challengeId =
      typeof body.challengeId === "string"
        ? body.challengeId.trim()
        : "";

    const title =
      typeof body.title === "string"
        ? body.title.trim()
        : "";

    const content =
      typeof body.content === "string"
        ? body.content.trim()
        : "";

    if (!challengeId || !title || !content) {
      return Response.json(
        {
          error:
            "Challenge, title and submission are required",
        },
        { status: 400 },
      );
    }

    const challenge = await prisma.challenge.findUnique({
      where: {
        id: challengeId,
      },
    });

    if (!challenge) {
      return Response.json(
        {
          error: "Challenge not found",
        },
        { status: 404 },
      );
    }

    if (challenge.status !== "ACTIVE") {
      return Response.json(
        {
          error: "This challenge is not active",
        },
        { status: 400 },
      );
    }

    const participation =
      await prisma.challengeParticipant.findUnique({
        where: {
          userId_challengeId: {
            userId,
            challengeId,
          },
        },
      });

    if (!participation) {
      return Response.json(
        {
          error:
            "Join the challenge before submitting",
        },
        { status: 400 },
      );
    }

    const existing = await prisma.submission.findFirst({
      where: {
        userId,
        challengeId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (existing) {
      const updated = await prisma.submission.update({
        where: {
          id: existing.id,
        },
        data: {
          title,
          content,
          status: "SUBMITTED",
        },
      });

      return Response.json({
        ok: true,
        submission: updated,
        repAwarded: 0,
        updatedExisting: true,
      });
    }

    const submission = await prisma.$transaction(
      async (tx) => {
        const created = await tx.submission.create({
          data: {
            title,
            content,
            status: "SUBMITTED",
            userId,
            challengeId,
          },
        });

        await tx.user.update({
          where: {
            id: userId,
          },
          data: {
            rep: {
              increment: 25,
            },
          },
        });

        return created;
      },
    );

    return Response.json(
      {
        ok: true,
        submission,
        repAwarded: 25,
        updatedExisting: false,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(
      "POST /api/challenges/submit failed:",
      error,
    );

    return Response.json(
      {
        error: "Failed to submit challenge",
      },
      { status: 500 },
    );
  }
}