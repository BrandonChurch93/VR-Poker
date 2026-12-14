# B7825 Item 2(iv) Paper — `FOUND, NOT MENDED`: `menHandLight` Post-Grade Mask Collapse on Rough `donnie_painted`

- **Timestamp (MT)**: `2026-12-14 12:01 MST` (`MEASURED` from `src/world/lights.ts:877–880, 1757–1764` and `public/assets/men/donnie-body.rough.glb` `COLOR_0` vertices)
- **Prior paper where first found**: `PAPER_b7794_item5.md` (`l.48`).
- **Status**: **`FOUND, NOT MENDED`** — paper only; nothing typed or edited; no start. Pushed via GitHub Contents API per B7825 Item 2.

---

## Pre-Read Forecast (cast before sampling `donnie-body.rough.glb` `COLOR_0`)

1. Because `world.lights:menBodySkinColor` scales `diffuseColor.rgb` down (`[0.7540, 0.7344, 0.7752]` on hands; `[0.5720, 0.6192, 0.6232]` on neck) at `#include <color_fragment>` BEFORE `world.lights:menHandLight` evaluates its mask (`smoothstep(0.18, 0.28, diffuseColor.r - diffuseColor.b) * smoothstep(0.16, 0.22, diffuseColor.b)`) at `#include <lights_fragment_end>`, a non-zero share of rough `donnie_painted` hand skin vertices will fall below the mask thresholds and receive attenuated `menHandLight` tint (`vec3(0.760, 0.675, 0.605)`), whereas film `donnie.built.clay` (`mask: null`) receives `100%`.

---

## Exact `COLOR_0` Measurement on `donnie-body.rough.glb` (`donnie_body`, `MEASURED`)

Skin vertices isolated by `bsSkinMask > 0.5` (`smoothstep(0.54, 0.60, r) * smoothstep(0.20, 0.25, r - g) * smoothstep(0.30, 0.36, r - b)`):

| Region (`donnie_body`) | Skin Vertices | Raw `COLOR_0` Mean RGB | Post-`bsGrade` Mean RGB | `menHandLight` Mask on RAW | `menHandLight` Mask POST-`bsGrade` (live) | Share `< 0.5` (live) |
|---|---:|---|---|---:|---:|---:|
| **Hands (`y < 0.94`)** | `1,303` | `[0.6505, 0.3300, 0.2277]` | `[0.4905, 0.2424, 0.1766]` (`r-b = 0.3139`, `b = 0.1766`) | **`0.9551`** (`0.0% < 0.5`) | **`0.2598`** | **`73.8%`** |
| **Neck (`y >= 0.94`)** | `35` | `[0.6800, 0.3950, 0.2750]` | `[0.3890, 0.2446, 0.1714]` (`r-b = 0.2176`, `b = 0.1714`) | **`1.0000`** (`0.0% < 0.5`) | **`0.0299`** | **`100.0%`** |

### Why it collapses
- On `hands`, `bsGrade` pulls `diffuseColor.b` down from `0.2277` (above `0.22` -> `1.0`) to **`0.1766`** (near the bottom of `smoothstep(0.16, 0.22, diffuseColor.b)`), cutting the mean `menHandLight` weight from **`0.9551`** to **`0.2598`** (`73.8%` of hand skin vertices `< 0.5`).
- On `neck`, `bsGrade` pulls both `r - b` (`0.4050 -> 0.2176`) and `b` (`0.2750 -> 0.1714`) into the bottom of both smoothstep ramps, collapsing the mean `menHandLight` weight from **`1.0000`** to **`0.0299`** (`100.0% < 0.5`).
- Meanwhile on **film** (`donnie.built.clay`, `src/world/lights.ts:875`), `mask: null`, so `menHandLight` applies at **`1.0000` (`100%`)** across all hand vertices.

---

## Forecast Verdict (`MEASURED`)
1. `bsGrade` pre-scaling attenuates `menHandLight` on a non-zero share of rough `donnie_painted` hand skin vertices relative to film (`100%`): **STOOD** (hand mean weight drops `0.9551 -> 0.2598`, `73.8% < 0.5`; neck drops `1.0000 -> 0.0299`, `100.0% < 0.5`).
