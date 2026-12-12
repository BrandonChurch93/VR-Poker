# B6928 (1) — Forecast for Remaining Five 4-Night Tally Starts

- Branch: `scratch/faces-b6915-laugh-cap-96`.
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Script: `pipeline/faces/b6915_twelve_night_tally.ts` at `59f3556d38422be3d1d2b43dbe218a8b9204956e`, sha256 `e79f497369a9fad4f5f7fa88374631e887fc855b916b9dc94ce48dafd53cd884`.
- Status: scratch trial — not offered, not laid, nothing called M-E-T by it.

## Measured Start 1 (`before_p1`, untouched `2424ed2ae`, bound `120 s`)

- `src/faces/live.ts` sha256 `b6e2ac608cd8b3ca38437eecb8d9ac595a12b3db0241e7a975ba43e830bdf0b5`; `src/faces/face.ts` sha256 `962349ee503ae47e081c2fe84336a44434099808b4bdb531ceb76c0c125c79b2`.
- Disk before start: `/` free `2,429 MB`, `/dev/shm` free `1,808 MB`.
- **MEASURED** per-night lines (`elapsed_s = 66.79 s` total):
  - `night.first:2`: `ticks=67059`, `14.79 s`, `steps=16764`, `allGt2=1567`, `laughEndOrCutGt2=3 (cut=0 uncut=3)`, `laughs=1`, `under112=1`.
  - `night.first:3`: `ticks=96413`, `20.23 s`, `steps=24103`, `allGt2=2312`, `laughEndOrCutGt2=6 (cut=6 uncut=0)`, `laughs=2`, `under112=2`.
  - `night.first:5`: `ticks=93255`, `18.80 s`, `steps=23313`, `allGt2=2413`, `laughEndOrCutGt2=30 (cut=13 uncut=17)`, `laughs=4`, `under112=4`.
  - `night.first:7`: `ticks=67702`, `12.97 s`, `steps=16925`, `allGt2=1641`, `laughEndOrCutGt2=13 (cut=9 uncut=4)`, `laughs=2`, `under112=2`.
- **MEASURED** part-1 totals: `totalSteps=81105`, `allGt2=7933`, `laughEndOrCutGt2=52` (`cutTailGt2=28`, `uncutEndGt2=24`), `nonLaughGt2=7881`, `maxAllDeg=11.0000`, `maxCutTailDeg=5.5555`, `maxUncutEndDeg=11.0000`, `totalLaughs=9`, `laughsUnder112=9` (`minLaughTicks=28`, `maxUnder112Ticks=40`).

## Forecast for Remaining Five 4-Night Starts (Bound = `1.25 * Forecast`, `<= 180 s`)

From Start 1 (`66.79 s` for 4 nights; range `12.97–20.23 s`/night; 4 long nights `~81 s`), each remaining 4-night start is forecast at **`80 s`** (well under `144 s`, so no further split is required), giving a bound of **`100 s`** (`1.25 * 80 s <= 180 s`):

| Start | Tree | Nights (indices) | Forecast | Bound (`1.25x`) |
| --- | --- | --- | --- | --- |
| `before_p2` | untouched `2424ed2ae` | `night.first:9,1987`, `night.later:2,3` (`4 4`) | `80 s` | `100 s` |
| `before_p3` | untouched `2424ed2ae` | `night.later:5,7,9,1987` (`8 4`) | `80 s` | `100 s` |
| `after_p1` | trial `3434cd40e` | `night.first:2,3,5,7` (`0 4`) | `80 s` | `100 s` |
| `after_p2` | trial `3434cd40e` | `night.first:9,1987`, `night.later:2,3` (`4 4`) | `80 s` | `100 s` |
| `after_p3` | trial `3434cd40e` | `night.later:5,7,9,1987` (`8 4`) | `80 s` | `100 s` |
