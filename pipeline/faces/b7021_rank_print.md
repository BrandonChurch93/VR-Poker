# B7021 (2)-(3): Twelve-Night Ranked Print (`0743e0b4e` vs `ca8375b75`) & Proposed Page Start

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; forecast pushed first at `37e85520ffa03cf0ace786d48a0029a1dab6a860`).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: not offered, not laid, nothing called MET; no page start taken; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.
- Note on one signature fix: first invocation exited in `1 s` before any reading (`lookAtTick` parameter order `(w, "Sal", tick, config, SAL_SEAT, HEAD_NUMBERS_STATED)`); fixed in `pipeline/faces/b7021_twelve_night_rank.ts` and completed in one full pass below.

## 1. Run Summary (MEASURED)

- Elapsed: `220.88 s` against `235 s` forecast (`300 s` bound).
- Disk: `DISK[pre] = 2,401 MB`, `DISK[post] = 2,401 MB`, lowest free MB on `/`: `2,401 MB`.
- Coverage: `12` nights, `30` Sal laughs total, `30` laughs with `|basePitchDeg - trialPitchDeg| > 0`, `maxVerifyErrDeg = 0` (exact inline match to `turnAt`).

## 2. All 30 Laughs Ranked Most First by `peakDeltaDeg` (MEASURED, Node silent-fallback timeline)

