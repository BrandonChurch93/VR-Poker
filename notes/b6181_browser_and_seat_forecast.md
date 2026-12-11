# B6181 Forecast: Browser Closed-Lid / Under-Eye Checks and Seat Stills on `scratch/sal-rough-lid-dots-crease` (`476df0525`)

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-rough-lid-dots-crease` (base `0743e0b4e`, make commit `476df0525`)
Scope: Read-only browser verification + 6-pose seat stills (`0743e0b4e` vs `476df0525`) on scratch alone. Nothing named, offered, or placed to the joiner.

## Disk Forecast
- Current `/` free before run: `1,240 MB` (`df -m /`); `/dev/shm` free: `2,309 MB`.
- Run-low stop floor: `1,225 MB` on `/` (`1,200 MB` hard floor); `600 MB` on `/dev/shm`.
- Forecast `/` low across this commit, the 3 browser test files (run one process at a time), and the 6-pose seat-still draw (all caches, tmp, and stills under `/dev/shm/brandon_sal/`): **`1,233 MB`** (`>= 1,232 MB`). Stop immediately if `/` reads under `1,225 MB`.

## Forecast for Browser Checks (3 files, 4 test rows, one process at a time)
1. `tests/scene.sal.closed-lid-colour.browser.test.ts` (1 row, `B2123 (3)`): **PASS** — rough vs film closed-lid mean RGB diff `<= 12` per channel on front and seat views (53 brightened outer-upper-lid bleed texels and 6 darkened R rim crease texels shift whole-lid mean by `< 1` RGB unit).
2. `tests/scene.sal.closed-lid-spread.browser.test.ts` (1 row, `B2242 (6)`): **PASS** — rough closed-lid mean RGB within 12 of film, spread `<= 1.25x` film, and L/R match `<= 1.25x` film (clearing the 53 dark outlier texels narrows upper-lid spread; painting 6 R crease texels improves L/R symmetry).
3. `tests/scene.sal.under-eye-color.browser.test.ts` (2 rows, `B1924 (3)` + `B1935 (5)`):
   - Row 1 (rest under-eye box `<= 6 CIELAB` vs film; eye/cheek ratio in `[0.85, 1.25]` at `rest`, `blink_half`, `laugh_peak` on both tiers): **PASS**.
   - Row 2 (look-at-cards `review.hand` eye/cheek ratio in `[0.85, 1.25]` on both tiers): **PASS**.
   - Basis: all 59 patched texels lie on the upper eyelid / meeting rim, not the under-eye region; geometry is byte-identical.

## Forecast for Seat Stills (`0743e0b4e` vs `476df0525`, 6 poses at `1280x720` from the seat)
Poses (same harness as B6163): `rest`, `blink_half`, `blink_full`, `smile`, `laugh_peak`, `cards`.
- Any pixel diff (`max|ΔRGB| > 0`): **`0 to 120 px`** per pose, confined to the upper-eyelid region (lowest when lids are open/folded in `rest`/`smile`/`laugh_peak`, highest when lids are extended in `blink_full`/`cards`).
- Pixels with `max|ΔRGB| > 24`: **`0 to 25 px`** per pose (attenuated by mipmapping and seat distance).
- Pixels differing outside the upper-eyelid region: **`0 px`** (geometry byte-identical).

## Ownership of the 2 Forecast SHA-256 Pin Rows
1. `tests/scene.sal.collar-cap.test.ts` (`src/scenes/sal/built/rough.cap.json`): **Sal's body / collar-cap builder** (`scripts/lower-sal-shirt-cap.mts`, `npm run sal:cap`, `public/assets/men/sal-body.rough.glb`), or the joiner on laying. Geometry is unchanged, so cap depth is unchanged; only the recorded rough-head sha256 updates.
2. `tests/head.sal-b4038-laugh-lower-row.test.ts` (`pipeline/mouth/built/sal.laughstrip.json`): **Mouth-inside builder** (`agent/mouth-inside-fit-b3852`, `pipeline/mouth/laugh_strip.py`), or the joiner on laying. Geometry is unchanged, so strip numbers are unchanged; only the recorded rough-head sha256 updates.
