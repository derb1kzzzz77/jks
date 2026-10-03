"use client";

import { FormEvent, useEffect, useState } from "react";
import Navbar from "../components/Navbar";

type Post = {
  id: string;
  title: string;
  content: string;
  category: string;
  createdAt: string;
  likedByYou: boolean;
  author: {
    username: string;
    displayName: string | null;
    rep: number;
    level: number;
  };
  _count: {
    likes: number;
    comments: number;
  };
};

type Comment = {
  id: string;
  content: string;
  createdAt: string;
  author: {
    username: string;
    displayName: string | null;
    rep: number;
    level: number;
  };
};

type Stats = {
  members: number;
  posts: number;
  activeChallenges: number;
  submissions: number;
};

function timeAgo(dateString: string) {
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);

  return `${days}d ago`;
}

export default function CommunityPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [liking, setLiking] = useState<string | null>(null);
  const [commenting, setCommenting] = useState<string | null>(null);
  const [openComments, setOpenComments] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [stats, setStats] = useState<Stats>({
    members: 0,
    posts: 0,
    activeChallenges: 0,
    submissions: 0,
  });
  const [error, setError] = useState("");

  async function loadPosts() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/posts", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to load posts");
      }

      setPosts(await response.json());
    } catch (err) {
      console.error(err);
      setError("Could not load community posts.");
    } finally {
      setLoading(false);
    }
  }

  async function loadStats() {
    try {
      const response = await fetch("/api/community/stats", {
        cache: "no-store",
      });

      if (!response.ok) {
        return;
      }

      setStats(await response.json());
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadPosts();
    loadStats();
  }, []);

  async function publishPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const content = draft.trim();

    if (!content || publishing) return;

    try {
      setPublishing(true);
      setError("");

      const response = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content,
          title: "New community post",
          category: "NEW",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to publish");
      }

      setPosts((current) => [data, ...current]);
      setDraft("");
      setStats((current) => ({
        ...current,
        posts: current.posts + 1,
      }));
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not publish the post.",
      );
    } finally {
      setPublishing(false);
    }
  }

  async function toggleLike(postId: string) {
    if (liking) return;

    try {
      setLiking(postId);

      const response = await fetch("/api/posts/like", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          postId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to like");
      }

      setPosts((current) =>
        current.map((post) =>
          post.id === postId
            ? {
                ...post,
                likedByYou: data.liked,
                _count: {
                  ...post._count,
                  likes: data.likes,
                },
              }
            : post,
        ),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update like.",
      );
    } finally {
      setLiking(null);
    }
  }

  async function toggleComments(postId: string) {
    if (openComments === postId) {
      setOpenComments(null);
      return;
    }

    setOpenComments(postId);

    if (comments[postId]) return;

    try {
      const response = await fetch(
        `/api/comments?postId=${encodeURIComponent(postId)}`,
        {
          cache: "no-store",
        },
      );

      if (!response.ok) {
        throw new Error("Failed to load comments");
      }

      const data = await response.json();

      setComments((current) => ({
        ...current,
        [postId]: data,
      }));
    } catch (err) {
      console.error(err);
      setError("Could not load comments.");
    }
  }

  async function publishComment(postId: string) {
    const content = (commentDrafts[postId] || "").trim();

    if (!content || commenting) return;

    try {
      setCommenting(postId);

      const response = await fetch("/api/comments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          postId,
          content,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to comment");
      }

      setComments((current) => ({
        ...current,
        [postId]: [...(current[postId] || []), data],
      }));

      setPosts((current) =>
        current.map((post) =>
          post.id === postId
            ? {
                ...post,
                _count: {
                  ...post._count,
                  comments: post._count.comments + 1,
                },
              }
            : post,
        ),
      );

      setCommentDrafts((current) => ({
        ...current,
        [postId]: "",
      }));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not publish comment.",
      );
    } finally {
      setCommenting(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#08090a] text-[#f2f1ed]">
      <Navbar />

      <section className="mx-auto w-[min(1120px,calc(100%-32px))] py-12 md:py-16">
        <div className="mb-12">
          <div className="mb-4 text-[10px] uppercase tracking-[0.2em] text-white/35">
            01 / COMMUNITY
          </div>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h1 className="max-w-3xl text-5xl font-medium tracking-[-0.055em] md:text-7xl">
                The people
                <br />
                <span className="text-white/35">make the place.</span>
              </h1>

              <p className="mt-6 max-w-xl text-sm leading-7 text-white/45">
                Ideas, experiments, challenges and conversations from the
                people building JKS together.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 text-xs text-white/35 sm:grid-cols-4">
              <div>
                <div className="text-lg text-white">
                  {stats.members}
                </div>
                members
              </div>

              <div>
                <div className="text-lg text-white">
                  {stats.posts}
                </div>
                posts
              </div>

              <div>
                <div className="text-lg text-white">
                  {stats.activeChallenges}
                </div>
                active
              </div>

              <div>
                <div className="text-lg text-white">
                  {stats.submissions}
                </div>
                entries
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_310px]">
          <div className="space-y-4">
            <form
              onSubmit={publishPost}
              className="rounded-2xl border border-white/10 bg-[#101214] p-5"
            >
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="What are you building?"
                className="min-h-24 w-full resize-none bg-transparent text-sm text-white outline-none placeholder:text-white/25"
              />

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-[10px] uppercase tracking-[0.16em] text-white/25">
                  PUBLIC POST · +10 REP
                </span>

                <button
                  type="submit"
                  disabled={publishing || !draft.trim()}
                  className="rounded-full bg-[#f2f1ed] px-5 py-2.5 text-xs font-semibold text-black transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  {publishing ? "Publishing..." : "Publish"}
                </button>
              </div>
            </form>

            {error && (
              <div className="rounded-2xl border border-red-400/20 bg-red-400/5 px-5 py-4 text-xs text-red-200">
                {error}
              </div>
            )}

            {loading ? (
              <div className="rounded-2xl border border-white/10 bg-[#0d0f10] p-8 text-sm text-white/35">
                Loading community...
              </div>
            ) : posts.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#0d0f10] p-8 text-sm text-white/35">
                No posts yet. Be the first.
              </div>
            ) : (
              posts.map((post) => {
                const postComments = comments[post.id] || [];
                const isCommentsOpen =
                  openComments === post.id;

                return (
                  <article
                    key={post.id}
                    className="rounded-2xl border border-white/10 bg-[#0d0f10] p-5 transition hover:border-white/15"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-xs">
                          {(post.author.displayName ||
                            post.author.username ||
                            "?")[0].toUpperCase()}
                        </div>

                        <div>
                          <div className="text-xs font-medium">
                            @{post.author.username}
                          </div>

                          <div className="mt-1 text-[10px] text-white/25">
                            {timeAgo(post.createdAt)} · Level{" "}
                            {post.author.level}
                          </div>
                        </div>
                      </div>

                      <span className="rounded-full border border-white/10 px-2.5 py-1 text-[9px] tracking-[0.14em] text-white/30">
                        {post.category}
                      </span>
                    </div>

                    <div className="mt-7">
                      <h2 className="text-xl font-medium tracking-[-0.025em]">
                        {post.title}
                      </h2>

                      <p className="mt-3 max-w-2xl whitespace-pre-wrap text-sm leading-7 text-white/45">
                        {post.content}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center gap-5 border-t border-white/10 pt-4 text-xs">
                      <button
                        onClick={() => toggleLike(post.id)}
                        disabled={liking === post.id}
                        className={`transition ${
                          post.likedByYou
                            ? "text-[#d8ff63]"
                            : "text-white/35 hover:text-white"
                        }`}
                      >
                        {post.likedByYou ? "♥" : "♡"}{" "}
                        {post._count.likes}
                      </button>

                      <button
                        onClick={() => toggleComments(post.id)}
                        className={`transition ${
                          isCommentsOpen
                            ? "text-white"
                            : "text-white/35 hover:text-white"
                        }`}
                      >
                        {post._count.comments} comments
                      </button>

                      <span className="ml-auto text-white/35">
                        {post.author.rep.toLocaleString()} REP
                      </span>
                    </div>

                    {isCommentsOpen && (
                      <div className="mt-5 border-t border-white/10 pt-5">
                        <div className="space-y-3">
                          {postComments.length === 0 ? (
                            <div className="py-2 text-xs text-white/25">
                              No comments yet. Start the conversation.
                            </div>
                          ) : (
                            postComments.map((comment) => (
                              <div
                                key={comment.id}
                                className="rounded-xl border border-white/10 bg-black/10 p-4"
                              >
                                <div className="flex items-center gap-2 text-[10px] text-white/30">
                                  <span className="font-medium text-white/65">
                                    @{comment.author.username}
                                  </span>
                                  <span>·</span>
                                  <span>
                                    {timeAgo(comment.createdAt)}
                                  </span>
                                  <span>·</span>
                                  <span>
                                    Level {comment.author.level}
                                  </span>
                                </div>

                                <p className="mt-2 text-xs leading-6 text-white/50">
                                  {comment.content}
                                </p>
                              </div>
                            ))
                          )}
                        </div>

                        <div className="mt-4 flex gap-2">
                          <input
                            value={commentDrafts[post.id] || ""}
                            onChange={(event) =>
                              setCommentDrafts((current) => ({
                                ...current,
                                [post.id]: event.target.value,
                              }))
                            }
                            onKeyDown={(event) => {
                              if (
                                event.key === "Enter" &&
                                !event.shiftKey
                              ) {
                                event.preventDefault();
                                publishComment(post.id);
                              }
                            }}
                            maxLength={1000}
                            placeholder="Write a comment · +3 REP"
                            className="min-w-0 flex-1 rounded-full border border-white/10 bg-black/20 px-4 py-2.5 text-xs outline-none placeholder:text-white/20 focus:border-white/25"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              publishComment(post.id)
                            }
                            disabled={
                              commenting === post.id ||
                              !(commentDrafts[post.id] || "").trim()
                            }
                            className="rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-black disabled:opacity-30"
                          >
                            {commenting === post.id
                              ? "..."
                              : "Send"}
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#101214] p-5">
              <div className="text-[10px] uppercase tracking-[0.18em] text-white/30">
                TRENDING NOW
              </div>

              <div className="mt-5 space-y-5">
                {[
                  ["#buildinpublic", "34 posts"],
                  ["#jks-challenge", "21 posts"],
                  ["#creator", "17 posts"],
                  ["#ideas", "14 posts"],
                ].map(([tag, count]) => (
                  <div
                    key={tag}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm">{tag}</span>
                    <span className="text-[10px] text-white/25">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#101214] p-5">
              <div className="text-[10px] uppercase tracking-[0.18em] text-white/30">
                ACTIVE CHALLENGE
              </div>

              <h3 className="mt-4 text-lg font-medium">
                Build under pressure.
              </h3>

              <p className="mt-2 text-xs leading-6 text-white/40">
                Create something in 72 hours using one impossible constraint.
              </p>

              <a
                href="/challenges"
                className="mt-5 inline-flex text-xs text-white underline decoration-white/20 underline-offset-4"
              >
                View challenge →
              </a>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#101214] p-5">
              <div className="text-[10px] uppercase tracking-[0.18em] text-white/30">
                REP LOOP
              </div>

              <div className="mt-5 space-y-3 text-xs text-white/45">
                <div className="flex justify-between">
                  <span>Create a post</span>
                  <span className="text-[#d8ff63]">+10</span>
                </div>

                <div className="flex justify-between">
                  <span>Write a comment</span>
                  <span className="text-[#d8ff63]">+3</span>
                </div>

                <div className="flex justify-between">
                  <span>Join a challenge</span>
                  <span className="text-[#d8ff63]">+5</span>
                </div>

                <div className="flex justify-between">
                  <span>Submit a challenge</span>
                  <span className="text-[#d8ff63]">+25</span>
                </div>

                <div className="flex justify-between">
                  <span>Receive a like</span>
                  <span className="text-[#d8ff63]">+2</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}