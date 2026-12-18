"use client";

import { useEffect, useRef, useState } from "react";
import s from "./game.module.css";

export type Entry = { name: string; score: number };
type Board = { top: Entry[]; token: string; enabled: boolean };

/** remembers the player on this browser, plus the proof that their email was verified */
const PLAYER_KEY = "vrp-dont-pull-me-player-v1";
type Player = { name?: string; email?: string; proof?: string; proofFor?: string };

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
const readPlayer = (): Player => {
  try {
    return JSON.parse(localStorage.getItem(PLAYER_KEY) || "{}") as Player;
  } catch {
    return {};
  }
};

/**
 * Name + email form shown after a round. Only the name is ever displayed.
 * The email is verified with a 6-digit code before the first save; after that this browser
 * keeps a proof for that address, so the next save is one click.
 */
export function SaveScore({
  score,
  hits,
  chips,
  golds,
  heads,
  token,
  onSaved,
}: {
  score: number;
  hits: number;
  chips: number;
  golds: number;
  heads: number;
  token: string;
  onSaved: (top: Entry[], rank: number) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"details" | "code">("details");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState<Saved | null>(null);
  const codeInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const p = readPlayer();
    if (typeof p.name === "string") setName(p.name);
    if (typeof p.email === "string") setEmail(p.email);
  }, []);
  useEffect(() => {
    if (step === "code") codeInput.current?.focus();
  }, [step]);

  if (saved)
    return (
      <div className={s.saved} role="status">
        <p>
          <strong>Saved.</strong> You&rsquo;re <strong>#{saved.rank}</strong> on the board
          {saved.best > score ? ` (your best is still ${saved.best.toLocaleString()})` : ""}.
        </p>
        {saved.emailed && <p className={s.small}>{saved.rank <= 10 ? "Top 10! A high-score email is on its way to you." : "Your score is on its way to your inbox."}</p>}
      </div>
    );

  const save = async (withCode?: string) => {
    const p = readPlayer();
    const normalized = email.trim().toLowerCase();
    const proof = p.proofFor === normalized ? p.proof : undefined;
    const res = await fetch("/api/scores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, name, email, score, hits, chips, golds, heads, code: withCode, proof }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.needCode && !withCode) return false; // this address needs verifying first
    if (!res.ok || !data.ok) throw new Error(data.error || "Couldn't save just now. Please try again.");
    try {
      localStorage.setItem(PLAYER_KEY, JSON.stringify({ name, email, proof: data.proof, proofFor: normalized } satisfies Player));
    } catch {}
    setSaved({ rank: data.rank, best: data.best, emailed: !!data.emailed });
    onSaved(data.top || [], data.rank);
    return true;
  };

  const sendCode = async () => {
    const res = await fetch("/api/scores/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || "Couldn't send the code just now.");
    setCode("");
    setStep("code");
    setNote(data.dev ? "Dev mode: the code is printed in the server log." : `We sent a 6-digit code to ${email.trim()}. Check spam if it isn't there in a minute.`);
  };

  const run = (fn: () => Promise<unknown>) => async (e?: React.FormEvent) => {
    e?.preventDefault();
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  // details: try a one-click save with this browser's proof; if the address isn't verified yet, send a code
  const submitDetails = run(async () => {
    if (!(await save())) await sendCode();
  });
  const submitCode = run(async () => {
    await save(code.trim());
  });

  if (step === "code")
    return (
      <form className={s.saveForm} onSubmit={submitCode}>
        <p className={s.saveTitle}>Enter your code</p>
        <p className={s.small}>{note}</p>
        <label>
          <span>6-digit code</span>
          <input
            ref={codeInput}
            className={s.codeInput}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            required
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            placeholder="000000"
            aria-describedby="code-help"
          />
        </label>
        {error && <p className={s.formError} role="alert">{error}</p>}
        <button type="submit" className={s.primary} disabled={busy || code.length !== 6}>
          {busy ? "Checking…" : "Verify and save"} <span aria-hidden="true">↗</span>
        </button>
        <p id="code-help" className={s.small}>
          <button type="button" className={s.linkButton} disabled={busy} onClick={run(sendCode)}>Send a new code</button>
          {" · "}
          <button type="button" className={s.linkButton} disabled={busy} onClick={() => { setStep("details"); setError(""); }}>Change email</button>
        </p>
      </form>
    );

  return (
    <form className={s.saveForm} onSubmit={submitDetails}>
      <p className={s.saveTitle}>Put it on the leaderboard</p>
      <label>
        <span>Name on the board</span>
        <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={24} autoComplete="nickname" placeholder="Your name" />
      </label>
      <label>
        <span>Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={120} autoComplete="email" placeholder="you@example.com" />
      </label>
      <p className={s.small}>Only your name is shown. I&rsquo;ll email you a code to check it&rsquo;s really you, then your score.</p>
      {error && <p className={s.formError} role="alert">{error}</p>}
      <button type="submit" className={s.primary} disabled={busy}>
        {busy ? "One moment…" : "Save my score"} <span aria-hidden="true">↗</span>
      </button>
    </form>
  );
}
