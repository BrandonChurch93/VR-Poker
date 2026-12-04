# VR Poker — Filming & Capture Guide

This document is the handoff from Plan 1 (the full-quality game) to Plan 2 (the trailer and filmed captures), per `kit/01-BRIEF.md` and `kit/05-ARCHITECTURE.md`. Every CLI command, flag, view name, preset, URL parameter, `window.vrPoker` method, and frame-cost figure below was verified against `origin/main` at commit `f63f61ac` on December 4, 2026.

Every factual claim in this guide is labeled **MEASURED** (observed by running tools/code on this commit), **STATED** (from repo config/kit or prior logged runs), or **UNKNOWN** (not testable in the cloud sandbox, notably real Quest 3 hardware and hardware GPUs).

---

## 1. Clock, Tiers, Formats, and Determinism

All capture timing and quality settings are read from `config/showcase.json` (**STATED**):

| Setting | Value | Notes |
| --- | --- | --- |
| `clock.tickHz` | `60` | Fixed simulation ticks per second (`physicsSubsteps: 2`). |
| `clock.captureFps` | `30` | Captured video frame rate (`2` simulation ticks per drawn frame). |
| `clock.puppetStepHz` | `15` | Men's body pose cadence (on twos relative to `captureFps`). Player hands, loose table props, smoke, and light are never stepped. |
| `seed` (default) | `1987` | Used by takes and tests when `--seed` / `?seed=` is omitted. |

### Quality Tiers (`config.tiers`)

| Tier | Samples / Frame | Asset Set | Intended Use |
| --- | --- | --- | --- |
| `rough` | `1` | Rough assets | Live play in browser/headset, fast automated tests. |
| `preview` | `4` | Film assets | Working clips, previews, status stills. |
| `film` | `16` | Film assets | Final filming, judged stills, Look lock, review-stop clips. Never lowered for speed. |

### Named Formats (`config.formats`)

| Format Name | Resolution | Notes |
| --- | --- | --- |
| `preview` | `1280x720` (`30 fps`) | Default clip and live-canvas size. |
| `seatStill` | `2720x1530` | Default still size matching approved seat references (`V1`–`V3`). |
| `sheetStill` | `2400x1792` | Character sheet still size. |
| Custom `WIDTHxHEIGHT` | e.g. `1920x1080`, `3840x2160` | Accepted by `--format` and `setFormat(w, h)` for any integers `16..8192`. |

### Determinism Guarantees

- In `?mode=capture`, nothing draws until explicitly requested via `window.vrPoker.frame(i)` or `window.vrPoker.still(view, i)`.
- A take (`out/work/takes/*.take.json`) records the simulation state at every tick, all sound events, and disturbances with no drawing. Every rendered frame is a pure function of `(take, frameIndex, format, tier, camera)` — independent of wall-clock time and independent of which frames were drawn beforehand.
- Verify repeatability at any time with:

```bash
npm run determinism -- --preset hand.whole --tier rough --format 640x360
# Multi-sample check (rough + preview tiers):
npm run determinism -- --full --preset hand.whole
```

---

## 2. Running `capture` at the `film` Tier

All capture commands wrap Playwright headless Chromium against a built copy of the site (`npm run build` outputs to `dist/`). Every command and flag below was verified via `--help` or live execution on `origin/main` (`f63f61ac`) (**MEASURED**).

### 2.1 Generate a Take (Zero-Draw Simulation Recording)

```bash
npm run take -- --preset night.first --seed 1987 --out out/work/takes/night.first.s1987.take.json
```

Flags verified in `tools/take.mjs`:
- `--preset <name>` (default `phase0.throw`; pass any game preset from Section 4.1)
- `--seed <uint32>` (default `config.seed`, `1987`)
- `--out <file.take.json>` (default `out/work/takes/<preset>.s<seed>.take.json`)

### 2.2 Render a Single Film-Tier Still

