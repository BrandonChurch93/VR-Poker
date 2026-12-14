# B7828 Item 3(v) Paper 3 (FOUND, NOT MENDED): Rough Donnie Bandage/Cuff R=255 Burn at Rows 5, 7, 8 vs Film

Date: 2026-12-14 (~12:14 PM MST)
Order: B7828 Item 3(v) — "then the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper. This line does not run out: after each paper take the next, until a ruling says otherwise."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7828_item3_v_3_donnie_rough_cuff_burnt.md`; no start, no removal, no home repo file changed)
Source paper: `PAPER_b7828_item3_iv.md` (`9f9dc62247`), which found Rows 5 (`donnie_band_wrist`, `7.0%` `BURNT`) and 8 (`donnie_R_outer_wrist`, `6.7%` `BURNT`) are `BURNT` on rough (`4.7%` on Row 7 `donnie_R_hand`), versus `0.3%` / `0.0%` / `0.0%` on film.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: On kept rough still `v1_rough_base.png`, the burnt pixels (`~[255, 235, 229]`) in Rows 5, 7, 8 sit on Donnie's beige/white shirt cuff or bandage/tape (NOT skin), where rough `donnie_painted` has brighter, cooler vertex colors than film.
  - Outcome: **STOOD** (`MEASURED`: all `138` burnt pixels in `[905, 420, 975, 470]` average `[255.0, 233.1, 225.7]` — neutral-warm white cuff/bandage, not red skin).
- **Forecast 2**: At the exact `(x, y)` coordinates of those rough burnt pixels, film `v1_film_base.png` sits `~20-40` RGB dimmer (`~0%` burnt).
  - Outcome: **STOOD** (`MEASURED`: at the `138` rough burnt coordinates, film averages `[236.9, 204.1, 184.8]`, with `rough - film = [+18.1 R, +29.0 G, +41.0 B]`; film has only `13/3500` = `0.4%` burnt in `[905, 420, 975, 470]` vs `138/3500` = `3.9%` on rough).
- **Forecast 3**: Kept rough `bet-touch` still `/dev/shm/b7805_out/v1_rough_bet_tree.png` also shows burnt cuff/bandage pixels on Donnie's rough hands/wrists.
  - Outcome: **STOOD** (`MEASURED`: `149` burnt pixels in `[880, 380, 1060, 560]` with mean `[255.0, 230.6, 217.7]`; additionally, `sal_R_hand [548, 378, 595, 395]` is `113/799` = `14.1%` `BURNT` on `bet-touch` too).

---

## 2. Measured Rough vs Film Comparison (`MEASURED`)

Burnt rule (B7828 Item 2): `max(R, G, B) == 255`; `> 5%` = `BURNT`.

| Region | Box `[x0,y0,x1,y1]` | Rough Burnt (`v1_rough_base.png`) | Film Burnt (`v1_film_base.png`) | Rough Mean at Burnt Coords | Film Mean at Same Coords | Rough - Film |
|---|---|---:|---:|---|---|---|
| Cuff/wrist union | `[905, 420, 975, 470]` | `138/3500 (3.9%)` | `13/3500 (0.4%)` | `255.0, 233.1, 225.7` | `236.9, 204.1, 184.8` | `+18.1, +29.0, +41.0` |
| Row 5 `donnie_band_wrist` | `[920, 425, 955, 445]` | `49/700 (7.0%)` **BURNT** | `2/700 (0.3%)` OK | `255.0, 234.5, 228.4` | — | — |
| Row 7 `donnie_R_hand` | `[905, 435, 955, 465]` | `70/1500 (4.7%)` OK | `0/1500 (0.0%)` OK | `255.0, 234.5, 228.7` | — | — |
| Row 8 `donnie_R_outer_wrist` | `[935, 440, 960, 462]` | `37/550 (6.7%)` **BURNT** | `0/550 (0.0%)` OK | `255.0, 235.4, 229.8` | — | — |
| `bet-touch` Donnie cuff/hands | `[880, 380, 1060, 560]` | `149/32400 (0.5%)` | `UNKNOWN` (no film bet-touch kept) | `255.0, 230.6, 217.7` | — | — |
| `bet-touch` `sal_R_hand` | `[548, 378, 595, 395]` | `113/799 (14.1%)` **BURNT** | `UNKNOWN` (no film bet-touch kept) | `255.0, 181.8, 152.0` | — | — |

---

## 3. Root Cause and Least Change (IN WORDS, NOT TYPED)

- **Why rough burns where film does not (`RECKONED` from code + pixel color)**: On rough, Donnie's body uses a single vertex-color material `donnie_painted`. The cuff/bandage vertices have neutral/high RGB vertex colors (`r - g < 0.20`), so `bsSkinMask` (`lights.ts:1641`) evaluates to `0.0`: they receive neither `bsGrade` (`[0.65, 0.72, 0.76]`) nor `roughMin: 0.94` nor `capSnippet`, and sit `+18 R / +29 G / +41 B` brighter and cooler than film's dedicated bandage/cuff material, clipping `R = 255` under the overhead table `lamp`.
- **Two distinct implications**:
  1. **Box hygiene (zero code change)**: For pure-skin reads of Donnie's right hand on rough, boxes must stay off the bright cuff/bandage ridge (`[905, 420, 970, 470]` burnt border) so `donnie_R_hand` does not inherit cuff-highlight pixels.
  2. **Asset/material parity (in words, NOT TYPED)**: Bringing `donnie_painted`'s bandage/cuff vertex color down by `~10–15%` (warmer, matching film's `[236.9, 204.1, 184.8]`) belongs to the rough painted body asset pipeline (`pipeline/blender/donnie/` — NOT our `lights.ts` / `look.ts` / `config/look.json` ownership), so it is recorded here as `FOUND, NOT MENDED` without proposing a shader hack on non-skin vertices.
- **Tests of record**: `tests/world.body.skin.test.ts` explicitly asserts that non-skin/clothing pixels stay outside `bsSkinMask`; no test in `tests/` pins rough bandage/cuff burnt share.
