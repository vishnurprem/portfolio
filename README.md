# The Next Frame — vishnurprem.com

Portfolio of **Vishnu R Prem**, product designer. Next.js (App Router) · React 19 · TypeScript · GSAP · CSS Modules + design tokens (Tailwind v4 available for utilities).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run typecheck
```

## Where things live

| Path | What |
|---|---|
| `content/profile.ts` | Name, role, contact links, résumé PDF path, experience, skills. **Fill the `null` fields before launch.** |
| `content/projects.ts` | The four featured projects + case study chapters. `null` = placeholder rendered on the page. |
| `content/chapters.ts` | Behind the Frames copy (six chapters + the open frame). |
| `content/playground.ts` | Beyond the Frames items and archive links. |
| `styles/tokens.css` | Colour, type, spacing, grid, motion, z-index and ratio tokens. |
| `styles/motion.css` | Reveal primitives + global reduced-motion rules. |
| `components/cinematic/` | Opening credits, hero, **The Living Frame**. |
| `components/projects/` | Now Showing, project posters, case study helpers. |
| `components/storytelling/` | Origin, Behind/Beyond the Frames. |
| `lib/analytics.ts` | Privacy-safe event shim (no provider wired yet). |
| `docs/` | Decisions, storyboard, asset manifest. |

## Common updates

- **Add contact details:** set `email`, `linkedin`, `behance` in `content/profile.ts`. Placeholders disappear automatically.
- **Add the résumé PDF:** drop it in `public/resume/` and set `profile.resumePdf`.
- **Add project imagery:** put images in `public/images/projects/<slug>/` and set `heroImage` on the project. The abstract poster is replaced automatically.
- **Add a trailer:** set `trailer` on a project to a video path. Trailer buttons only render when this is set. (The button itself is still to be built; see `docs/DECISIONS.md`.)
- **Write a case study:** fill `role`, `team`, `timeline`, `scope`, `summary`, and each chapter's `body` in `content/projects.ts`.

## Motion maintenance

- Computer portal (V3): `components/opening/ComputerPortal.tsx` + `lib/three/computerScene.ts` (Three.js). The mode (cinematic / static / collapsed) is chosen before first paint in `app/layout.tsx`. Replay with the Replay intro button. See docs/DECISIONS.md → V3.
- Sound: `lib/audio/AudioManager.ts` (Web Audio, synthesised, muted by default). See docs/AUDIO.md.
- Fragments of Me: `components/fragments/` + `content/fragments.ts` (memories must stay verified facts).
- Backlog (P1/P2, incl. the Play My Story game): docs/BACKLOG.md.
- The Living Frame: `components/cinematic/LivingFrame.tsx`. Frame geometry per stage lives in `stateFor()`. Contents are the `Layer*` components. To add a stage, add a chapter in `content/chapters.ts`, a case in `stateFor`, and a layer.
- All GSAP instances are created inside `gsap.context()` and reverted on unmount.

## Deployment

Ready for Vercel (`next build` passes). **Do not point the production domain at a new deployment until the placeholders in `docs/ASSET_MANIFEST.md` are resolved.** The existing vishnurprem.com has not been touched.
