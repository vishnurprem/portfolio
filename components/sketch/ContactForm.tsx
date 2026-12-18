"use client";

import { useEffect, useRef, useState } from "react";
import s from "./pages.module.css";
import { track } from "@/lib/analytics";

type Status = { kind: "idle" | "sending" | "sent" | "error"; text?: string };

/**
 * Contact form. No captcha: the server checks a hidden honeypot, a signed
 * time token fetched when the form loads, the origin and a rate limit.
 */
export function ContactForm() {
  const token = useRef<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const fetchToken = () =>
    fetch("/api/contact", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => (token.current = d.token))
      .catch(() => (token.current = null));

  useEffect(() => {
    fetchToken();
  }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, token: token.current }),
      });
      const out = await res.json().catch(() => ({}));
      if (res.ok && out.ok) {
        // only after the server confirmed it; spam caught by the honeypot isn't counted, and no form data is sent
        if (!out.skipped) track("contact_sent");
        form.reset();
        setStatus({ kind: "sent", text: "Got it, thank you! I'll get back to you soon." });
      } else {
        setStatus({ kind: "error", text: out.error || "Something went wrong. Please try again." });
      }
    } catch {
      setStatus({ kind: "error", text: "Couldn't reach the server. Check your connection and try again." });
    }
    fetchToken(); // a fresh token for the next send
  };

  return (
    <form className={s.form} onSubmit={onSubmit} noValidate={false} onInput={() => track("contact_form_start", {}, "once:page")}>
      <div className={s.formRow}>
        <label className={s.field}>
          <span>Name</span>
          <input name="name" type="text" autoComplete="name" required minLength={2} maxLength={80} />
        </label>
        <label className={s.field}>
          <span>Phone</span>
          <input name="phone" type="tel" autoComplete="tel" required pattern="\+?[\d\s().\-]{7,20}" maxLength={20} />
        </label>
      </div>
      <label className={s.field}>
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" required maxLength={120} />
      </label>
      <label className={s.field}>
        <span>Message</span>
        <textarea name="message" rows={6} required minLength={10} maxLength={3000} />
      </label>

      {/* honeypot: hidden from people and screen readers, irresistible to bots */}
      <div className={s.hp} aria-hidden="true">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className={s.formFoot}>
        <button type="submit" className={s.btn} disabled={status.kind === "sending"}>
          {status.kind === "sending" ? "Sending…" : "Send message"} <span aria-hidden="true">→</span>
        </button>
        <p className={s.formStatus} role="status" data-kind={status.kind}>
          {status.text}
        </p>
      </div>
    </form>
  );
}
