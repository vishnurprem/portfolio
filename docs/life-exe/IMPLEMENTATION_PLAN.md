# Implementation plan

Fastest route to a high-quality working experience: prove the journey with provisional art, then swap in real assets without changing the timeline.

## Done (2026-12-15)
1. Hidden route `/aboutv2`, own layout, noindex + robots disallow.
2. Scroll engine (`data-show`, `data-t`, `--p`) on native scroll, rAF-throttled.
3. Arcade controller + full text version.
4. Vertical slice S00–S03 with provisional SVG art; portrait recomposition; reduced-motion rules.

## Next, in order
1. **References in** (REFERENCE_CHECKLIST) → asset generation prompts per manifest ID (ASSET_GENERATION_PROMPTS.md).
2. **S01 hotspots + memory inventory** (localStorage, optional, never blocks scrolling).
3. **S04 Career** using real project imagery already in `public/images/work`.
4. **S02 OS switcher** and **S03 Remix-a-memory** (needs original clip and soundtracks).
5. **S05–S07** and the portal entry from the live portfolio.
6. **Audio** (off by default) via Web Audio, like the game.
7. **Real assets**: Kerala layers, room, IBM hero (decide 3D vs 2.5D per DECISIONS), characters.
8. Polish + QA_TEST_PLAN, then swap `/about` → LIFE.EXE (keep old About as a "short version" link).

## Performance budget (initial)
- Slice ships zero images and zero 3D: SVG + CSS only, JS ≈ engine + React. Keep first load under ~150 KB JS for the route.
- Per scene later: ≤ 400 KB images (AVIF/WebP), lazy-loaded one scene ahead; any GLB ≤ 1.5 MB Draco/Meshopt, loaded only for its scene.
- 60 fps target on a mid laptop; mobile drops ambient loops before anything else.
- Measure with Lighthouse + Performance panel before claiming optimisation.
