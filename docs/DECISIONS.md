# Design & engineering decisions — v0.1

## Discovery
- **Existing site (vishnurprem.com):** fetched successfully. It is a single page with a bio, an experience list (P2D Technology Services, LogicPlum, The Legendary Studios, GDS), skills, tools, and project titles that link out to Figma, Behance, Notion and LottieFiles. It has no email, LinkedIn, résumé, testimonials or metrics. Everything this build shows as fact comes from that page or from the brief.
- **Figma file:** read through the Figma connector. Assets used: the hand-script "Vishnu prem" logo (now the nav signature, via CSS mask), the illustrated self-portrait (Origin contact sheet), and the halftone old-PC illustration. The PC was cut out with a transparent screen and tinted beige for the opening and the contact sheet.
- **Reference sites** (Pleurat, Tovmach, Nathan Trost, Leandro Puca, Propagande): **not browsed in this session.** The direction draws on the principles the brief attributes to each (project billing, personality, human storytelling, senior credibility, cinematic art direction). Nothing was copied, and nothing claims to have been analysed. A proper reference pass is a recommended next step.

## Art direction
- **Cinematic Editorialism:** ivory and black carry ~85% of the surface area. Forest appears once (Origin = Kerala). Lime is used only for interaction: button fill, focus ring, selected states, the phosphor glow. Red is used only for archival marks: REC dots, scene numbers, grease-pencil circles, the "edge case" flag.
- **Type:** Space Grotesk (display), Instrument Serif italic (one or two words per headline, never whole blocks), Inter (UI/body), IBM Plex Mono (metadata). Hero clamps to ~100px at 1280 and ~180px at 1920+. Mobile sizes are set separately.
- **Grid:** 4 / 8 / 12 columns with fluid gutters (tokens). Hard edges throughout. No cards with rounded corners.
- **Grain:** one static SVG noise tile at 7%, with no animation, so it costs nothing per frame.
- **Projects without imagery** get abstract typographic "key art" built from a motif for each project (waveform, wireframe, layers, routes). Each one carries a visible **"Key art placeholder"** tag. No fake screenshots.

## Interaction & motion
- Motion tokens: micro 180ms, component 450ms, editorial 850ms, cinematic 1200ms. Easing: `expo.out` to settle, `power3.inOut` for cuts.
- **No smooth-scroll library (Lenis was left out on purpose).** Native scroll stays predictable for keyboard, trackpad and assistive tech. The Living Frame uses sticky positioning plus scrub instead of pinning.
- No custom cursor. Hover effects run only for fine pointers. The film strip supports drag, touch swipe, arrow keys and buttons.
- **Shared-element project → case study transition: not implemented.** Client-side View Transitions in the App Router are still experimental. Today the case study opens with its own masked title reveal. Revisit with React `<ViewTransition>` once it is stable.
- **Trailer buttons:** none render, because no trailer files exist (per the brief).
- **Sound:** none.

## Accessibility
- Skip link, visible lime-on-black focus ring, semantic landmarks, one `h1` per page, real buttons with `aria-pressed` for filters, and a focus-trapped mobile menu that closes with Esc and returns focus.
- Reduced motion: every CSS animation and transition is zeroed, the intro never plays, and the Living Frame snaps between states.
- No-JS: reveal styles are gated on `html.js`, so content is never hidden without scripts.
- Contrast: muted text tokens are tuned to ≥ 5.9:1 on ivory and ≥ 7:1 on black.

## Engineering
- Content, presentation and animation live apart (`content/`, `components/`, `lib/`, `styles/`). Server components by default. Client code only where needed: nav, intro, Living Frame, film strip, small reveal and tilt wrappers.
- GSAP is dynamically imported and scoped in `gsap.context()`, then reverted on unmount.
- Images go through `next/image` (AVIF/WebP). The hero portrait uses `priority`.
- SEO: per-page metadata and canonicals, `sitemap.xml`, `robots.txt`, a generated OG image, Person JSON-LD on the home page, and CreativeWork JSON-LD on case studies.
- Analytics: `lib/analytics.ts` defines the brief's events and is wired to the CTAs. No provider yet. A cookieless one (Plausible or Vercel Analytics) is recommended.
- **Contact has no form.** A direct email is faster for recruiters and needs no backend or personal-data handling.

