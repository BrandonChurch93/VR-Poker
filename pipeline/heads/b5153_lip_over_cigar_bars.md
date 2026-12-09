# B5153 (2): Sal Upper-Lip-Over-Cigar Overlap — Diagnostic Print & Pre-Build Bars

Base: `023fffa224f4b92a8fa4f8780f717ed4c2088a86` (`sal-head.film.glb`, `5,451,236` B) and `a09de37706935bf84f875fe39db1acb01dfda758` (`sal-head.rough.glb`, `3,397,200` B).
Scope: Diagnostic print reproducing `/root/faces_owner_nine`'s `G5.04#22` (`400 x 300`, `fov=26`, `aimClose=[mid[0], mid[1]-0.045, mid[2]]`, `eyeClose=aimClose+fwd*0.60+(0,0.008,0)`) upper-lip-over-cigar overlap reading, plus delta from B5153 (1)'s rough upper-lip trial (`bab42c112968`), and pre-build bars before any build.

## Diagnostic print (G5.04#22, 400 x 300, fov=26, straight-outline barrel strip)
- `film` base (`023fffa2`):
  - Full barrel strip (`x = 240..385`, excl. gold band): `394 / 5,365` px (`0.073`).
  - Mouth-end strip (`x = 240..band_x_min - 2`): `391 / 1,636` px (`0.239`).
- `rough` base (`a09de3770`):
  - Full barrel strip: `469 / 5,059` px (`0.093`).
  - Mouth-end strip: `462 / 1,557` px (`0.297`).
- `rough` B5153 (1) trial (`bab42c112968`):
  - Full barrel strip: `468 / 5,059` px (`0.093`, delta `-1` px / `-0.0002`).
  - Mouth-end strip: `461 / 1,557` px (`0.296`, delta `-1` px / `-0.0006`).
- Cause: In `G5.04#22` (nearly closed/speaking pose), Sal's left upper-lip corner (`x = +14..+28 mm` in head-local coords) hangs down over the top of the cigar barrel just left of the gold band. B5153 (1)'s central teeth-arch smoothing barely touched that corner (`-1` px).

## Hard bars (all must hold before any carry)
1. Rendered `G5.04#22` (`400 x 300`, `fov=26`, straight-outline cigar barrel strip):
   - Full barrel lip-pixel fraction `<= 0.025` (down from `0.073` film / `0.093` rough).
   - Mouth-end lip-pixel fraction `<= 0.080` (down from `0.239` film / `0.297` rough).
2. Size and geometry:
   - `sal-head.rough.glb <= 3,397,200` B (`+0` B); `sal-head.film.glb <= 9,500,000` B (`+0` B).
   - `headTris <= 14,000` (rough), `headVertices <= 8,000` (rough), `0` draws added, `0` protected rough vertices moved, `_PART 1..5` untouched, cigar untouched.
3. No regressions:
   - B5153 (1) 3D upper-lip rest & smile bars held; all 16 runnable `tests/head.sal-*.test.ts` suites unchanged; `b2518` and `lip-rim` rough checks unchanged.
4. Visual gate & mouth fit:
   - Native `480 x 360` px blind sheet with null row to `/root/sheet_clerk` (key to `/root` alone) before any carry.
   - Fit check with `/root/mouth_inside_builder` per B4823 (4) before any naming.

## Basis for the two bar numbers (B5179 (1), words-only clarification before build)
- Reference baseline: `/root/faces_owner_nine`'s 9:06 AM MT reading on a temporary `/tmp` copy of approved `R4 F1` measured `0.004` full-barrel lip-pixel fraction (deleted after measurement; `references/approved/` untouched), where Sal's cigar enters the mouth corner cleanly with no upper-lip overhang cutting across the top of the brown barrel.
- Why `<= 0.025` (full barrel) and `<= 0.080` (mouth-end strip): relative to our `G5.04#22` (`400 x 300`, `fov=26`) standing baseline (`0.073` full / `0.239` mouth-end on `film`; `0.093` full / `0.297` mouth-end on `rough`), these two numbers require removing at least two-thirds of the overhanging upper-lip pixels across the barrel (`>= 66%` reduction on film, `>= 73%` reduction on rough) toward F1's `0.004`, allowing only the narrow 1–2 px natural lip contact at the left corner entry (`x ~ 240..244`) without detaching the mouth corner from the cigar.
