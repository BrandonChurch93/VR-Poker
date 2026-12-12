# B6920 — Step (3): Making `npm run budget` Draw the Live Room Instead of `phase0.throw` (On Paper, No Start)

- Standing top: `0743e0b4e` (all cited files match `0743e0b4e`).
- Headset: UNKNOWN. The 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset.

---

## 1. What it would take (STATED by file)

1. **`tools/budget.mjs`** (currently hardcoded to the Phase 0 heavy test scene):
   - Line 18: replace `const preset = "phase0.throw";` with a game preset (e.g. `defaultGamePreset` / `hand.whole`, or add a `--preset` flag defaulting to a game preset). `makeTake` / `loadTake` at lines 58–62 already support game presets via `src/capture/api.ts:955-960` (`isGamePreset(asked)` → `makeWorldTake`).
   - Line 39 (`picksOf(n, take.frames)`): still works on a world take, though picking representative seated/action frames from the chosen game preset should be verified.
   - Lines 83–90 (`parts: ["heads", "smoke", "shadows"]` calling `window.vrPoker.measure.part(p, false/true)`): currently a no-op returning `false` on a game preset because `src/capture/api.ts:973` only calls `stage?.setPart(name, on) ?? false` (`stage` is null when `gameScene` is active). Either `gameScene` implements `setPart` (see #2 below), or `tools/budget.mjs` checks the boolean return and skips unsupported parts.
   - Line 147 (`rough.built.triangles`): currently throws/prints undefined on a game preset because `stats().built` is `undefined` (`src/capture/api.ts:990` reads `stage?.built`, confirmed by `tests/tools.words.test.ts:16-19`). Either `gameScene` populates `built` (see #2 below), or `tools/budget.mjs:147` guards `rough.built?.triangles`.

2. **`src/capture/api.ts` and `src/capture/gamescene.ts`** (to preserve `parts` ablation and `built` counts on the live room):
   - `src/capture/api.ts:973`: route `measure.part(name, on)` to `stage?.setPart(name, on) ?? gameScene?.setPart(name, on) ?? false`.
   - `src/capture/api.ts:990`: route `stats().built` to `stage?.built ?? gameScene?.built`.
   - `src/capture/gamescene.ts`:
     - Add `built` (`triangles`, `headPoints`, `headTriangles`, `meshes`) by traversing the built game scene (matching `src/scenes/phase0/scene.ts:416-425`).
     - Add `setPart(part: string, on: boolean): boolean` for `"heads"` (toggling the three men's head groups), `"smoke"` (toggling the `"world.smoke"` group built by `src/world/smoke.ts`), and `"shadows"` (toggling `renderer.shadowMap.enabled` / live lamp shadow casting).
     - Locating `"world.smoke"`, the lamp light, and the men's head groups via existing scene-graph names/handles inside `src/capture/gamescene.ts` avoids editing scene owners' files; only if a group lacks a clean toggle handle would `src/world/smoke.ts`, `src/scenes/room/`, or `src/scenes/men/` need to be touched.

3. **Resulting record change (`out/work/budget/budget.json`)**:
   - `tools/budget.mjs:144-150` compares `rough.built.triangles` and `rough.perSample.calls` against `config/showcase.json`'s `budgets.rough`, and writes `estimates` (`roughMinuteOfPreviewSeconds`, `previewMinuteOfPreviewSeconds`, `filmMinuteOfPreviewSeconds`, `filmSeatStillSeconds`). Switching the preset changes the measured baseline for all of `out/work/budget/budget.json` (while `tools/draws.mjs` already measures the live room's draws/triangles per part via `window.vrPoker.measure.draws()`).

---

## 2. Whose files those are (STATED by folder ownership)

- **`tools/budget.mjs`**: **tools owner** (`tools/`).
- **`src/capture/api.ts`, `src/capture/gamescene.ts`**: **engine owner** (`src/capture/`).
- **Only if scene-graph lookup were insufficient**: `src/world/smoke.ts` (**world/look owner**), `src/scenes/room/` (**room owner**), `src/scenes/men/` (**men owners**).
- **`config/showcase.json`** (only if `budgets.rough` limits were revisited): **lead / config**.

---

## 3. Which checks of record it would touch (STATED by file)

- `npm run budget` (`tools/budget.mjs` → `out/work/budget/budget.json`; listed in `tools/measure.mjs:39`, though `tools/measure.mjs` does not currently parse `budget.json`).
- `npm run typecheck` (`tsc --noEmit`).
- `tests/tools.words.test.ts` (lines 16–19 explicitly assert that a game preset's `stats().built` is `undefined`; populating `stats().built` for `gameScene` would touch that assertion or require updating its scope).
- `tests/tools.page.test.ts`, `tests/engine.test.ts`, `tests/page.test.ts` (capture/frame API surface; `tests/page.test.ts` and whole reload remain over 75 s and on paper until the lead's word).
