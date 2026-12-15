# Scroll timeline (matches `components/life-exe/LifeExe.tsx`)

Track height **1100vh**, pinned stage. `p` = 0 at the top of the track, 1 at the end. Fades are 0.018 of `p`. `--t` is a scene's local 0→1.

| p | What happens | Element |
|---|---|---|
| 0.000 | Portal: LIFE.EXE title, arcade cabinet, "Press start" | `.portal` show 0–0.11 |
| 0.015→0.10 | Dive: portal scales ×(1+9t²) into the cabinet screen; 14 colour fragments burst out | `.portal` t 0.015–0.10 |
| 0.08 | Kerala fades in under the dive | `.kerala` show 0.08–0.39 |
| 0.08→0.36 | Parallax: hills −8%, far palms −20%, houses −48%, road dashes −2600px, near palms −95%; sun sets 12%→42%; wheels spin | `.kerala` t 0.08–0.36 |
| 0.11 / 0.17 / 0.23 | Narration lines 1, 2, 3 (each ≈6% of the track) | `.line` show |
| 0.30→0.37 | TV rises to the centre and grows ×(0.5+11t²); its picture powers off | `.tvZoom` t 0.30–0.37 |
| 0.355 | Computer room fades in through the dark TV glass | `.room` show 0.355–0.67 |
| 0.385 / 0.44 / 0.50 | Narration: "In 2004…", "change the direction…", "something I wanted to understand." | `.line` |
| 0.44 | Power LED on | `.led` |
| 0.45→0.505 | Boot text | `.boot` |
| 0.50 | Desktop; 0.52 dial-up window, progress bar fills with room t | `.desktop`, `.dialup` |
| 0.57→0.66 | Camera push into the CRT: room scales ×(1+6.5t²) from the screen centre until the desktop fills the viewport | `.roomZoom` t 0.57–0.66 |
| 0.64 | Multimedia universe takes over from the screen | `.universe` show 0.64–0.88 |
| 0.64→0.88 | Conic field rotates 540°; props drift through depth (z 0.8–1.4) and turn; playhead crosses the remix timeline | `.universe` t |
| 0.66→0.86 | "Mix. Edit. Experiment. Repeat." | `.mixTitle` |
| 0.69 / 0.74 / 0.79 | Narration lines | `.line` |
| 0.86→1 | Chapters 04–07 "loading", closing copy, actions | `.next` |

Chapter starts used by the controller: 00 → 0, 01 → 0.10, 02 → 0.37, 03 → 0.66, 04+ → 0.86.

Rules kept: native scroll only (no hijacking), reverse = exact rewind, every narration line holds ~6% of the track (≈66vh of scrolling) so it can be read.
