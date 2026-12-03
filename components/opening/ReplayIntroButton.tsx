"use client";

import { usePathname, useRouter } from "next/navigation";
import { track } from "@/lib/analytics";
import { requestReplay } from "./replay";

/** "Replay intro" — the only way the computer opening plays again unasked. */
export function ReplayIntroButton({ className, onDone }: { className?: string; onDone?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <button
      type="button"
      className={className}
      style={className ? undefined : { background: "none", border: 0, color: "inherit", font: "inherit", textTransform: "inherit", letterSpacing: "inherit", cursor: "pointer", minHeight: 44, padding: 0 }}
      onClick={() => {
        track("intro_replayed", { from: pathname });
        onDone?.();
        requestReplay(pathname, router.push);
      }}
    >
      Replay intro ↺
    </button>
  );
}