| Rank | Night | Laugh `since..until` (dur) | Cut | Changed steps | Peak tick (phase) | Base deg | Trial deg | Delta deg |
|---:|---|---|---|---:|---|---:|---:|---:|
| 1 | `night.first:5` | `17176..17208` (`32`) | true | 19 | `17248` (`tail`, `+40t`) | `+26.8810` | `+10.0370` | `16.8439` |
| 2 | `night.later:1987` | `10928..10964` (`36`) | true | 19 | `11004` (`tail`, `+40t`) | `+26.8810` | `+10.0370` | `16.8439` |
| 3 | `night.first:5` | `81304..81340` (`36`) | true | 17 | `81380` (`tail`, `+40t`) | `+25.7598` | `+10.0370` | `15.7227` |
| 4 | `night.later:1987` | `5672..5712` (`40`) | true | 18 | `5752` (`tail`, `+40t`) | `+24.7937` | `+10.0370` | `14.7567` |
| 5 | `night.later:1987` | `70324..70384` (`60`) | true | 17 | `70432` (`tail`, `+48t`) | `+26.8973` | `+14.0000` | `12.8973` |
| 6 | `night.first:5` | `84496..84536` (`40`) | true | 16 | `84584` (`tail`, `+48t`) | `+25.7598` | `+14.0000` | `11.7598` |
| 7 | `night.first:3` | `44588..44620` (`32`) | true | 14 | `44656` (`tail`, `+36t`) | `+18.7971` | `+8.1250` | `10.6721` |
| 8 | `night.first:7` | `35196..35228` (`32`) | true | 14 | `35264` (`tail`, `+36t`) | `+18.7971` | `+8.1250` | `10.6721` |
| 9 | `night.later:3` | `41672..41704` (`32`) | true | 14 | `41740` (`tail`, `+36t`) | `+18.7971` | `+8.1250` | `10.6721` |
| 10 | `night.later:7` | `32024..32056` (`32`) | true | 14 | `32092` (`tail`, `+36t`) | `+18.7971` | `+8.1250` | `10.6721` |
| 11 | `night.later:9` | `17596..17628` (`32`) | true | 14 | `17664` (`tail`, `+36t`) | `+18.7971` | `+8.1250` | `10.6721` |
| 12 | `night.first:1987` | `38076..38108` (`32`) | true | 12 | `38148` (`tail`, `+40t`) | `+18.7971` | `+10.0370` | `8.7600` |
| 13 | `night.later:1987` | `35584..35616` (`32`) | true | 12 | `35656` (`tail`, `+40t`) | `+18.7971` | `+10.0370` | `8.7600` |
| 14 | `night.first:9` | `21796..21828` (`32`) | true | 12 | `21872` (`tail`, `+44t`) | `+18.0648` | `+12.0046` | `6.0601` |
| 15 | `night.first:1987` | `51684..51744` (`60`) | true | 10 | `51788` (`tail`, `+44t`) | `+17.3173` | `+12.0046` | `5.3127` |
| 16 | `night.later:2` | `20124..20152` (`28`) | true | 5 | `20156` (`tail`, `+4t`) | `+2.1815` | `-1.8380` | `4.0194` |
| 17 | `night.first:9` | `42560..42620` (`60`) | true | 4 | `42624` (`tail`, `+4t`) | `+1.7174` | `-1.8380` | `3.5554` |
| 18 | `night.first:1987` | `13608..13648` (`40`) | true | 5 | `13652` (`tail`, `+4t`) | `+1.7174` | `-1.8380` | `3.5554` |
| 19 | `night.later:3` | `75716..75752` (`36`) | true | 6 | `75756` (`tail`, `+4t`) | `+1.7174` | `-1.8380` | `3.5554` |
| 20 | `night.first:5` | `57100..57128` (`28`) | true | 2 | `57132` (`tail`, `+4t`) | `+0.9265` | `-1.8380` | `2.7645` |
| 21 | `night.first:7` | `55916..55948` (`32`) | true | 2 | `55952` (`tail`, `+4t`) | `+0.3536` | `-1.8380` | `2.1916` |
| 22 | `night.later:1987` | `93384..93416` (`32`) | true | 2 | `93420` (`tail`, `+4t`) | `+0.3536` | `-1.8380` | `2.1916` |
| 23 | `night.first:3` | `72764..72800` (`36`) | true | 3 | `72804` (`tail`, `+4t`) | `-0.1501` | `-1.8380` | `1.6878` |
| 24 | `night.later:3` | `78100..78160` (`60`) | true | 3 | `78164` (`tail`, `+4t`) | `-0.1501` | `-1.8380` | `1.6878` |
| 25 | `night.later:1987` | `69168..69204` (`36`) | true | 3 | `69208` (`tail`, `+4t`) | `-0.1501` | `-1.8380` | `1.6878` |
| 26 | `night.first:2` | `9252..9292` (`40`) | true | 2 | `9296` (`tail`, `+4t`) | `-0.7472` | `-1.8380` | `1.0908` |
| 27 | `night.later:5` | `87452..87480` (`28`) | true | 2 | `87484` (`tail`, `+4t`) | `-1.0137` | `-1.8380` | `0.8243` |
| 28 | `night.first:1987` | `107508..107540` (`32`) | true | 2 | `107544` (`tail`, `+4t`) | `-1.1748` | `-1.8380` | `0.6631` |
| 29 | `night.later:2` | `5564..5604` (`40`) | true | 2 | `5608` (`tail`, `+4t`) | `-1.1748` | `-1.8380` | `0.6631` |
| 30 | `night.later:7` | `44860..44892` (`32`) | true | 2 | `44896` (`tail`, `+4t`) | `-1.1748` | `-1.8380` | `0.6631` |

## 3. B7021 (3) Proposed One Page Start (3 lines, STATED)

1. Run ONE page start on `night.later`, `seed = 1987`, `ticks = 18000`, `autoplay = true`, `captions = false` (tied #1 at `16.8439 deg` earliest in the night, plus #4 at `14.7567 deg`), locating Sal's cut laughs inside `parsed.slices.men` on the page's own manifest timeline and scanning `cut..cut+64t` on `base` (`0743e0b4e`) to pick the laugh and tail tick with the largest downward pitch (`> +10 deg`, peaking around `cut+40t`).
2. Render the 6-cell rough strip (`cut-4t, cut, cut+16t, cut+32t, peakTail, cut+64t`) on `base` (`0743e0b4e`) and `ca8375b75` with one scratch `dist` at a time (`/` floor `>= 2,100 MB`), aborting before keeping any still if `max |basePitchDeg - trialPitchDeg| < 1.0 deg`, then assemble the lead strip and blind sheet by lot (one same-picture band, key to lead alone).
3. Forecast: `110 s`, bound: `165 s` (calibrated from B7003's measured `104.3 s` at `18,000` ticks).
