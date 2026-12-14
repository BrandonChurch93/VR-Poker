# B7831 Item 2(iv) Paper 15 (FOUND, NOT MENDED): `DONNIE_HAIR_HUE_SCALE` Contract and Hairline/Upper-Forehead Burnt-Share Audit

Date: 2026-12-14 (~12:45 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_15_donnie_hair_and_hairline.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Files read (`MEASURED`): `src/world/lights.ts:121-126, 1705-1735`, kept stills `/dev/shm/b7811_film_out/v1_film_base.png` and `/dev/shm/b7783_out/v1_rough_base.png`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: Donnie's hair box has `0.0%` burnt pixels on both tiers and film-vs-rough parity within `<= 8` RGB.
  - Outcome: **FELL on 0.0% burnt / STOOD on parity** (`MEASURED`: `donnie_hair_top` `[1060,195,1125,222]` has `3/1,755` (`0.2%`) burnt on film and `4/1,755` (`0.2%`) on rough — well under `5.0%` — with `1.8` RGB film-vs-rough parity; `donnie_hair_side` `[1110,225,1140,265]` has `0.1` RGB parity (`1.8%` / `2.2%` burnt); and the hairline/upper-forehead strip `donnie_fh_upper` `[1058,224,1104,240]` reaches `4.8%` burnt on film and **`5.6%` BURNT** on rough).
- **Forecast 2**: `DONNIE_HAIR_HUE_SCALE` (`lights.ts:122, 1726`) does not bleed into Donnie's forehead or mid-face.
  - Outcome: **STOOD** (`MEASURED`: `lights.ts:1708, 1726` gates `DONNIE_HAIR_HUE_SCALE = [0.695, 1.5, 2.08]` strictly to `mat.name === "donnie_clay_hair"` and `max(smoothstep(0.050, 0.062, y), smoothstep(-0.035, -0.055, z))`, never touching `donnie_clay_face`).

---

## 2. Measured Boxes (`origin/main` kept stills, with burnt shares)

| Box (`[x0,y0,x1,y1]`) | Film `origin/main` (`R/G/B`, max) | Film Burnt (`max == 255`) | Rough `origin/main` (`R/G/B`, max) | Rough Burnt (`max == 255`) | Film vs Rough `\|dR\|` |
|---|---|---|---|---|---|
| `donnie_hair_top` `[1060,195,1125,222]` | `166.3 / 100.9 / 75.7` (max `255`) | `3 / 1,755` (`0.2%`) | `168.1 / 101.5 / 76.1` (max `255`) | `4 / 1,755` (`0.2%`) | `1.8` |
| `donnie_hair_side` `[1110,225,1140,265]` | `211.4 / 123.8 / 96.1` (max `255`) | `22 / 1,200` (`1.8%`) | `211.5 / 123.9 / 96.2` (max `255`) | `27 / 1,200` (`2.2%`) | `0.1` |
| `donnie_fh_upper` `[1058,224,1104,240]` | `226.2 / 152.2 / 119.2` (max `255`) | `35 / 736` (`4.8%`) | `232.0 / 161.1 / 128.7` (max `255`) | `41 / 736` (**5.6% BURNT**) | `5.8` |
