import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./dev.db",
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const nova = await prisma.user.upsert({
    where: { username: "nova" },
    update: {},
    create: {
      username: "nova",
      displayName: "Nova",
      bio: "Building things that deserve to exist.",
      rep: 4820,
      level: 18,
    },
  });

  const zero = await prisma.user.upsert({
    where: { username: "zero" },
    update: {},
    create: {
      username: "zero",
      displayName: "Zero",
      bio: "Make it useful. Then make it beautiful.",
      rep: 4210,
      level: 16,
    },
  });

  const mika = await prisma.user.upsert({
    where: { username: "mika" },
    update: {},
    create: {
      username: "mika",
      displayName: "Mika",
      bio: "Consistency beats attention.",
      rep: 3940,
      level: 15,
    },
  });

  await prisma.post.deleteMany();

  await prisma.post.createMany({
    data: [
      {
        title: "What should JKS actually become?",
        content:
          "I don't want another platform where people just scroll. The interesting part should be what members actually build here.",
        category: "DISCUSSION",
        authorId: nova.id,
      },
      {
        title: "First challenge idea",
        content:
          "Give everyone 72 hours to create something from one impossible constraint. Best submission wins the week.",
        category: "IDEAS",
        authorId: zero.id,
      },
      {
        title: "The community should reward consistency",
        content:
          "Not just the biggest creator. Someone who shows up every week should build reputation too.",
        category: "META",
        authorId: mika.id,
      },
    ],
  });

  const challenge = await prisma.challenge.upsert({
    where: { slug: "build-under-pressure-001" },
    update: {},
    create: {
      title: "Build under pressure.",
      slug: "build-under-pressure-001",
      description:
        "Create anything you want in 72 hours — a product, concept, visual, video, tool or idea — but it must solve a problem you personally care about.",
      status: "ACTIVE",
      prizeRep: 500,
    },
  });

  console.log("");
  console.log("JKS SEED COMPLETE");
  console.log(`Users: ${await prisma.user.count()}`);
  console.log(`Posts: ${await prisma.post.count()}`);
  console.log(`Challenges: ${await prisma.challenge.count()}`);
  console.log(`Active challenge: ${challenge.title}`);
  console.log("");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
