# B7831 Item 2(iv) Paper 8 (Self-Correction & Live Check): `tests/world.vince.eyewhite.test.ts` Is Live (Not Static), Reducing Static-RGB Unit Tests to 3

Date: 2026-12-14 (~12:36 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_8_vince_eyewhite_self_correction.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Files read (`MEASURED`): `tests/world.vince.eyewhite.test.ts`, `vite.config.ts` (`BROWSER_TESTS:206`), kept stills `/dev/shm/b7811_film_out/v1_film_base.png` and `/dev/shm/b7783_out/v1_rough_base.png`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: `tests/world.vince.eyewhite.test.ts` uses hardcoded static `MEASURED` sclera RGB literals without rendering a live frame.
  - Outcome: **FELL** (`MEASURED`: it imports `frozenSite`, `serveDirs`, `launch`, is registered in `BROWSER_TESTS` at `vite.config.ts:206`, renders `room.v1` on both `rough` and `film` tiers, runs a sclera-surface mark pass, and asserts `px255 === 0` and `px235 === 0`).
  - **Self-Correction to Paper 5 (`b468a0139a`)**: The true count of static-RGB unit files in `tests/world.*.test.ts` is **3** (`world.body.skin.test.ts`, `world.hand.skin.test.ts`, `world.skin.grade.test.ts`), not 4.
- **Forecast 2**: Vince's eyes/sclera and face boxes on kept `origin/main` film and rough stills have `0.0%` burnt pixels (`max == 255`).
  - Outcome: **STOOD** (`MEASURED`: `0 / 7,200` = `0.0%` burnt on `vince_face_broad`, `0 / 1,080` = `0.0%` on `vince_eyes_region` on both tiers).

---

## 2. Live Vince Face & Eye Boxes (`MEASURED`, kept `origin/main` stills, with burnt shares)

| Box (`[x0,y0,x1,y1]`) | Film `origin/main` (`R/G/B`, max) | Film Burnt (`max == 255`) | Rough `origin/main` (`R/G/B`, max) | Rough Burnt (`max == 255`) |
|---|---|---|---|---|
| `vince_face_broad` `[155,225,235,315]` | `149.4 / 109.1 / 92.2` (max `246`) | `0 / 7,200` (`0.0%`) | `151.3 / 110.7 / 94.0` (max `241`) | `0 / 7,200` (`0.0%`) |
| `vince_fh` `[175,230,215,255]` | `153.2 / 107.4 / 90.1` (max `193`) | `0 / 1,000` (`0.0%`) | `155.8 / 109.9 / 92.6` (max `210`) | `0 / 1,000` (`0.0%`) |
| `vince_chk` `[185,268,222,292]` | `153.8 / 110.9 / 93.8` (max `191`) | `0 / 888` (`0.0%`) | `156.3 / 113.2 / 96.0` (max `206`) | `0 / 888` (`0.0%`) |
| `vince_eyes_region` `[168,252,222,272]` | `140.2 / 97.7 / 81.5` (max `181`) | `0 / 1,080` (`0.0%`) | `141.1 / 98.4 / 82.1` (max `192`) | `0 / 1,080` (`0.0%`) |

All 4 Vince face/eye boxes are unburnt (`0.0%`) on both tiers.
