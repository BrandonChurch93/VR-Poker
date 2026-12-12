# B6594 (4)–(5) Results — 4-Cell Upper-Lid Blink Trial Family (Read-Only, Both Tiers)

- Pre-run forecast: `3dc9571d9` (`notes/b6594_blink_trial_forecast.md`)
- Zero head files, weights of record, tests, or `src/` lines changed; nothing carried or offered.
- Camera: `640x480 @ 13.3 deg`, `[0, 1.25, 0.898]`, F1.03 f124 (rest IPD `172.1 px` on both tiers).

## 1. Misses / Surprises vs Forecast (`3dc9571d9`)
- **Widened `eyeR` `measureBox` on `rough`**: Widening `eyeR` to `[175..295, 155..210]` (`bw=120`) cleared every box-edge hit on `film` (`edgeHit = false` on all 4 cells), but on `rough` `isDark = lum < 85` bridged through the inner canthus into the dark nose-bridge shadow and hit `xMax = bw - 1` even when widened further to `[175..325]` (`bw=150`, `w=126..131`, `archShare=0.063..0.112`). `film` `eyeR` and both tiers' `eyeL` had zero edge hits.
- **Tier divergence under `eyeBlinkRight = 0.45`**: On `film`, `eyeBlinkRight = 0.45` brought `eyeR` right onto F1 (`4.7%` IPD vs F1 `5.0%`), whereas on `rough` the same `0.45` nearly shut `eyeR` (`2.3–2.9%` IPD, `4–5 px`, z-buffer `ratio = 0.042`).
- **Unforecast standing red (`laugh-shapes:194`, `maxH/pupil <= 1.15`)**: `cell1` `rough R` (`2.00`), `cell2` (`film 1.20/1.38`, `rough 4.00/1.38`), and `cell3` (`film 1.20/1.38`, `rough 2.00/1.22`) exceeded `1.15` because narrowing the pupil column raised the off-center peak ratio.
- **Unforecast standing green (`lowerRiseFrac >= 0.21`)**: Easing `cheekSquint` to `0.30` in `cell2` still kept `lowerRiseFrac` at `0.423` (film) and `0.417–0.542` (rough), well above `0.21`.
- **Z-buffer `e.ratio` dropped further than forecast**: `0.192..0.308` (film) and `0.042..0.375` (rough) vs forecast `0.35..0.56`.

## 2. Table With IPD Shares, Ratios, Widened `measureBox`, and Pure `contour` (Beside F1)
F1 reference (B6594 (3) & B6590): rest `12.2% / 11.7%` IPD; laugh **`5.0%` (VL) / `6.6%` (VR)** IPD; ratio M1 `0.391 / 0.545`, M2 `0.409 / 0.650`, M3 `0.500 / 0.625`; `measureBox` `0.307 / 0.127` (VL, edge hit), `0.699 / 0.092` (VR); `contour` `0.289 / 0.155` (VL), `0.514 / 0.099` (VR).
Built rest at `640x480 @ 13.3 deg` (`IPD = 172.1 px`): film `23/23 px` (`13.4% / 13.4%` IPD); rough `21/21 px` (`12.2% / 12.2%` IPD).