```bash
npm run still -- --preset night.first --view room.v1 --tier film --format 1920x1080 --frame 0 --out out/work/stills/v1_1080.png
npm run still -- --preset night.first --view room.v1 --tier film --format 3840x2160 --frame 0 --out out/work/stills/v1_4k.png
```

Flags verified in `tools/still.mjs` (**MEASURED** live at both `1920x1080` and `3840x2160` on `f63f61ac`):
- `--view <name>` (default `eyes`; see Section 3.2 for all view names)
- `--tier <rough|preview|film>` (default `film`)
- `--format <seatStill|preview|sheetStill|WIDTHxHEIGHT>` (default `seatStill`)
- `--preset <name>` (default `phase0.throw`)
- `--seed <uint32>` (default `1987`)
- `--frame <int>` (default `33`)
- `--diagnostic <none|standins|normals|linear>` (default `none`)
- `--out <file.png>` (writes `<file.png>.record.json` alongside)

### 2.3 Render a Frame Sequence (PNG Series + Optional Contact Sheet)

```bash
npm run seq -- --take out/work/takes/hand.whole.s1987.take.json --from 0 --to 240 --every 6 --view eyes --tier film --format 1920x1080 --name trailer_shot01 --sheet --cols 6
```

Flags verified via `node tools/seq.mjs --help` (**MEASURED**):
- `--take <FILE>` or `--preset <p> [--seed <n>]`
- `--from <i>`, `--to <i>`, `--every <n>` or `--count <n>` (mutually exclusive)
- `--view <v>` (default `eyes`), `--tier <t>` (default `preview`), `--format <f>` (default `preview`), `--diagnostic <d>`
- `--name <NAME>`, `--sheet`, `--cols <n>`

### 2.4 Render a Full MP4 Clip with Offline Mixed Audio

```bash
npm run clip -- --take out/work/takes/hand.whole.s1987.take.json --from 0 --seconds 8 --view eyes --tier film --format 1920x1080 --name shot01_film --attached
```

Flags verified via `node tools/clip.mjs --help` (**MEASURED**):
- `--take <FILE>` or `--preset <p> [--seed <n>]`
- `--from <FRAME>`, `--seconds <S>`
- `--view <v>` (default `eyes`), `--tier <t>` (default `preview`), `--format <f>` (default `preview`)
- `--captions` (burns captions into the capture)
- `--sounds <DIR>` (override audio source directory for `tools/mix.mjs`)
- `--chunk <N>`, `--max-chunks <N>`, `--fresh` (chunked & resumable; checks `work.freeDiskGb` before each chunk and freezes its own build of `dist/`)
- `--name <NAME>`, `--dir <DIR>`, `--attached` | `--detached`, `--status <NAME>`
- Output encoding: H.264 MP4 (`yuv420p`, `faststart`), AAC audio mixed deterministically from the take's sound log.

### 2.5 Review & Inspection Helpers

Verified via `--help` (**MEASURED**):
- `npm run crops -- --in FRAME.png [--boxes "name:x,y,w,h|..."] [--limit N] [--out-dir DIR]` (pixel-exact unscaled crops)
- `npm run compare -- --frame FRAME.png (--key KEY | --picture FILE) [--view NAME] [--out PATH] [--max WIDTHxHEIGHT]`
- `npm run sheet -- --out PATH [--title TEXT] [--cols N] [--max WIDTHxHEIGHT] [--labels "a|b|c"] [--bg HEX] [--upscale] FILE ...`

---

## 3. Camera Interface & `window.vrPoker` API

### 3.1 URL Query Parameters (Review Menu)

Parsed in `src/core/address.ts` and `src/main.ts` (**MEASURED**). Invalid values are repaired to the nearest valid option with a `console.warn` note rather than throwing:

