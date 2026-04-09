"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  createEmptyBoard,
  getWinner,
  isDraw,
  pickComputerMoveHeuristic,
  type Board,
  type Player,
} from "@/lib/xo";
import { cn } from "@/lib/ui";

type Turn = "human" | "computer";

function cellTone(value: Player | null) {
  if (value === "X") return "text-red-400";
  if (value === "O") return "text-blue-400";
  return "text-white/20";
}

export default function GamePage() {
  const [human, setHuman] = useState<Player | null>(null);
  const [computer, setComputer] = useState<Player | null>(null);
  const [turn, setTurn] = useState<Turn>("human");
  const [board, setBoard] = useState<Board>(() => createEmptyBoard());
  const [status, setStatus] = useState<string>("Preparing match...");
  const [leveledUp, setLeveledUp] = useState(false);

  const winner = useMemo(() => getWinner(board), [board]);
  const draw = useMemo(() => isDraw(board), [board]);

  function reset() {
    setBoard(createEmptyBoard());
    setLeveledUp(false);

    const humanIsX = Math.random() < 0.5;
    const h: Player = humanIsX ? "X" : "O";
    const c: Player = humanIsX ? "O" : "X";
    const first: Turn = Math.random() < 0.5 ? "human" : "computer";

    setHuman(h);
    setComputer(c);
    setTurn(first);
    setStatus(first === "human" ? "You start." : "Computer starts.");
  }

  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Computer move: do NOT set state before scheduling the timeout — that re-runs this
  // effect, clears the timeout in cleanup, and the AI never moves.
  useEffect(() => {
    if (!human || !computer) return;
    if (winner || draw) return;
    if (turn !== "computer") return;

    const t = setTimeout(() => {
      setBoard((prev) => {
        if (getWinner(prev) || isDraw(prev)) return prev;
        const idx = pickComputerMoveHeuristic(prev, computer);
        if (prev[idx] !== null) return prev;
        const next = prev.slice();
        next[idx] = computer;
        return next;
      });
      setTurn("human");
    }, 350);

    return () => clearTimeout(t);
  }, [turn, human, computer, winner, draw]);

  useEffect(() => {
    if (!human || !computer) return;
    if (winner) {
      if (winner === human) {
        setStatus("You win.");
      } else {
        setStatus("Computer wins.");
      }
      return;
    }
    if (draw) {
      setStatus("Draw.");
    }
  }, [winner, draw, human, computer]);

  useEffect(() => {
    async function levelUp() {
      if (!human || !computer) return;
      if (!winner) return;
      if (leveledUp) return;
      if (winner !== human) return;
      setLeveledUp(true);
      await fetch("/api/user/level-up", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ result: "win" }),
      });
    }
    levelUp();
  }, [winner, human, computer, leveledUp]);

  function onHumanMove(i: number) {
    if (!human || !computer) return;
    if (winner || draw) return;
    if (turn !== "human") return;
    if (board[i] !== null) return;
    const next = board.slice();
    next[i] = human;
    setBoard(next);
    setTurn("computer");
  }

  return (
    <div className="min-h-[calc(100vh-0px)] flex items-center justify-center px-6 py-14 bg-background text-foreground">
      <div className="w-full max-w-3xl rounded-3xl border border-white/10 bg-black/30 backdrop-blur px-7 py-8 shadow-[0_0_0_1px_rgba(255,255,255,0.05),0_20px_60px_rgba(0,0,0,0.6)]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-sm font-medium text-white/60">XO Arena</div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">
              {human && computer ? (
                <>
                  You: <span className="text-white">{human}</span>{" "}
                  <span className="text-white/30">vs</span> Computer:{" "}
                  <span className="text-white">{computer}</span>
                </>
              ) : (
                "Loading..."
              )}
            </h1>
            <div className="mt-2 text-white/70">{status}</div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={reset}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white/80 hover:bg-white/10"
            >
              New match
            </button>
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white/80 hover:bg-white/10"
            >
              Home
            </Link>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-3">
          {board.map((cell, i) => {
            const disabled =
              !!winner || draw || turn !== "human" || cell !== null;
            return (
              <button
                key={i}
                onClick={() => onHumanMove(i)}
                disabled={disabled}
                className={cn(
                  "group aspect-square rounded-2xl border border-white/10 bg-linear-to-b from-white/5 to-transparent",
                  "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]",
                  "transition disabled:opacity-70",
                  "hover:border-white/20 hover:bg-white/5"
                )}
                aria-label={`Cell ${i + 1}`}
              >
                <span
                  className={cn(
                    "text-5xl font-semibold tracking-tight",
                    cellTone(cell),
                    cell === null ? "group-hover:text-white/35" : ""
                  )}
                >
                  {cell ?? "·"}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-7 flex flex-col gap-2 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <div>
            Turn:{" "}
            <span className="font-medium text-white/80">
              {winner || draw ? "Finished" : turn === "human" ? "You" : "Computer"}
            </span>
          </div>
          <div>
            Winning levels you up automatically when you win.
          </div>
        </div>
      </div>
    </div>
  );
}

