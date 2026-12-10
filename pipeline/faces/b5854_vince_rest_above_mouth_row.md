# B5854 (5) / B5858 (2) Row in Words & Numbers: Vince Rest Pixels Above the Mouth

Branch: `scratch/faces-b5854-vince-above-mouth-row` (over `66f0d0185`, words only — no code, no build).

## Why this row is needed
No existing test in `tests/faces.*` reads the rendered pixels above Vince's mouth at rest:
- `tests/faces.vince-between-lines-rest.test.ts` is a unit test that checks shape weights only (0 px read).
- `tests/faces.vince-pick-lip-crossing.browser.test.ts` and `tests/faces.vince-pick-teeth-slit.browser.test.ts` read only the mouth/toothpick ROI.

## Proposed row (`tests/faces.vince-rest-above-mouth.browser.test.ts`, in `BROWSER_TESTS`)
- **Setup**: Capture Vince at pure rest (between lines, `tick = 0`, no adds, no spoken line) on `film` and `rough` at 3x (`2720 x 1530`, 16 samples, matching the joiner's `stills_b5839` framing) against an all-zero rest baseline (`rest: {}`), holding `eyeLook` identical.
- **Region read**: Every pixel strictly above the mouth bounding box (above upper lip top edge), plus separate sub-counts inside the two eyeball bounding boxes and outside the widest face/mouth reading box.

## Bars as numbers beside standing counts (MEASURED on `fd65c337` / `66f0d0185` vs `1713e7ab`, film 3x)
| Measure | Standing count (`fd65c337` vs `1713e7ab`) | Proposed bar |
|---|---|---|
| Non-mouth brow shapes (`/^brow/i`) | `0.000000` | `=== 0` |
| Eye-look delta vs `rest: {}` (`eyeLookDownLeft/Right`) | `0.000000` (overwritten at `src/faces/face.ts:217`) | `=== 0` |
| Differing px above mouth box (`>= 1` step) | `22,646` px (of `35,487` outside mouth box) | `<= 25,000` px |
| Differing px inside the two eyeballs' boxes (`>= 1` step) | `21,371` px | `<= 23,500` px |
| Differing px outside the widest reading box (`>= 1` step) | `2,151` px | `<= 2,500` px |
| Whole-frame differing px (`>= 1` / `>= 8` / `>= 32` steps) | `215,723` / `38,352` / `7,557` px | `<= 235,000` / `<= 42,000` / `<= 8,500` px |

Rationale: the standing counts come solely from the sparse upper-face skin morph falloff of the 4 active mouth shapes and `vince_toothpickBite*0.5` in `vince-head.film.glb` (max `1.027 mm` above `Y = -0.04`, max `0.233 mm` in eye band `Y > -0.015`). Any unintended brow or eye-look activation moves `2,570–2,729` eye-band verts up to `1.676 mm` and will break these bars cleanly.
