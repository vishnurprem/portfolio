# Storyboard — The Next Frame

## Homepage (one experience, two journeys)

A recruiter can stop after Scene 03. A curious visitor can keep going. Every scene has a real `<h1>`/`<h2>` and works with no JS.

| # | Scene | Surface | Job | Key motion |
|---|---|---|---|---|
| 00 | Opening credits | Film Black | "Every story starts somewhere." ~2s, once per session, skippable | CRT boots → camera pushes into the screen → screen becomes the ivory page |
| 01 | The Present | Warm Ivory | Name + role readable in the first line; one click to work | Masked headline lines rise *as the CRT opens* (gated on `html.intro-done`) |
| 02 | The Origin | Kerala Forest | Short personal history → `/story` | Contact-sheet frames "develop" (bottom-up shutter wipe) |
| 03 | Now Showing | Film Black | The professional centrepiece | Posters wipe in; pointer parallax on two planes (desktop only) |
| 04 | Behind the Frames | Warm Ivory | Six roles as one thread | **The Living Frame** (below) |
| 05 | Beyond the Frames | Ivory + black film strip | Creative workshop, clearly secondary | Draggable / swipeable / key-steppable film strip |
| 06 | The Next Chapter | Film Black over backwaters photo | Contact + closing credits (global footer) | Headline reveal |

Surface rhythm: black → ivory → forest → black → ivory → ivory/black → black. Every scene uses a different composition: full-width statement, sticky split with contact sheet, alternating feature rows, sticky stage, horizontal strip, full-bleed photo.

## The Living Frame — signature interaction

One rectangle that never leaves the screen. Each chapter is a **match cut**: the outgoing content clears, the geometry morphs (size, ratio, corner radius, bezel, colour, 3D tilt), and the next life of the frame fades in.

| Frame | Chapter | Geometry | Contents |
|---|---|---|---|
| 1 | The Dreamer | 4:3, 26px radius, 16px beige bezel | Phosphor terminal: `C:\> CREATIVE_SYSTEM` |
| 2 | The Storyteller | ~16:9, thin dark bezel | Edit viewer (backwaters still) + V2/V1/A1 tracks, a "PRO18" clip, red playhead |
| 3 | The Creative | ~3:2, hairline | Dot-grid canvas, two artboards, lime selection handles, cursor |
| 4 | The Problem Solver | ~3:2, 10px radius | App window, table rows, one row flagged "edge case" in red |
| 5 | The Product Designer | 9:19.5, 40px radius, 9px black bezel | Audio-style mobile screen: rings, lime play button, waveform |
| 6 | The Builder | wide, lime hairline, rotateY −14° | Perspective grid floor, wire cube, xyz coordinates |
| 7 | The Next Frame | border and fill dissolve; four corner brackets remain | Outlined "NEXT" · "Aspect ratio: unknown" |

**Mechanics.** The stage is CSS `position: sticky` (no pinning, no scroll hijack). One GSAP timeline is scrubbed across the chapter list (`start: top 60%`, `end: bottom 60%`, `scrub: 0.6`). Each transition takes 64% of a chapter's scroll span, centred on the boundary between chapters. The other 36% holds, so a frame stays readable while its chapter is in view. Values are functions of the stage size and recalculate when the window resizes.

**Fallbacks.**
- *Reduced motion:* the same seven states, applied instantly when the active chapter changes. No tweening.
- *No JS:* frame 1 renders, and all chapter text is ordinary HTML.
- *Mobile:* the stage sticks under the nav at 40svh, and the chapters scroll beneath it.
- The stage is `aria-hidden`. The chapter text carries the meaning, so the interaction illustrates the story rather than gating it.

## Opening credits timeline (≈2.1s)

`0.0` PC fades/scales in · `0.15` screen glow · `0.3–0.94` four terminal lines · `0.94` SYSTEM READY_ · `1.2–1.95` push into screen (`power3.inOut`), screen turns ivory · `1.7` hero reveal starts · `1.95–2.25` overlay fades.


---

## V3 storyboard (supersedes the scene list above)

| # | Scene | Line | What happens |
|---|---|---|---|
| 00 | Opening | "It all started with a computer." | Pastel grain → computer rises in → power LED → CRT turn-on line → boot text → Millennium-era desktop → Welcome window → scroll cue (under 2.5 s; any scroll finishes it instantly) |
| 01 | Portal | "Scroll. Let me show you my world." | 0–15% full set-up · 15–35% dolly-in, desk items drift apart, caption exits · 35–60% monitor dominates · 60–80% scanlines and pixels come forward · 80–95% screen overfills the viewport, desktop match-cuts to hero · 95–100% hero is the page |
| 02 | Hero | "Hi, I'm Vishnu." | PRODUCT DESIGNER. · fragments assemble with spring motion · pointer parallax and repulsion · drag and spring home · 9 memory cards |
| 03 | Story | "Here's how I got here." | Curious kid in Kerala → contact sheet → the Living Frame (every role, another perspective) |
| 04 | Work | "Here's what I've created." | Four featured projects, one way in each |
| 05 | Playground | "There's more to me than design." | Draggable film strip with filters |
| 06 | Ending | "Let's have a coffee." | "Or a chaya. I'm from Kerala, after all." · steam · pour + cup SFX · credits |
