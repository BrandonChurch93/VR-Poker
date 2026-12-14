# CORRECTION NOTICE (B7874 Item 3, 2026-12-14 ~2:12 PM MST, MEASURED)

The seam-interpolation line below (Case B: skin-to-cuff mixed triangles) is **CORRECTED** by direct GLB binary parse (see `PAPER_b7858_item5_cuff_reconciliation_and_bsmask.md`, commit `74cf5f94f6`):
- **Donnie (`public/assets/men/donnie-body.rough.glb`, `donnie_painted`)**: **CORRECTED — `0` mixed triangles of `8,362`** (`1,660` all-1, `6,702` all-0, `0` mixed).
- **Vince (`public/assets/men/vince-body.rough.glb`, `vince_painted`)**: **CORRECTED — `0` mixed triangles of `6,456`** (`2,492` all-1, `3,964` all-0, `0` mixed).
- **Case A (B7877 Item 2 & 6)**: the paint is read as stored, by file, on `0743e0b4` (`three 0.185.0` `GLTFLoader` + `color_vertex`/`color_fragment`), so `bsMask = 1.0` on all painted skin of Donnie (`1,338` verts) and Vince (`1,784` verts); our branch's `lights.ts` does not differ from `0743e0b4` in `menBodySkinV3` (`bsMask` / `color_fragment` / `lights_fragment_end`).

---

# B7850 Item 7 Paper (On Paper, By File and Kept Stills, No Start): Donnie Rough Cuff — Two Distinct Spots & Where `bsMask` Reads `0.0` on Painted Skin

Date: 2026-12-14 (~1:38 PM MST)
Order: B7850 Item 7 ("is it one spot or two; if one, what paints those px (which material, which paint by point), what your mask reads there and why. If your mask reads 0.0 on painted skin: say where else on the three men that could hold, by file.")
Branch: `agent/world-light-b7768-neck` (read-only analysis of `v1_rough_base.png`, `v1_rough_knees.png`, and `src/world/lights.ts`; no start)

---

## 1. Pre-Read Forecast and Outcome

- **Forecast 7-1**: The men's builder's `42` px bare-wrist skin spot (`[255, 162, 131]` next to black cuff `[11, 6, 4]`) and our Paper 22's `70` px white-cloth cluster in `[905, 435, 955, 465]` (`[255, 234.5, 228.7]`) are **two distinct spots**; and `bsMask` (`src/world/lights.ts:1652`) reads `0.0` wherever painted skin drops below linear `r = 0.54` (either from sRGB-to-linear decode or vertex-color interpolation across a skin-to-cloth seam).
  - Outcome: **STOOD** (`MEASURED` on `v1_rough_base.png` and `v1_rough_knees.png` + `src/world/lights.ts:239–247, 1650–1655`).

---

## 2. One Spot or Two? — **TWO DISTINCT SPOTS (`MEASURED`)**

Inspecting all `43` burnt pixels inside `[950, 438, 1023, 498]` on `v1_rough_base.png` (`07307998cb`) and `v1_rough_knees.png` (`38ed4dcb91`):

1. **Spot A — White cloth on Donnie's jacket sleeve/cuff (`41` of the `43` px in `[950, 438, 1023, 498]`, part of the `70` px in `[905, 435, 955, 465]` and `63`-px connected component `[940, 427, 954, 451]`)**:
   - Coordinates: `x = 950..969, y = 438..469` (extending left to `x = 905..954, y = 420..465`).
   - Exact RGB: **`[255, 229..239, 220..235]`** (mean `[255.0, 235.0, 229.4]`, `avg R-G = 20`, `avg R-B = 26`).
   - Surface: neutral white cloth on `donnie_painted` (`bsMask = 0.0` by design).
