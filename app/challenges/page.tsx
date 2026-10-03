"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";

type Challenge = {
  id: string;
  title: string;
  slug: string;
  description: string;
  status: string;
  prizeRep: number;
  startsAt: string | null;
  endsAt: string | null;
  _count: {
    participants: number;
    submissions: number;
  };
};

function countdown(dateString: string | null) {
  if (!dateString) return "OPEN";

  const diff = new Date(dateString).getTime() - Date.now();

  if (diff <= 0) return "ENDED";

  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;

  return days > 0
    ? `${days}d ${remainingHours}h`
    : `${Math.max(hours, 1)}h`;
}

export default function ChallengesPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState<string | null>(null);
  const [joined, setJoined] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedId, setSelectedId] = useState("");

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  async function loadChallenges() {
    try {
      const response = await fetch("/api/challenges", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to load challenges");
      }

      const data = await response.json();

      setChallenges(data);

      const active = data.find(
        (challenge: Challenge) => challenge.status === "ACTIVE",
      );

      if (active) {
        setSelectedId(active.id);
      }
    } catch (error) {
      console.error(error);
      setMessage("Could not load challenges.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadChallenges();
  }, []);

  const active = useMemo(
    () =>
      challenges.find(
        (challenge) =>
          challenge.id === selectedId &&
          challenge.status === "ACTIVE",
      ) ||
      challenges.find(
        (challenge) => challenge.status === "ACTIVE",
      ),
    [challenges, selectedId],
  );

  async function joinChallenge(challengeId: string) {
    if (joining) return;

    try {
      setJoining(challengeId);
      setMessage("");

      const response = await fetch("/api/challenges/join", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          challengeId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not join");
      }

      setJoined((current) => ({
        ...current,
        [challengeId]: true,
      }));

      setChallenges((current) =>
        current.map((challenge) =>
          challenge.id === challengeId
            ? {
                ...challenge,
                _count: {
                  ...challenge._count,
                  participants: challenge._count.participants + (
                    data.alreadyJoined ? 0 : 1
                  ),
                },
              }
            : challenge,
        ),
      );

      setMessage(
        data.alreadyJoined
          ? "You're already participating."
          : `Joined. +${data.repAwarded} REP.`,
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not join challenge.",
      );
    } finally {
      setJoining(null);
    }
  }

  async function submitChallenge(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!active || submitting || !title.trim() || !content.trim()) {
      return;
    }

    if (!joined[active.id]) {
      setMessage("Join the challenge before submitting.");
      return;
    }

    try {
      setSubmitting(true);
      setMessage("");

      const response = await fetch("/api/challenges/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          challengeId: active.id,
          title,
          content,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not submit");
      }

      setMessage(
        data.updatedExisting
          ? "Submission updated."
          : `Submission received. +${data.repAwarded} REP.`,
      );

      setTitle("");
      setContent("");

      setChallenges((current) =>
        current.map((challenge) =>
          challenge.id === active.id &&
          !data.updatedExisting
            ? {
                ...challenge,
                _count: {
                  ...challenge._count,
                  submissions:
                    challenge._count.submissions + 1,
                },
              }
            : challenge,
        ),
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not submit challenge.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#08090a] text-[#f2f1ed]">
      <Navbar />

      <section className="mx-auto w-[min(1120px,calc(100%-32px))] py-12 md:py-16">
        <div className="mb-12">
          <div className="mb-4 text-[10px] uppercase tracking-[0.2em] text-white/35">
            02 / CHALLENGES
          </div>

          <h1 className="max-w-4xl text-5xl font-medium tracking-[-0.055em] md:text-7xl">
            Don't just
            <br />
            <span className="text-white/35">watch.</span> Make.
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-7 text-white/45">
            Challenges give the community something to build toward.
            Everyone gets the same constraint. The best execution wins.
          </p>
        </div>

        {loading ? (
          <div className="rounded-[28px] border border-white/10 bg-[#0f1112] p-8 text-sm text-white/35">
            Loading challenge...
          </div>
        ) : !active ? (
          <div className="rounded-[28px] border border-white/10 bg-[#0f1112] p-8 text-sm text-white/35">
            No active challenge right now.
          </div>
        ) : (
          <>
            <div className="rounded-[28px] border border-white/10 bg-[#0f1112] p-6 md:p-10">
              <div className="flex flex-col justify-between gap-10 md:flex-row">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-white/35">
                    <span className="h-2 w-2 rounded-full bg-[#d8ff63] shadow-[0_0_16px_rgba(216,255,99,.4)]" />
                    Weekly challenge · 001
                  </div>

                  <h2 className="mt-6 text-4xl font-medium tracking-[-0.045em] md:text-6xl">
                    {active.title}
                  </h2>

                  <p className="mt-6 max-w-xl text-sm leading-7 text-white/45">
                    {active.description}
                  </p>

                  <div className="mt-8 flex flex-wrap gap-2">
                    <span className="rounded-full border border-white/10 px-3 py-2 text-[9px] tracking-[0.14em] text-white/35">
                      ACTIVE
                    </span>

                    <span className="rounded-full border border-white/10 px-3 py-2 text-[9px] tracking-[0.14em] text-white/35">
                      {active._count.participants} PARTICIPANTS
                    </span>

                    <span className="rounded-full border border-white/10 px-3 py-2 text-[9px] tracking-[0.14em] text-white/35">
                      {active._count.submissions} SUBMISSIONS
                    </span>
                  </div>
                </div>

                <div className="flex min-w-[220px] flex-col justify-between rounded-2xl border border-white/10 bg-black/20 p-5">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.16em] text-white/25">
                      Prize
                    </div>

                    <div className="mt-3 text-3xl font-medium">
                      {active.prizeRep} REP
                    </div>

                    <div className="mt-2 text-xs text-white/30">
                      + featured creator slot
                    </div>
                  </div>

                  <button
                    onClick={() => joinChallenge(active.id)}
                    disabled={joining === active.id}
                    className={`mt-8 rounded-full px-5 py-3 text-xs font-semibold transition ${
                      joined[active.id]
                        ? "border border-[#d8ff63]/30 bg-[#d8ff63]/10 text-[#d8ff63]"
                        : "bg-[#f2f1ed] text-black hover:opacity-85"
                    }`}
                  >
                    {joining === active.id
                      ? "Joining..."
                      : joined[active.id]
                        ? "You're participating ✓"
                        : "Join challenge"}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_330px]">
              <form
                onSubmit={submitChallenge}
                className="rounded-2xl border border-white/10 bg-[#101214] p-6"
              >
                <div className="text-[10px] uppercase tracking-[0.18em] text-white/25">
                  Your submission
                </div>

                <input
                  value={title}
                  onChange={(event) =>
                    setTitle(event.target.value)
                  }
                  placeholder="Submission title"
                  className="mt-5 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm outline-none placeholder:text-white/20 focus:border-white/25"
                />

                <textarea
                  value={content}
                  onChange={(event) =>
                    setContent(event.target.value)
                  }
                  placeholder="What did you build, and why?"
                  className="mt-3 min-h-40 w-full resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm leading-6 outline-none placeholder:text-white/20 focus:border-white/25"
                />

                {message && (
                  <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs text-white/50">
                    {message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    submitting ||
                    !title.trim() ||
                    !content.trim()
                  }
                  className="mt-4 rounded-full bg-[#f2f1ed] px-5 py-3 text-xs font-semibold text-black transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  {submitting
                    ? "Submitting..."
                    : "Submit work"}
                </button>
              </form>

              <div className="rounded-2xl border border-white/10 bg-[#101214] p-6">
                <div className="text-[10px] uppercase tracking-[0.18em] text-white/25">
                  Challenge stats
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-black/10 p-4">
                    <div className="text-[9px] uppercase tracking-[0.14em] text-white/25">
                      Participants
                    </div>
                    <div className="mt-2 text-2xl font-medium">
                      {active._count.participants}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/10 p-4">
                    <div className="text-[9px] uppercase tracking-[0.14em] text-white/25">
                      Submissions
                    </div>
                    <div className="mt-2 text-2xl font-medium">
                      {active._count.submissions}
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-white/10 bg-black/10 p-4">
                  <div className="text-[9px] uppercase tracking-[0.14em] text-white/25">
                    Time remaining
                  </div>

                  <div className="mt-2 text-2xl font-medium">
                    {countdown(active.endsAt)}
                  </div>

                  <div className="mt-2 text-xs leading-5 text-white/30">
                    The challenge will stay open until an end time
                    is configured.
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {challenges.map((challenge) => (
            <button
              key={challenge.id}
              type="button"
              onClick={() => setSelectedId(challenge.id)}
              className={`rounded-2xl border p-5 text-left transition ${
                challenge.id === active?.id
                  ? "border-white/20 bg-white/[0.04]"
                  : "border-white/10 bg-[#0d0f10] hover:border-white/20"
              }`}
            >
              <div className="text-[10px] tracking-[0.16em] text-white/25">
                {challenge.status}
              </div>

              <h3 className="mt-12 text-lg font-medium">
                {challenge.title}
              </h3>

              <div className="mt-3 text-xs text-white/30">
                {challenge._count.submissions} submissions
              </div>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}