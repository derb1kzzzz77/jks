"use client";

import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";

type Member = {
  id: string;
  username: string;
  displayName: string | null;
  rep: number;
  level: number;
  rank: number;
  isCurrentUser: boolean;
};

export default function LeaderboardPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leaderboard", {
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Failed to load leaderboard");
        }

        return response.json();
      })
      .then((data) => {
        setMembers(data);
      })
      .catch((error) => {
        console.error(error);
        setMembers([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <main className="min-h-screen bg-[#08090a] text-[#f2f1ed]">
      <Navbar />

      <section className="mx-auto w-[min(1000px,calc(100%-32px))] py-12 md:py-16">
        <div>
          <div className="mb-4 text-[10px] uppercase tracking-[0.2em] text-white/35">
            03 / LEADERBOARD
          </div>

          <h1 className="text-5xl font-medium tracking-[-0.055em] md:text-7xl">
            Reputation
            <br />
            <span className="text-white/35">over attention.</span>
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-7 text-white/45">
            REP represents contribution to the community. It isn't bought.
            It's earned by showing up and building.
          </p>
        </div>

        <div className="mt-12 overflow-hidden rounded-2xl border border-white/10 bg-[#0d0f10]">
          <div className="grid grid-cols-[70px_1fr_120px_100px] gap-4 border-b border-white/10 px-5 py-4 text-[9px] uppercase tracking-[0.14em] text-white/25">
            <span>#</span>
            <span>Member</span>
            <span>REP</span>
            <span>Level</span>
          </div>

          {loading ? (
            <div className="p-8 text-sm text-white/35">
              Loading leaderboard...
            </div>
          ) : members.length === 0 ? (
            <div className="p-8 text-sm text-white/35">
              No leaderboard data.
            </div>
          ) : (
            members.map((member) => (
              <div
                key={member.id}
                className={`grid grid-cols-[70px_1fr_120px_100px] items-center gap-4 border-b border-white/[0.06] px-5 py-5 text-sm last:border-b-0 ${
                  member.isCurrentUser
                    ? "bg-[#d8ff63]/[0.06]"
                    : ""
                }`}
              >
                <span
                  className={`text-xs ${
                    member.isCurrentUser
                      ? "text-[#d8ff63]"
                      : "text-white/25"
                  }`}
                >
                  {String(member.rank).padStart(2, "0")}
                </span>

                <div className="flex items-center gap-3">
                  <div
                    className={`grid h-9 w-9 place-items-center rounded-full border text-[10px] ${
                      member.isCurrentUser
                        ? "border-[#d8ff63]/30 bg-[#d8ff63]/10 text-[#d8ff63]"
                        : "border-white/10 bg-white/[0.04]"
                    }`}
                  >
                    {(member.displayName ||
                      member.username ||
                      "?")[0].toUpperCase()}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">
                        @{member.username}
                      </span>

                      {member.isCurrentUser && (
                        <span className="rounded-full border border-[#d8ff63]/20 px-2 py-1 text-[8px] uppercase tracking-wider text-[#d8ff63]">
                          you
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <span
                  className={`font-medium ${
                    member.isCurrentUser
                      ? "text-[#d8ff63]"
                      : ""
                  }`}
                >
                  {member.rep.toLocaleString()}
                </span>

                <span className="text-white/45">
                  {member.level}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}