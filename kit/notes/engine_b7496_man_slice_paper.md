# B7496 — Engine-owner by-file paper on `world.men` kept yaw vs Way A look-ahead

- Basis: read by file on `0743e0b4e` (zero starts; zero edits under `src/` or `tests/`).
- Standing state: tip `0c2f9af91` on `scratch/engine-b7212-reload-readout` (clean), sole offer `a5da067f6` (`scratch/engine-firstload-mount-first`), paper branch `scratch/engine-b6671-paper`.

## (i) Could the engine write one kept number into the man's slice so a frame drawn alone equals the frame in a run?
- **YES (with ownership distinction, BY FILE).**
- `src/core/engine.ts:66-109` does not write `world.men` directly; `SLICE_OWNER` (`src/core/world.ts:853-857`) assigns `world.men` to `src/scenes/sal, src/scenes/vince, src/scenes/donnie`, stepped inside `engine.step()` (`src/core/engine.ts:79-87`) in slot `"men"` (`SYSTEM_ORDER` at `src/core/world.ts:867`).
- Following the exact precedent of `Before.span?: number` (`src/core/world.ts:253-263`) and `ManState.engineUntil?: number` (`src/core/world.ts:289-294`), an optional plain-JSON number on `ManState` written deterministically by `src/scenes/sal/puppet/system.ts` inside `step()` travels inside `world` into every `engine.draw(frame, of)` call (`src/core/engine.ts:42,108`) and every take frame, so a single frame drawn alone equals the frame drawn in a run.

## (ii) What one kept number takes on the `src/core/` side
- **Files in `src/core/`**: 1 file — `src/core/world.ts` (`ManState` interface, lines `266-310`), adding one optional `?: number` field. `src/core/engine.ts`, `src/core/storage.ts`, and `stillMan()` (`src/core/world.ts:1049`) need no change when the field is optional. The writer lives in `src/scenes/sal/puppet/system.ts` and the reader in `src/scenes/sal/built/man.ts`.
- **Tests of record that read the slice**:
  - `tests/scene.sal.slice-keys.test.ts:14-52` (asserts identical `Object.keys(world.men.Sal)` order and `JSON.stringify` text with vs without `places` across 20 readings / 12,000 ticks, seed 3).
  - `tools/determinism.mjs` (byte-identical `makeTake` across two runs).
  - `tests/men.*.test.ts`, `tests/faces.*.test.ts`, `tests/core.test.ts` (unaffected when the field is optional).
- **Saved / replayed nights (takes)**: new takes serialize the plain number automatically via `makeTake`/`takeText`; old takes or hand-made slices omit it, so the drawer must fall back cleanly when `undefined` (same contract as `Before.span?: number`, `src/core/world.ts:259-260`).

## (iii) What it could break
1. `tests/scene.sal.slice-keys.test.ts`: property-order or text mismatch if the key is written conditionally on `places` or in a different insertion order (`src/scenes/sal/puppet/system.ts:457`).
2. `SYSTEM_ORDER` timing (`src/core/world.ts:867`): `"men"` steps before `"room"`, `"shop"`, `"talk"`, `"sound"`, `"ui"`. Computing a same-tick `faceAt` inside `"men"` before `"talk"`/`"shop"` step could differ from `draw()`'s `faceAt`; reading strictly the prior tick's finalized `world` (`T - 1`) before mutating `s.action` avoids this.
3. Puppet-step granularity (`src/core/world.ts:282-283`): `world.men` updates only on puppet steps (`clock.puppetStepHz`), so any part starting off a puppet step would not update `world.men` on that tick.
4. Determinism / golden takes: any non-deterministic input breaks `tools/determinism.mjs`, and newly generated takes will differ in bytes on ticks carrying the new key.

## (iv) Does the engine's state already know a part's start ahead of its first tick (for Way A)?
- **NO (BY FILE).**
- `src/scenes/sal/puppet/system.ts:518-521` sets `s.action` and `s.actionSince = T` on tick `T` itself; there is no look-ahead field announcing a part start 3 ticks early.
- For `"keys"` specifically, `src/game/game.ts:433-439` emits `keys_offered` and sets `stage = "keys_offer"` on the exact tick that stage begins, and player `"stake_keys"` (`src/game/game.ts:49-50`) is an external input whose tick cannot be known 3 ticks ahead.
