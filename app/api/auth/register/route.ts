import bcrypt from "bcryptjs";
import { prisma } from "../../../../lib/prisma";
import {
  getClientIp,
  rateLimit,
} from "../../../../lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);

    const rl = rateLimit(
      `register:${ip}`,
      5,
      10 * 60 * 1000,
    );

    if (!rl.allowed) {
      return Response.json(
        {
          error:
            "Too many registration attempts. Try again later.",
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

    const username =
      typeof body.username === "string"
        ? body.username.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
      return Response.json(
        {
          error:
            "Username: 3-20 characters, only a-z, 0-9 and _",
        },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return Response.json(
        {
          error:
            "Password must be at least 8 characters",
        },
        { status: 400 },
      );
    }

    const existing = await prisma.user.findUnique({
      where: {
        username,
      },
    });

    if (existing?.passwordHash) {
      return Response.json(
        {
          error: "Username is already taken",
        },
        { status: 409 },
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = existing
      ? await prisma.user.update({
          where: {
            id: existing.id,
          },
          data: {
            passwordHash,
          },
        })
      : await prisma.user.create({
          data: {
            username,
            displayName: username,
            passwordHash,
            rep: 0,
            level: 1,
          },
        });

    return Response.json(
      {
        ok: true,
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Registration failed:", error);

    return Response.json(
      {
        error: "Registration failed",
      },
      { status: 500 },
    );
  }
}