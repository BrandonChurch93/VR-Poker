# B7880 Default Paper 2 Result: `MEN_BODY_SKIN_GRADE` Spatial Coverage, Cross-Talk, and `bsMask` Triangle Audit Across Sal, Vince, and Donnie GLBs

Date: 2026-12-14 (~2:21 PM MST)
Order: B7880 Item 5 (read by file, forecast pushed first at `258f9067a7`, nothing typed, no start)
Files read: `/tmp/work_draw/src/world/lights.ts` (`lines 1629–1710`), `/tmp/work_draw/public/assets/men/{sal,vince,donnie}-body.rough.glb`.

---

## 1. Forecast Scoreboard (`3/4 STOOD`, `1/4 FELL`)

| ID | Forecast (`258f9067a7`) | Measured Result | Verdict |
|---|---|---|---|
| **F1** | `0` cross-talk between Donnie, Sal, and Vince body-skin gates | `lights.ts:1629` binds `MEN_BODY_SKIN_GRADE[entry.man]` per man's own body material (`donnie` `bsDonnieL`/`bsDonnieNeck` never injected on Sal or Vince) | **STOOD** |
| **F2** | `0` Sal head/neck skin verts at `y < 1.02` hit by `bsNearFelt`; `100%` of seated hand/wrist skin verts `<= 0.94` | `sal-body.rough.glb` (`sal_clay_skin`, `isSalRough` `bsMask`): `850` skin verts (`bsMask > 0.5`), all in bind-pose `y = [0.2700, 0.5663]` (`0` at `y >= 1.02`, `0` in `0.94..1.02`, `850` at `y <= 0.94`; note skinned/animated seating raises hands to felt `~0.72–0.85 m` and `"mouth"`/`"hair"` actions raise them above `1.02 m` per `2098f101d6`) | **STOOD** |
| **F3** | `0` Vince head/neck skin verts at `y < 1.02`; `100%` of hand/wrist skin verts `<= 0.94` | `vince-body.rough.glb` (`vince_painted`): `220` head/neck skin verts at `y = [1.1000, 1.2100]` (`>= 1.02`), `0` in `0.94..1.02`, `1,564` hand/wrist skin verts at `y = [0.3012, 0.5449]` (`<= 0.94`) | **STOOD** |
| **F4** | `sal-body.rough.glb` has `0` mixed `bsMask` triangles, matching Donnie (`0/8,362`) and Vince (`0/6,456`) | `sal-body.rough.glb` (`sal_clay_skin`, `2,646` tris) has **`804` all-1, `1,794` all-0, and `48` MIXED triangles (`58` vertices with `0.01 <= bsMask <= 0.99`)** | **FELL** |

---

## 2. Measured GLB Breakdown (`MEASURED`, exact `lights.ts:1654–1659` `bsMask` formulas)

| Man / Mesh | Material | Verts | `bsMask > 0.5` | Mid (`0.01..0.99`) | Tris | All-1 | All-0 | Mixed | Skin `y >= 1.02` | Skin `0.94..1.02` | Skin `y <= 0.94` |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Sal `sal_body` | `sal_clay_skin` | `7,601` | `850` | **`58`** | `2,646` | `804` | `1,794` | **`48`** | `0` | `0` | `850` (`0.2700..0.5663`) |
| Vince `vince_body` | `vince_painted` | `4,668` | `1,784` | `0` | `6,456` | `2,492` | `3,964` | `0` | `220` (`1.1000..1.2100`) | `0` | `1,564` (`0.3012..0.5449`) |
| Donnie `donnie_body` | `donnie_painted` | `5,187` | `1,338` | `0` | `8,362` | `1,660` | `6,702` | `0` | `35` (`1.0587..1.2155`) | `0` | `1,303` (`0.7114..0.8052`) |

- Why `sal-body.rough.glb` has `48` mixed triangles (`58` mid-mask verts): `sal_clay_skin` uses the `isSalRough` smoothstep formula (`r` in `0.22..0.28`, `r-g` in `0.16..0.21`, `r-b` in `0.18..0.23`, `1 - smoothstep(0.16, 0.22, g)`) over smooth vertex-color transitions at cuff/collar seams, whereas `vince_painted` and `donnie_painted` have hard step transitions (`0` mixed triangles, `0` mid-mask vertices).
- Note on `donnie-body.rough.glb` vs `vince-body.rough.glb` vs `sal-body.rough.glb`: all three have `0` painted-skin vertices inside the `0.94 < y < 1.02` bind-pose taper band; only skinned animation moves hands into/across `0.94..1.02` during play.
