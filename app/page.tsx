import Link from "next/link";
import { getUserIdFromServerCookies } from "@/lib/auth";
import { findUserById } from "@/lib/users";
import { LogoutButton } from "@/app/components/LogoutButton";

export default async function Home() {
  const userId = await getUserIdFromServerCookies();
  const user = userId ? await findUserById(userId) : null;

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-0px)] flex items-center justify-center px-6 py-14 bg-background text-foreground">
        <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-black/30 backdrop-blur px-7 py-10 shadow-[0_0_0_1px_rgba(255,255,255,0.05),0_20px_60px_rgba(0,0,0,0.6)]">
          <div className="text-sm font-medium text-white/60">XO Arena</div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">
            Sign in to play.
          </h1>
          <p className="mt-2 text-white/60 leading-7">
            Beat the computer to level up. Theme: black, red, blue.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-linear-to-r from-red-500 to-blue-500 px-5 text-sm font-semibold text-black"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-5 text-sm font-semibold text-white/80 hover:bg-white/10"
            >
              Create account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-0px)] flex items-center justify-center px-6 py-14 bg-background text-foreground">
      <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-black/30 backdrop-blur px-7 py-10 shadow-[0_0_0_1px_rgba(255,255,255,0.05),0_20px_60px_rgba(0,0,0,0.6)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-white/60">Welcome</div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">
              {user.email}
            </h1>
            <div className="mt-2 text-white/60">
              Level:{" "}
              <span className="font-semibold text-white">{user.level}</span>
            </div>
          </div>
          <LogoutButton />
        </div>

        <div className="mt-10 rounded-2xl border border-white/10 bg-linear-to-b from-white/5 to-transparent p-6">
          <div className="text-sm font-medium text-white/60">Game</div>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">XO vs Computer</h2>
          <p className="mt-2 text-white/60 leading-7">
            Press start. The system will randomly choose who goes first.
          </p>
          <div className="mt-6">
            <Link
              href="/game"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-linear-to-r from-blue-500 to-red-500 px-6 text-sm font-semibold text-black"
            >
              Start game
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
