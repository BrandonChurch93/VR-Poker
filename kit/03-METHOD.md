# 03 · How each part is made

Project: <FILL: project name, exactly as Brandon says it>.

This file sets what must be true of any technique, how parts are tracked and fall back, and the planned method for each part. If you find a better technique that meets the same bar, use it and log it in `kit/PROGRESS.md`.

Starting baseline (if a spike or starter repo exists): <FILL: path to spike/starter scripts and notes to port before modifying, or "None — build from scratch">.

## What has to be true of any technique

- Match the approved images first in design, colour, light, scale, and mood. Where words and an approved image disagree, the image wins except on settled differences (`kit/06-ASSETS.md`).
- Real 3D and real motion (films and 3D): near things pass far things, surfaces react to light, and every judged frame has visible motion even with the camera still. Never slide a flat image in place of a 3D object except at the last resort of the fallback chain.
- Pure function of frame or state (films and computed renders): the same frame number or state gives the same pixels on any machine, in any order, on any day. Noise and randomness depend on frame/sample index and a fixed seed, never a wall clock.
- Portable rendering (films and 3D): use WebGL2 core and only extensions verified portable in Phase 0, so software rendering in the cloud matches Brandon's MacBook Pro.
- Stable at delivery resolution: check fine detail at delivery size before any full render (`kit/shared/HOUSE-RULES.md`, Resolution and rendering). No shimmer, crawl, or flicker across frames.
- Two-team folder ownership: see `kit/shared/quality-bar.md`, Two teams (rules 46–49). Build team owns staging, cameras, timing, cut, audio, and app logic; quality team owns shared world look, materials, lighting, and grade; cross-boundary changes go through `kit/REQUESTS.md`.

## The parts register and fallback chain

`parts/PARTS.json` (or `<FILL: register path>`) lists every part, its unit, its state (`stand-in`, `built`, `fallback`), its files, and the hash of its stand-in files. Phase 2 creates it with every part as `stand-in`.

- A stand-in is a plain unlit placeholder that flags itself in code/data so the `standins` diagnostic view and automated checks find it. A placeholder anywhere in a scene holds its score at 4 or less [quality-bar.md, rule 35].
- The quality clock starts when the first scene has no placeholder left in it [quality-bar.md, rule 8]. Build work itself has no hour cap [HOUSE-RULES.md, 3].
- List every part and its unit here:

| Part or group | Unit | Method section |
| --- | --- | --- |
| `<FILL: shared parts>` | `<FILL: look sample unit>` | `<FILL: section>` |
| `<FILL: per-scene or catalog parts>` | `<FILL: unit>` | `<FILL: section>` |

### The fallback chain

A fallback is taken only when the planned technique fails `<FILL: try limit>` tries, or when a scene has 2 rounds in a row with no gain and changing how it is made requires stepping down [quality-bar.md, rule 16]. Try in order, `<FILL: try limit>` tries each:

1. The part's named fallback, written in its section below.
2. General fallback (visual parts): plain geometry in the right silhouette with generated colour, roughness, and height/normal maps, lit by the scene.
3. Last resort (visual parts): the simplest honest shape or approved-image projection that holds under the camera, with at least one real moving layer. For motion, light, or code parts, step 1 is the last step and must always be buildable.

A part finished via fallback is marked `fallback` with what was tried, logged as an open item, and judged like any other part.

## Part-by-part methods

Repeat one short block per major part or system.

### <FILL: Part or system name>

- Planned: <FILL: concrete method, geometry/shader/data pipeline, and key constraints>.
- Verification test: <FILL: measurable check or visual overlay that proves it works>.
- Named fallback: <FILL: simpler buildable technique that always produces a finished part>.

### Determinism and simulation caching (films and 3D with simulation)

