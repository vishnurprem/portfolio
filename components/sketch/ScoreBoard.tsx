"use client";

import { useEffect, useState } from "react";
import s from "./game.module.css";

export type Entry = { name: string; score: number };
type Board = { top: Entry[]; token: string; enabled: boolean };

const PLAYER_KEY = "vrp-dont-pull-me-player-v1";

/** Fetches the top 10 and a fresh signed run token for the next game. */
export async function fetchBoard(): Promise<Board> {
  try {
    const res = await fetch("/api/scores", { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as Board;
  } catch {
    return { top: [], token: "", enabled: false };
  }
}

export function Leaderboard({ top, highlight }: { top: Entry[]; highlight?: number }) {
  if (!top.length) return <p className={s.small}>No scores yet. Be the first on the board.</p>;
  return (
    <ol className={s.board} aria-label="Leaderboard, top 10">
      {top.map((e, i) => (
        <li key={`${i}-${e.name}`} data-me={highlight === i + 1 ? "true" : undefined}>
          <span className={s.boardRank}>{i + 1}</span>
          <span className={s.boardName}>{e.name}</span>
          <span className={s.boardScore}>{e.score.toLocaleString()}</span>
        </li>
      ))}
    </ol>
  );
}

type Saved = { rank: number; best: number; emailed: boolean };

/** Name + email form shown after a round. Only the name is ever displayed. */
export function SaveScore({
  score,
  hits,
  pieces,
  token,
  onSaved,
}: {
  score: number;
  hits: number;
  pieces: number;
  token: string;
  onSaved: (top: Entry[], rank: number) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<Saved | null>(null);

  // remember the player on this browser so the next save is one click
  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem(PLAYER_KEY) || "{}");
      if (typeof p.name === "string") setName(p.name);
      if (typeof p.email === "string") setEmail(p.email);
    } catch {}
  }, []);

  if (saved)
    return (
      <div className={s.saved} role="status">
        <p>
          <strong>Saved.</strong> You&rsquo;re <strong>#{saved.rank}</strong> on the board
          {saved.best > score ? ` (your best is still ${saved.best.toLocaleString()})` : ""}.
        </p>
        {saved.emailed && <p className={s.small}>Your score is on its way to your inbox.</p>}
      </div>
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, name, email, score, hits, pieces }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Couldn't save just now. Please try again.");
      try {
        localStorage.setItem(PLAYER_KEY, JSON.stringify({ name, email }));
      } catch {}
      setSaved({ rank: data.rank, best: data.best, emailed: !!data.emailed });
      onSaved(data.top || [], data.rank);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save just now.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={s.saveForm} onSubmit={submit}>
      <p className={s.saveTitle}>Put it on the leaderboard</p>
      <label>
        <span>Name on the board</span>
        <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={24} autoComplete="nickname" placeholder="Your name" />
      </label>
      <label>
        <span>Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={120} autoComplete="email" placeholder="you@example.com" />
      </label>
      <p className={s.small}>Only your name is shown. Your email stays private; I&rsquo;ll send your score there.</p>
      {error && <p className={s.formError} role="alert">{error}</p>}
      <button type="submit" className={s.primary} disabled={busy}>
        {busy ? "Saving…" : "Save my score"} <span aria-hidden="true">↗</span>
      </button>
    </form>
  );
}
