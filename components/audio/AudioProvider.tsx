"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { audio, type AudioState, type Scene } from "@/lib/audio/AudioManager";

const serverState: AudioState = {
  enabled: false,
  running: false,
  volumes: { master: 0.8, music: 0.55, ambience: 0.5, sfx: 0.7 },
  scene: "none",
};

/** Subscribe to the audio engine without re-rendering on every frame. */
export function useAudioState() {
  return useSyncExternalStore(audio.subscribe, audio.getState, () => serverState);
}

/**
 * Initialises the engine (reads the saved preference; never plays) and keeps
 * the music in step with whichever [data-audio-scene] fills the middle of the
 * viewport. A scene must hold for 600 ms before the mix changes, so fast
 * scrolling never thrashes the soundtrack.
 */
export function AudioProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    audio.init();
    // QA handle in development only: window.__vrpAudio.getState()
    if (process.env.NODE_ENV === "development") (window as unknown as { __vrpAudio: typeof audio }).__vrpAudio = audio;
  }, []);

  useEffect(() => {
    let raf = 0;
    let pending: Scene | null = null;
    let timer: number | undefined;

    const pick = () => {
      raf = 0;
      const y = window.innerHeight * 0.5;
      let found: Scene = "none";
      document.querySelectorAll<HTMLElement>("[data-audio-scene]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= y && r.bottom >= y) found = el.dataset.audioScene as Scene;
      });
      if (found === pending) return;
      pending = found;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => audio.setScene(found), 600);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(pick);
    };
    const t = window.setTimeout(pick, 100);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  return <>{children}</>;
}
