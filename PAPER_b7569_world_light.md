# B7569 — World Light's Paper (on paper alone; zero starts; nothing typed under src/config; nothing named, offered, or laid)

Date: Dec 13, 2026 (MT)
Base commit read: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`).

## Guard check against B7569

- In `PAPER_b7559_world_light.md`, we cited `config/look.json:41` for `seats.donnie = 1.0`. MEASURED on `07307998`: `seats.sal` is line `40`, `seats.vince` is line `41`, and `seats.donnie` is line **`42`**. B7569's line `42` is right; our prior paper had an off-by-one. All other hashes, counts, and names match.

## 6(i). Last 10 commits touching `config/look.json` on `07307998` (MEASURED)

1. `b247e711382c934980d1c77436c7b30bbbd77f0e` | 2026-12-07 | world light — `B2737 (1): carry tight-spark eye catchlight (g62 4/4, g63 12/12) and neutral Sal sclera fill (w64 4/4) on next21`
2. `6621652b611264799510ce0ef4a06908b68737da` | 2026-12-06 | world light — `world.lights: per-man eye catchlight bias (B1644 (4)) + Sal film furrow diagnostic (B1644 (7))`
3. `ee18cf89ff7f15984704745847b58562074a5a63` | 2026-12-06 | world light — `world.lights: unified upper-disc eye catchlight for Sal, Vince, Donnie (B1615 (3) / B1619 (6))`
4. `e1739605b5127732560f60915dd83f3b4aa96b12` | 2026-12-06 | world light — `world/look: widen eyesPoint roughness to bring Sal's right eye point within 12/255 across tiers (B1332 1)`
5. `b5352ccb34600f4aa5ae285192ffa69c6bc58058` | 2026-12-06 | world light — `B1292 (3): unify rough/film built-eye catchlight and warm soft-knee (Donnie t200 open)`
6. `83b2298618ac07c5e6394f5b20f87e556af12a5f` | 2026-12-05 | world light — `world.lights: film-only 512 head shadows on men.<who>.top and lamp-out eye tagging (B588 (1), (3))`
7. `0463f1b78afdb9a83da60d0234158584cec87a64` | 2026-12-05 | world light — `world.lights: shorten neon reach when lamp is lit so men stay magenta-free (B574 (3))`
8. `142ddddba96a136861e38a7b4409e62a8b6da900` | 2026-12-05 | world light — `World: built-eye cornea catchlight (Way A, B532/B539/B554)`
9. `fe8a106d8839e4cc5e5c5d9cb070797ec3e30321` | 2026-12-05 | table/joiner — `The lamp's shadowBias -0.002 to -0.0002: the table's 33319d92, that one number (the lead's B507, B522 1), to be judged on the faces and the hands before it is pushed`
10. `983f068bb983523cb1a295f9f892a96170b24184` | 2026-12-04 | world/smoke (`Call 251 / M160`) — `Call 251 (M160): drift cigar smoke clear of Sal's eye and anchor ashtray thread 1`

## 6(ii). Which commit set `6.2` and against what picture or number (MEASURED)

