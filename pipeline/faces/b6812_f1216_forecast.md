# B6812 (2): Pre-Draw Forecast and Cost — Donnie at `frameNum = 1216` (`hand.whole`, seed `1987`)

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Moment chosen: **`frameNum = 1216`** (`hand.whole`, seed `1987`, `ticks: 2600`; `before` `0743e0b4` has `eyeBlinkLeft = eyeBlinkRight = 0.350000`, `eyeLookUpLeft = 0.900000`, `eyeLookDownLeft = 0.000000`; `guard` `1345832c` has `eyeBlinkLeft = eyeBlinkRight = 0.000000`, `eyeLookUpLeft = 0.900000`, `eyeLookDownLeft = 0.000000` — the guard's largest measured change in the B6768 scan).

## 1. Numeric Forecast by Exact Judge (STATED)

Scaling from Donnie's `nf0` rest lift (`eyeBlink 0.1655 -> 0` gave `+5 / +4 px` on both tiers) to `eyeBlink 0.35 -> 0` with `eyeLookUp = 0.9`:
- `film` (`4x`, `476x357`, `FOV 13.3`, `DIST 0.918`): `before` `R ~14..18 px`, `L ~14..18 px`; `guard` `R ~24..28 px`, `L ~24..28 px`; lift **`+8..+12 px`**; exact judge: **`TOLD APART`**.
- `rough` (`1x`, `476x357`, `FOV 13.3`, `DIST 0.918`): `before` `R ~13..17 px`, `L ~13..17 px`; `guard` `R ~23..27 px`, `L ~23..27 px`; lift **`+8..+12 px`**; exact judge: **`TOLD APART`**.

## 2. Cost & Time Bound (STATED)

- Run as two separate single-tier draws (`rough` pair once, `film` pair once), `--disable-dev-shm-usage` LEFT OFF, `timeout 240` on each, reading `df -m / /dev/shm` and `free -m` before each start.
- `rough` pair: `~40 s`, `~0.6 MB` on root (`/` starts at `2,460 MB` free, `/dev/shm` `1,803 MB` free, `free -m` `4,350 MB` available).
- `film` pair: `~175 s`, `~0.6 MB` on root, peak RAM `~1.5–2.2 GB` (leaving `>= 2,100 MB` RAM headroom).
- Total disk on root: `~1.2 MB`, leaving `/` at `~2,459 MB` free (well above `1,640 MB` floor).
