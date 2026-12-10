# B5854 (5) Row in Words: Vince Rest Pixels Above the Mouth

Branch: `scratch/faces-b5854-vince-above-mouth-row` (over `66f0d0185`, words only — no code, no build).

## Why this row is needed
No existing test in `tests/faces.*` reads the rendered pixels above Vince's mouth at rest:
- `tests/faces.vince-between-lines-rest.test.ts` is a unit test that checks shape weights (`mouthPress*`, `mouthFrown*`, `vince_toothpickBite`, `browOuterUpLeft === 0`) and reads zero pixels.
- `tests/faces.vince-pick-lip-crossing.browser.test.ts` and `tests/faces.vince-pick-teeth-slit.browser.test.ts` read only the mouth/toothpick region.

## Proposed row (in words)
- **File**: `tests/faces.vince-rest-above-mouth.browser.test.ts` (registered in `BROWSER_TESTS` in `vite.config.ts`).
- **Setup**: Capture Vince at pure rest (between lines, `tick = 0`, no adds, no spoken line) on `film` and `rough` from the seat/3x close camera against an all-zero rest baseline (`rest: {}`), keeping `eyeLook` identical between the two frames.
- **Region read**: Every pixel strictly above the mouth bounding box (above the upper-lip red/vermilion top edge plus a 6 px guard margin, spanning full head width up through the brow and eyeball boxes), with a separate sub-count inside the left and right eyeball bounding boxes.
- **Measurement & bar**:
  1. Report count of pixels differing by `>= 1`, `>= 8`, and `>= 32` RGB steps above the mouth box and inside the two eyeball boxes.
  2. Assert zero non-mouth shape weights (`/^brow/i` = 0; `eyeLookDownLeft/Right` unchanged from `rest: {}`).
  3. Assert that above the lower-lid / eyeball band (`Y > -0.015 m` in head space, i.e., brow and upper-lid region), rendered pixel diff `>= 8` steps is bounded to the documented morph-falloff ceiling (to be pinned from the measured baseline on first draw before activation; no silent loosening).