- **Commit**: `e215785ade8516061b4dbc5035fe92b7d253e897` (2026-12-04, `Join 37: land M157 light rig, table lock, and G3 working grade on main; log M159 room faults`), landing `agent/world-light` Trial **L6c** (call 237 `9ea15c47`, moved into `src` in call 242 `5a49c07f`, ruled in `kit/notes/mgr/M151.txt` and `kit/notes/mgr/M157.txt`).
- **Against what picture and numbers**: approved seat still **V1** and the 12 rest gates of **M144 point 4** measured on **Sal's built head and torso** (film and rough at rest: dome/forehead/nose/chin/jacket lightness boxes vs V1; e.g. `dome minus chin = 15.75` film / `16.09` rough against V1's `18.40` with gate `14..22`, chin `+3.92` of `4` allowed; `kit/notes/mgr/M151.txt` pt 1, `kit/notes/mgr/M157.txt` pt 1).
- `config/look.json:80` and `kit/notes/mgr/M151.txt` pt 2(a) / `M157.txt` pt 4 explicitly record that `seats.sal`, `seats.vince`, and `seats.donnie` were all left at `1.00` **"until Vince and Donnie heads are judged"** (Vince and Donnie were stand-in eggs when `6.2` was chosen; `6.2` was never judged against Donnie's built head).

## 6(iii). `frustumCulled` in our files, and whether our 4(a) reckoning holds beside B7569 item 3 (MEASURED & RECKONED)

- **Our files (`src/world/lights.ts`, `src/world/look.ts`)**: **0 lines** set or read `frustumCulled` (MEASURED by `rg`).
- **Does our 4(a) reckoning hold beside item 3?** **Partly no — item 3 supersedes our frustum-graze guess**:
  - **Holds**: `holdTopMaps()` (`src/world/lights.ts:1002-1035`) does not filter `world.light.lamp` (`topMapSeat.get(shadowCamera)` is `undefined`), so `world.light.lamp`'s shadow map is governed by each mesh's `castShadow` and Three.js's shadow-pass culling.
  - **Does not hold (corrected by item 3)**: our 4(a) reckoning attributed Sal's `head` entering `lamp`'s map to its bounding sphere grazing the `36.1 deg` frustum. MEASURED at `src/scenes/sal/built/man.ts:427-428`: `if ((mesh as THREE.SkinnedMesh).isSkinnedMesh || (mesh.morphTargetInfluences && mesh.morphTargetInfluences.length > 0)) { mesh.frustumCulled = false; }`. Because Sal's `head` has morph targets, `frustumCulled` is `false`, so Three.js (`WebGLShadowMap.js`) bypasses frustum culling and submits Sal's `head` to `lamp`'s shadow map (and all 4 maps) unconditionally. By contrast, `src/scenes/vince/built/load.ts:67` and `src/scenes/donnie/built/load.ts:75` only clear `frustumCulled` on `isSkinnedMesh`, leaving their morph-target heads (`frustumCulled = true`) and the other 7 non-skinned head/eye/teeth draws subject to frustum culling, which culls them out of `lamp`'s `36.1 deg` frustum. (`src/faces/headcast.ts:1-11` independently records that on rough, keeping heads/eyeballs out of the lamp's shadow pass saves 1 draw / 12,366 tris on 342 of 343 frames.)

## 6(iv). What each named line sets and what else on the page moves with it (MEASURED by file)

- **`config/look.json:42` (`lightGroups.lamp.men.seats.donnie = 1.0`)**:
  - Sets Donnie's per-seat strength multiplier, read at `src/world/lights.ts:1072` (`seatScale = now.lamp * menCfg.seats[seat] * swingGain`), which scales **both** `men.donnie.top` (line `1073`) **and** `men.donnie.fill` (line `1075`).
  - **What else moves**: Donnie's whole head, neck, torso, clothing, and props lit by `man-top-donnie` **and** `man-fill-donnie` together (both tiers, all frames with `lamp > 0`). Sal, Vince, the table, hands, and room do not move (barring minor edge spill).
- **`config/look.json:52` (`lightGroups.lamp.men.top.strength = 6.2`)**:
  - Sets the shared overhead `top` spot strength for **all three men** (`sal`, `vince`, `donnie`), read via `menCfg.top` at `src/world/lights.ts:1073`.
  - **What else moves**: overhead top-light illumination on **Sal, Vince, and Donnie** (all three heads, hair, shoulders, and bodies, on both rough and film), plus `tests/world.lights.test.ts:47, 121-122` which assert against `menCfg.top.strength`.
- **`config/look.json:65-68` (`lightGroups.lamp.men.fill`: `dy: -0.34, dr: -0.25, ty: 0.95, tr: 0.82`)**:
  - Sets the shared position (`dy, dr` from rest bulb) and target (`ty, tr` along seat direction) of the chest/chin `fill` spot (`man-fill-{sal,vince,donnie}`), read via `menCfg.fill` at `src/world/lights.ts:1075`.
  - **What else moves**: the fill-light angle, cone coverage, and chest/chin/lower-face illumination of **all three men** (`sal`, `vince`, `donnie`) on both rough and film.
- **`src/world/lights.ts:1075` (`placeMenSpot(men[seat].fill, menCfg.fill, restX, restY, restZ, ux, uz, seatScale);`)**:
  - Places and scales each seat's `fill` spot every frame using the shared `menCfg.fill` geometry/strength (`1.88`) and the same `seatScale` (`now.lamp * menCfg.seats[seat] * swingGain`) used for `top` at line `1073`.
  - **What else moves**: changing line `1075` (e.g. giving `fill` its own per-seat scale or geometry) affects how chest/chin fill tracks `seats[seat]` and lamp swing across all three seats (or whichever seat is branched), on both rough and film, without moving `top`.
- **`config/look.json:182-186` (`grade.gain = [1.13, 0.93, 0.93]`)**:
  - Sets the global post-render RGB colour-grade gain (working grade G3 from M157), read at `src/world/look.ts:185` and uploaded as `u.gain` in `src/core/sampler.ts:378`.
  - **What else moves**: **every pixel of the entire rendered frame** — all three men (skins, eyes, hair, clothes), table felt and rail, cards, chips, glasses, player hands, walls, lamp, neon, and smoke, on every camera view and both tiers (including the three whites `shirt_front`, `prop_stack_bills`, `prop_dice` that pinned G3 in `M157.txt` pt 3).
