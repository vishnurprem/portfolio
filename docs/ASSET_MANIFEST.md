# Asset manifest

Status: ✅ in use (real) · 🟡 in use but should be upgraded · 🔴 placeholder on the live page · ⚪ not yet used

## Photography (from `my pictures/`, real, supplied by Vishnu)

| File | Source | Size | Used in | Status |
|---|---|---|---|---|
| `public/images/photos/hero-portrait.jpg` | 20250127_124522.jpg | 513×911 | Hero viewfinder | 🟡 Needs ≥1200px-wide original. Soft on retina at desktop size |
| `kerala-backwaters-wide.jpg` | IMG-20240128-WA0017-01 | 1215×911 | Origin contact sheet, footer, Living Frame frame 2 | 🟡 Footer is full-bleed; ≥2400px wide ideal |
| `kerala-backwaters-laugh.jpg` | IMG-20240128-WA0019-01 | 1215×911 | Story reel I, film strip | ✅ |
| `lens-motorcycle-hills.jpg` | IMG_0352 | 683×911 | Film strip, Story reel VI | 🟡 Wide crop on Story is soft |
| `portrait-coast.jpg` | SAVE_20211005_183058 | 911×911 | Film strip | ✅ |
| `portrait-workstation.jpg` | 20241230_130214 | 424×911 | Story reel IV | 🟡 low-res |
| `portrait-window-light.jpg` | 20240325_162346-01 | 424×911 | Story reel V | 🟡 low-res |
| `portrait-mono.jpg`, `portrait-mirror.jpg` | IMG_20230723…, 20240618… | ~513×911 | — | ⚪ spare |

Most source files look like messaging-app or social exports, roughly 900px on the long edge. Please supply camera originals where possible.

## Brand (from Figma file "Vishnurprem.com — Design")

| File | Use | Status |
|---|---|---|
| `public/images/brand/logo-script.svg` | Nav signature (CSS mask, recolourable) | ✅ |
| `public/images/brand/portrait-illustration.svg` | Origin contact sheet | ✅ |
| `public/images/brand/old-pc-cutout.webp/.png` | Opening credits, Origin, Story | ✅ (derived from `old-pc.png`, screen made transparent) |

## Required before public launch

| Asset | Where | Spec | Format | Status |
|---|---|---|---|---|
| Public email | `content/profile.ts` | — | — | 🔴 |
| LinkedIn URL | `content/profile.ts` | — | — | 🔴 |
| Behance profile URL | `content/profile.ts` | — | — | 🔴 |
| Résumé PDF | `public/resume/` + `profile.resumePdf` | A4, < 1MB, text-selectable | PDF | 🔴 |
| Speed Radio key art + UI recordings | `public/images/projects/speed-radio/` | 2400×1500 (16:10) hero; mobile captures 1290×2796 | AVIF/WebP; MP4/WebM < 4MB, muted | 🔴 |
| ProTwin renders / UI | `…/protwin/` | 2400×1500 | AVIF/WebP | 🔴 |
| BAM product visuals | `…/bam/` | 2400×1500 | AVIF/WebP | 🔴 |
| Palletline before/after | `…/palletline/` | 2400×1500 pairs | AVIF/WebP | 🔴 |
| Case study copy (all 7 chapters × 4) | `content/projects.ts` | verified only | — | 🔴 |
| Role / team / timeline per project | `content/projects.ts` | — | — | 🔴 |
| Childhood photograph | Origin frame 16A | 4:3, ≥1200px | JPG scan | 🔴 |
| PRO18 MEDIA still or poster | Story reel III | 4:5, ≥1200px | JPG | 🔴 |
| Higher-res hero portrait | Hero | 4:5, ≥1600×2000 | JPG → served AVIF | 🟡 |
| Wide Kerala road/horizon | Footer | 21:9, ≥2400px | JPG | 🟡 (backwaters used for now) |
| Project trailers (optional) | per project | 30–45s, 1920×1080, captions | MP4 H.264 + WebM | ⚪ |
| Behance/brand thumbnails | Film strip slates | 4:5, 1000×1250 | WebP | ⚪ (typographic slates for now) |
| Testimonials | — | only with written permission | — | ⚪ none shown |


---

## V3 additions (2026-12-02)

| Asset | Location | Use | Format | Licence | Status |
|---|---|---|---|---|---|
| Vintage computer (3D, procedural) | `lib/three/computerScene.ts` | Opening portal | Three.js geometry | Original | **Compare with the real computer photo** |
| Fragments of Me (21 symbols) | `components/fragments/symbols.tsx` | Hero, memory cards | Inline SVG, 100×100 | Original | v0.1, refine with an illustrator |
| Fragment memories | `content/fragments.ts` | Memory cards | Text | Brief facts only | **Vishnu to review wording** |
| Chaya + coffee still life | `components/layout/ChayaScene.tsx` | Coffee ending | Inline SVG | Original | Ready |
| Pastel grain canvas | `components/opening/ComputerPortal.module.css` | Opening background | CSS gradients + SVG noise | Original | Ready, compare with the supplied grain image |
| Audio (all) | `lib/audio/AudioManager.ts` | Music, ambience, SFX | Web Audio synthesis | Original | Temporary, see `docs/AUDIO.md` |
| Fonts | Google Fonts via `next/font` | Anton, Inter, IBM Plex Mono, Pixelify Sans, Instrument Serif | WOFF2, self-hosted at build | OFL | Ready |

### Still needed from Vishnu (V3)
- The photograph of the original computer (to tune the render) and the pastel grain reference.
- Childhood photos (cricket, the neighbourhood, the first PC), PRO18 MEDIA stills, and a photo for each memory card that shows "Photo — awaiting archive".
- Approval of every memory sentence in `content/fragments.ts`.
- Mascot decision (mongoose or another character) for P1.
