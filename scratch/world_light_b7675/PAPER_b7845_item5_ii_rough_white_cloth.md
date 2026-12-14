# B7845 Item 5(ii) Paper (FOUND, NOT MENDED, NOT TYPED): Donnie's White Cloth on Rough (`collar 11.54%` / `cuff 4.67%` Burnt)

Date: 2026-12-14 (~1:24 PM MST)
Order: B7845 Item 5(ii) ("the white cloth on rough, 3 (f): what lights Donnie's collar and cuff, why film differs, the least change in words, forecast in burnt share.")
Branch: `agent/world-light-b7768-neck` (read-only analysis; NOT TYPED)

---

## 1. Pre-Read Forecast and Outcome

- **Forecast 5ii-1**: On rough, Donnie's collar (`11.54%` BURNT vs `0.21%` film) and right cuff (`4.67%` rough vs `0.00%` film) live inside the single painted atlas material `donnie_painted` (`src/world/lights.ts:246`), where white cloth receives `man-top-donnie` + `man-fill-donnie` + `chandelier` irradiance while `bsSkinMask = 0.0` bypasses `capSnippet` (`lights.ts:1666`), whereas film uses separate PBR cloth materials in `donnie-body.film.glb`.
  - Outcome: **STOOD** (`MEASURED` directly from `src/world/lights.ts:244–246, 971–972, 1651–1667` and `v1_rough_knees.png` vs `v1_film_base.png`).

---

## 2. What Lights Donnie's Collar and Cuff (`MEASURED`)

- Both surfaces sit on Donnie's body mesh under **`world.light.man-top-donnie`** (`src/world/lights.ts:971`, overhead spot) + **`world.light.man-fill-donnie`** (`src/world/lights.ts:972`, front fill) + room **`chandelier`** overhead light.
- On `v1_rough_knees.png` (`38ed4dcb91`):
  - `donnie_collar [1044, 312, 1225, 330]`: `376 / 3258` = **`11.54%` BURNT** (`R=255` on `376` px, `G/B=255` on `0` px; mean burnt RGB `[255.0, 230.7, 221.4]`).
  - `donnie_R_cuff_47 [905, 435, 955, 465]`: `70 / 1500` = **`4.67%`** (`R=255` on `70` px; mean burnt RGB `[255.0, 234.5, 228.7]`).

---

## 3. Why Film Differs (`MEASURED`)

- **Film** (`donnie-body.film.glb`) separates skin (`donnie_clay_skin`, `lights.ts:244`) from separate PBR cloth materials for shirt collar and jacket sleeve, whose calibrated albedo/roughness stay unclipped under the same lights (`donnie_collar` = **`0.21%`**, `7/3258` px; `donnie_R_cuff_47` = **`0.00%`**, `0/1500` px).
- **Rough** (`donnie-body.rough.glb`) bakes skin and white cloth into one painted atlas material **`donnie_painted`** (`lights.ts:246, 890`). Its baked white-cloth albedo is brighter/warmer than film's separate cloth PBR, AND `bsMask` (`lights.ts:1652`: `smoothstep(0.54,0.60,r) * smoothstep(0.20,0.25,r-g) * smoothstep(0.30,0.36,r-b)`) evaluates to **`0.0`** on neutral white cloth (`avg R-G = 20..24 / 255 = 0.08..0.09`), so white cloth completely bypasses `if (bsSkinMask > 0.001)` (`lights.ts:1666`).

---

## 4. The Least Change in Words & Forecast in Burnt Share (NOT TYPED)

- Note: per B7835 Item 5, Donnie's rough cuff paint (`43` px) is carried to the men's builder; if a light-side fallback on rough white cloth is ever ruled instead of repainting the rough atlas:
  - **Least change in words**: Inside `donnie_painted` on rough only (`isRoughTier && entry.man === "donnie" && entry.painted`, `lights.ts:1656–1701`), add a white-cloth soft highlight knee gated by `(1.0 - bsSkinMask) * smoothstep(0.45, 0.55, min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)))` with **`knee = 0.65, slope = 2.0`** (asymptote `0.65 + 0.50 = 1.15` linear, ACES sRGB `< 248` < `255`), applied to `reflectedLight.directDiffuse + indirectDiffuse`.
  - **Forecast in burnt share**:
    - `donnie_collar [1044, 312, 1225, 330]` (rough): **`11.54%` BURNT -> `0.0%` burnt** (`<= 1.0%`).
    - `donnie_R_cuff_47 [905, 435, 955, 465]` (rough): **`4.67%` -> `0.0%` burnt**.
    - All skin boxes (`bsSkinMask > 0.01`) and all film boxes (`!isRoughTier`): **`0.0` RGB change (`0` px touched)**.