| Tier | Cell | Eye | M1 px (% IPD, F1-build %) | M1 ratio | M2 (% IPD, ratio) | M3 (% IPD, ratio) | `measureBox` `archShare / sag/w` (core, edge) | `contour` `archShare / sag/w` |
| --- | --- | --- | --- | ---: | --- | --- | --- | --- |
| film | cell0 `base` | eyeR (VL) | 18 (`10.5%`, `-5.5%`) | 0.783 | `10.5%`, 0.783 | `10.5%`, 0.750 | `0.665 / 0.040` (`484`, edge=F) | `0.575 / 0.073` |
| film | cell0 `base` | eyeL (VR) | 17 (`9.9%`, `-3.3%`) | 0.739 | `9.9%`, 0.739 | `9.9%`, 0.739 | `0.693 / 0.050` (`386`, edge=F) | `0.855 / 0.019` |
| film | cell1 `blink_base_squint` | eyeR (VL) | 8 (`4.7%`, `+0.3%`) | 0.348 | `4.7%`, 0.348 | `4.7%`, 0.333 | `0.607 / 0.038` (`185`, edge=F) | `0.666 / 0.029` |
| film | cell1 `blink_base_squint` | eyeL (VR) | 10 (`5.8%`, `+0.8%`) | 0.435 | `5.8%`, 0.435 | `5.8%`, 0.435 | `0.692 / 0.027` (`234`, edge=F) | `0.874 / 0.011` |
| film | cell2 `blink_eased_cheek` | eyeR (VL) | 8 (`4.7%`, `+0.3%`) | 0.348 | `4.7%`, 0.348 | `4.7%`, 0.333 | `0.475 / 0.048` (`254`, edge=F) | `0.498 / 0.051` |
| film | cell2 `blink_eased_cheek` | eyeL (VR) | 11 (`6.4%`, `+0.2%`) | 0.478 | `6.4%`, 0.478 | `6.4%`, 0.478 | `0.601 / 0.039` (`308`, edge=F) | `0.818 / 0.017` |
| film | cell3 `mix_own` | eyeR (VL) | 8 (`4.6%`, `+0.4%`) | 0.348 | `4.6%`, 0.348 | `4.6%`, 0.333 | `0.679 / 0.028` (`243`, edge=F) | `0.528 / 0.049` |
| film | cell3 `mix_own` | eyeL (VR) | 11 (`6.4%`, `+0.2%`) | 0.478 | `6.4%`, 0.478 | `6.4%`, 0.478 | `0.571 / 0.038` (`303`, edge=F) | `0.833 / 0.017` |
| rough | cell0 `base` | eyeR (VL) | 15 (`8.7%`, `-3.7%`) | 0.714 | `8.1%`, 0.636 | `8.1%`, 0.452 | `0.561 / 0.065` (`383`, edge=T nose) | `0.918 / 0.009` |
| rough | cell0 `base` | eyeL (VR) | 16 (`9.3%`, `-2.7%`) | 0.762 | `8.7%`, 0.714 | `8.7%`, 0.714 | `0.797 / 0.032` (`402`, edge=F) | `0.879 / 0.020` |
| rough | cell1 `blink_base_squint` | eyeR (VL) | 5 (`2.9%`, `+2.1%`) | 0.238 | `1.8%`, 0.136 | `1.8%`, 0.097 | `0.323 / 0.073` (`89`, edge=T nose) | `0.957 / 0.003` |
| rough | cell1 `blink_base_squint` | eyeL (VR) | 9 (`5.3%`, `+1.3%`) | 0.429 | `5.3%`, 0.429 | `5.3%`, 0.429 | `0.962 / 0.003` (`280`, edge=F) | `0.919 / 0.010` |
| rough | cell2 `blink_eased_cheek` | eyeR (VL) | 4 (`2.3%`, `+2.7%`) | 0.190 | `2.3%`, 0.182 | `2.3%`, 0.129 | `0.592 / 0.041` (`167`, edge=T nose) | `0.983 / 0.001` |
| rough | cell2 `blink_eased_cheek` | eyeL (VR) | 11 (`6.4%`, `+0.2%`) | 0.524 | `5.8%`, 0.476 | `5.8%`, 0.476 | `0.824 / 0.016` (`346`, edge=F) | `0.810 / 0.021` |
| rough | cell3 `mix_own` | eyeR (VL) | 6 (`3.5%`, `+1.5%`) | 0.286 | `2.3%`, 0.182 | `2.9%`, 0.161 | `0.504 / 0.052` (`152`, edge=T nose) | `0.782 / 0.016` |
| rough | cell3 `mix_own` | eyeL (VR) | 11 (`6.4%`, `+0.2%`) | 0.524 | `6.4%`, 0.524 | `6.4%`, 0.524 | `0.920 / 0.006` (`337`, edge=F) | `0.882 / 0.018` |

