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
      `challenge-join:${userId}`,
      10,
      60 * 1000,
    );

    if (!rl.allowed) {
      return Response.json(
        {
          error:
            "Too many requests. Try again later.",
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

    if (!challengeId) {
      return Response.json(
        {
          error: "challengeId is required",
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

    const existing =
      await prisma.challengeParticipant.findUnique({
        where: {
          userId_challengeId: {
            userId,
            challengeId,
          },
        },
      });

    if (existing) {
      return Response.json({
        ok: true,
        joined: true,
        alreadyJoined: true,
      });
    }

    await prisma.$transaction(async (tx) => {
      await tx.challengeParticipant.create({
        data: {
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
            increment: 5,
          },
        },
      });
    });

    return Response.json({
      ok: true,
      joined: true,
      alreadyJoined: false,
      repAwarded: 5,
    });
  } catch (error) {
    console.error(
      "POST /api/challenges/join failed:",
      error,
    );

    return Response.json(
      {
        error: "Failed to join challenge",
      },
      { status: 500 },
    );
  }
}