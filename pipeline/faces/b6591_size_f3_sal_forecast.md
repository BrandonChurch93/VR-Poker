# B6591 Words & Forecast (Pushed Before Run)

- Scope (B6591): No new Playwright draw (`0 s` draw time; Python read + 8x crop generation `< 5 s`). Uses existing single-process exact-judge stills in `/dev/shm/b6565_exact_judge_draw/` (`errors=0`, all 52 weights + exact Three.js matrices) and temporary copies of `F1`, `F2`, `F3` in `/dev/shm/b6591_copies/` (deleted immediately after run).
- Standing rules:
  - Build opening is the exact judge's (`raycast_exact_world`) and never the reader's; reader v2.2 is printed aside only.
  - Sheet reader count carries `±2 px` band on every line that uses it (measured on stills of the build; carried to sheets with Control Two as its one check there).
  - Three calls only: `APART` (`|judge - copy| > 2 px`), `NOT TOLD APART` (`|judge - copy| <= 2 px`), `OPEN` (Vince's rest). Never write the word "equal".
  - 8x eye crops (`b6591_donnie_rest_eyes_8x.png`, `b6591_donnie_laugh_eyes_8x.png`) go to no reader; strictly for the lead's own count.

## Forecast
1. **B6591 (2)(a) Size (IPD & opening/IPD share)**:
   - On Donnie (`F3`), built still pupil-to-pupil distance is ~`147–153 px` vs `F3_rest` `154.0 px` and `F3_laugh` `151.0 px`, so size cannot explain Donnie's `APART` openings; as a share of IPD, Donnie's built rest opening (`~14–16%`) stands even further above `F3_rest` (`~10–11%`) than raw px alone.
   - On Vince (`F2`), still IPD is within `~1–3%` of `F2` (`166–167 px`).
   - On Sal (`F1`), still IPD is within `~1–5%` of `F1` (`181–188 px`).
2. **B6591 (2)(b) `F3` six rows above TOP & six below BOT**:
   - Prints `(y, class, R, G, B, RB=R-B, L)` for `TOP-6 .. TOP-1`, `TOP .. BOT`, and `BOT+1 .. BOT+6` on all four `F3` eyes (`F3_rest VL/VR`, `F3_laugh VL/VR`), showing how far `SHADE` extends above `TOP` and below `BOT`.
3. **B6591 (3) 8x numbered eye crops**:
   - `b6591_donnie_rest_eyes_8x.png` and `b6591_donnie_laugh_eyes_8x.png`: each shows `F3` copy, `donnie_film`, and `donnie_rough` side-by-side at 8x nearest-neighbor for both Viewer Left and Viewer Right, with staggered non-overlapping `y` row numbers and pupil `x` ticks.
4. **B6591 (4) Sal (`F1`) read + unified 24-line table**:
   - Adds Sal (`rest`, `f103`, both tiers, both eyes) in the same three words (`APART`, `NOT TOLD APART`, `OPEN`), prints copy top/bottom rows for any Sal `APART` line, and places all three men (Sal, Vince, Donnie; 24 lines) in one table with IPD and opening/IPD share.
