# Decisions and limitations

## Decisions
1. **Route:** `/aboutv2` (the brief proposed `/sketch/about`; the site moved to root URLs on 2026-12-15 and the user asked for `/aboutv2`). Own layout, outside the portfolio chrome (nav, footer, CRT bezel, Brewbot), so it can be its own world.
2. **Hidden until ready:** not linked, `noindex`, robots disallow. Becomes `/about` later.
3. **Stack:** existing Next.js 16 + React 19 + TypeScript + CSS modules. The scroll engine is ~40 lines of our own (native scroll → CSS variables) instead of GSAP ScrollTrigger: zero dependencies, exact reversal, no scroll hijacking, and `motion` is already available if a scene needs springs.
4. **No WebGL yet:** Three.js was removed with the old 3D site. The slice proves story, pacing and transitions in 2.5D SVG/CSS first, as the brief's Phase 03 asks. WebGL comes back only where a hero object needs real camera proximity (IBM monitor, arcade), loaded per scene. A 2D fallback is already the default.
5. **Provisional art is SVG** with manifest IDs so each piece can be replaced 1:1 without touching the timeline.
6. **Narration uses only the brief's own lines.** Nothing invented. Missing memories stay out until supplied.
7. **Software UIs are "inspired by":** no Microsoft/Canonical/Nullsoft logos or trademark artwork; names appear as period labels only.

## Known limitations (slice)
- Kid and hardware are provisional drawings with no likeness or model accuracy.
- No hotspots, inventory, audio, OS switcher, remix editor yet.
- Chapters 04–07 are a "loading" list.
- The portal is the page's start, not yet reached from the live portfolio.
- Mobile is recomposed for portrait but not yet tested on a real device.
- Not yet measured with Lighthouse.
