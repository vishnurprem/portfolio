"use client";

import { useEffect, useRef, useState } from "react";
import s from "./coffee.module.css";

/**
 * "Coffee with Vishnu": Brewbot, a floating pixel robot that sets up a 1:1.
 * A short, warm chat asks who / why / how to meet / when, then /api/coffee emails Vishnu.
 * Time works for anyone anywhere: visitors pick a day and a part of THEIR day
 * (or "I'm flexible"); Vishnu confirms the exact time by email.
 * Open it from anywhere with: window.dispatchEvent(new Event("open-coffee"))
 */

const WHO = ["Founder", "Hiring", "Fellow designer", "Student", "Just saying hi", "Something else"] as const;
const WHO_REPLY: Record<string, string> = {
  Founder: "Oh, lovely. Vishnu has a real soft spot for people building something from scratch.",
  Hiring: "Ah, exciting! He'd be glad to hear what you're putting together.",
  "Fellow designer": "A fellow designer! Those are always his favourite chats.",
  Student: "That's great. He remembers being new, so ask him anything.",
  "Just saying hi": "Honestly, the best reason there is.",
  "Something else": "Ooh, a mystery. I like it.",
};
const MODES = [
  { id: "video", label: "Video call", reply: "Perfect. He'll send you a Google Meet link with the invite." },
  { id: "phone", label: "Phone call", reply: "A good old phone call. Nice." },
  { id: "in-person", label: "Meet in person", reply: "A real cup, even better." },
  { id: "email", label: "Just email first", reply: "Easy. He'll write to you first and you can take it from there." },
] as const;
/** typed words that mean "actually, let's do it this way": they switch the meeting type from any step */
const SWITCH: { id: (typeof MODES)[number]["id"]; re: RegExp }[] = [
  { id: "email", re: /\b(e-?mail|mail me|by mail|write to me|text me)\b/i },
  { id: "video", re: /\b(video|zoom|google meet|meet link|teams|online)\b/i },
  { id: "phone", re: /\b(phone|call me|ring me|whats ?app)\b/i },
  { id: "in-person", re: /\b(in[ -]person|meet up|meet in person|face to face|coffee shop)\b/i },
];
const BACK = /^\s*(back|go back|undo|wait|oops|wrong|change( (it|that|this|my answer))?|edit)\b/i;
const PARTS = [
  { id: "morning", label: "Morning", hour: 10 },
  { id: "afternoon", label: "Afternoon", hour: 14 },
  { id: "evening", label: "Evening", hour: 18 },
  { id: "any", label: "Any time that day", hour: 12 },
] as const;

type Step = "name" | "who" | "topic" | "mode" | "phone" | "city" | "day" | "part" | "email" | "code" | "review" | "edit" | "sending" | "done";
/** keeps a verified email on this browser so a returning visitor isn't asked for a code again */
const PROOF_KEY = "vrp-brewbot-email-v1";
/** what to edit from the summary, and the step that asks it */
const EDITS: { label: string; step: Step }[] = [
  { label: "Name", step: "name" },
  { label: "What it's about", step: "topic" },
  { label: "How we meet", step: "mode" },
  { label: "When", step: "day" },
  { label: "Email", step: "email" },
];
type Msg = { from: "bot" | "me"; text: string };
type Answers = { name: string; who: string; topic: string; mode: string; phone: string; city: string; day: string; part: string; email: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s().-]{7,20}$/;
const empty: Answers = { name: "", who: "", topic: "", mode: "", phone: "", city: "", day: "", part: "", email: "" };
const first = (n: string) => n.split(" ")[0];

/** The visitor's next 10 days (their own calendar), as YYYY-MM-DD, from tomorrow. */
function nextDays() {
  const out: string[] = [];
  const t = new Date();
  for (let i = 1; i <= 10; i++) {
    const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
  }
  return out;
}
const asLocal = (iso: string, h = 12) => new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10), h);
const dayLabel = (iso: string) => {
  const d = asLocal(iso);
  const tmr = new Date(); tmr.setDate(tmr.getDate() + 1);
  if (d.toDateString() === tmr.toDateString()) return "Tomorrow";
  return d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
};
const vishnuNow = () => new Date().toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });

