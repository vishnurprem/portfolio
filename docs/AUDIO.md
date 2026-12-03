# Audio system and licensing manifest (V3)

## How it works
- **One engine:** `lib/audio/AudioManager.ts` uses the Web Audio API, with no library and no audio files. All voices are synthesised live.
- **Signal path:** channels `music`, `ambience`, `sfx` → master gain → compressor → output, plus a generated-impulse reverb send.
- **Muted by default.** The `AudioContext` is created only inside a user gesture: the nav **Sound off/on** toggle, **Better with sound**, or the monitor's power button. The preference persists in `localStorage` (`vrp-sound`, `vrp-volumes`). On a return visit with sound on, playback resumes at the visitor's first click or key press, never on its own.
- **Adaptive music:** one original theme in D major at 92 bpm, made of five layers (pad, bass, 8-bit arp, melody, drums). Each `[data-audio-scene]` has its own mix: `opening` → `hero` → `story` → `work` → `playground` → `contact`. A scene must hold for 600 ms before the mix crossfades over about 1.6 s. Music is never scrubbed by scroll and never restarts at a section boundary.
- **Ambience:** 50 Hz CRT/mains hum (opening), monsoon rain (story), room tone (coffee ending).
- **SFX:** cooldowns per sound, a cap of 10 concurrent voices, and synchronised with the camera through hysteresis guards. Rise is at 12% scroll progress, whoosh at 38%, digital transform at 78%, and a whoosh plays for the dolly-out when scrolling back.
- **Hidden tabs** fade to silence and suspend. `setDuck()` exists for future project trailers.
- **Development QA handle:** `window.__vrpAudio.getState()`, available in development only.

## Asset rights

| Sound | Source | Licence | Status |
|---|---|---|---|
| Startup chime (sonic logo) | Original, synthesised (`SFX.chime`) | Owned, no third party | Temporary, replace with a composed version |
| Power click, CRT degauss/whine, HDD seek | Original, synthesised | Owned | Temporary |
| Rise, whoosh, digital transform | Original, synthesised | Owned | Temporary |
| Pop, blip, boing (cartoon set) | Original, synthesised. Evokes the era; no game or TV sounds copied | Owned | Temporary |
| Shutter, pour, cup | Original, synthesised | Owned | Temporary |
| Music theme + arrangements | Original composition in code (`CHORDS`, `MOTIF`) | Owned | Temporary, brief for a composer below |
| Hum, rain, room ambience | Original, synthesised noise | Owned | Temporary, replace with field recordings from Kerala if wanted |

No Windows, Nintendo/Mario, Cartoon Network or film audio is used or imitated note-for-note.

## Brief for a composer or sound designer
- Keep the motif in `MOTIF` (or replace it) and deliver stems that loop at 92 bpm: pad, bass, arp, melody, drums. These become `AudioBuffer`s on the same five layer gains.
- Opening: nostalgic and minimal. Hero: playful retro-electronic. Story: warm and organic, with subtle Indian instrumentation welcome. Work: low-intensity modern electronic. Contact: a slow reprise of the opening.
- Field recordings: monsoon rain, coconut leaves, a tea shop, a CRT hum.
- Formats: Opus/WebM with an AAC fallback. Each loop under 400 KB. Lazy-load everything after the opening.
