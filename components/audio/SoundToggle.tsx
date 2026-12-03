"use client";

import { useEffect, useId, useRef, useState } from "react";
import { audio, type Channel } from "@/lib/audio/AudioManager";
import { track } from "@/lib/analytics";
import { useAudioState } from "./AudioProvider";
import styles from "./SoundToggle.module.css";

const sliders: { ch: Channel; label: string }[] = [
  { ch: "master", label: "Master" },
  { ch: "music", label: "Music" },
  { ch: "ambience", label: "Ambience" },
  { ch: "sfx", label: "Effects" },
];

/**
 * SOUND OFF / SOUND ON — persistent, keyboard-accessible, muted by default.
 * The small mixer button opens per-channel volume controls.
 */
export function SoundToggle({ compact = false }: { compact?: boolean }) {
  const { enabled, volumes } = useAudioState();
  const [mixer, setMixer] = useState(false);
  const panelId = useId();
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mixer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMixer(false);
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setMixer(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [mixer]);

  const toggle = async () => {
    if (enabled) {
      audio.disable();
    } else {
      await audio.enable();
      audio.sfx("blip");
      track("sound_enabled", {});
    }
  };

  return (
    <div className={styles.wrap} ref={wrap}>
      <button
        type="button"
        className={styles.toggle}
        aria-pressed={enabled}
        onClick={toggle}
        data-on={enabled || undefined}
      >
        <span className={styles.wave} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className={`t-mono ${compact ? "sr-only" : ""}`}>{enabled ? "Sound on" : "Sound off"}</span>
        {compact && <span className="sr-only">{enabled ? "Sound on" : "Sound off"}</span>}
      </button>
      <button
        type="button"
        className={styles.mixerBtn}
        aria-expanded={mixer}
        aria-controls={panelId}
        aria-label="Volume settings"
        onClick={() => setMixer((m) => !m)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" width="14" height="14">
          <path d="M3 2v12M8 2v12M13 2v12" stroke="currentColor" strokeWidth="1.25" />
          <rect x="1.5" y="9" width="3" height="2" fill="currentColor" />
          <rect x="6.5" y="4" width="3" height="2" fill="currentColor" />
          <rect x="11.5" y="7" width="3" height="2" fill="currentColor" />
        </svg>
      </button>
      <div id={panelId} className={styles.panel} data-open={mixer || undefined} role="group" aria-label="Volume">
        {sliders.map((s) => (
          <label key={s.ch} className={styles.row}>
            <span className="t-mono">{s.label}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volumes[s.ch] * 100)}
              onChange={(e) => audio.setVolume(s.ch, Number(e.target.value) / 100)}
            />
          </label>
        ))}
        {!enabled && <p className={`t-mono ${styles.note}`}>Sound is off. Turn it on to hear changes.</p>}
      </div>
    </div>
  );
}
