import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "../../auth";
import { prisma } from "../../lib/prisma";

export default async function WelcomePage() {
  const session = await auth();

  const userId = String(
    (session?.user as { id?: string } | undefined)?.id || "",
  );

  if (!userId) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      username: true,
      rep: true,
      level: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-[#08090a] text-[#f2f1ed]">
      <div className="mx-auto flex min-h-screen w-[min(1100px,calc(100%-28px))] items-center py-12 md:w-[min(1100px,calc(100%-48px))]">
        <div className="w-full">
          <div className="mb-10 flex items-center justify-between">
            <Link
              href="/"
              className="flex items-center gap-3 text-sm font-semibold tracking-[0.15em]"
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/15 text-xs tracking-normal">
                J
              </span>
              JKS
            </Link>

            <div className="text-xs text-white/30">
              Early member · @{user.username}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]">
            <section className="rounded-[28px] border border-white/10 bg-[#101214] p-7 md:p-10">
              <div className="text-[10px] uppercase tracking-[0.2em] text-white/30">
                WELCOME TO JKS
              </div>

              <h1 className="mt-6 max-w-3xl text-5xl font-medium tracking-[-0.06em] md:text-7xl">
                You&apos;re in.
                <br />
                <span className="text-white/35">
                  Now make something.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-sm leading-7 text-white/45">
                JKS is built around participation. Don&apos;t wait for the
                platform to become interesting. You are part of what makes it
                interesting.
              </p>

              <div className="mt-10 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-black/10 p-5">
                  <div className="text-[9px] uppercase tracking-[0.16em] text-white/25">
                    STEP 01
                  </div>
                  <div className="mt-8 text-lg font-medium">
                    Meet the community
                  </div>
                  <p className="mt-2 text-xs leading-5 text-white/30">
                    Read what people are building and join the conversation.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/10 p-5">
                  <div className="text-[9px] uppercase tracking-[0.16em] text-white/25">
                    STEP 02
                  </div>
                  <div className="mt-8 text-lg font-medium">
                    Build your REP
                  </div>
                  <p className="mt-2 text-xs leading-5 text-white/30">
                    Create, comment and participate. Contribution is visible.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/10 p-5">
                  <div className="text-[9px] uppercase tracking-[0.16em] text-white/25">
                    STEP 03
                  </div>
                  <div className="mt-8 text-lg font-medium">
                    Enter a challenge
                  </div>
                  <p className="mt-2 text-xs leading-5 text-white/30">
                    Take an idea and turn it into something real.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/community"
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#f2f1ed] px-6 text-xs font-semibold !text-black transition hover:opacity-85 whitespace-nowrap"
                >
                  Enter community →
                </Link>

                <Link
                  href="/challenges"
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/15 px-6 text-xs font-medium text-white/75 transition hover:border-white/30 hover:text-white"
                >
                  View first challenge
                </Link>
              </div>
            </section>

            <aside className="rounded-[28px] border border-white/10 bg-[#0d0f10] p-7 md:p-8">
              <div className="text-[10px] uppercase tracking-[0.18em] text-white/25">
                YOUR START
              </div>

              <div className="mt-8">
                <div className="text-xs text-white/30">
                  Username
                </div>
                <div className="mt-2 text-2xl font-medium">
                  @{user.username}
                </div>
              </div>

              <div className="mt-7 border-t border-white/10 pt-7">
                <div className="text-xs text-white/30">
                  Reputation
                </div>
                <div className="mt-2 text-3xl font-medium">
                  {user.rep.toLocaleString()}
                </div>
              </div>

              <div className="mt-7 border-t border-white/10 pt-7">
                <div className="text-xs text-white/30">
                  Level
                </div>
                <div className="mt-2 text-3xl font-medium">
                  {String(user.level).padStart(2, "0")}
                </div>
              </div>

              <div className="mt-8 rounded-2xl border border-[#d8ff63]/15 bg-[#d8ff63]/[0.04] p-5">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] text-[#d8ff63]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#d8ff63]" />
                  Early access
                </div>

                <p className="mt-3 text-xs leading-6 text-white/35">
                  You are one of the first members. Help shape what JKS
                  becomes.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </main>
  );
}