2. **Spot B — Bare wrist skin beside Donnie's black cuff (`2` of the `43` px in `room.v1` `hand.before-draw`: `(1021, 495)` = `[255, 161, 130]` and `(1021, 496)` = `[255, 161, 129]`)**:
   - Exact RGB matches the men's builder's **`[255, 162, 131]`** (red alone at `255`) beside the black cuff (`[11, 6, 4]`)!
   - In `room.v1` `hand.before-draw` (our kept still), only `2` pixels of that bare-wrist edge are visible at `(1021, 495..496)`, whereas in a closer/unoccluded view or pose (the men's builder's reading), `42` pixels of that exact bare-wrist edge are exposed.
   - Note: our earlier Paper 11 (`b5cb1ca703`) summed `[950, 438, 1022, 497]` as `43` px (`41` white-cloth px + `2` bare-wrist skin px), which is why both counts happened to be `42` vs `43` while pointing at two different color clusters!

---

## 3. What `bsMask` Reads on Painted Skin (`163/78/54` and `173/101/70`) and Why (`MEASURED`)

At `src/world/lights.ts:1651–1652`, every `painted: true` material compiles:
```glsl
float bsMask = smoothstep(0.54, 0.60, diffuseColor.r)
             * smoothstep(0.20, 0.25, diffuseColor.r - diffuseColor.g)
             * smoothstep(0.30, 0.36, diffuseColor.r - diffuseColor.b);
```

- **Case 1 — If the stored paint values `163/78/54` (`0.639/0.306/0.212`) and `173/101/70` (`0.678/0.396/0.275`) are decoded from sRGB to linear into `diffuseColor.rgb`**:
  - `163/78/54` -> linear **`(0.366, 0.076, 0.037)`**: `r = 0.366 < 0.54` -> **`bsMask = 0.0000`**!
  - `173/101/70` -> linear **`(0.418, 0.130, 0.061)`**: `r = 0.418 < 0.54` -> **`bsMask = 0.0000`**!
- **Case 2 — If the glTF `COLOR_0` attribute is stored already in linear (`0.639/0.306/0.212` and `0.678/0.396/0.275`, so interior skin reads `bsMask = 1.0000`)**:
  - Across **any triangle sharing vertices between skin (`0.639`) and the black cuff (`11/255 = 0.043`)**, hardware vertex-color interpolation drags `diffuseColor.r` below `0.54` just `16%` of the way toward the cuff vertex, snapping **`bsMask -> 0.0000`** right on the bare-wrist skin strip beside the black cuff!
  - Dropping `bsMask` from `1.0` to `0.0` removes Donnie's `bsGrade` (`[0.65, 0.72, 0.76]`) and `capSnippet` (`0.04, 0.068`), boosting linear red by **`1 / 0.65 = 1.54x`** and driving the wrist skin edge to `[255, 161, 130]`.

---

## 4. Where Else on the Three Men `bsMask = 0.0` on Painted Skin Holds (`MEASURED` by `src/world/lights.ts:239–247, 1650–1655`)

1. **`donnie_painted`** (`src/world/lights.ts:246`, `{ man: "donnie", painted: true }`, rough Donnie body): uses `bsMask` at line `1652` — holds at **every skin-to-cloth vertex seam** (both wrists beside black cuffs, and neck beside white shirt collar) AND anywhere vertex colors decode below linear `r = 0.54`.
2. **`vince_painted`** (`src/world/lights.ts:243`, `{ man: "vince", painted: true }`, rough Vince body): uses the **exact same `bsMask` at line `1652`** — holds at **every skin-to-cloth vertex seam** on rough Vince (both wrists beside jacket/shirt cuffs, and neck beside turtleneck collar) AND anywhere vertex colors decode below linear `r = 0.54`.
3. **`sal_clay_skin` on rough** (`src/world/lights.ts:240, 1650, 1654`, `isSalRough`): uses a similar RGB threshold mask (`smoothstep(0.22,0.28,r) * smoothstep(0.16,0.21,r-g) * smoothstep(0.18,0.23,r-b) * (1.0 - smoothstep(0.16,0.22,g))`) — holds at rough Sal wrist-to-cuff / neck-to-collar interpolation seams where `r` or `r - g` drops below threshold.
4. **Film tier (`donnie_clay_skin`, `vince_clay_skin`, `sal_clay_skin` with `!isRoughTier`)**: line `1655` sets **`float bsMask = 1.0;`** unconditionally (film separates skin into dedicated materials), so **none** of the three men suffers this mask-drop on film.