- Any simulation (particles, liquid, debris, cloth, crowds) must either be closed-form in time or stepped at a fixed `<FILL: step Hz>` from a fixed seed and cached at `<FILL: checkpoint seconds>` intervals under `out/work/` (never committed), so any frame renders standalone.
- Fast thin elements (bolts, sparks, storm particles) draw as shutter streaks or interpolated sub-frame motion so low sample counts do not break into separate dots.
- Seamless card loops (if applicable): use closed periodic paths whose periods divide the loop length exactly so the frame after the last matches frame 0.

## Sound and music (films and projects with audio)

Remove if the project has no audio.

- See `kit/shared/HOUSE-RULES.md`, Music and sound (rule 16: Brandon's supplied music is royalty-free and cleared; rule 17: no ElevenLabs credits spent—not even tests—until Brandon sets a direct budget) and Voiceover (mandatory timed on-screen text when voiceover is used).
- Audio map (`npm run audiomap`): check for the workspace beat-sync skill in Phase 0; `npm run audiomap` must still work standalone and write `cut/MAP.json`.
- Cut and mix (`npm run cut`, `npm run mix`): deterministic offline mix from `cut/CUTLIST.json` at `<FILL: sample rate>`, `<FILL: loudness LUFS>`, true peak under `<FILL: true peak dB>`.
- Generated sound effects or music (only if ElevenLabs budget > 0): plan every cue and total cost at `<FILL: max takes per cue>` takes in `kit/PROGRESS.md` before the first call; cut from the bottom if over budget. Record every kept cue under `audio/records/` (`kit/06-ASSETS.md`).
- Listening limit: a model cannot hear a mix (`PERPLEXITY-FACTS.md`). Verify length, clipping, loudness, and spectral balance by measurement, label audio feel `UNKNOWN`, and flag for Brandon to listen.

## The prompt opening (films with With Prompt cut only)

- In Phase 0, locate the workspace skill that renders the product prompt screen and build screen (`synthetic-query-typing` or current workspace equivalent) and log its name.
- Drive all typing and build steps from the film clock, never wall timers, so frame-by-frame rendering is exact.
- Named fallback if no skill is found after `<FILL: try limit>` checks: build a plain dark prompt and build-step page matching the product look and note it in `BUILD COMPLETE`.

## The live picture (games, interactive 3D, apps and sites)

- Draw the same scene and shaders as computed frames where applicable.
- Performance budgets: `<FILL: max triangles, draw calls, texture MB, and bundle size per quality level>`. Cloud sandboxes have no GPU (`PERPLEXITY-FACTS.md`), so build to budgets and provide a `<FILL: probe page or FPS readout>` for Brandon's machines.
- Progressive loading: load first-paint assets first; never stall the frame while secondary assets load.
- Deployment: repo must build and deploy cleanly to Vercel (`npm run build` -> static `dist/`). See `kit/shared/HOUSE-RULES.md`, Repos (deploy check with Vercel ignore rules and commit status check).

## The interface (games, interactive 3D, apps and sites)

- Stack: `<FILL: e.g. plain HTML/DOM and CSS Modules over canvas, or framework>`.
- All interface animations used in film shots run on the app clock, not browser timers, with fonts loaded before capture.
- Never draw interface pixels in clean film frames.
- Named fallback: plain unstyled accessible controls in the same layout with the same labels.

## Where image generation and other tools help

- Image generation: material sheets, relief/normal/light maps, backdrops, item references, and working keys (`references/working/`, never critic targets). Always pass approved images as references. Limit: `<FILL: max takes per asset>` takes per asset.
- Study references: real photos or footage in `references/cache/` (never committed, never shipped), limit `<FILL: max study sources>`.
- Video models: motion study only, never for a shipped frame.
- Headless Blender or image-to-3D (3D only): `<FILL: allowed scope and failure limit>`.
- Tuning cap per part per round: `<FILL: max low-tier tuning looks>`.
- Attach generated working pictures as files in delivered status messages, not inline working-view images (`kit/shared/HOUSE-RULES.md`, Seeing the work, rule 4).
