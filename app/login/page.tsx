"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();

  const [registerMode, setRegisterMode] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      if (registerMode) {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username,
            password,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Registration failed");
        }
      }

      const result = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });

      if (!result || result.error) {
        throw new Error("Invalid username or password");
      }

      router.push(registerMode ? "/welcome" : "/community");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#08090a] text-[#f2f1ed]">
      <div className="mx-auto flex min-h-screen w-[min(1440px,calc(100%-32px))] items-center justify-center py-12">
        <div className="w-full max-w-[460px]">
          <Link
            href="/"
            className="mx-auto mb-10 flex w-fit items-center gap-3 text-sm font-semibold tracking-[0.15em]"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/15 text-xs tracking-normal">
              J
            </span>
            JKS
          </Link>

          <div className="rounded-[28px] border border-white/10 bg-[#101214] p-7 md:p-9">
            <div className="text-[10px] uppercase tracking-[0.2em] text-white/30">
              {registerMode ? "CREATE ACCOUNT" : "WELCOME BACK"}
            </div>

            <h1 className="mt-5 text-4xl font-medium tracking-[-0.05em]">
              {registerMode
                ? "Enter the community."
                : "Good to see you again."}
            </h1>

            <p className="mt-4 text-sm leading-6 text-white/40">
              {registerMode
                ? "Choose a username and become one of the first members."
                : "Sign in to continue building your profile and reputation."}
            </p>

            <form onSubmit={submit} className="mt-8 space-y-4">
              <input
                value={username}
                onChange={(event) =>
                  setUsername(event.target.value.toLowerCase())
                }
                placeholder="Username"
                autoComplete="username"
                className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm outline-none placeholder:text-white/20 focus:border-white/25"
              />

              <input
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="Password"
                autoComplete={
                  registerMode
                    ? "new-password"
                    : "current-password"
                }
                className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm outline-none placeholder:text-white/20 focus:border-white/25"
              />

              {error && (
                <div className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-xs text-red-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={
                  loading ||
                  !username.trim() ||
                  !password
                }
                className="w-full rounded-full bg-[#f2f1ed] py-3.5 text-xs font-semibold text-black transition hover:opacity-85 disabled:opacity-30"
              >
                {loading
                  ? "Please wait..."
                  : registerMode
                    ? "Create account"
                    : "Sign in"}
              </button>
            </form>

            <div className="mt-7 border-t border-white/10 pt-6 text-center">
              <button
                type="button"
                onClick={() => {
                  setRegisterMode((value) => !value);
                  setError("");
                }}
                className="text-xs text-white/40 transition hover:text-white"
              >
                {registerMode
                  ? "Already have an account? Sign in"
                  : "New here? Create an account"}
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-[10px] leading-5 text-white/20">
            JKS is currently in early access.
          </p>
        </div>
      </div>
    </main>
  );
}