## 3. Numbers of Every Standing Check on Sal's Laugh (Three Red Rows First)

| Tier | Cell | Eye | `laugh-squeeze:397` & `laugh-shapes:179` `e.ratio` (`0.536..0.736`) | `sal-laugh-eye-arch:330-333` `archShare` (`>=0.65`) / `sag/w` (`<=0.05`) / `core` (`>=18/12`) | `laugh-shapes:181` `lowerRise` (`>=0.21`) | `laugh-shapes:182` `upperDrop` (`<=0.15`) | `laugh-shapes:194` `maxH/p` (`<=1.15`) | `laugh-shapes:184-185` `dMouth` (`>=0.176`) / `gap` (`>=0.19`) |
| --- | --- | --- | ---: | --- | ---: | ---: | ---: | --- |
| film | cell0 `base` | R (VL) | 0.577 | `0.665 / 0.040 / 484` | 0.500 | -0.077 | 1.07 | `0.2274 / 0.2148` |
| film | cell0 `base` | L (VR) | 0.538 | `0.693 / 0.050 / 386` | 0.462 | 0.000 | 1.07 | `0.2274 / 0.2148` |
| film | cell1 `blink_base_squint` | R (VL) | **0.192** | **`0.607`** `/ 0.038 / 185` | 0.462 | **0.346** | 1.00 | `0.2274 / 0.2148` |
| film | cell1 `blink_base_squint` | L (VR) | **0.269** | `0.692 / 0.027 / 234` | 0.462 | **0.269** | 1.14 | `0.2274 / 0.2148` |
| film | cell2 `blink_eased_cheek` | R (VL) | **0.192** | **`0.475`** `/ 0.048 / 254` | 0.423 | **0.385** | **1.20** | `0.2273 / 0.2146` |
| film | cell2 `blink_eased_cheek` | L (VR) | **0.308** | **`0.601`** `/ 0.039 / 308` | 0.423 | **0.269** | **1.38** | `0.2273 / 0.2146` |
| film | cell3 `mix_own` | R (VL) | **0.192** | `0.679 / 0.028 / 243` | 0.500 | **0.308** | **1.20** | `0.2273 / 0.2147` |
| film | cell3 `mix_own` | L (VR) | **0.308** | **`0.571`** `/ 0.038 / 303` | 0.462 | **0.231** | **1.38** | `0.2273 / 0.2147` |
| rough | cell0 `base` | R (VL) | 0.542 | `0.561 / 0.065 / 383` (nose edge) | 0.500 | -0.042 | 1.00 | `0.2249 / 0.2049` |
| rough | cell0 `base` | L (VR) | 0.583 | `0.797 / 0.032 / 402` | 0.417 | 0.000 | 1.07 | `0.2249 / 0.2049` |
| rough | cell1 `blink_base_squint` | R (VL) | **0.042** | `0.323 / 0.073 / 89` (nose edge) | 0.542 | **0.417** | **2.00** | `0.2249 / 0.2049` |
| rough | cell1 `blink_base_squint` | L (VR) | **0.333** | `0.962 / 0.003 / 280` | 0.417 | **0.250** | 1.13 | `0.2249 / 0.2049` |
| rough | cell2 `blink_eased_cheek` | R (VL) | **0.042** | `0.592 / 0.041 / 167` (nose edge) | 0.542 | **0.417** | **4.00** | `0.2247 / 0.2047` |
| rough | cell2 `blink_eased_cheek` | L (VR) | **0.333** | `0.824 / 0.016 / 346` | 0.417 | **0.250** | **1.38** | `0.2247 / 0.2047` |
| rough | cell3 `mix_own` | R (VL) | **0.083** | `0.504 / 0.052 / 152` (nose edge) | 0.542 | **0.375** | **2.00** | `0.2248 / 0.2047` |
| rough | cell3 `mix_own` | L (VR) | **0.375** | `0.920 / 0.006 / 337` | 0.417 | **0.208** | **1.22** | `0.2248 / 0.2047` |
