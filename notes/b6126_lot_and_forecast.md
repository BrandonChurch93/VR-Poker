# B6126: Blind-Read Lot Commitment & Browser Test Forecast

Branch: `scratch/sal-rough-eyeball-v30`.

## Blind-Read Lot Commitment (pushed before sheet build; key never pushed)

- Sheet filename: `sal_sheet_20261211_a.png` (built in `/dev/shm` from the 24 existing rough stills of `0743e0b4` before vs `60fefd1e6` after; no new draw).
- Composition: 12 rows (`R01..R12`), 2 cells (`A` and `B`) per row:
  - 5 paired poses (`rest`, `blink_half`, `smile`, `laugh_peak`, `cards`) × 2 cameras (`close 13.3°` at `960x540`; `seat 70°` at drawn size `1760x990` with a `4x` eye cut beside each cell, `180x90 px` source box `[795, 455, 975, 545]` scaled to `720x360 px`, stated on the sheet).
  - 1 same-picture-twice row (`blink_full` close `13.3°`, `0 px` apart).
  - 1 repeated row with sides swapped (`rest` close `13.3°`).
- Lot commitment (SHA-256 of canonical JSON payload with random salt; plaintext key sent to `/root` alone and never pushed):
  `0284e5d9f317ac64011a397d87db12fa09b2be3d93388cf7ec5bac97475cd670`

## B6126 (4) Browser Test Forecast (pushed before running)

- Files:
  1. `tests/scene.sal.eye-glint.browser.test.ts` (before on `0743e0b4`, after on `60fefd1e6`, one at a time)
  2. `tests/scene.sal.under-eye-color.browser.test.ts` (before on `0743e0b4`, after on `60fefd1e6`, one at a time)
- Disk forecast: all test output, `TMPDIR`, `XDG_CACHE_HOME`, and logs directed to `/dev/shm/brandon_sal/...`; transient Chromium disk use during Bar 7 was `6 MB` on `/` (`1,259 MB -> 1,253 MB -> 1,259 MB`).
  - Forecast lowest free `/` : `>= 1,245 MB` (above `1,200 MB` stop floor).
  - Forecast lowest free `/dev/shm` : `>= 2,000 MB` (above `600 MB` stop floor).
- Outcome forecast: `0` new red rows on either file (every row green on `0743e0b4` stays green on `60fefd1e6`; any pre-existing red on `0743e0b4`, if any, stays unchanged).
