"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/community", label: "Community" },
  { href: "/challenges", label: "Challenges" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/profile", label: "Profile" },
];

type MeResponse = {
  authenticated: boolean;
  user?: {
    username: string;
    displayName: string | null;
    rep: number;
    level: number;
  };
};

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const [me, setMe] = useState<MeResponse>({
    authenticated: false,
  });

  useEffect(() => {
    setMenuOpen(false);

    fetch("/api/me", {
      cache: "no-store",
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Not authenticated");
        }

        return response.json();
      })
      .then((data) => {
        setMe(data);
      })
      .catch(() => {
        setMe({
          authenticated: false,
        });
      });
  }, [pathname]);

  return (
    <>
      <nav className="relative z-50 mx-auto flex w-[min(1440px,calc(100%-28px))] items-center justify-between border-b border-white/10 py-4 md:w-[min(1440px,calc(100%-48px))] md:py-5">
        <Link
          href="/"
          className="flex items-center gap-3 text-sm font-semibold tracking-[0.15em]"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/15 text-xs tracking-normal">
            J
          </span>
          JKS
        </Link>

        <div className="hidden items-center gap-8 text-xs md:flex">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`transition ${
                  active
                    ? "text-white"
                    : "text-white/40 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {me.authenticated && me.user ? (
            <>
              <Link
                href="/profile"
                className="rounded-full border border-white/10 px-3 py-2 text-xs text-white/70 transition hover:border-white/25 hover:text-white"
              >
                @{me.user.username}
              </Link>

              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-[10px] uppercase tracking-[0.12em] text-white/25 transition hover:text-white"
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/75 transition hover:border-white/30 hover:text-white"
            >
              Sign in
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {me.authenticated && me.user ? (
            <Link
              href="/profile"
              className="rounded-full border border-white/10 px-3 py-2 text-[11px] text-white/70"
            >
              @{me.user.username}
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-full border border-white/10 px-3 py-2 text-[11px] text-white/70"
            >
              Sign in
            </Link>
          )}

          <button
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((value) => !value)}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white/70"
          >
            <span className="text-sm">
              {menuOpen ? "×" : "☰"}
            </span>
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="fixed inset-x-0 top-[73px] z-40 border-b border-white/10 bg-[#08090a]/95 px-4 pb-4 pt-2 backdrop-blur-xl md:hidden">
          <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#101214] p-2 shadow-2xl">
            {links.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex min-h-12 items-center rounded-xl px-4 text-sm transition ${
                    active
                      ? "bg-white/[0.06] text-white"
                      : "text-white/45 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {me.authenticated && me.user && (
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="mt-1 flex min-h-12 w-full items-center rounded-xl px-4 text-sm text-white/35 transition hover:bg-white/[0.04] hover:text-white"
              >
                Log out
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}