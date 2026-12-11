"use client";

import { useState } from "react";
import s from "./pages.module.css";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={s.copyRow}>
      <button
        type="button"
        className={s.copyBtn}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2200);
          } catch {}
        }}
      >
        Copy email
      </button>
      <span className={s.copied} role="status" aria-live="polite">
        {copied ? "copied, talk soon!" : ""}
      </span>
    </div>
  );
}
