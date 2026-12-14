"use client";

import { useEffect, useRef, useState } from "react";
import s from "./coffee.module.css";

/**
 * "Coffee with Vishnu": Brewbot, a floating pixel robot that books a 1:1.
 * A short, friendly chat collects who / why / when, then /api/coffee emails Vishnu.
 * Open it from anywhere with: window.dispatchEvent(new Event("open-coffee"))
 */

const WHO = ["Founder", "Hiring for a role", "Fellow designer", "Student", "Just curious", "Something else"] as const;
const WHO_REPLY: Record<string, string> = {
  Founder: "Ooh, a founder! Vishnu loves early-stage chaos. ✨",
  "Hiring for a role": "Exciting! He'll be all ears. 👀",
  "Fellow designer": "Yay, design friends are the best friends. 🎨",
  Student: "Love that. He's always happy to help someone starting out. 🌱",
  "Just curious": "Curiosity is the best reason. 😄",
  "Something else": "Mysterious. I like it. 🕵️",
};
const LENGTHS = [15, 30, 45];
/** Vishnu's coffee hours, in India time (IST, UTC+5:30) */
const IST_HOURS = [10, 11, 12, 14, 15, 16, 17, 18];

type Step = "name" | "who" | "topic" | "length" | "day" | "time" | "email" | "review" | "sending" | "done";
type Msg = { from: "bot" | "me"; text: string };
type Answers = { name: string; who: string; topic: string; minutes: number; day: string; start: string; email: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const empty: Answers = { name: "", who: "", topic: "", minutes: 0, day: "", start: "", email: "" };

/** The next 10 weekdays in India, as YYYY-MM-DD, starting tomorrow. */
function nextDays() {
  const out: string[] = [];
  const now = new Date(Date.now() + 5.5 * 3600_000); // "now" on an IST wall clock, read with UTC getters
  for (let i = 1; out.length < 10 && i < 20; i++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + i));
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) out.push(d.toISOString().slice(0, 10));
  }
  return out;
}
const dayLabel = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
/** IST hour on an IST date, as a real instant */
const slot = (iso: string, h: number) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10), h, 0) - 5.5 * 3600_000);
const localTime = (d: Date) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const localWhen = (d: Date) => d.toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export function CoffeeBot() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("name");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [a, setA] = useState<Answers>(empty);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  const [peek, setPeek] = useState(false);
  const token = useRef<string>("");
  const greeted = useRef(false);
  const hp = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const tz = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC";

  // a little "Coffee?" bubble pops up now and then until the bot has been opened
  useEffect(() => {
    if (open) return;
    let seen = false;
    try { seen = !!sessionStorage.getItem("vrp-coffee-opened"); } catch {}
    if (seen) return;
    const show = setTimeout(() => setPeek(true), 6000);
    const hide = setTimeout(() => setPeek(false), 13000);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, [open]);

  useEffect(() => {
    const go = () => setOpen(true);
    window.addEventListener("open-coffee", go);
    return () => window.removeEventListener("open-coffee", go);
  }, []);

  // first open: say hello and fetch a fresh anti-spam token
  useEffect(() => {
    if (!open) return;
    setPeek(false);
    try { sessionStorage.setItem("vrp-coffee-opened", "1"); } catch {}
    if (!greeted.current) {
      greeted.current = true;
      say(["Hey there! 👋 I'm Brewbot.", "I book coffee chats with Vishnu: 1:1s for founders, hiring teams, designers, anyone. ☕", "First things first, what should I call you?"]);
    }
    if (!token.current) fetch("/api/coffee").then((r) => r.json()).then((j) => (token.current = j.token)).catch(() => {});
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing, step]);

  useEffect(() => {
    if (open && !typing) field.current?.focus({ preventScroll: true });
  }, [open, typing, step]);

  /** bot speaks, one bubble at a time, with a short "typing" pause */
  function say(lines: string[], then?: Step) {
    setTyping(true);
    lines.forEach((text, i) => {
      setTimeout(() => {
        setMsgs((m) => [...m, { from: "bot", text }]);
        if (i === lines.length - 1) { setTyping(false); if (then) setStep(then); }
      }, 550 + i * 650);
    });
  }
  const me = (text: string) => setMsgs((m) => [...m, { from: "me", text }]);

  function answer(value: string) {
    setError("");
    const v = value.trim();
    switch (step) {
      case "name": {
        if (v.length < 2) return setError("Just a first name is fine!");
        const name = v.slice(0, 80);
        me(name); setA((x) => ({ ...x, name })); setInput("");
        return say([`Lovely to meet you, ${name.split(" ")[0]}! 😊`, "So, who's dropping by today?"], "who");
      }
      case "who":
        me(v); setA((x) => ({ ...x, who: v }));
        return say([WHO_REPLY[v] ?? "Nice!", "What would you like to chat about? A line or two is perfect."], "topic");
      case "topic":
        if (v.length < 8) return setError("A tiny bit more? Even one sentence helps Vishnu prepare.");
        me(v); setA((x) => ({ ...x, topic: v.slice(0, 1500) })); setInput("");
        return say(["Ooh, sounds like a good one. ☕", "How long should the coffee last?"], "length");
      case "length": {
        const minutes = parseInt(v, 10);
        me(`${minutes} minutes`); setA((x) => ({ ...x, minutes }));
        return say([minutes === 15 ? "Quick espresso, got it. ⚡" : minutes === 30 ? "A proper cup. Perfect." : "The big mug! 🫖", "Which day works for you?"], "day");
      }
      case "day":
        me(dayLabel(v)); setA((x) => ({ ...x, day: v }));
        return say([`And what time? I'm showing it in your time zone (${tz.replace(/_/g, " ")}).`], "time");
      case "time": {
        const d = new Date(v);
        me(localWhen(d)); setA((x) => ({ ...x, start: v }));
        return say(["Almost done! Where should Vishnu send the invite? 📬"], "email");
      }
      case "email":
        if (!EMAIL.test(v)) return setError("Hmm, that email looks a little off.");
        me(v); setA((x) => ({ ...x, email: v })); setInput("");
        return say(["Here's your coffee order. Look good? 👇"], "review");
    }
  }

  async function book() {
    setError(""); setStep("sending");
    try {
      const res = await fetch("/api/coffee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...a, tz, token: token.current, website: hp.current?.value ?? "" }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.ok) { setError(j.error || "Something went wrong. Try again?"); setStep("review"); return; }
      say([`Booked! 🎉 Your request is with Vishnu, ${a.name.split(" ")[0]}.`, `He'll confirm by email at ${a.email}, usually within a day, with a calendar invite and a meeting link.`, "See you over coffee! ☕"], "done");
    } catch {
      setError("I couldn't reach the server. Check your connection and try again?"); setStep("review");
    }
  }

  function restart() {
    setMsgs([]); setA(empty); setInput(""); setError(""); setStep("name");
    say(["Fresh cup! ☕ Let's start over.", "What should I call you?"]);
  }

  const days = step === "day" ? nextDays() : [];
  const slots = step === "time" && a.day ? IST_HOURS.map((h) => slot(a.day, h)).filter((d) => d.getTime() - Date.now() > 2 * 3600_000) : [];
  const textStep = step === "name" || step === "topic" || step === "email";

  return (
    <>
      <button
        type="button"
        className={s.launcher}
        data-open={open || undefined}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="coffee-panel"
        aria-label={open ? "Close Coffee with Vishnu" : "Coffee with Vishnu: book a 1:1"}
      >
        {peek && !open && <span className={s.peek} aria-hidden="true">Coffee with Vishnu? ☕</span>}
        <Bot />
      </button>

      {open && (
        <div ref={panel} id="coffee-panel" className={s.panel} role="dialog" aria-label="Coffee with Vishnu">
          <header className={s.head}>
            <span className={s.headBot} aria-hidden="true"><Bot small /></span>
            <div>
              <span className={s.kicker}>Brewbot · online</span>
              <h2 className={s.title}>Coffee with Vishnu</h2>
            </div>
            <button type="button" className={s.close} onClick={() => setOpen(false)} aria-label="Close">✕</button>
          </header>

          <div ref={log} className={s.log} aria-live="polite">
            {msgs.map((m, i) => (
              <p key={i} className={m.from === "bot" ? s.bot : s.me}>{m.text}</p>
            ))}
            {typing && <p className={`${s.bot} ${s.typing}`} aria-label="Brewbot is typing"><i /><i /><i /></p>}

            {!typing && step === "who" && <Chips items={[...WHO]} onPick={answer} />}
            {!typing && step === "length" && <Chips items={LENGTHS.map((m) => `${m} min`)} values={LENGTHS.map(String)} onPick={answer} />}
            {!typing && step === "day" && <Chips items={days.map(dayLabel)} values={days} onPick={answer} />}
            {!typing && step === "time" && (slots.length
              ? <Chips items={slots.map(localTime)} values={slots.map((d) => d.toISOString())} onPick={answer} />
              : <p className={s.bot}>No times left that day. <button type="button" className={s.link} onClick={() => setStep("day")}>Pick another day</button></p>)}

            {(step === "review" || step === "sending") && !typing && (
              <div className={s.ticket}>
                <span className={s.ticketHead}>☕ Order #1:1</span>
                <dl>
                  <dt>Name</dt><dd>{a.name}</dd>
                  <dt>Who</dt><dd>{a.who}</dd>
                  <dt>About</dt><dd>{a.topic}</dd>
                  <dt>When</dt><dd>{a.start && localWhen(new Date(a.start))} · {a.minutes} min</dd>
                  <dt>Email</dt><dd>{a.email}</dd>
                </dl>
                <div className={s.ticketActions}>
                  <button type="button" className={s.primary} onClick={book} disabled={step === "sending"}>
                    {step === "sending" ? "Brewing…" : "Book my coffee ▸"}
                  </button>
                  <button type="button" className={s.link} onClick={restart} disabled={step === "sending"}>Start over</button>
                </div>
              </div>
            )}
            {step === "done" && !typing && <button type="button" className={s.link} onClick={restart}>Book another chat</button>}
          </div>

          {error && <p className={s.error} role="alert">{error}</p>}

          {textStep && (
            <form className={s.composer} onSubmit={(e) => { e.preventDefault(); answer(input); }}>
              {step === "topic" ? (
                <textarea
                  ref={field as React.RefObject<HTMLTextAreaElement>}
                  value={input} rows={2} maxLength={1500} disabled={typing}
                  placeholder="e.g. I'm building a fintech app and want feedback on onboarding"
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); answer(input); } }}
                  aria-label="What would you like to chat about?"
                />
              ) : (
                <input
                  ref={field as React.RefObject<HTMLInputElement>}
                  value={input} disabled={typing}
                  type={step === "email" ? "email" : "text"}
                  autoComplete={step === "email" ? "email" : "given-name"}
                  maxLength={step === "email" ? 120 : 80}
                  placeholder={step === "email" ? "you@company.com" : "Your name"}
                  onChange={(e) => setInput(e.target.value)}
                  aria-label={step === "email" ? "Your email" : "Your name"}
                />
              )}
              <button type="submit" className={s.send} disabled={typing || !input.trim()} aria-label="Send">▸</button>
            </form>
          )}
          {/* honeypot for bots */}
          <input ref={hp} className={s.hp} tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" />
        </div>
      )}
    </>
  );
}

