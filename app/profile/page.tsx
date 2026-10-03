"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";

type Profile = {
  id: string;
  username: string;
  displayName: string | null;
  bio: string | null;
  rep: number;
  level: number;
  createdAt: string;
  posts: {
    id: string;
    title: string;
    content: string;
    createdAt: string;
    category: string;
  }[];
  _count: {
    posts: number;
    comments: number;
    likes: number;
    submissions: number;
  };
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/profile", {
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("AUTH_REQUIRED");
        }

        return response.json();
      })
      .then((data) => {
        setProfile(data);
      })
      .catch(() => {
        setProfile(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#08090a] text-[#f2f1ed]">
        <Navbar />
        <div className="mx-auto w-[min(920px,calc(100%-32px))] py-20 text-sm text-white/30">
          Loading profile...
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-[#08090a] text-[#f2f1ed]">
        <Navbar />

        <section className="mx-auto flex min-h-[70vh] w-[min(720px,calc(100%-32px))] items-center justify-center text-center">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-white/25">
              PROFILE
            </div>

            <h1 className="mt-5 text-4xl font-medium tracking-[-0.05em]">
              Your identity starts here.
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-white/35">
              Sign in to see your reputation, posts and activity.
            </p>

            <Link
              href="/login"
              className="mt-8 inline-flex rounded-full bg-[#f2f1ed] px-6 py-3 text-xs font-semibold text-black"
            >
              Sign in
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#08090a] text-[#f2f1ed]">
      <Navbar />

      <section className="mx-auto w-[min(920px,calc(100%-32px))] py-12 md:py-16">
        <div className="rounded-[28px] border border-white/10 bg-[#0f1112] p-7 md:p-10">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="flex items-center gap-5">
              <div className="grid h-20 w-20 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-2xl">
                {profile.username[0].toUpperCase()}
              </div>

              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-white/25">
                  Member
                </div>

                <h1 className="mt-2 text-3xl font-medium tracking-[-0.04em]">
                  @{profile.username}
                </h1>

                {profile.bio && (
                  <p className="mt-2 text-xs text-white/35">
                    {profile.bio}
                  </p>
                )}
              </div>
            </div>

            <div className="text-left md:text-right">
              <div className="text-[10px] uppercase tracking-[0.16em] text-white/25">
                Reputation
              </div>

              <div className="mt-2 text-3xl font-medium">
                {profile.rep.toLocaleString()}
              </div>

              <div className="mt-1 text-xs text-white/30">
                Level {profile.level}
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-3 md:grid-cols-4">
            {[
              ["REP", profile.rep.toLocaleString()],
              ["LEVEL", String(profile.level).padStart(2, "0")],
              ["POSTS", String(profile._count.posts)],
              ["COMMENTS", String(profile._count.comments)],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-2xl border border-white/10 bg-black/10 p-5"
              >
                <div className="text-[9px] uppercase tracking-[0.16em] text-white/25">
                  {label}
                </div>

                <div className="mt-3 text-2xl font-medium">
                  {value}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 border-t border-white/10 pt-8">
            <div className="text-[10px] uppercase tracking-[0.18em] text-white/25">
              Your posts
            </div>

            {profile.posts.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-white/10 p-10 text-center">
                <div className="text-sm text-white/40">
                  No posts yet.
                </div>

                <Link
                  href="/community"
                  className="mt-3 inline-flex text-xs text-white underline decoration-white/20 underline-offset-4"
                >
                  Publish your first one →
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {profile.posts.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-2xl border border-white/10 bg-black/10 p-5"
                  >
                    <div className="text-[9px] uppercase tracking-[0.14em] text-white/25">
                      {post.category}
                    </div>

                    <h2 className="mt-3 text-lg font-medium">
                      {post.title}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-xs leading-6 text-white/35">
                      {post.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}