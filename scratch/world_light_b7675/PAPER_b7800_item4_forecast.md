# B7800 Item 4 Pre-Read Forecast & Item 4(v) File Read

- **Timestamp (MT)**: `2026-12-14 10:25 MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` (paper only, no code edit, no browser start) (`MEASURED`)
- **Item 3 cleanup (`MEASURED`)**: Stopped our orphaned `pid 9881` alone (left `/dev/shm/work_bfa3d3fa` intact). `MemAvailable`: `5,106 MB` before -> `5,333 MB` after (`+227 MB`); `/dev/shm`: `1,855 MB` used / `2,124 MB` free (unchanged). Film sum `5,333 - 2,610 = 2,723 MB < 3,000 MB` (`277 MB` short) -> no film start.

---

## Item 4(iv) Pre-Read Forecast — Outer Wrist Box on Saved Rough Stills (`RECKONED`)

- **Saved stills**: `/dev/shm/b7794_out/v1_rough_lift_before.png` (`96d3dfa8f7`, `vec3(2.08, 1.26, 1.58)`) and `/dev/shm/b7794_out/v1_rough_lift_after.png` (`d14739e119`, `vec3(1.46)`), `1280x720` `room.v1`.
- **New box (chosen before reading pixels)**: `donnie_L_outer_wrist [972, 482, 1018, 535]` (`46 x 53` px, immediately right of `donnie_L_hand [895, 465, 970, 520]`, centered on the outer wrist/back-of-hand where the `B7794` diff bbox `x = 904..1022, y = 476..541` reached `max_px_diff = 21.0`).
- **Forecast (`RECKONED`, pushed before reading pixels)**:
  - `donnie_L_outer_wrist [972, 482, 1018, 535]` raw delta (`after - before`): **R `-12.0` to `-19.0`**, **G `+2.5` to `+6.5`**, **B `-1.5` to `-4.5`**.
  - `donnie_L_outer_wrist [972, 482, 1018, 535]` skin-cut delta (`after - before`, `r > 80 && r > g + 8 && g > b`): **R `-13.0` to `-20.0`**, **G `+3.0` to `+7.0`**, **B `-1.5` to `-5.0`**.
  - `max_px_diff` inside `[972, 482, 1018, 535]`: **`19.0` to `21.0`**.

---

## Item 4(v) By File — What Our Tool Would Need to Hold Donnie's Bet Step with Reach on the Pile (NOT TYPED)

`MEASURED` from `scratch/world_light_b7675/run_b7794.mjs`, `src/capture/presets.ts`, `src/capture/worldtake.ts`, `src/scenes/donnie/built/played.ts`, and `src/scenes/men/pushsteps.ts`:
1. **Why our runner did not hold it**: `run_b7794.mjs:75–92` loads `?mode=capture&preset=hand.before-draw&seed=1987` (`presets.ts:85`, `autoplay: false`), where `worldtake.ts:154` sets `engine.world.hands.autoplay = false`, and then steps only `33` ticks of idle seat-at-rest before drawing.
2. **What our runner alone would need (no repo file edited, NOT TYPED)**:
   - Open an autoplay-on preset that already exists in `presets.ts`: either `preset=hand.whole` (`presets.ts:93`, `autoplay: true, byHands: true`) or `preset=review.hand` (`presets.ts:95–112`, `autoplay: true, byHands: true, seed: 27`), or pass `mode=autopilot` (`worldtake.ts:94`).
   - Advance the simulation via `window.vrPoker.step(1)` (or small chunks, without drawing) while inspecting `window.vrPoker.state()` until `world.men.Donnie.action` is a push action (`"push a bet"`, `"ante"`, `"call"`, or `"raise"`, per `played.ts:15–17`) AND the action's puppet step `Math.floor((world.tick - world.men.Donnie.actionSince) / 4)` reaches the target step (e.g. step `17`, or the touch step from `PUSH_STEPS` in `pushsteps.ts:20–28` shifted by `lateOf` when `mvTx/mvTy/mvTz` stamps are present), then draw once at that exact tick.
3. **Optional one-shot preset in `src/capture/presets.ts` (NOT TYPED)**:
   - A `GamePreset` entry whose `reached(world)` predicate checks `world.men.Donnie.action` and `world.tick - world.men.Donnie.actionSince` (for the bet's touch/step 17) with `autoplay: false` once reached, so `startNight` (`worldtake.ts:135–137`) steps headless to that exact tick before the first draw.
