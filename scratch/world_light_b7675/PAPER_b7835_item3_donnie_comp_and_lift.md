# B7835 Item 3 (NOT TYPED, on paper): Originating Commits and `= 1.0` Sums for `donnieCompExpr 1.16` and `bsDonnieLScale`

Date: 2026-12-14 (~12:54 PM MST)
Order: B7835 Item 3 ("NOT TYPED, on paper: the rough mask's collapse with donnieCompExpr 1.16 and bsDonnieLScale 1.46 (your ledger's 3). For each of the two lines: the commit that typed it and its own words for why; what Donnie's left hand would read with it at 1.0, by sum if your kept stills give it, else name the start and do not run it.")
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API; NOT TYPED)

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: `donnieCompExpr` (`vec3(1.16, 1.02, 1.02)`) was typed in an earlier `main` commit for rough-vs-film parity, while `bsDonnieLScale = vec3(1.46)` was typed in our scratch commit `d14739e` replacing `07307998cb`'s `vec3(2.08, 1.26, 1.58)`.
  - Outcome: **STOOD** (`MEASURED` via GitHub API on `305fcead14` and local `d14739e119`).
- **Forecast 2**: Setting `bsDonnieLScale` to `1.0` on film drops `donnie_L_hand` well below `V1_BOXES` (`~165/103/70`), while setting `donnieCompExpr` to `1.0` on rough drops rough `donnie_L_hand` by `~-7 to -9 R` (`~220/128/98`).
  - Outcome: **STOOD** (`MEASURED` by exact inverse-ACES sum on kept `0.0%` burnt stills `v1_film_base.png` and `v1_rough_base.png`).

---

## 2. Originating Commits and Their Own Words (`MEASURED`)

1. **`donnieCompExpr` (`vec3(1.16, 1.02, 1.02)`)** — typed in commit **`305fcead14`** (`world: carry skin grade to men's hands and Donnie's neck (B1332 (3))`):
   - Own words: *"All 7 V1-visible boxes (Vince L/R hands, Sal L/R hands, Donnie L/R hands, Donnie neck) within 8.6/255 of V1 on both rough and film tiers; Vince's and Sal's necks are not shown in V1 and left untouched. Clothing and the 12 face boxes unchanged (0.00 delta)."* (Field doc: *"Optional film-vs-rough albedo compensation on `rough` vertex-colored `*_painted` draws."*)
2. **`bsDonnieLScale`** — originally typed as `vec3(2.08, 1.26, 1.58)` in the same commit **`305fcead14`** (same message: bringing all 7 V1-visible boxes within `8.6/255` of V1 on both tiers); later changed on our scratch branch `agent/world-light-b7768-neck` to scalar `vec3(1.46)` in commit **`d14739e119`** (`B7794: type 1-line even lift vec3(1.46) on scratch, push pre-start forecasts and rough runner`).

---

## 3. What `donnie_L_hand` `[940, 480, 1015, 530]` Reads at `1.0` (By Exact Inverse-ACES Sum on Kept `0.0%` Burnt `07307998cb` Stills)

Baseline `07307998cb` (`V1_BOXES = 185.0 / 115.1 / 91.9`, both kept stills `0.0%` burnt):
- Film `v1_film_base.png`: `213.8 / 117.5 / 87.8` (`+28.8 / +2.4 / -4.1` vs V1)
- Rough `v1_rough_base.png`: `227.2 / 129.1 / 99.5` (`+42.2 / +14.0 / +7.6` vs V1)

| Setting Changed to `1.0` (Everything Else Kept at `07307998cb`) | Predicted `donnie_L_hand` (`R/G/B`, `0.0%` burnt) | Delta vs `V1_BOXES` (`185.0/115.1/91.9`) | Verdict (`<= 10`) |
|---|---|---|---|
| `donnieCompExpr` -> `vec3(1.0)` on **rough** | `220.4 / 127.7 / 98.2` | `+35.4 / +12.6 / +6.3` | **RED** (still `+35.4 R` from `2.08` + `menHandLight` rough leak) |
| `bsDonnieLScale` (`2.08, 1.26, 1.58`) -> `vec3(1.0)` on **film** | `166.0 / 101.7 / 62.3` | `-19.0 / -13.4 / -29.6` | **RED** (too dark & blue-starved by `-29.6 B`) |
| `bsDonnieLScale` (`2.08, 1.26, 1.58`) -> `vec3(1.0)` on **rough** | `185.9 / 112.9 / 71.8` | `+0.9 / -2.2 / -20.1` | **RED** (`-20.1 B`) |
| **Both** `donnieCompExpr = 1.0` and `bsDonnieLScale = 1.0` on **rough** | `175.4 / 111.5 / 70.7` | `-9.6 / -3.6 / -21.2` | **RED** (`-21.2 B`) |
| `bsDonnieLScale` (`1.46` scratch) -> `vec3(1.0)` on **film** | `191.1 / 92.2 / 66.3` | `+6.1 / -22.9 / -25.6` | **RED** (`-25.6 B`) |
