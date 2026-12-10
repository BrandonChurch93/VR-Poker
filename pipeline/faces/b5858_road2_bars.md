# B5858 (4) Road 2 Bars (Words Only — Committed Before Any Tool, Build, or Draw)

Branch: `scratch/faces-b5683-cigar-seat` (over `ee6c4466f`, base `768131a5f`).
No code, GLB, build, or draw is touched by this commit. No build or draw will run until `/` stands at >= 700 MB free (B5858 (1)).

## Scope of Road 2 (GLB `node[0].extras.rideM` retune on `sal-head.film.glb` and `sal-head.rough.glb`)
Root cause (MEASURED in `pipeline/blender/look/build_head.py:1792` and both GLBs):
- `build_head.py:1792` explicitly excludes `sal_cigarClench` from `objs["cigar"]["rideM"]` (`if k != own`), so `sal_cigarClench = 1.0` pulls the lip seat inward up to `-14 mm` while the cigar stays outside.
- `rideM.jawOpen = [0, -8.5, -4.5] mm` under-tracks the lower lip drop, while `rideM.mouthSmileLeft = [9.59, 13.65, -9.05] mm` pulls the cigar `+13.65 mm` upward during open-mouth smile/laugh.
- `src/faces/head.ts:240` already consumes every key present in `node[0].extras.rideM`.

## Bars for Road 2
1. **R2-A (Find 1 — `sal_cigarClench` in `rideM`)**:
   - Add `sal_cigarClench: [-0.0025, 0, -0.0050]` m (`-2.5 mm` X, `-5.0 mm` Z) to `node[0].extras.rideM` in both `sal-head.film.glb` and `sal-head.rough.glb` (and update `pipeline/blender/look/build_head.py:1792` so rebuilds preserve it).
   - Bar: at rest (close cells, film & rough), cigar length in sight shortens by `>= 8 px` vs `768131a5f` with butt seated inside the shut left mouth corner; because `sal_cigarClench = 0` in hand hold, hand-hold poses and `< 0.01 mm` handover remain untouched.

2. **R2-B (Find 2 — open-mouth `jawOpen` & `mouthSmileLeft` in `rideM`)**:
   - Retune `rideM.jawOpen` downward Y (`-8.5 mm -> -13.5 mm`) and attenuate `rideM.mouthSmileLeft` upward Y (`+13.65 mm -> +8.5 mm`) in both `sal-head.film.glb` and `sal-head.rough.glb`.
   - Bar: on open-mouth rows (smile, laugh, spoken — film & rough), dark gap under the cigar decreases by `>= 30%` vs `768131a5f` without introducing lower-lip or upper-tooth clipping, AND `tests/faces.sal-laugh-cigar-lip-gap.browser.test.ts` passes 4/4 green.

3. **R2-C (Carried safety, GLB pins, and unit gate)**:
   - `tests/faces.sal-cigar-b5539-ease.test.ts` and `tests/faces.sal-cigar-mouth-hold.test.ts` pass green (`> 0.13 m` eye, `>= 0.08 m` nose, `< 0.01 mm` handover, `<= 2.15` / `<= 2.0` deg/step mouth turn, `<= 1.5` deg/step hand turn).
   - GLB size stays within budget (preferring zero byte-count growth via JSON-chunk padding); `tests/faces.config.test.ts` pin updated if needed and noted.
   - Full `--project unit tests/faces.` gate shows `0` new failures against base `768131a5f`.

4. **R2-D (Disk & blind-sheet gate)**:
   - Zero build or draw until `/` >= 700 MB free (B5858 (1)); all build/draw artifacts written to `/dev/shm`.
   - One blind sheet (`768131a5f` vs Road 2, both tiers, rest/smile/laugh/spoken, close & seat 70 deg, 640x640 native px, 1 same-picture-twice row, 1 sides-changed row) to `/root/sheet_clerk`, key to `/root` alone, before any placing.
