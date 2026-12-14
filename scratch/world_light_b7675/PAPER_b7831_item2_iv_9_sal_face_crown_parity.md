# B7831 Item 2(iv) Paper 9 (FOUND, NOT MENDED): Sal Face Boxes, `crownSoftCap` Contract, and Film-vs-Rough Parity on Kept `origin/main` Stills

Date: 2026-12-14 (~12:37 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_9_sal_face_crown_parity.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Files read (`MEASURED`): `src/world/lights.ts:47, 138, 1392-1393`, kept stills `/dev/shm/b7811_film_out/v1_film_base.png` and `/dev/shm/b7783_out/v1_rough_base.png`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: Sal's face/forehead/cheek/crown boxes have `0.0%` burnt pixels (`max == 255`) on both kept `origin/main` film and rough stills.
  - Outcome: **FELL (7 px on rough)** (`MEASURED`: `sal_face_broad` `[595,225,685,315]` has `0 / 8,100` = `0.0%` burnt on film, and **`7 / 8,100` = `0.1%`** on rough — well under the `5.0%` BURNT threshold, located outside `x=615..665` since all four central boxes `sal_crown_fh`, `sal_midface`, `sal_lower_chin`, `sal_neck` are `0.0%` burnt on both tiers).
- **Forecast 2**: Sal's face boxes show film-vs-rough parity within `<= 6` RGB and stay capped below `255` on the crown/forehead.
  - Outcome: **STOOD** (`MEASURED`: max film-vs-rough delta across all 5 boxes is `3.8` RGB on `sal_lower_chin`, `0.1` RGB on `sal_crown_fh`; `sal_crown_fh` peaks at `209` film / `207` rough under `MEN_SKIN_GRADE.sal.crownSoftCap = 0.28`).

---

## 2. Live Sal Face & Neck Boxes (`MEASURED`, kept `origin/main` stills, with burnt shares)

| Box (`[x0,y0,x1,y1]`) | Film `origin/main` (`R/G/B`, max, p95 R) | Film Burnt (`max == 255`) | Rough `origin/main` (`R/G/B`, max, p95 R) | Rough Burnt (`max == 255`) | Film vs Rough `\|dR\|` |
|---|---|---|---|---|---|
| `sal_face_broad` `[595,225,685,315]` | `193.0 / 112.8 / 79.7` (max `247`, p95 `237`) | `0 / 8,100` (`0.0%`) | `191.9 / 112.3 / 79.1` (max `255`, p95 `236`) | `7 / 8,100` (`0.1%`) | `1.1` |
| `sal_crown_fh` `[615,228,665,252]` | `196.7 / 124.5 / 87.0` (max `209`, p95 `204`) | `0 / 1,200` (`0.0%`) | `196.6 / 124.4 / 86.9` (max `207`, p95 `204`) | `0 / 1,200` (`0.0%`) | `0.1` |
| `sal_midface` `[615,252,665,282]` | `198.6 / 121.9 / 89.1` (max `243`, p95 `240`) | `0 / 1,500` (`0.0%`) | `199.4 / 123.9 / 90.6` (max `248`, p95 `238`) | `0 / 1,500` (`0.0%`) | `0.8` |
| `sal_lower_chin` `[620,282,660,312]` | `216.1 / 123.0 / 87.2` (max `243`, p95 `241`) | `0 / 1,200` (`0.0%`) | `212.3 / 120.8 / 84.7` (max `253`, p95 `241`) | `0 / 1,200` (`0.0%`) | `3.8` |
| `sal_neck` `[618,312,662,338]` | `181.4 / 103.3 / 72.2` (max `244`, p95 `227`) | `0 / 1,144` (`0.0%`) | `181.6 / 102.8 / 71.3` (max `253`, p95 `224`) | `0 / 1,144` (`0.0%`) | `0.2` |

Note (`MEASURED`, `src/world/lights.ts:138, 1392-1393`): `MEN_SKIN_GRADE.sal.crownSoftCap = 0.28` uses the exact same hyperbolic formula `0.30 + (crEx * 0.28) / (0.28 + crEx)` above `crY > 0.30` (asymptote `0.58`) as `BODY_SKIN_GRADE.sal` (`capStart`, `capKnee`), confirming why `sal_crown_fh` never burns (`max = 207..209`) while `sal_R_hand` (`capStart = 0.60, capKnee = 0.24`, asymptote `0.84`) burns `11.1%` / `11.5%` BURNT.