## Content flags for Vishnu
1. **Current role — resolved:** Speed Radio, confirmed by Vishnu on 2026-12-01. The title is Product Designer. Still needed: the Speed Radio start date and the P2D end date. The résumé shows placeholders for these.
2. **ProTwin / Palletline:** these look like the live site's "Immersive Project Management (construction controls)" and "UX Revamp — 11-year-old logistics application". Confirm before any of that copy is reused.
3. **BAM:** the live site shows "BenAtkinsonMethod" Lottie work. Confirm the product name.
4. **Experience overlap:** GDS (to Dec 2020) overlaps The Legendary Studios (from Jun 2019). Confirm the dates.
5. **"12+ years":** not shown. The site uses "Designing products since 2014" (from the live site's experience list) instead.


---

# V3 — "It all started with a computer" (2026-12-02)

## What changed from v0.1
- **Opening:** the time-based CRT credits are replaced by the **computer portal** (`components/opening/ComputerPortal.tsx`). A beige Aptiva-era PC sits on a pastel grain canvas, powers on and boots into a Millennium-era desktop. Scrolling drives a camera push-in until the CRT glass becomes the viewport and the desktop match-cuts into the hero.
- **Hero:** Direction A, monumental typography. **PRODUCT DESIGNER.** set in Anton, a monochrome portrait, and **Fragments of Me** (21 original SVG symbols, 9 of them interactive memories).
- **Sound:** a synthesised adaptive soundtrack, ambience and SFX, muted by default. See `docs/AUDIO.md`.
- **Scenes:** the copy is now conversational: "Before the designer, there was a curious kid." / "Here's what I've created." / "There's more to me than design." / "Let's have a coffee."
- **Navigation:** Home is added. A persistent Sound toggle with a mixer appears on every page. Replay intro is in the hero, the mobile menu and the footer.

## Computer portal — technical approach
- **Option A** (layered 2D product render + GSAP/CSS transforms) was chosen over real-time 3D. The computer is a hand-built vector render (`components/computer/ComputerArt.tsx`). It has no SVG filters, because filters re-rasterise badly while scaling. Shadows are radial gradients. Desk items sit in separate groups so they drift apart as parallax.
- **Screen-targeted camera:** the CRT glass has exact art coordinates (x300 y86 w340 h255, 4:3). CSS contain-fits the set-up into a layout box using container-query units. JS reads that layout, ignoring transforms, and scales around the real screen centre with `k = max(vw/screenW, vh/screenH) × 1.06`. The screen lands on the viewport at any size and is recomputed on every ScrollTrigger refresh.
- **One scroll-linked progress value** over 1.5 viewport heights (sticky stage, `scrub: 0.45`, no pinning spacers, no smooth-scroll hijack). Scale is interpolated in log space with power3.inOut, so the dolly feels constant and settles.
- **The hero is never an upscaled raster.** It is real, semantic HTML clipped (`clip-path: inset(... round r)`) to the projected screen rectangle, and fades in between 70% and 90% progress while scanlines swell and the glass reflection fades. At 98.5% the computer is hidden and the hero is the page.
- The CRT content is real HTML at 640×480, scaled to the glass. Its icons, taskbar, window and cursor are original pixel art. No OS logos, wallpapers or fonts are copied, and the boot text never names Windows.
- **Modes**, chosen before first paint (`app/layout.tsx`):
  - *cinematic* by default.
  - *static* for reduced motion, Save-Data or ≤2 cores, or when the hero copy can't fit one viewport (short phones). Static is a still computer intro followed by the hero in normal flow.
  - *collapsed* when navigating back home within a session, so the intro never replays unasked.
  - A 6 s failsafe drops to *static* if JS never boots.
- **Accessibility:** the hero is `inert` until the camera arrives and the opening controls are `inert` after. The scroll cue is a real `role="slider"` (arrow keys, Home/End, drag). Skip intro moves focus to the hero heading. Skip to work is available.

## Typography substitutions
The brief's references (HUMANE, Saint Regus, Moore, HK Guise, Zighead, Scalter, Dirtyline, Kalmansk) are commercial or unlicensed for this build and were **not** used or downloaded.
- Display: **Anton** (Google Fonts, OFL), the closest licensed match to HUMANE's tall condensed caps.
- Functional: **Inter**. Technical: **IBM Plex Mono**. Retro: **Pixelify Sans** (CRT and pixel labels only). Expressive accent: **Instrument Serif** italic, used for one or two words.
- Space Grotesk was removed. That leaves three primary families plus two accents. Swap in licensed HUMANE or HK Guise by changing `--font-display` / `--font-sans`.

## Assumptions and limitations (V3)
- **The photo of Vishnu's actual computer and the pastel grain image were not available as files in this session.** Only a storyboard screenshot was. The computer is drawn from the brief's description: Aptiva-era silhouette, CD-ROM, floppy, beige plastic, speaker. **Compare it with the real photo and adjust the proportions in `ComputerArt.tsx`.** The grain is recreated with CSS and SVG noise.
- **Reference websites** (pleurat, tovmach, nathantrost, leandropuca, propagande, patrykignaczak) were **still not browsed**. The direction follows the principles the brief attributes to them.
- **No mascot yet (P1).** The mongoose is noted as a direction only.
- **Section match cuts:** only the CRT → hero match cut and the existing Living Frame are built. Fragment → photo match cuts (palm → Kerala photo, camera → film frame, bat → childhood chapter) are the next refinement.
- **Not yet tested:**
  - real reduced-motion emulation (the static path was tested through the short-viewport fallback)
  - Safari/Firefox
  - Lighthouse/Core Web Vitals
  - screen readers
  - real audio listening on devices


---

# V3.1 — real-time 3D computer (2026-12-03, after Vishnu's feedback)

**Feedback:**
- The landing should show only the computer, on a grainy background.
- No caption or scroll controls at the bottom.
- Use a real 3D model.
- Zooming into the screen should land you on the hero, which should already be showing inside the monitor.

**What replaced V3's SVG computer and Windows ME desktop:**
- **`lib/three/computerScene.ts`** is a procedural Three.js scene with no model files:
  - CRT monitor with a deep back housing, recess, lip, chin buttons, power button and LED
  - tower with CD-ROM, blank bay, floppy, vents and LEDs
  - 87-key instanced keyboard, mouse with a cable, and a speaker
  - a soft floor shadow texture
  - lighting from a RoomEnvironment PMREM (generated, no network HDR) plus a key and a rim light
  - ACES tone mapping and a transparent canvas over the CSS grain
- **Renders on demand only:** scroll, pointer, startup and resize. Nothing runs continuously. Three.js is dynamically imported.
- **The screen shows the real hero.** The hero `<section>` is laid out at viewport size and projected onto the glass every frame with a CSS `matrix3d` homography, computed from the 4 projected corners of the screen region that will exactly fill the viewport at landing. That region is contain-fitted to the viewport's aspect, so the hero sits letterboxed on the ivory screen.
- **Camera:** from the 3/4 product view (set-up rotated 0.5 rad), the camera eases to square-on and dollies on a log-distance curve to `d = h / (2·tan(fov/2))`. At progress 1 the homography is the identity, so the transform is removed and you are on the hero. Normal scrolling continues from there.
- **Startup:** the set-up rises in, then the LEDs light, the CRT flashes, and the page appears on the glass (the hero's own reveal plays on the tiny screen). A DOM glass layer (scanlines, curvature shading, reflection) fades out between 70% and 94% progress.
- **Landing view is only the computer:**
  - The nav fades out during the opening and returns on keyboard focus or after landing.
  - The page scrollbar is hidden on the homepage in cinematic mode.
  - Skip intro is invisible until focused.
  - The caption, scroll slider and "Better with sound" button were removed. Sound stays in the nav after landing.
- **Grain:** the global grain is stronger (0.1), with a second light pass so dark sections carry texture too.
- **Fallbacks:**
  - No WebGL or failed import → collapsed (hero only).
  - Reduced motion or Save-Data → one still 3D frame, then the hero in flow with a "Continue ↓" link.
  - A hero that can't fit one viewport → static.

**Known trade-offs:**
- Three.js adds roughly 150 KB gzipped to the homepage, loaded after first paint.
- Text on the small screen is rasterised through a perspective transform, so it softens until it lands.
- Not yet tested: Safari/Firefox WebGL, low-end Android GPUs, Lighthouse.

## V3.2 — Power-on, BIOS, popup, CRT overlay (2026-12-03)

- **Sequence (cinematic, first visit):** computer rises with screen off → power LED + flash → BIOS text (memory count, drive detection, VISHNU.SYS bar) → retro `VISHNU.EXE` dialog. Scroll is locked (`html.portal-locked`) until the visitor clicks **Open portfolio**, which plays a short load bar, puts the hero on the monitor and unlocks scrolling. The "With sound" box in the dialog is the opt-in for audio (still muted by default).
- **OS surface:** the BIOS/popup is a fixed 1200×900 layer mapped with its own homography onto the whole 4:3 glass (`onFrame(quad, screenQuad)`), so it reads the same on portrait phones, where the hero only fills a narrow strip of the screen.
- Scrolling past 2% (restored scroll, keyboard, skip link) ends the sequence immediately, so the site is never trapped. Static / reduced-motion mode skips the sequence.
- **Background:** light grungy animated layers behind the computer (SVG turbulence stains, slow light leak, stepped grain). All animation off under reduced motion.
- **CRT overlay after landing:** `components/layout/CRTOverlay` — rounded dark tube corners, edge vignette, faint scanlines and a 6px RGB grille, fixed and pointer-events none, hidden while `portal-intro` is set. Kept faint for text contrast; the grille is wide to avoid moiré when the page is zoomed.
- BIOS copy ("Kerala Microsystems", "Curiosity @ 1995 MHz") is playful flavour text, not a factual claim.

## V3.3 — FigJam review changes (2026-12-08)

- **Front-facing computer:** the set-up now faces the camera (speaker left, monitor centre, tower right, keyboard in front) instead of the 3/4 view.
- **Open portfolio → automatic zoom:** after the loader, the page glides through the push-in by itself (2.4s), so the camera zooms into the screen without the visitor scrolling. Any wheel, touch or key press hands control back; scrolling up still zooms out. The hero's reveal animation plays during the push-in rather than before it.
- **Title cycle:** "PRODUCT" stays and the second word cycles Designer → Developer → Consultant with a short RGB-split glitch (`components/cinematic/RoleCycler`). Width is reserved for the longest word, so the title is sized for "PRODUCT CONSULTANT." on one line (desktop) or two lines (mobile). Screen readers hear the full title once; reduced motion shows "Designer" only. The Developer/Consultant roles come from Vishnu's own brief.

## V4 — "Where It All Began — Kerala, 2006": Blender-baked room (2026-12-09)
- **Why the change:** the procedural three.js room read as a clean render. Cinematic light (soft shadows, bounce, sun through bars) needs path tracing, so the room is now modelled, lit and **baked in Blender** and the browser only draws the result. CSS alone could not do this; three.js was never the bottleneck.
- **Source of truth:** `tools/blender/kerala_room.py` (built from `_v2_template.py`, `_computer_block.py`, `_v2_rest.py`, `_v2_full.py` by `build.py`). Run with Blender 5.2: `preview` (quick look), `still` (DOF + haze + dust master still, saves the .blend), `full` (backdrop cards + bake + GLB). Outputs go to `tools/blender/out/` (gitignored); the web set is copied to `public/scene/`.
- **Coordinates:** written in three.js space so the CRT glass stays at (0, 0.93, 0.1315) and the HTML homography is unchanged. One unit ≈ 25 cm.
- **Lighting:** a 5:27 PM sun (low, warm) enters through a side window in the right wall (off-frame) and throws bar, lattice and palm-leaf shadows across the left wall and desk; sky portals in both windows; a weak cool fill keeps shadows readable. AgX, medium-high contrast.
- **Web build:** four baked atlases (Room, Furniture, Props, Computer), view-dependent gloss baked from the hero camera, faces no web camera can see are removed after baking, Draco-compressed GLB, half-size textures on small screens. The window view is two layered cards (near foliage with alpha, far backwater + sky) for real parallax. CRT glass and LEDs stay live.
- **Placeholders (not invented):** the Sachin Tendulkar poster and the Mammootty–Mohanlal photograph are grey "PHOTO PLACEHOLDER" cards until the original photographs are supplied (and cleared for use on a public site). The calendar shows correct May 2006 dates but no masthead (Malayala Manorama is a trademark; Blender cannot shape Malayalam script). Shelf books carry no Malayalam lettering for the same reason. Hardware carries no brand marks (AOC, Samsung, Creative); the screen shows an original early-2000s-style desktop, not Microsoft's Bliss or logos.
- **Ambient motion (V4.1):** `lib/three/sceneMotion.ts` patches the baked materials' shaders: the money plant, shelf vine and foreground leaves sway (vertex displacement by region); window palms sway and the backwater ripples and glints (UV distortion on the cards); soft leaf shadows drift where the bake is brightest (sunlit wall and desk); dust motes and faint light sheets between the side-window bars sit in the sunbeam; the disk LED flickers now and then; the CRT layer has a slight brightness flicker (CSS). It runs only during the intro (scroll progress < 0.97), only while the tab is visible, at 30 fps on phones, and not at all with reduced motion or in the static fallback.
- **Window view (V4.2):** Vishnu supplied the outside view, "Kerala Backwaters at Golden Hour" (`tools/blender/assets/kerala-backwaters-golden-hour.png`, 1672×941). It replaces the procedural landscape in renders (that geometry stays in the .blend, hidden). It sits on one card 12 units outside the main window, mirrored past its edges so no border shows during the push-in, with shader motion on the hanging frond, the far-bank palms, the water (ripples and a glint on the sunlit side) and the hibiscus. The desk money plant was removed at his request.
- **Refinement pass (V5, from the "Kerala 2006 — Cinematic Portfolio Environment Refinement" brief):**
  - Camera: 35 mm from (0, 1.8, 10) aimed at (0, 0.59, -1.5): whole window and lattice, shelf, calendar and photo cards in frame; chair pulled back so only its top rail and towel frame the bottom (as in the reference). Mobile keeps its own closer composition.
  - Sun: back through the side window (right wall) at about 8° elevation, so warm bar-and-leaf dapples land on the back wall around the shelf and on the left wall, as in the reference. Leaf shadows come from a camera-invisible coconut palm outside that window. The photo is mirrored (`kerala-backwaters-golden-hour-mirrored.png`) so its sun sits on the same side as the room's sun. Softer sun disc (1.1°), lower cool fill, warm bounce light; AgX Medium Contrast at exposure 0.95.
  - Materials: window joinery in warm reddish-brown matte teak; table and chair in a darker reddish-brown with finer grain; warmer plaster.
  - Props: full 104-key keyboard with legends and cable; real-size mouse (about 6 × 11 cm) and pad; thinner CRT inner bezel; textbooks rebuilt to real proportions (boards, page block, rounded spine); notebook pages carry handwritten Class 10 maths notes (rendered from HTML, `tools/blender/textures/src`); softer towel folds; no plant on the table (Vishnu's call); the crude foreground leaves and the eave are gone.
  - Calendar: May 2006 in Malayalam (Nirmala UI), May 1 on a Monday, Medam/Edavam 1181 dates in the corners, curling paper. No newspaper masthead or logo.
  - Screen: an XP-era desktop behind the dialog (original CSS sky-and-hill wallpaper, icons, taskbar with a green start button, 5:27 PM clock); blue title bar; the green Open portfolio button without the pulsing glow.
  - Dev indicator: the earlier "1 issue" was stale 404s from previous page loads; no current errors. The indicator only exists in `next dev`.
- **Preloader + supplied wall assets (V5.1):** a preloader covers the opening until the room has loaded: the script logo (`public/images/brand/logo-script.svg`, matching the PNG Vishnu supplied), a hairline loader and a real percentage driven by a `THREE.LoadingManager` across the GLB, Draco decoder and baked textures (20 s safety timeout; it hides itself if WebGL fails). The power-on sequence starts once it fades. The Sachin poster, the Mammootty–Mohanlal photo and the Mathrubhumi May 2006 calendar are the images Vishnu supplied (`tools/blender/textures/`), used as given, printed on curling paper with tape and a light warm ageing.
- **Brief items still open:** ambient audio, curved CRT glass mesh, KTX2 textures, a pre-rendered low-end fallback, curved CRT glass mesh, spatial audio tracks, KTX2 textures, 4K master still + camera animation renders, and a pre-rendered fallback for low-end devices.
