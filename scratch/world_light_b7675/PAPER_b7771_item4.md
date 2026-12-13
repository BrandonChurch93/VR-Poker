# B7771 Item 4 Paper — Two Answers by File and Line on `1.526, 1.511, 2.149` and `lights.ts` `l.189–191` (On Paper Only, No Start)

- **Timestamp (MT)**: `2026-12-13 12:21 PM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Paper only; zero starts, zero edits under `src/`, `config/`, `tests/`, or `pipeline/`; nothing named, offered, or laid; no bar MET (`STATED`).
- **Reads named first (`MEASURED`)**: `src/world/lights.ts` at `07307998` (`l.125, 188–232, 875–881, 1633–1656`; note `l.1633–1656` on `07307998` sit at `l.1641–1664` on `agent/world-light-b7768-neck` due to the 8-line neck block at `l.1466–1473`).

---

## 1. What `[1.526, 1.511, 2.149]` Multiplies, and Where (`MEASURED`)

- **Where**: In our least-tree plan (`PAPER_b7762_tree.md`, `4d72ff3f44`), `[1.526, 1.511, 2.149]` replaces the hardcoded inline literal **`vec3(1.16, 1.02, 1.02)`** inside `donnieCompExpr` at **`src/world/lights.ts:1638–1639`** (`07307998`; `l.1646–1647` on `agent/world-light-b7768-neck`), guarded by `isDonniePainted` (`entry.man === "donnie" && entry.painted`, i.e., `donnie_painted` on rough draws only).
- **Why it is not in `l.193–223`**: `MEN_BODY_SKIN_GRADE` (`l.193–224`) holds `grade`, `roughComp`, etc., but the hand-height multiplier `vec3(1.16, 1.02, 1.02)` on `donnie_painted` was already hardcoded inline at `l.1639` rather than in `MEN_BODY_SKIN_GRADE`.
- **What it multiplies**: At `l.1638–1639` (`07307998`), it multiplies `vec3(gr, gg, gb)` (`MEN_BODY_SKIN_GRADE.donnie.grade = [0.65, 0.72, 0.76]` from `l.215`) via:
  - `vec3 bsGrade = vec3(gr, gg, gb) * mix(vec3(1.526, 1.511, 2.149), vec3(0.88, 0.86, 0.82), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`
  - `bsGrade` then multiplies `diffuseColor.rgb` (masked by `bsSkinMask`) in `world.lights:menBodySkinA`.
  - Below `vBodySkinWorldPos.y = 0.94` (table/hand height on `donnie_painted`), `smoothstep` is `0.0`, giving an effective diffuse multiplier of `[0.65 * 1.526, 0.72 * 1.511, 0.76 * 2.149] = [0.992, 1.088, 1.633]` on Donnie's rough hands. Above `y = 1.02`, it blends to `spec.roughComp = [0.88, 0.86, 0.82]` (`l.222`).

---

## 2. Whether `l.189–191` or the Mask Is Off for Donnie, and Whether Any Line of Ours Leans on a Neck in the Painted Pass (`MEASURED`)

- **Words at `l.189–191`**: **Off for Donnie on rough.** The JSDoc comment at `l.188–192` generalizes across all three men ("carries the men's skin grade to their hands and necks on both tiers ... On `*_painted` rough draws, a strict vertex-color skin mask isolates hands/neck from clothes"). For Donnie, if the rough `donnie_painted` pass holds no neck (his bare neck on rough being on `donnie_clay_face`), the comment overstates what `donnie_painted` covers on rough.
- **Mask (`maskExpr` at `l.1633–1634` on `07307998`, `l.1641–1642` on this branch)**: **Not off for Donnie.** `smoothstep(0.54, 0.60, diffuseColor.r) * smoothstep(0.20, 0.25, diffuseColor.r - diffuseColor.g) * smoothstep(0.30, 0.36, diffuseColor.r - diffuseColor.b)` cleanly isolates Donnie's skin-coloured hand vertices from his jacket, shirt, and chain and does not misfire when no neck vertices exist in `donnie_painted`.
- **Does any line of ours lean on a neck in `donnie_painted`?**: **No.**
  - None of the 12 lines in our least tree (`4d72ff3f44`) depends on a neck in `donnie_painted`: `l.1638–1639` (`[1.526, 1.511, 2.149]` rough / `[1.26, 1.19, 1.95]` film) acts at hand height (`y < 0.94`), and `l.879` (`bsSkinMask`) plus `l.1641–1653` (`bsUp` / `0.05`) act only inside `bsNearFelt` (table/hand height).
  - Existing `07307998` baseline code (untouched by our 12 lines) contains two neck-height clauses above `y = 1.02`: the upper branch of `smoothstep(0.94, 1.02, vBodySkinWorldPos.y)` at `l.1639`, and `bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask` + `DONNIE_NECK_FILL_STRENGTH` (`l.125`, `0.4`) at `l.1652–1653`. Both are no-ops on rough `donnie_painted` when no skin vertices exist above `y = 1.02`.
