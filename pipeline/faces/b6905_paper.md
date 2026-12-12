# B6905 Paper — Capped-Form Requirements, Donnie-Alone `1.0000` Step, and Sal `+16` Lift Steps (No Run, No Draw)

- Tree commit (before this file): `61d39cd05210918e85f8978209120c9bce07d120` (`scratch/faces-b6720-pitchlid-trial-a`).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: **paper only — no run, no draw, no code/test edit; sealed key for `b6890_sheet_{1x,4x}.png` remains closed at `/tmp/b6890_sheet_key.md`.**

## File Hashes (B6523 (1))

- `src/faces/face.ts`: sha256 `07c67dd6bbae6f69e16813cbf21483cb027c67640ec394029c0ba31228944aae`
- `src/faces/live.ts`: sha256 `b45e9b571884ac6757f9f06e0a89c662e6345e39086243428997f4e038e29b7a`
- `src/faces/lids.ts`: sha256 `2ad91e39c5eea1bf8c8cab93410c123e4610bb7f5b3a6b6cd562795ac8292530`
- `tests/faces.live.test.ts`: sha256 `a62c9cfa02a41351e4a0abbe2bc0508668d4b1cdce202668f18ad8de04e76d6c`
- `tests/faces.blink-tail-squeeze.test.ts`: sha256 `6094a45da78b5b61ff3159848299bdc8e5c27719b1f4e7bd6a155b4db93e3076`
- `tests/faces.config.test.ts`: sha256 `2bc8ca30528a395d13bba29fbe74b86c8c8d68d4b98947ca92291e906a37d846`
- `tests/faces.eased-step.test.ts`: sha256 `42a69da8b3aeb699efb16510d6a1624a55d0eef83304493e51786abbe3ab4d37`
- `pipeline/faces/b6880_whole_night_steps.json`: sha256 `b21817704af6` (full record at commit `aa73135bb`)

## B6905 (2) — Capped Form Requirements vs Donnie-Alone `1.0000` Step

### Where step-to-step state would live (MEASURED by file)
- Today `faceAt` (`src/faces/face.ts:84-316`) is a pure function of `(man, world, tick, config, ...)` with zero cross-tick state; `tests/faces.live.test.ts:41-49` explicitly asserts that a single tick asked for in isolation (`fresh.faceAt`) produces the same bytes as the same tick inside a sequential run.
- A step-capped lid with carry (`prevEyeBlink[man][L/R]` + residual carry) needs one of three homes:
  1. **Per-man lid state in `World` / `ManState` (`src/world/`)**: breaks `src/faces`'s read-only view of `World` and couples engine ticks to GLB `extras.blinkShutAt` (which the engine does not load).
  2. **Mutable cache in the renderer/scene layer (`src/scenes/` or `src/capture/`)**: breaks random-access `v.frame(N)` / isolated-tick determinism unless every seek replays a lookback window (`>= 4` ticks, since max carry residual in `b6880_whole_night_steps.json` is `0.6833` at `0.3167/tick`, needing `3` ticks to drain).
  3. **Stateless bounded backward lookback inside `faceAt`**: evaluates `K` prior ticks (`K >= 4`) on every call to reconstruct the carry without mutable state.

### What it would cost (STATED / MEASURED by file)
- Mutable state in `World` or scene adds snapshot/replay surface and breaks isolated-tick purity.
- A stateless `K`-tick lookback preserves seek safety but multiplies per-tick lid evaluation by `~5x` and still shifts blink closure/opening timing by `1–3` ticks whenever a step exceeds the `0.3333` (Vince) / `0.3167` (Donnie) cap (max carry residual `0.6667` V / `0.6833` D on `b6880_whole_night_steps.json`).

### Which checks of record would change (MEASURED by file)
- `tests/faces.live.test.ts:41-49` (isolated tick matches sequential run): breaks under any mutable cross-tick state; only survives under stateless `K`-tick lookback.
- `tests/faces.live.test.ts:140` ("every blink shuts the lids fully for a whole step"): capping per-tick rise at `0.3167` / `0.3333` delays full `1.0` closure by `1–2` ticks on blinks starting from `0` (`0 -> 0.3167 -> 0.6333 -> 0.9500 -> 1.0000` misses `1.0` on the first shut tick when `blinkCloseShare = 1/3` over `3` ticks).
- `tests/faces.blink-tail-squeeze.test.ts:12-99`: tests `applyLidRule` (`src/faces/lids.ts`) and isolated `faceAt` ticks expecting exact `1.0` / `0.5` / `0.53` outputs with no prior-tick carry.
- `tests/faces.config.test.ts` & `tests/faces.eased-step.test.ts`: a hard per-tick cap overrides `blinkCloseShare` whenever `1 / closeTicks > cap` and alters eased lid curves / 3-man CPU cost inside 4-tick steps.

