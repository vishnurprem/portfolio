import { ComputerPortal } from "@/components/opening/ComputerPortal";
import { Hero } from "@/components/cinematic/Hero";
import { Origin } from "@/components/storytelling/Origin";
import { NowShowing } from "@/components/projects/NowShowing";
import { BehindTheFrames } from "@/components/storytelling/BehindTheFrames";
import { BeyondTheFrames } from "@/components/storytelling/BeyondTheFrames";
import { ChapterIndicator } from "@/components/navigation/ChapterIndicator";
import { profile } from "@/content/profile";

/**
 * THE NEXT FRAME — homepage storyboard (V3)
 * 00 It all started with a computer.      — ComputerPortal: startup
 * 01 Scroll. Let me show you my world.    — ComputerPortal: camera push-in
 * 02 Hi, I'm Vishnu.                      — Hero + Fragments of Me
 * 03 Here's how I got here.               — Origin + the Living Frame
 * 04 Here's what I've created.            — selected work
 * 05 There's more to me than design.      — creative playground strip
 * 06 Let's have a coffee.                 — global ending (layout.tsx)
 */
export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    url: profile.siteUrl,
    address: { "@type": "PostalAddress", addressRegion: "Kerala", addressCountry: "IN" },
    knowsAbout: ["Product design", "User experience design", "Interaction design", "Motion design"],
    ...(profile.linkedin ? { sameAs: [profile.linkedin] } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ChapterIndicator />
      <ComputerPortal>
        <Hero />
      </ComputerPortal>
      <Origin />
      <BehindTheFrames />
      <NowShowing />
      <BeyondTheFrames />
    </>
  );
}
