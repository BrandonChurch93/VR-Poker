# B5683 (4) Road 1 Bars (Words Only — Committed Before Any Build or Draw)

Branch: `scratch/faces-b5683-cigar-seat` (over `5f2f7e874`, base `768131a5f`).
No code, build, or draw is touched by this commit.

## Bars for Road 1 (Mouth-Hold Inward Seating + `jawOpen` Downward Ride)

1. **R1-A (Find 1 — inward butt seating at rest and smile, mouth hold alone)**:
   - Add a mouth-hold-only inward translation `seatOffsetM = [-0.0025, 0, -0.0050]` (`-2.5 mm` X, `-5.0 mm` Z) to `OWN_POSE.Sal`, scaled by `mouthExtraWeight` (1.0 at rest, smile, and spoken; eased smoothly to 0.0 at laugh peak and before hand take so hand-hold poses and `0.00 mm` handoff are untouched).
   - Bar: on the scratch close-cell draw (`rest` and `smile`, film & rough), the cigar butt seats deeper inside the `sal_cigarClench` mouth corner with visibly reduced protrusion outside the shut lips compared to `768131a5f`.

2. **R1-B (Find 2 — open-mouth under-cigar lower-lip tracking, mouth hold alone)**:
   - Add a mouth-hold-only `jawOpen`-proportional downward ride `extraJawY = -0.0050 * jawOpen` (`-1.20 mm` at laugh peak `jawOpen = 0.24`, `-1.51 mm` at spoken `A1.06 f59` `jawOpen = 0.302`), eased to 0.0 before hand take.
   - Bar: on the scratch draw (`laugh` and `spoken`, film & rough), the measured vertical gap under the cigar decreases on film without introducing lower-lip clipping or regressing `tests/faces.sal-laugh-cigar-lip-gap.browser.test.ts`.

3. **R1-C (Carried B5539 / B5611 (3) / B5653 (1) safety bars unchanged)**:
   - Smoke-thread eye clearance `> 0.13 m` and nose clearance `>= 0.08 m` on every step of all 5 clips (`idle.2`, `sip.1`, `sip.2`, `sip.3`, `lean-back.3`), film and rough.
   - Handover discontinuity `< 0.01 mm` (`1e-5 m`) at take and return on all 5 clips, film and rough.
   - Cigar turn `<= 2.15 deg/step` on `idle.2` and `<= 2.0 deg/step` on all other clips in mouth; `<= 1.5 deg/step` in hand; hand carries `<= +3.0 deg`.
   - `tests/faces.sal-cigar-b5539-ease.test.ts` and `tests/faces.sal-cigar-mouth-hold.test.ts` pass green.

4. **R1-D (Disk discipline per B5683 (4))**:
   - ONE build and ONE draw on scratch, writing ONLY to `/dev/shm` (`--outDir /dev/shm/dist_b5683_road1`, `--cacheDir /dev/shm/vite_cache_b5683`, `TMPDIR=/dev/shm`, `XDG_CACHE_HOME=/dev/shm/xdg_cache_b5642`).
   - `/` free MB checked before and after; stop immediately if `/` drops under 350 MB.