### What a largest step of `1.0000` says of the Donnie-alone guard beside it (MEASURED)
- On the fixed-seat whole-night tally (`b6880_whole_night_steps.json`), standing `0743e0b4` already has 1-tick blink-end drops of `0.9611` (Vince) and `0.8020` (Donnie), with `501` Vince and `175` Donnie steps `> 0.3333`, because `blinkAt` drops from `1.0` to `0.0` at a blink's end on the 15 Hz stepped grid.
- Setting `LOOK_PITCH_LID_BY_MAN.Donnie = false` does not invent a new cliff: it removes the `0.1980` steady pitch-lid floor that previously caught Donnie's blink-end drop at `0.1980` instead of `0.0000`, moving that single drop from `0.8020` to `1.0000` and adding just `+1` step `> 0.3333` over `134,116` steps (`175 -> 176`; Vince stays `501`, Sal untouched).
- In the live 3D scene at `tick = 46,284` (`frame = 23,142`), `donnie_head_mount` pitches down toward the look target, so standing's actual floor is only `0.0442` (`drop 0.9558`) beside Donnie-alone's `0.0000` (`drop 1.0000`) — a `0.0442` difference in-scene.
- Thus `1.0000` is the ordinary `1 -> 0` end of a stepped blink when rest lids sit at `0`, whereas eliminating it via the capped form would require cross-tick state (or lookback) and would alter blink closure timing across the whole night.

## B6905 (3) — Where Sal's `+16` Steps (`+5.78` to `+6.95 deg`) Come From (By File, No Run)

- **Logged on our carry list (as found, not mended)**: from Sal's scene's builder's read (`99190aab` on `agent/sal2-collar-wing-bars`), five steps `> 2.0 deg` at `+16` (`+5.78` to `+6.95 deg`) where the lift's most runs out and five at `+88` (`-3.58` to `-3.64 deg`) at the look's own turn.
- **Exact source of the `+16` steps (MEASURED by file)**:
  1. `src/faces/live.ts:398-405` defines Sal's laugh head-pitch lift cap (`LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN.Sal = { capDeg: -2.0, jawRef: 0.24 }` vs `MAX_DOWN_HEAD_PITCH_DEG = +30.0 deg`, a `32.0 deg` span) and its ease length **`LAUGH_PITCH_CAP_EASE_TICKS = 16`** (`4` drawn 15 Hz puppet steps = `16` ticks at 60 Hz).
  2. `src/faces/live.ts:407-419` (`downHeadPitchCapDeg`) computes `capDeg = 30.0 + (-2.0 - 30.0) * laughEase`.
  3. `src/faces/face.ts:68-80` (`laughCapAt`, cut-laugh tail) holds `active: true` for `tick < wm.actionSince + 16` with `tail = smooth01(1 - (tick - wm.actionSince) / 16)`; across the four 4-tick steps after `wm.actionSince`, `tail` steps `1.00000 -> 0.84375 -> 0.50000 -> 0.15625 -> 0.00000`, so `capDeg` steps `-2.0 -> +3.0 -> +14.0 -> +25.0 -> +30.0 deg` (a **`+5.0 deg`** release right at `+16`, where `tick < wm.actionSince + 16` turns false and the `16`-tick lift ease runs out; the same `16`-tick `smooth01` ease runs at the end of an uncut laugh via `laughEnvelope` in `src/faces/live.ts:838-843`).
  4. `src/faces/face.ts:240-264` (and `turnAt` at `src/faces/face.ts:423-446`) clamps `pitch` to `maxDown = capDeg * RAD - bodyDownPitch`. Whenever Sal's uncapped downward pitch (`look.head.pitch + headPitch`) stands deeper than `+25.0 deg - bodyDownPitch` (e.g., looking down at cards/felt), the cap is still binding at `+12` (`+25.0 deg`) and lets go completely at `+16` (`+30.0 deg`), producing the **`+5.0 deg`** cap release plus any downward look/body pitch motion in that 4-tick step (`+5.78` to `+6.95 deg`).
