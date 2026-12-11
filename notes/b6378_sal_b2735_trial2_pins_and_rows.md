# B6378 (3)(c) — Rows and sha256 Pins Affected if B2735 (3) Trial 2 Were Placed

- **Base pair (`0743e0b4`)**:
  - `public/assets/men/sal-head.film.glb`: `a461f884fc73ff3e70d25a894b15b998620e3c34f47cb883f8167fefc495b351` (blob `b0697561`)
  - `public/assets/men/sal-head.rough.glb`: `b59581fc60e6c303bd4b9fd8b76795bac9d6bf40f496bfe723a383b9d8a00a54` (blob `f7e0655d`)
- **Trial 2 pair (`scratch/sal-b2735-laugh-iris` at `9187458c5`, not placed / not offered)**:
  - `public/assets/men/sal-head.film.glb`: `4a3ed52ea5fa2a70077016df05e1cc09cc4dc6f2be38b6edcef636679f0281ce`
  - `public/assets/men/sal-head.rough.glb`: `0ea0df3a38d470f09b6de57077bcd0bf3d621c2f504951d88017ac4ea1bd7b9c`

## Rows and Pins That Change Mark or Name the Pair's sha256

1. **`tests/faces.sal-laugh-iris.test.ts` (line 61, B2735 (3) laugh iris visibility)**
   - **Current mark**: `it.fails` (expected fail on `0743e0b4`).
   - **Effect of Trial 2**: Turns **RED** (unexpected pass — all 8/8 `(tier, line, side)` cells read inside `[5.0, 7.0] px`) until `it.fails` is flipped to `it`.
   - **Owner**: Faces' owner (`/root/faces_owner_nine`).

2. **`pipeline/mouth/built/sal.laughstrip.json` and `tests/head.sal-b4038-laugh-lower-row.test.ts` (lines 40–43, B4038 pin)**
   - **Names sha256**: `tiers.film.sha256` (`a461f884...`) and `tiers.rough.sha256` (`b59581fc...`).
   - **Effect of Trial 2**: Both tier sha256 checks turn **RED** on mismatch. Mouth, lip, and teeth vertices are untouched (`0` moved in Trial 2), so re-running `pipeline/mouth/laugh_strip.py` updates both sha256s with the B4002 strip numbers unchanged.
   - **Owner**: Mouth-inside builder (`/root/mouth_inside_builder`).

3. **`src/scenes/sal/built/rough.cap.json` and `tests/scene.sal.collar-cap.test.ts` (line 78, B2895 (2) / B2909 (1) / B5101 (1) pin)**
   - **Names sha256**: `head.sha256` (`b59581fc...`) and `head.blob` (`f7e0655d...`) of `public/assets/men/sal-head.rough.glb`.
   - **Effect of Trial 2**: Turns **RED** on `made.head.sha256 !== headSha`. Rest mesh and ticks 0, 58, 124 are untouched (`sal_laughUpperLip = 0` at those ticks), so `npm run sal:cap` updates `rough.cap.json` (and checks `sal-body.rough.glb` / `rough.cloth.json`).
   - **Owner**: Sal's scene owner (`/root/sal_scene_second`) / whole-game joiner (`/root/whole_game_joiner`) on placement.

4. **`public/assets/ui/portraits.json`, `tests/join.portraits.test.ts` (lines 47–49), and `tests/ui.portraits.test.ts` (lines 93–109) (B498 (3) / B555 (2) / B560 pin)**
   - **Names sha256**: `heads.sal.sha256` (`a461f884...`) and `heads.sal.sources[0].sha256` (`a461f884...`) for `public/assets/men/sal-head.film.glb`.
   - **Effect of Trial 2**: Both test files turn **RED** on film head sha256 mismatch until `tools/render-portraits.mjs` is re-run and `public/assets/ui/portraits.json` is updated.
   - **Owner**: Whole-game joiner (`/root/whole_game_joiner`) / UI portraits tool (`tools/render-portraits.mjs`).

5. **`src/scenes/sal/built/places.json` and `tests/scene.sal.places.test.ts` (lines 56–69, B205 pin)**
   - **Names sha256**: `from.head` (`a461f884...`, film head sha256).
   - **Effect of Trial 2**: Test **stays GREEN** (asserts `<= 1 mm` on rest points, which are byte-identical in Trial 2, and prints `"NOT the two files it was made from (the numbers hold to 1 mm all the same)"`), while `from.head` remains stale until `npm run sal:places` refreshes it.
   - **Owner**: Sal's scene owner (`/root/sal_scene_second`).

## Other Sal `it.fails` Rows (Unchanged Mark)

- `tests/world.sal.sockets.test.ts` (5 `it.fails` rows), `tests/head.sal-b2814-l75-lid-split.test.ts` (1 `it.fails`), `tests/faces.sal-laugh-eye-arch.test.ts` (1 `it.fails`, upper teeth height), `tests/scene.sal.eye-glint.browser.test.ts` (2 `it.fails`), `tests/scene.sal.collar.browser.test.ts` (1 `it.fails`), `tests/scene.sal.collar-fold-dark.browser.test.ts` (1 `it.fails`): unaffected by `sal_laughUpperLip` upper-lid deltas; marks do not change.