function Chips({ items, values, onPick }: { items: string[]; values?: string[]; onPick: (v: string) => void }) {
  return (
    <div className={s.chips}>
      {items.map((label, i) => (
        <button key={label + i} type="button" className={s.chip} onClick={() => onPick(values?.[i] ?? label)} style={{ animationDelay: `${i * 40}ms` }}>
          {label}
        </button>
      ))}
    </div>
  );
}

/** Brewbot: a little pixel robot holding a steaming coffee cup. */
function Bot({ small }: { small?: boolean }) {
  return (
    <svg className={small ? s.botSmall : s.botSvg} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">
      {/* antenna */}
      <rect x="11" y="0" width="2" height="2" fill="#ffd43b" className={s.antenna} />
      <rect x="11.5" y="2" width="1" height="2" fill="#0b0b0b" />
      {/* head */}
      <rect x="5" y="4" width="14" height="10" fill="#0b0b0b" />
      <rect x="6" y="5" width="12" height="8" fill="#fdfdfb" />
      {/* eyes */}
      <g className={s.eyes}>
        <rect x="8" y="7" width="2" height="3" fill="#0b0b0b" />
        <rect x="14" y="7" width="2" height="3" fill="#0b0b0b" />
      </g>
      {/* cheeks + smile */}
      <rect x="7" y="10" width="1" height="1" fill="#ff9e9e" />
      <rect x="16" y="10" width="1" height="1" fill="#ff9e9e" />
      <rect x="10" y="11" width="4" height="1" fill="#0b0b0b" />
      {/* ears */}
      <rect x="3" y="7" width="2" height="4" fill="#ffd43b" />
      <rect x="19" y="7" width="2" height="4" fill="#ffd43b" />
      {/* body */}
      <rect x="7" y="14" width="10" height="7" fill="#ffd43b" />
      <rect x="7" y="14" width="10" height="1" fill="#0b0b0b" />
      <rect x="11" y="16" width="2" height="2" fill="#0b0b0b" />
      {/* cup */}
      <g className={s.cup}>
        <rect x="16" y="17" width="5" height="4" fill="#fdfdfb" stroke="#0b0b0b" strokeWidth=".6" />
        <rect x="21" y="18" width="1" height="2" fill="#0b0b0b" />
        <rect x="17" y="18" width="3" height="1" fill="#8a5a2b" />
        <rect className={s.steam} x="17.5" y="14" width="1" height="2" fill="#bbb" />
        <rect className={`${s.steam} ${s.steam2}`} x="19" y="13" width="1" height="2" fill="#bbb" />
      </g>
      {/* feet */}
      <rect x="8" y="21" width="3" height="2" fill="#0b0b0b" />
      <rect x="13" y="21" width="3" height="2" fill="#0b0b0b" />
    </svg>
  );
}