| Param | Values / Format | Default | Status on `main` (`f63f61ac`) |
| --- | --- | --- | --- |
| `mode` | `live`, `autopilot`, `capture`, `face`, `probe` | `live` | `live`, `autopilot`, `capture`, `face` active; `probe` is a stub (warns and shows `live`). |
| `tier` | `rough`, `preview`, `film` | `rough` | Active. |
| `seed` | `0..4294967295` | `1987` in capture; `crypto.getRandomValues` in live | Active. |
| `preset` | Any game or phase0 preset (Section 4.1) | `night.first` (live); `phase0.throw` (capture) | Active. |
| `cards` | 5 distinct cards, e.g. `As,Kd,10h,9c,2s` | dealt from seed | Active (stacks player's first 5 cards on deal 1). |
| `line` | Any of 657 line IDs from `script/lines.json` | none | Active (speaks the line at preset start). |
| `gag` | Phase 6 gag name | none | **Not yet wired** (`gags: []` in `src/main.ts`; Phase 6 `src/shop/` not yet merged). |
| `captions` | `1/true/on/yes` or `0/false/off/no` | `config.captions.on` | Active. |
| `stats` | `1/true/on/yes` or `0/false/off/no` | `false` | Active (shows frame readout under canvas). |
| `view` | `none`, `standins`, `normals`, `linear` | `none` | Diagnostic view selector. |
| `camera` | Camera preset name | `eyes` | See mismatch note in Section 3.2. |
| `w`, `h` | `16..8192` | `1280`, `720` | Canvas pixel dimensions. |
| `xr` | `emulator` | omitted | Loads IWER Quest 3 emulator for testing (stripped when `VITE_XR_EMULATOR=off`). |

### 3.2 Named Views & Free Camera

Game views registered in `src/capture/views.ts` (`gameViews`, used by `window.vrPoker.still(viewName)` and `npm run still -- --view`) (**MEASURED**):

| View Name | Source | Description |
| --- | --- | --- |
| `eyes` | `world.hands.head` | Player's live/scripted head pose at the current tick; upright FOV = `config.formats.seatFovDegrees` (`70°`, which is `102.4°` horizontal at 16:9). |
| `room.v1` | `src/scenes/room/views.ts` | Straight ahead from the player's seat (matches approved reference `V1`). |
| `room.v2` | `src/scenes/room/views.ts` | From the seat looking right (matches `V2`). |
| `room.v3` | `src/scenes/room/views.ts` | From the seat looking left (matches `V3`). |
| `table.top` | `src/scenes/table/layout.ts` | Overhead table view (`VIEW_FROM_ABOVE`, matches `T`). |
| `table.player` | `src/scenes/table/layout.ts` | Seated view aimed at the player's cards and felt (`VIEW_FROM_SEAT`). |

> **Known mismatch on `main` (`f63f61ac`)**: `src/main.ts` line 67 passes `cameras: ["eyes", "room.v1", "sal.seat", "vince.seat", "donnie.seat", "table.top", "hands.seat", "shop.things", "head.close"]` to `readAddress`, which omits `room.v2`, `room.v3`, and `table.player` and names six unit-framing views not yet registered in `gameViews`. For `capture`, pass `room.v1`, `room.v2`, `room.v3`, `table.top`, `table.player`, or `eyes` to `--view` / `still()`, or position any custom shot directly with `setCamera()`.

### 3.3 `window.vrPoker` Method Reference

Exposed by `createStage` in `src/capture/api.ts` (**MEASURED**):

- `ready: Promise<boolean>` — resolves when WebGL2, assets, and initial scene are ready.
- `info()` — returns current `{ mode, tier, seed, preset, width, height, view, captions, diagnostic, diagnostics, versions, hashes, standIns, views, renderer, ... }`.
- `setFormat(w: number | string, h?: number)` — sets canvas size to a named format (`"preview"`, `"seatStill"`, `"sheetStill"`) or explicit `(width, height)`.
- `setTier(tier: "rough" | "preview" | "film"): Promise<Tier>` — switches tier and rebuilds the scene assets at that tier.
- `setDiagnostic(name: "none" | "standins" | "normals" | "linear")` — switches diagnostic shader/view.
- `setCaptions(on: boolean)` — toggles captions (`world.ui.captionsOn`).
- `loadTake(take: Take | WorldTake | string)` — loads a take JSON/object and prepares the scene; returns `{ preset, seed, ticks, frames }`.
- `frame(index: number)` — renders frame `index` (`tick = tickOfFrame(clock, index)`) from the loaded take using `eyes` or the active free camera; returns `{ index, tick }`.
- `still(viewName: string, index?: number)` — renders a named view at the current tick (or frame `index`) and returns a `data:image/png;base64,...` string.
- `png()` — returns the current canvas contents as a PNG data URL.
- `setCamera(place?: [x, y, z] | null, aim?: [x, y, z], fieldOfView?: number)` — overrides the camera in room metres (origin = floor under table center, `+y` up). Call `setCamera()` or `setCamera(null)` to return to `eyes`.
- `makeTake(inputs?)` — runs a take without drawing and returns `{ text, sha256, ticks, bytes }`.
- `step(ticks = 1)` — advances the simulation deterministically by `ticks` and returns the world state.
- `reset(newSeed?, newPreset?)` — restarts at tick 0 with optional new seed and preset.
- `state()` — returns the full current `World` state snapshot.
- `events()` — returns every `SoundEvent` recorded so far in tick order.
- `hands(script: ScriptRow[])` — installs a tick-indexed scripted input track (Section 4.4).
- `press(name: string)` — queues a named press for the next tick (`"watch.help"`, `"watch.leave"`, `"shop.buy:<item>"`, or `"move:<PlayerInput JSON>"`).
- `mouse(event)` / `mouseAt(point)` — drives or queries desktop mouse hands in `live` mode.
- `sit()` / `stand()` / `seated()` / `setAutoplay(on)` — live-session and autoplay controls.
- `headset: { start(xr), end(), state(), still() }` — WebXR session bridge (tested in IWER emulator only).
- `measure: { part(name, on), draws() }` / `stats()` — per-part cost isolation and last-frame draw/triangle counts.

---

## 4. Every Event the Game Can Be Told to Play

### 4.1 Named Presets (`src/capture/presets.ts`)

| Preset | Default Length | Autoplay / Hands | Starting Point |
| --- | --- | --- | --- |
| `night.first` | `20 s` | manual | First night from sitting down: house rules intro, then hand 1. |
| `night.later` | `20 s` | manual | Later night (`nightsPlayed: 3, lastNightBust: false`); skips house rules. |
| `night.later-after-bust` | `20 s` | manual | Later night after going bust (`nightsPlayed: 3, lastNightBust: true`). |
| `hand.ante` | `8 s` | manual | Sal calls for the ante (`ante_called`). |
| `hand.deal` | `8 s` | manual | Sal begins dealing (`deal_started`). |
| `hand.before-draw` | `12 s` | manual | First betting round opens (`before_draw`). |
| `hand.draw` | `12 s` | manual | Draw phase opens (`draw_started`). |
| `hand.after-draw` | `12 s` | manual | Second betting round opens (`after_draw`). |
| `hand.showdown` | `10 s` | manual | Showdown opens (`showdown_started`). |
| `hand.pot` | `6 s` | manual | Pot pushed to winner (`pot_pushed`). |
| `hand.whole` | `114 s` | `autoplay + byHands` | One complete hand played by real scripted hands (`ante_called` through `hand_ended`). |
| `review.hand` | `160 s` | `autoplay + byHands` (`seed: 27`, `ownSeed`) | Scripted second hand of a later night speaking all 23 review-piece rows (`src/capture/reviewhand.ts`). |
| `keys.offer` | `30 s` | manual (`seed: 3`) | Player bust; Sal offers the car-keys hand (`keys_offered`). |
| `keys.hand` | `60 s` | `autoplay` (`seed: 3`) | Keys staked; full car-keys hand played out (`keys_staked`). |
| `phase0.throw`, `phase0.still` | `4 s` / `1 s` | Phase 0 test scene | Legacy Phase 0 blockout harness (kept for `npm run budget`). |

### 4.2 A Hand of Chosen Cards

Pass `?cards=As,Kd,10h,9c,2s` in the URL or `cards: [{ rank: 14, suit: "s" }, ...]` to `window.vrPoker.makeTake({ preset, cards })`. Ranks accept `2..10`, `T/J/Q/K/A`; suits accept `c/d/h/s`. On deal 1, `deckWith()` in `src/capture/worldtake.ts` places those five cards into the player's hand and shuffles the remaining 47 deterministically from the night's seed.

### 4.3 A Spoken Line

Pass `?line=<LINE_ID>` in the URL or `line: "<LINE_ID>"` to `makeTake({ preset, line })`. All **657** rows in `script/lines.json` are valid IDs (**MEASURED**). The talk engine speaks the requested row at the preset's start tick, driving lip sync, captions, and the sound event log.

### 4.4 Player Moves, Watch Actions, and Scripted Hands

`window.vrPoker.hands(rows)` accepts `ScriptRow[]` (`src/core/inputs.ts`), where each row has `{ tick, head?, left?, right?, presses?, moves? }` (`tick` counted from the preset's start). `moves` is shorthand for `presses: ["move:" + JSON.stringify(m)]`.

Every `PlayerInput` accepted by `src/game/game.ts` (**MEASURED**):
- `{ do: "push_stacks", stacks: number }` — ante, bet, call, raise, or all-in
- `{ do: "knock" }` — check, or stand pat (keep all 5) at the draw
- `{ do: "cards_past_line", cards: number[] }` — fold in betting, or discard card indices `0..4` at the draw
- `{ do: "show" }` — turn cards face up at showdown or after everyone folds
- `{ do: "stake_keys" }` — place car keys past the line on the keys hand
- `{ do: "leave" }` — leave the table (also triggered via press `"watch.leave"`)
- `{ do: "show_cards_to", men: ManName[] }` — flash card faces to named opponents (`"Sal" | "Vince" | "Donnie"`)
- `{ do: "pour_for", man: ManName }` — pour a drink for a man
- `{ do: "thing", name: string, man: ManName | null }` — fire any room/shop reaction event by its name in `script/shop_events.json` (125 events defined, e.g. `buy.card`, `buy.short`, `buy.again`, `buy.lighter`, `buy.whiskey_bottle`, `buy.glass`, `use.*`, `hands.*`, `temper.*`)
- `{ do: "spend", stacks: number, to: "house" | ManName, what: string }` — spend stacks outside a bet (buying a thing from Sal or throwing money at a man)

Watch and shop presses accepted by `press(name)` / `ScriptRow.presses`:
- `"watch.help"` — toggle the wrist help card
- `"watch.leave"` — trigger leave-table
- `"shop.buy:<itemId>"` — reserved hook for buying a shop item once `src/shop/` lands on `main`

### 4.5 A Gag or Bought Thing (Phase 6 Status)

- **Talk & game hooks exist on `main`**: `script/shop_events.json` (125 events) is loaded by `src/talk/data.ts`, and `src/game/game.ts` accepts `{ do: "thing", name, man }` and `{ do: "spend", ... }`, forwarding `thing_done` to `src/talk/adapter.ts` (**MEASURED**).
- **Physical shop props & `?gag=` are NOT yet on `main` (`f63f61ac`)**: `src/shop/` is held off `main` pending manager rulings (`M127`), `gags: []` in `src/main.ts`, and `world.shop` stays `{ cardOpen: false, bought: [] }`. Once Phase 6 merges, `?gag=<name>` and one preset per gag/bought thing will expose every shop prop directly in `capture`.

---

## 5. Audio Stems, Sound Event Log, and Offline Mix

During `capture`, no Web Audio context plays. Instead, `src/sound/system.ts` writes every triggered voice line, sound effect, bed, and radio/tape event with exact tick, gain, `trimDb`, and 3D room position into `world.sound.events` (readable via `window.vrPoker.events()` and stored inside every `.take.json`).

### Offline Deterministic Mix Command

```bash
npm run mix -- --take out/work/takes/hand.whole.s1987.take.json --out out/work/mix/hand.whole.wav
```

Flags verified via `node tools/mix.mjs --help` (**MEASURED**):
- `--take <FILE.take.json>` (required)
- `--sounds <DIR>` (source WAV root; default `audio/`)
- `--out <FILE.wav>` (writes WAV + `.record.json` with loudness, peak, and voice-over-rest measurements)
- `--from-tick <N>`, `--ticks <N>` (slice to match a clip's `--from` and `--seconds`)
- `--no-reverb` (dry mix without the 0.5 s room tail)
- `--no-duck` (disables dialogue ducking on the effects bus for A/B comparison)

### Mix Targets (`config.mix`, **STATED** / verified in `tools/mix.mjs`)

- Voices normalized to **`-19 LUFS`** (`mix.voiceLufs`), never exceeding `-1 dBTP` (`mix.truePeakMaxDb`).
- Ambient beds (`bed.room_tone`, `bed.fan_motor`, `bed.neon`, `bed.street`, `bed.radio_static`) levelled `24 dB` below voice (`mix.bedsBelowVoiceDb`) plus per-ID `trimDb` (`-6 dB` for `bed.room_tone` and `bed.radio_static`; `-3 dB` for `bed.fan_motor`, `bed.neon`, `bed.street`, `fan.tick`).
- Radio and Donnie's tape levelled `18 dB` below voice (`mix.radioBelowVoiceDb`) through the mono narrow speaker band (`TUNING.radioBandHz`), using `lufsAfterBand` from `public/audio/manifest.json`.
- Plain effects bus ducks by `10 dB` (`mix.voiceOverRestMinDb`) while a voice line speaks.
- Shared room reverb tail: `0.5 s` (`mix.roomReverbSeconds`), `18 dB` below dry (`mix.roomTailBelowDryDb`).
- Final program loudness: **`-18 LUFS`** (`mix.programLufs`), true peak **`<= -1 dBTP`**.
- Source files: voices and SFX are mixed from lossless WAVs under `audio/` (indexed by `public/audio/manifest.json`); music is read from the shipped files (`public/audio/opus/` or `public/audio/mp3/`). Shipped site currently holds **922** audio files across both codecs (**MEASURED** via `npm run hostcheck`).

---

## 6. Measured Cost of a Frame at `1920x1080` and `3840x2160`

### 6.1 Fresh Measurements on `origin/main` (`f63f61ac`, December 4, 2026)

**MEASURED** via `node tools/still.mjs --preset night.first --view room.v1 --frame 0` on this 4-core CPU cloud sandbox (headless Chromium, SwiftShader software WebGL2, no hardware GPU, single process):

| Resolution | Tier (Samples) | Page Load | Frame Draw + PNG Readback | Triangles / Sample | Draws / Sample | Projected 1 s (30 f) | Projected 8 s Clip (240 f) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `1920x1080` | `rough` (`1`) | `4.3 s` | **`8.23 s`** | `62,163` | `238` | `4 min 07 s` | `32 min 55 s` |
| `1920x1080` | `preview` (`4`) | `6.0 s` | **`21.42 s`** | `288,380` | `238` | `10 min 43 s` | `1 h 25 min` |
| `1920x1080` | `film` (`16`) | `6.0 s` | **`69.99 s`** | `293,828` | `239` | `35 min 00 s` | `4 h 40 min` |
| `3840x2160` | `rough` (`1`) | `4.5 s` | **`18.08 s`** | `62,163` | `238` | `9 min 02 s` | `1 h 12 min` |
| `3840x2160` | `preview` (`4`) | `6.0 s` | **`61.36 s`** | `288,380` | `238` | `30 min 41 s` | `4 h 05 min` |
| `3840x2160` | `film` (`16`) | `6.1 s` | **`233.60 s`** (`3 min 54 s`) | `293,828` | `239` | `1 h 56 min` | `15 h 34 min` |

> **Scaling note**: Because every frame is deterministic and independent of prior frames, long `film`-tier shots at `1920x1080` or `3840x2160` can be split across `N` parallel worker sandboxes via `tools/seq.mjs --from A --to B` (or chunked in `tools/clip.mjs`) for linear speedup, then assembled with the deterministic `tools/mix.mjs` WAV track.

### 6.2 Reference Baseline: Phase 0 Heavy Test Scene (`npm run budget`)

**STATED** (from `kit/PROGRESS.md`, measured Dec 1, 2026 at `f009888` on `phase0.throw` with 3x 69-shape morphing heads and 24 smoke layers, software WebGL2):
- `1280x720`: `rough` `2.02 s` (4 cores) / `3.92 s` (2 cores); `preview` `9.59 s` / `18.51 s`; `film` `38.05 s` / `72.99 s`.
- `2720x1530` (`seatStill`): `film` `133.08 s` (4 cores) / `256.31 s` (2 cores).

---

## 7. What Is MEASURED vs What Is UNKNOWN

| Topic | Status | Evidence / Detail |
| --- | --- | --- |
| Capture CLI flags (`still`, `take`, `seq`, `clip`, `mix`, `crops`, `compare`, `sheet`) | **MEASURED** | Verified on `f63f61ac` via `--help` and live `still.mjs` runs. |
| Frame cost at `1920x1080` & `3840x2160` in software WebGL2 (4 cores) | **MEASURED** | `69.99 s` (`1080p film`) and `233.60 s` (`4K film`) on `night.first` `room.v1` frame 0 (`f63f61ac`). |
| Shipped site size & first load | **MEASURED** | `npm run hostcheck` PASS (`14/14`): `89.98 MB / 400 MB` total, largest file `6.95 MB / 10 MB` (`models/room/room.film.glb`), first load `8.08 MB / 25 MB` (`37` files). |
| Deterministic take & cross-machine PNG parity | **MEASURED** | Proven by `tools/determinism.mjs` and Phase 0 cross-machine check (`kit/PROGRESS.md`). |
| Offline mix loudness, speaker band, and ducking | **MEASURED** | Implemented and tested in `tools/mix.mjs` (`-18 LUFS` program, `-1 dBTP`, `lufsAfterBand` radio balance). |
| Final `film`-tier frame cost once all held Phase 3–6 units merge (full Sal/Vince/Donnie bodies & heads, table, hands, shop props) | **UNKNOWN** | Re-run `npm run still` at `1920x1080` and `3840x2160` (and `npm run budget -- --fresh`) after all held units land on `main`. |
| Hardware GPU render time (desktop macOS / Windows / Linux) | **UNKNOWN** | Cloud sandboxes have no hardware GPU; measure on Brandon's local machine using `?stats=1` or `tools/still.mjs`. |
| Real Meta Quest 3 browser frame rate, stereo draw count, comfort, and headset color grade | **UNKNOWN** | Only emulated in IWER (`2.9.2`, Meta Quest 3 profile). Real headset performance, stereo cost, `headsetgrade.ts` appearance, and shutter sampling in XR have never been run on physical hardware. |
| Perceived audio balance by human ear | **UNKNOWN** | Automated loudness/peak/ducking checks pass, but no agent can hear; final ear check is Brandon's at review stops. |
| Live-hosted `xr-spatial-tracking` after final deploy | **UNKNOWN** | `npm run hostcheck` passed locally (`14/14`); verify on the public URL after deploy with `node tools/signedout.mjs` and `node tools/hostcheck.mjs --live`. |
