# B7636 — World Light Builder Post-Run Paper (START 4 — ALL 4 STILLS COMPLETED, EXIT 0)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Pre-launch commit**: `6263073cf8797ab1edc1f296b4d8e4dba065429f` (`agent/world-light-b7623-paper`)
- **Status**: **COMPLETED — EXIT 0** (all 4 rough stills drawn on fresh loads; stills stay on `/dev/shm/b7623_out/`; nothing under `src`, `config`, or `tests` edited; no build; no film; nothing named, offered, or laid; no bar MET; nothing written/moved/linked inside `references/approved`).
- **Guard check** (MEASURED): All hashes, counts, and names in B7636 match `412d87151f` and `965eeeb1c8`.
- **Limit on non-`07307998` heads**: Sal's and Vince's heads/assets in `/dev/shm/b7623_tree/public` are from local `9724e903` (listed in `PAPER_b7623_prelaunch_world_light.md`), while Donnie's rough body & head GLBs match `07307998` by blob hash; reading is on Donnie's two hands alone.

## Run Facts (MEASURED)
- **Pre-launch gates**: `pgrep = 0`, `mem = 5,989 MB` (`>= 1,800 MB`), `/` free `1,869 MB` (`>= 1,000 MB`).
- **Pre-still served-text check**: `PRECHECK served /src/world/lights.ts len=265542 n1=1 n2=1 n3=1`.
- **Exit code**: `0`
- **Seconds**: **`92.97 s`** (forecast `78–116 s`: **WITHIN FORECAST**). Per-still: `over_base` `27.75 s`, `over_changed` `27.52 s`, `v1_base` `17.25 s`, `v1_changed` `16.06 s`.
- **Memory before / least / after**: before **`5,920 MB`** (`5,989 MB` at gate check), least **`4,388 MB`** (FALLEN LOW vs `1348288f29`'s `~5,200 MB` forecast; `2,788 MB` above the `1,600 MB` stop floor), after `5,980 MB`.
- **`pgrep` after**: `0`.
- **Root free after**: `/` `1,869 MB` (`1,863 MB` at script summary), `/dev/shm` `2,787 MB`.
- **Hygiene**: `git status --short references/approved` prints nothing; `MANIFEST 15 OK`.

## Served Text Read Back from Inside the Page (PROVEN)
Both `over_changed` and `v1_changed` hit `page.route` (`routeHits=2` each: initial module import + readback `fetch`), with `hasBsDonnieL=false hasWorldPosZ=false`. Exact readback text (identical on `over_changed` and `v1_changed`):
```js
const upExpr = entry.man === "donnie" ? "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;" : "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";
const bounceSide = "";
const capSnippet = spec.capKnee > 0 ? `\n  if (bsSkinMask > 0.001) {\n    vec3 bsTot = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;\n    float bsY = dot(bsTot, vec3(0.2126, 0.7152, 0.0722));\n    if (bsUp > 0.001 && bsY > ${spec.capStart.toFixed(4)}) {\n      float bsEx = bsY - ${spec.capStart.toFixed(4)};\n      float bsNew = ${spec.capStart.toFixed(4)} + (bsEx * ${spec.capKnee.toFixed(4)}) / (${spec.capKnee.toFixed(4)} + bsEx);\n      float bsCapScale = mix(1.0, bsNew / max(bsY, 0.0001), bsUp * bsSkinMask);\n      reflectedLight.directDiffuse *= bsCapScale;\n      reflectedLight.indirectDiffuse *= bsCapScale;\n    }\n  }` : "";
const donnieHandLift = entry.man === "donnie" ? `\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;` : "";
```
Baselines `over_base` and `v1_base` both read back `routeHits=0 hasBsDonnieL=true hasWorldPosZ=true`.

## View 1: Donnie's Over Still (`2720x1530`, `night.first`, seed `1987`, tick `38,936`)
Repeatability vs START 3's `over_base`: bit-for-bit identical (`5,164,699` bytes; `0.00` sRGB diff on both boxes).

| Metric | Forecast | MEASURED | Status / FALLEN side |
|---|---|---|---|
| `over_R` `(1080,300,1380,560)` as-is | `(149, 82, 54)` ±4 | `(148.89, 81.47, 53.80)` | WITHIN |
| `over_L` `(2360,330,2600,450)` as-is | `(239, 154, 125)` ±4 | `(239.14, 154.33, 124.82)` | WITHIN |
| `over` L/R linear (`lin_px`) as-is | `(2.88, 4.00, 5.88)` ±0.15 | `(2.884, 3.997, 5.882)` (`lin_mean`: `2.880, 3.899, 5.582`) | WITHIN (0.14% vs men's builder) |
| `over_R` changed | `(162, 92, 62)` ±12 | `(151.44, 83.26, 55.09)` | WITHIN (`-10.56, -8.74, -6.91`) |
| `over_L` changed | `(175, 118, 86)` ±18 | `(189.84, 124.19, 94.32)` | WITHIN (`+14.84, +6.19, +8.32`) |
| `over` L/R linear (`lin_px`) changed | `(1.18, 1.70, 1.95)` ±0.35 | `(1.700, 2.577, 3.544)` (`lin_mean`: `1.650, 2.323, 2.942`) | **FALLEN — HIGH on R (+0.52), G (+0.88), B (+1.59)** |

- **Diff px outside Donnie's two hands (`over`)**: **`0 px`** outside Donnie's two hands. All `695,221` differing pixels (max abs diff `124`) lie strictly inside two disjoint hand regions: Donnie's R hand `[877, 234, 1734, 1156]` (`379,333 px`) and Donnie's L hand `[1866, 214, 2719, 740]` (`315,888 px`). (The script's initial `hand_boxes` `[600,150,1650,950]` clipped the lower-right fingers/wrist of Donnie's R hand at `x=1651..1734, y=951..1156`, reporting `101,016 px` outside that tighter box, all still on Donnie's R hand.)

## View 2: `room.v1` (`1280x720`, `hand.before-draw`, seed `1987`)
**Important tick fact (MEASURED)**: `preset="hand.before-draw"` on `07307998` already starts at **tick `4416`** (`> 33`), so `while (at < 33)` stepped 0 ticks and both `v1_base` and `v1_changed` were drawn at **tick `4416`**. At tick `4416`, Donnie's R hand starts at `x = 875`, so `gameBox` `[852, 446, 878, 465]` mostly samples non-hand background left of his R hand; hence we also report `YOUR boxes` (skin-cut fallback per B7623 (4)).

| Metric (`gameBox`) | Forecast | MEASURED | Status / FALLEN side |
|---|---|---|---|
| `donnie_R_hand` `[852,446,878,465]` as-is | `(154, 101, 74)` ±8 | `(123.27, 90.14, 71.50)` | **FALLEN — LOW on R (-30.73), G (-10.86)**; B WITHIN |
| `donnie_L_hand` `[912,482,954,505]` as-is | `(179, 117, 93)` ±8 | `(217.77, 126.84, 95.67)` | **FALLEN — HIGH on R (+38.77), G (+9.84)**; B WITHIN |
| `v1` L/R linear (`lin_px`) as-is | `(1.38, 1.37, 1.63)` ±0.20 | `(2.967, 1.619, 1.267)` | **FALLEN — HIGH on R (+1.59), G (+0.25); LOW on B (-0.36)** |
| `donnie_R_hand` changed | `(162, 108, 79)` ±12 | `(124.45, 90.88, 72.15)` | **FALLEN — LOW on R (-37.55), G (-17.12)**; B WITHIN |
| `donnie_L_hand` changed | `(135, 98, 72)` ±15 | `(181.71, 109.00, 77.63)` | **FALLEN — HIGH on R (+46.71)**; G, B WITHIN |
| `v1` L/R linear (`lin_px`) changed | `(0.67, 0.81, 0.82)` ±0.22 | `(1.987, 1.241, 0.908)` | **FALLEN — HIGH on R (+1.32), G (+0.43)**; B WITHIN |

- **`YOUR boxes` (skin-cut fallback on `v1_base`, `R > 95 & R-G > 20 & R-B > 25`, one mask for both stills)**:
  - `R` (`2,461 px`, bbox `[820,430,894,479]`): as-is `(145.65, 100.54, 75.26)` -> changed `(152.12, 105.00, 78.86)`.
  - `L` (`3,745 px`, bbox `[895,465,969,519]`): as-is `(202.81, 125.36, 95.10)` -> changed `(183.58, 115.91, 84.44)`.
  - `YOUR boxes` L/R linear (`lin_px`): as-is **`(2.031, 1.437, 1.354)`** -> changed **`(1.450, 1.164, 1.059)`**.
- **Diff px outside Donnie's two hands (`room.v1`)**: **`0 px`** outside Donnie's two hands. All `7,362` differing pixels (max abs diff `116`) lie strictly inside `[875, 437, 1022, 541]` (R hand `[875..917, 437..519]` `1,547 px`; L hand `[918..1022, 443..541]` `5,815 px`), with `0 px` outside `[870, 435, 1025, 545]`. (The script's initial `hand_boxes` `[820,430,975,525]` clipped Donnie's L hand at `x=976..1022, y=526..541`, reporting `2,624 px` outside that tighter box, all still on Donnie's L hand.)