export function CoffeeBot() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("name");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [a, setA] = useState<Answers>(empty);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  const token = useRef("");
  const greeted = useRef(false);
  const hp = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const timers = useRef<number[]>([]);
  /** the steps answered so far, for "back" */
  const trail = useRef<Step[]>([]);
  /** true while fixing one answer from the summary: once it's answered, back to the summary */
  const editing = useRef(false);
  /** signed proof that a.email was verified (from /api/coffee/verify) */
  const proof = useRef("");
  const [busy, setBusy] = useState(false);
  const tz =typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC";
  const sameZone = tz === "Asia/Kolkata" || tz === "Asia/Calcutta";

  // a small "Coffee?" bubble, once per visit, until the bot is opened
  // Brewbot lives on the black frame at the bottom of the screen and strolls along it,
  // between the rounded corners. Hover stops it (it hops into its box); a click opens
  // the chat right above wherever it's standing. Now and then it says something.
  const launcher = useRef<HTMLButtonElement>(null);
  const openRef = useRef(false);
  const [panelRight, setPanelRight] = useState<number | null>(null);
  useEffect(() => { openRef.current = open; }, [open]);
  useEffect(() => {
    const el = launcher.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const corner = () => parseFloat(getComputedStyle(el).getPropertyValue("--bzr")) || 48;
    const min = () => corner() + 6;
    const max = () => window.innerWidth - corner() - el.offsetWidth - 6;
    let right = min() + 30;
    let timer = 0;

    // arrive only once the rounded screen frame has fully settled (faded in and scaled to size):
    // wait out the home intro and the frame's own transition, pause a beat,
    // then rise up from behind the black frame and step on top of it
    let settledFor = 0;
    const frameSettled = () => {
      if (document.querySelector("[data-intro-loader]")) return false;
      const crt = document.querySelector<HTMLElement>("[data-crt]");
      if (!crt) return true;
      const cs = getComputedStyle(crt);
      const scaled = cs.transform === "none" || /^matrix\(1, 0, 0, 1,/.test(cs.transform);
      return parseFloat(cs.opacity) >= 0.99 && scaled;
    };
    const arrive = window.setInterval(() => {
      settledFor = frameSettled() ? settledFor + 1 : 0;
      if (settledFor < 2) return; // settled on two checks in a row, not mid-transition
      window.clearInterval(arrive);
      window.setTimeout(() => {
        el.dataset.arrived = "rising";
        window.setTimeout(() => { el.dataset.arrived = "up"; }, still ? 0 : 900);
      }, still ? 0 : 700);
    }, 150);
    let hovered = false;
    el.style.right = `${right}px`;

    const walkTo = (r: number) => {
      r = Math.min(Math.max(r, min()), Math.max(min(), max()));
      const dist = Math.abs(r - right);
      if (dist < 4) return;
      const secs = Math.max(0.8, dist / 60);
      el.dataset.walking = "";
      el.dataset.facing = r > right ? "left" : "right";
      el.style.setProperty("--walk", `${secs}s`);
      el.style.right = `${r}px`;
      right = r;
      window.setTimeout(() => { if (el.style.right === `${r}px`) delete el.dataset.walking; }, secs * 1000);
    };
    // when a Brewbot button ([data-brewbot-perch]) is on screen, jump onto it and dance;
    // scroll away and it hops back down to the frame
    let perched: HTMLElement | null = null;
    const place = () => {
      if (!perched) return;
      const r = perched.getBoundingClientRect();
      el.style.right = `${window.innerWidth - (r.left + r.width / 2) - el.offsetWidth / 2}px`;
      el.style.bottom = `${window.innerHeight - r.top - 4}px`;
    };
    const jump = (secs: number) => {
      el.style.setProperty("--walk", `${secs}s`);
      el.style.setProperty("--jump", `${secs}s`);
      el.dataset.jumping = "";
      window.setTimeout(() => {
        delete el.dataset.jumping;
        if (perched) { el.style.setProperty("--walk", "0s"); el.style.setProperty("--jump", "0s"); }
      }, secs * 1000);
    };
    const checkPerch = () => {
      const btn = document.querySelector<HTMLElement>("[data-brewbot-perch]");
      const r = btn?.getBoundingClientRect();
      const inView = !!btn && !!r && r.width > 0 && r.top > window.innerHeight * 0.12 && r.bottom < window.innerHeight * 0.92;
      // and nothing is covering it (a reader overlay or dialog opened on top): check the button's
      // lower half, below where Brewbot stands
      const top = inView ? document.elementFromPoint(r!.left + r!.width / 2, r!.top + r!.height * 0.75) : null;
      const visible = inView && !!top && (top === btn || btn!.contains(top));
      if (visible && !perched && !openRef.current) {
        perched = btn!;
        delete el.dataset.walking;
        el.dataset.perch = "";
        jump(still ? 0 : 0.7);
        place();
      } else if (perched && (!visible || openRef.current)) {
        perched = null;
        delete el.dataset.perch;
        jump(still ? 0 : 0.6);
        el.style.bottom = "";
        el.style.right = `${right}px`;
      } else if (perched) place();
    };
    // at most once a frame while scrolling: checkPerch measures layout
    let perchFrame = 0;
    const onScroll = () => { if (!perchFrame) perchFrame = requestAnimationFrame(() => { perchFrame = 0; checkPerch(); }); };
    window.addEventListener("scroll", onScroll, { passive: true });
    const perchPoll = window.setInterval(checkPerch, 700); // page changes, resizes

    const stop = () => {
      if (perched) { hovered = true; return; }
      hovered = true;
      right = window.innerWidth - el.getBoundingClientRect().right;
      el.style.setProperty("--walk", "0s");
      el.style.right = `${right}px`;
      delete el.dataset.walking;
    };
    const go = () => { hovered = false; };
    const tick = () => {
      if (!hovered && !openRef.current && !still && !perched) {
        // a stroll: sometimes short, sometimes across the screen
        const span = max() - min();
        const r = Math.random() < 0.6 ? right + (Math.random() - 0.5) * Math.min(420, span) : min() + Math.random() * span;
        walkTo(r);
      }
      timer = window.setTimeout(tick, 6000 + Math.random() * 6000);
    };
    el.addEventListener("pointerenter", stop);
    el.addEventListener("focus", stop);
    el.addEventListener("pointerleave", go);
    el.addEventListener("blur", go);
    timer = window.setTimeout(tick, 3000);
    const keepInside = () => walkTo(right);
    window.addEventListener("resize", keepInside);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(arrive);
      window.clearInterval(perchPoll);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(perchFrame);
      window.removeEventListener("resize", keepInside);
      el.removeEventListener("pointerenter", stop);
      el.removeEventListener("focus", stop);
      el.removeEventListener("pointerleave", go);
      el.removeEventListener("blur", go);
    };
  }, []);

  // little things Brewbot says while it walks
  const LINES = [
    "Psst… fancy a coffee chat with Vishnu? ☕",
    "Click me to book a 1:1 with Vishnu",
    "Founder? Hiring? Let's set up a chat!",
    "Ask me how to connect with Vishnu",
    "Online or over a real cup, your call ☕",
  ];
  const [line, setLine] = useState<string | null>(null);
  useEffect(() => {
    if (open) { setLine(null); return; }
    let i = 0;
    let hide = 0;
    // never talk over someone who's scrolling: hide at once, and stay quiet until the page is still
    let lastScroll = 0;
    const onScroll = () => { lastScroll = Date.now(); window.clearTimeout(hide); setLine(null); };
    window.addEventListener("scroll", onScroll, { passive: true });
    const show = () => {
      if (Date.now() - lastScroll < 3000) return;
      setLine(LINES[i++ % LINES.length]);
      hide = window.setTimeout(() => setLine(null), 4500);
    };
    const first = window.setTimeout(show, 5000);
    const every = window.setInterval(show, 22000);
    return () => { clearTimeout(first); clearInterval(every); clearTimeout(hide); window.removeEventListener("scroll", onScroll); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  /** open the chat just above where Brewbot is standing */
  const toggle = () => {
    const el = launcher.current;
    if (!open && el) {
      const box = el.getBoundingClientRect();
      const w = Math.min(384, window.innerWidth - 28);
      const center = box.left + box.width / 2;
      const left = Math.min(Math.max(center - w / 2, 14), window.innerWidth - w - 14);
      setPanelRight(window.innerWidth - left - w);
    }
    setOpen((o) => !o);
  };

  useEffect(() => {
    const go = () => setOpen(true);
    window.addEventListener("open-coffee", go);
    return () => { window.removeEventListener("open-coffee", go); timers.current.forEach(clearTimeout); };
  }, []);

  useEffect(() => {
    if (!open) return;
    try { sessionStorage.setItem("vrp-coffee-opened", "1"); } catch {}
    if (!greeted.current) {
      greeted.current = true;
      ask("name", ["Hi! I'm Brewbot ☕", "I help people grab a coffee chat with Vishnu, online or in person. It takes about a minute."]);
    }
    if (!token.current) fetch("/api/coffee").then((r) => r.json()).then((j) => (token.current = j.token)).catch(() => {});
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" }); }, [msgs, typing, step]);
  useEffect(() => { if (open && !typing) field.current?.focus({ preventScroll: true }); }, [open, typing, step]);

  /** Brewbot speaks one bubble at a time, with a natural typing pause */
  function say(lines: string[], then?: Step) {
    setTyping(true);
    let at = 450;
    lines.forEach((text, i) => {
      at += Math.min(1100, 300 + text.length * 12);
      timers.current.push(window.setTimeout(() => {
        setMsgs((m) => [...m, { from: "bot", text }]);
        if (i === lines.length - 1) { setTyping(false); if (then) setStep(then); }
      }, at));
    });
  }
  const me = (text: string) => setMsgs((m) => [...m, { from: "me", text }]);
  const set = (patch: Partial<Answers>) => setA((x) => ({ ...x, ...patch }));

  /** the question for each step; `lead` is what Brewbot says first */
  function ask(next: Step, lead: string[] = []) {
    if (trail.current[trail.current.length - 1] !== next) trail.current.push(next);
    const q: Partial<Record<Step, string>> = {
      name: "What's your name?",
      who: "And what brings you here?",
      topic: "What would you like to talk about? A line or two is plenty, it just helps him come prepared.",
      mode: "How would you like to meet?",
      phone: "What number should he call? Please add your country code.",
      city: "Vishnu lives in Kerala, India. Which city are you in? If you're close by, or he's ever in your part of the world, he'd love to meet.",
      day: sameZone
        ? "When would suit you? Pick a day."
        : `When suits you? Pick a day on your calendar. It's ${vishnuNow()} for Vishnu in India right now, and he's happy to work around your time zone.`,
      part: sameZone ? "Which part of the day?" : "Which part of your day works best?",
      email: "Last thing: what's your email? He'll confirm everything there.",
    };
    say([...lead, ...(q[next] ? [q[next]!] : [])], next);
  }
  /** move on; while fixing one answer from the summary, go straight back to it (unless this answer needs a follow-up) */
  function next(step: Step, lead: string[] = []) {
    if (editing.current && !["phone", "city", "part", "code"].includes(step)) {
      editing.current = false;
      return say([...lead, "Updated. Here's your summary again."], "review");
    }
    ask(step, lead);
  }
  /** "back": re-ask the previous question */
  function back() {
    timers.current.forEach(clearTimeout);
    setTyping(false); setError(""); setInput("");
    trail.current.pop();
    const prev = trail.current.pop() ?? "name";
    ask(prev, ["Sure, let's go back a step."]);
  }
  /** set how they'd like to meet, then ask what that needs */
  function pickMode(id: string, lead: string[] = []) {
    const m = MODES.find((x) => x.id === id)!;
    set({ mode: m.id });
    if (m.id === "phone") return next("phone", [...lead, m.reply]);
    if (m.id === "in-person") return next("city", [...lead, m.reply]);
    if (m.id === "email") { set({ day: "flexible", part: "any" }); return next(a.email ? "review" : "email", [...lead, m.reply]); }
    return next("day", [...lead, m.reply]);
  }

  /** step 1 of the email check: send a code (or skip it if this browser already verified the address) */
  async function sendCode(email: string) {
    try {
      const saved = JSON.parse(localStorage.getItem(PROOF_KEY) || "{}") as { email?: string; proof?: string };
      if (saved.email === email.toLowerCase() && saved.proof) { proof.current = saved.proof; editing.current = false; return say(["You're already verified on this browser. Here's a quick summary. Does it look right?"], "review"); }
    } catch {}
    setBusy(true);
    try {
      const res = await fetch("/api/coffee/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, name: a.name }) });
      const j = await res.json().catch(() => ({}));
      if (res.status === 503) { editing.current = false; return say(["Here's a quick summary. Does it look right?"], "review"); } // no email check on this server
      if (!res.ok || !j.ok) { setError(j.error || "I couldn't send the code. Could you try again?"); return setStep("email"); }
      if (trail.current[trail.current.length - 1] !== "code") trail.current.push("code");
      say([
        `I've sent a 6-digit code to ${email}.`,
        j.dev ? "(Dev mode: it's in the server log.)" : "Type it here so I know it's really you. Check spam if it isn't there in a minute.",
      ], "code");
    } catch {
      setError("I couldn't reach the server. Check your connection and try again?"); setStep("email");
    } finally { setBusy(false); }
  }
  /** step 2: check the code; the proof goes with the request */
  async function checkCode(code: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/coffee/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: a.email, code }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.ok) return setError(j.error || "That code didn't work. Try again?");
      proof.current = j.proof;
      try { localStorage.setItem(PROOF_KEY, JSON.stringify({ email: a.email.toLowerCase(), proof: j.proof })); } catch {}
      me("••••••"); setInput(""); editing.current = false;
      say(["Thanks, you're verified ✓", "Here's a quick summary. Does it look right?"], "review");
    } catch {
      setError("I couldn't reach the server. Check your connection and try again?");
    } finally { setBusy(false); }
  }

  function answer(value: string) {
    setError("");
    const v = value.trim();
    if (!v) return;
    // "back", "change that", "oops"... from any typed step
    if (step !== "topic" && BACK.test(v)) { me(v); return back(); }
    // "email please", "video instead"... switches how they'd like to meet, wherever they are
    if (["phone", "city", "email", "code"].includes(step) && !EMAIL.test(v) && !/^\d{6}$/.test(v)) {
      const sw = SWITCH.find((x) => x.re.test(v));
      if (sw && sw.id !== a.mode && !(step === "email" && sw.id === "email")) {
        me(v); setInput("");
        const as = { email: "email", video: "a video call", phone: "a phone call", "in-person": "in person" }[sw.id];
        return pickMode(sw.id, [`No problem, let's do ${as} instead.`]);
      }
    }
    switch (step) {
      case "name": {
        if (v.length < 2) return setError("Just a first name is perfect.");
        const name = v.slice(0, 80);
        me(name); set({ name }); setInput("");
        return next("who", [`Lovely to meet you, ${first(name)}!`]);
      }
      case "who":
        me(v); set({ who: v });
        return next("topic", [WHO_REPLY[v] ?? "Nice."]);
      case "topic":
        if (v.length < 8) return setError("Just a little more? Even one sentence helps.");
        me(v); set({ topic: v.slice(0, 1500) }); setInput("");
        return next("mode", ["That sounds like a good conversation."]);
      case "mode": {
        me(MODES.find((x) => x.id === v)!.label);
        return pickMode(v);
      }
      case "phone":
        if (!PHONE.test(v)) return setError("That number looks a little off. Try with the country code, like +44 20 7946 0000. Or type “email instead” or “back”.");
        me(v); set({ phone: v }); setInput("");
        return next("day", ["Got it."]);
      case "city":
        if (v.length < 2) return setError("Just the city is fine.");
        me(v); set({ city: v.slice(0, 80) }); setInput("");
        return next("day", [`${v.split(",")[0]}, noted.`]);
      case "day":
        if (v === "flexible") {
          me("I'm flexible"); set({ day: "flexible", part: "any" });
          return next("email", ["Easy-going. Vishnu will suggest a few times that work in your time zone."]);
        }
        me(dayLabel(v)); set({ day: v });
        return next("part");
      case "part": {
        const p = PARTS.find((x) => x.id === v)!;
        me(p.label); set({ part: p.id });
        return next("email", ["Great. Vishnu will confirm an exact time by email."]);
      }
      case "email":
        if (!EMAIL.test(v)) return setError("Hmm, that email doesn't look quite right.");
        me(v); set({ email: v }); setInput("");
        if (proof.current && v.toLowerCase() !== a.email.toLowerCase()) proof.current = "";
        return void sendCode(v);
      case "code":
        if (!/^\d{6}$/.test(v)) return setError("The code is 6 digits.");
        return void checkCode(v);
    }
  }

  /** from the summary: pick one answer to fix */
  function edit(target: Step) {
    setError("");
    if (target === "review") return restart();
    me(EDITS.find((e) => e.step === target)?.label ?? "Something else");
    editing.current = true;
    ask(target, ["Sure."]);
  }

  async function book() {
    setError(""); setStep("sending");
    const part = PARTS.find((x) => x.id === a.part);
    const start = a.day && a.day !== "flexible" && part ? asLocal(a.day, part.hour).toISOString() : "";
    try {
      const res = await fetch("/api/coffee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...a, start, tz, token: token.current, proof: proof.current, website: hp.current?.value ?? "" }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.ok) {
        // the server wants a verified email: send a code
        if (typeof j.error === "string" && j.error.startsWith("Let's confirm")) { proof.current = ""; setStep("email"); return void sendCode(a.email); }
        setError(j.error || "Something went wrong. Could you try again?"); setStep("review"); return;
      }
      say([
        `Done! Your request is with Vishnu, ${first(a.name)}.`,
        a.mode === "email"
          ? `He'll write to ${a.email}, usually within a day.`
          : `He'll write to ${a.email}, usually within a day, to settle the time${a.mode === "video" ? " and send a meeting link" : ""}.`,
        "Thanks for stopping by. Talk soon! ☕",
      ], "done");
    } catch {
      setError("I couldn't reach the server. Check your connection and try again?"); setStep("review");
    }
  }

  function restart() {
    timers.current.forEach(clearTimeout);
    setMsgs([]); setA(empty); setInput(""); setError(""); setTyping(false);
    trail.current = []; editing.current = false;
    ask("name", ["No problem, let's start fresh."]);
  }

  const modeLabel = MODES.find((m) => m.id === a.mode)?.label;
  const whenLabel = a.mode === "email" || a.day === "flexible" ? "Flexible, Vishnu will suggest times" : a.day ? `${dayLabel(a.day)}, ${PARTS.find((p) => p.id === a.part)?.label.toLowerCase() ?? ""}` : "";
  const textStep = step === "name" || step === "topic" || step === "email" || step === "phone" || step === "city" || step === "code";
  /** a way back from every question after the first */
  const canBack = !typing && !busy && trail.current.length > 1 && !["review", "edit", "sending", "done"].includes(step);
  const placeholder: Partial<Record<Step, string>> = {
    name: "Your name",
    topic: "e.g. I'm building a fintech app and would love feedback on onboarding",
    email: "you@company.com",
    phone: "+44 20 7946 0000",
    city: "e.g. Kochi, Bengaluru, Dubai",
    code: "6-digit code",
  };

  return (
    <>
      <button
        ref={launcher}
        type="button"
        className={s.launcher}
        data-open={open || undefined}
        onClick={toggle}
        aria-expanded={open}
        aria-controls="coffee-panel"
        aria-label={open ? "Close Coffee with Vishnu" : "Coffee with Vishnu: set up a 1:1"}
      >
        {line && !open && <span key={line} className={s.peek} aria-hidden="true">{line}</span>}
        <Bot />
        <span className={s.stars} aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((i) => <i key={i} style={{ ["--n" as string]: i }} />)}
        </span>
      </button>

      {open && (
        <div id="coffee-panel" className={s.panel} role="dialog" aria-label="Coffee with Vishnu" style={panelRight !== null ? { right: panelRight } : undefined}>
          <header className={s.head}>
            <span className={s.headBot} aria-hidden="true"><Bot small /></span>
            <div>
              <span className={s.kicker}>Brewbot · online</span>
              <h2 className={s.title}>Coffee with Vishnu</h2>
            </div>
            <button type="button" className={s.close} onClick={() => setOpen(false)} aria-label="Close">✕</button>
          </header>

          <div ref={log} className={s.log} aria-live="polite">
            {msgs.map((m, i) => <p key={i} className={m.from === "bot" ? s.bot : s.me}>{m.text}</p>)}
            {typing && <p className={`${s.bot} ${s.typing}`} aria-label="Brewbot is typing"><i /><i /><i /></p>}

            {!typing && step === "who" && <Chips items={[...WHO]} onPick={answer} />}
            {!typing && step === "mode" && <Chips items={MODES.map((m) => m.label)} values={MODES.map((m) => m.id)} onPick={answer} />}
            {!typing && step === "day" && (() => {
              const days = nextDays();
              return <Chips items={[...days.map(dayLabel), "I'm flexible"]} values={[...days, "flexible"]} onPick={answer} />;
            })()}
            {!typing && step === "part" && <Chips items={PARTS.map((p) => p.label)} values={PARTS.map((p) => p.id)} onPick={answer} />}

            {(step === "review" || step === "sending") && !typing && (
              <div className={s.ticket}>
                <span className={s.ticketHead}>☕ Coffee chat</span>
                <dl>
                  <dt>Name</dt><dd>{a.name}</dd>
                  <dt>About</dt><dd>{a.topic}</dd>
                  <dt>How</dt><dd>{modeLabel}{a.mode === "phone" && ` · ${a.phone}`}{a.mode === "in-person" && ` · ${a.city}`}</dd>
                  <dt>When</dt><dd>{whenLabel}{a.day !== "flexible" && !sameZone && <small> (your time)</small>}</dd>
                  <dt>Email</dt><dd>{a.email}</dd>
                </dl>
                <div className={s.ticketActions}>
                  <button type="button" className={s.primary} onClick={book} disabled={step === "sending"}>
                    {step === "sending" ? "Sending…" : "Send to Vishnu ▸"}
                  </button>
                  <button type="button" className={s.link} onClick={() => { me("Change something"); say(["Sure. What would you like to change?"], "edit"); }} disabled={step === "sending"}>Change something</button>
                </div>
              </div>
            )}
            {!typing && step === "edit" && (
              <Chips items={[...EDITS.map((e) => e.label), "Start over"]} values={[...EDITS.map((e) => e.step), "review"]} onPick={(v) => edit(v as Step)} />
            )}

            {/* never stuck: a way back, another way to meet, or a new code */}
            {canBack && (
              <div className={s.quick}>
                <button type="button" onClick={() => { me("Back"); back(); }}>← Back</button>
                {(step === "phone" || step === "city") && (
                  <>
                    <button type="button" onClick={() => { me("Email instead"); setInput(""); setError(""); pickMode("email", ["No problem."]); }}>Email instead</button>
                    <button type="button" onClick={() => { me("Video call instead"); setInput(""); setError(""); pickMode("video", ["No problem."]); }}>Video call instead</button>
                  </>
                )}
                {step === "code" && (
                  <>
                    <button type="button" onClick={() => { setError(""); void sendCode(a.email); }}>Send a new code</button>
                    <button type="button" onClick={() => { me("Use a different email"); setError(""); proof.current = ""; ask("email", ["Sure."]); }}>Different email</button>
                  </>
                )}
              </div>
            )}
            {step === "done" && !typing && <button type="button" className={s.link} onClick={restart}>Set up another chat</button>}
          </div>

          {error && <p className={s.error} role="alert">{error}</p>}

          {textStep && (
            <form className={s.composer} onSubmit={(e) => { e.preventDefault(); answer(input); }}>
              {step === "topic" ? (
                <textarea
                  ref={field as React.RefObject<HTMLTextAreaElement>}
                  value={input} rows={2} maxLength={1500} disabled={typing}
                  placeholder={placeholder.topic}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); answer(input); } }}
                  aria-label="What would you like to talk about?"
                />
              ) : (
                <input
                  ref={field as React.RefObject<HTMLInputElement>}
                  value={input} disabled={typing || busy}
                  type={step === "email" ? "email" : step === "phone" ? "tel" : "text"}
                  inputMode={step === "phone" ? "tel" : step === "code" ? "numeric" : undefined}
                  autoComplete={step === "email" ? "email" : step === "phone" ? "tel" : step === "city" ? "address-level2" : step === "code" ? "one-time-code" : "given-name"}
                  maxLength={step === "email" ? 120 : 80}
                  placeholder={placeholder[step]}
                  onChange={(e) => setInput(e.target.value)}
                  aria-label={placeholder[step]}
                />
              )}
              <button type="submit" className={s.send} disabled={typing || busy || !input.trim()} aria-label="Send">{busy ? "…" : "▸"}</button>
            </form>
          )}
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
export function Bot({ small }: { small?: boolean }) {
  return (
    <svg className={small ? s.botSmall : s.botSvg} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="11" y="0" width="2" height="2" fill="#ffd43b" className={s.antenna} />
      <rect x="11.5" y="2" width="1" height="2" fill="#0b0b0b" />
      <rect x="5" y="4" width="14" height="10" fill="#0b0b0b" />
      <rect x="6" y="5" width="12" height="8" fill="#fdfdfb" />
      <g className={s.eyes}>
        <rect x="8" y="7" width="2" height="3" fill="#0b0b0b" />
        <rect x="14" y="7" width="2" height="3" fill="#0b0b0b" />
      </g>
      <rect x="7" y="10" width="1" height="1" fill="#ff9e9e" />
      <rect x="16" y="10" width="1" height="1" fill="#ff9e9e" />
      <rect x="10" y="11" width="4" height="1" fill="#0b0b0b" />
      <rect x="3" y="7" width="2" height="4" fill="#ffd43b" />
      <rect x="19" y="7" width="2" height="4" fill="#ffd43b" />
      <rect x="7" y="14" width="10" height="7" fill="#ffd43b" />
      <rect x="7" y="14" width="10" height="1" fill="#0b0b0b" />
      <rect x="11" y="16" width="2" height="2" fill="#0b0b0b" />
      <g className={s.cup}>
        <rect x="16" y="17" width="5" height="4" fill="#fdfdfb" stroke="#0b0b0b" strokeWidth=".6" />
        <rect x="21" y="18" width="1" height="2" fill="#0b0b0b" />
        <rect x="17" y="18" width="3" height="1" fill="#8a5a2b" />
        <rect className={s.steam} x="17.5" y="14" width="1" height="2" fill="#bbb" />
        <rect className={`${s.steam} ${s.steam2}`} x="19" y="13" width="1" height="2" fill="#bbb" />
      </g>
      <rect x="8" y="21" width="3" height="2" fill="#0b0b0b" />
      <rect x="13" y="21" width="3" height="2" fill="#0b0b0b" />
    </svg>
  );
}
