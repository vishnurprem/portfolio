import { SiteNav } from "@/components/navigation/SiteNav";
import { NextChapter } from "@/components/layout/NextChapter";
import { AudioProvider } from "@/components/audio/AudioProvider";
import { CRTOverlay } from "@/components/layout/CRTOverlay";

/** The original "Next Frame" chrome: nav, chapter footer, CRT overlay and grain. */
export default function ClassicLayout({ children }: { children: React.ReactNode }) {
  return (
    <AudioProvider>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteNav />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <NextChapter />
      <CRTOverlay />
      <div className="grain" aria-hidden="true" />
    </AudioProvider>
  );
}
