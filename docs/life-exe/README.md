# LIFE.EXE — The Curious Kid

The long-form About experience, in development at **`/aboutv2`** (not linked anywhere, `noindex`, disallowed in robots.txt). It will replace `/about` when it's ready.

> Same kid. Bigger playground. The tools have changed. The curiosity hasn't.

## Status (2026-12-15)

**Phase 01 (foundation) — done:** repository review, narrative, storyboard, scroll timeline, asset manifest, reference checklist, decisions.
**Phase 03 (vertical slice) — built, provisional assets:** Portal → Kerala childhood → TV → 2004 computer room (power on, boot, desktop, dial-up) → zoom through the CRT → multimedia universe → closing.

| Implemented and verified in the browser (desktop 1440 wide, mobile 375) | Planned, not built |
|---|---|
| Hidden route, own layout (no portfolio chrome) | Chapters 04–07 (career, collaboration, imagination, ending) |
| Scroll engine: `data-show` / `data-t` driven by native scroll; reverses predictably | Hotspot interactions (bicycle, TV dial, cartridge, curtains, phone) |
| Arcade controller: chapter, progress, prev/next, exit, skip to work | Memory inventory + localStorage |
| Scene 00 portal: hover joystick + screen glow, Press start, dive-in with colour fragments | OS switcher (ME / Ubuntu), Winamp, K300i keypad, Remix-a-memory editor |
| Scene 01 Kerala: 7 parallax layers, rider with spinning wheels, narration, TV bridge | Audio (off by default) |
| Scene 02 room: CRT powers on, boot text, desktop, dial-up progress, camera push into the screen | Reference-based assets and characters |
| Scene 03 universe: psychedelic field, floating props, kinetic title, remix timeline with playhead | Portal entry from the live portfolio About link |
| Text version of the whole story; reduced-motion styles; portrait recomposition | WebGL / 3D hero objects (see DECISIONS) |

## Update — redirection pass (2026-12-15, later)
Scenes 00–03 rebuilt asset-first per the redirection brief: real-time 3D arcade cabinet, shader portal with real childhood photos in depth, photographic collage rider (own heads, real bikes, IK pedalling, switchable vehicles), the Onida TV with working channels, reading mode, memory album, sound toggle. Chapters 04–05 still prototype art. See DECISIONS_AND_LIMITATIONS.md and ASSET_MANIFEST.json (rights column).

## Documents

| # | Document | State |
|---|---|---|
| 1 | [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md) | v1 |
| 2 | [MASTER_NARRATIVE.md](MASTER_NARRATIVE.md) | v1 |
| 3 | [STORYBOARD.md](STORYBOARD.md) | v1 |
| 4 | [SCROLL_TIMELINE.md](SCROLL_TIMELINE.md) | v1, matches code |
| 5 | SCENE_TRANSITIONS.md | in STORYBOARD for now |
| 6 | [ASSET_MANIFEST.json](ASSET_MANIFEST.json) | v1 |
| 7 | ASSET_GENERATION_PROMPTS.md | next, after references arrive |
| 8 | [REFERENCE_CHECKLIST.md](REFERENCE_CHECKLIST.md) | v1 — **needs Vishnu** |
| 9 | INTERACTION_SPECIFICATION.md | next |
| 10 | TECHNICAL_ARCHITECTURE.md | in DECISIONS for now |
| 11 | [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | v1 |
| 12 | PERFORMANCE_BUDGET.md | in IMPLEMENTATION_PLAN for now |
| 13 | ACCESSIBILITY_CHECKLIST.md | next |
| 14 | QA_TEST_PLAN.md | next |
| 15 | [DECISIONS_AND_LIMITATIONS.md](DECISIONS_AND_LIMITATIONS.md) | v1 |

## Code

- `app/aboutv2/` — route and its own layout (fonts: Press Start 2P, Caveat, IBM Plex Mono; Instrument Serif and Inter from root)
- `components/life-exe/LifeExe.tsx` — scroll engine, scenes, controller, text version
- `components/life-exe/art.tsx` — provisional SVG artwork (each maps to a manifest ID)
- `components/life-exe/life.module.css` — all scene styling, colour arc, responsive + reduced motion
