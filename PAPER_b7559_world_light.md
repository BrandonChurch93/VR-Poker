# B7559 — World Light's Paper (on paper alone; nothing started, typed, named, offered, or laid)

Date: Dec 13, 2026 (MT)
Base commit read: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (and `bfa3d3fa81434d2aed95b7bc658c187efdcc04c9` / `origin/agent/whole-game-upper` `07307998cb2eca1b0b812caa47e09c7a6c1c002a`, which hold bit-for-bit identical blobs for all three files).

## 1. File ownership today, branch/tip, unjoined changes, and git log since `0743e0b4` (MEASURED)

- `config/look.json`: **no** (not ruled ours alone; by the kit's folder table it is the quality team's, and we hold no unjoined work in it today).
- `src/world/lights.ts`: **yes** (our primary build file in the world-light lane; we hold no active changes over `0743e0b4` today).
- `src/world/look.ts`: **yes** (our world-light config/rig helper file; we hold no active changes over `0743e0b4` today).
- Branches and tips on our local checkouts (MEASURED):
  - Main repo `/home/user/workspace/VR-Poker`: branch `agent/light-sal-upper-lip-ts34`, tip `9724e903178c56b4fcfc59871fa80eefe5194264` (older unjoined lane; `git status --short` clean on all three files).
  - Working sparse clone `/dev/shm/work_bfa3d3fa`: detached at `bfa3d3fa81434d2aed95b7bc658c187efdcc04c9` before this paper branch (`agent/world-light-b7559-paper` off `0743e0b4`).
- Changes to the three files not on joined top `0743e0b4` (MEASURED):
  - **None** on `bfa3d3fa` or `origin/agent/whole-game-upper` (`07307998`). Blob SHAs are bit-for-bit identical across `bfa3d3fa`, `0743e0b4`, and `07307998`:
    - `config/look.json`: `15a5ac9440b2c54cb020ee9eef2e06e6a6486257`
    - `src/world/lights.ts`: `100e9233f64047534d45888269ca2980d3b27735`
    - `src/world/look.ts`: `31dad78235b0da8c900eeec071ff08ee1f2f2780`
  - Earlier unjoined scratch trial branches on `origin` (e.g. `agent/world-light-b5735-p2-split` `4ad1f4d28`, `agent/world-light-b5707-p3-vgrad` `40c35fa70`, `agent/world-light-b5707-p2-curve` `340610a68`) are dead/unoffered trials predating `0743e0b4`.
- Who else, by `git log` on our tree, has typed in any of the three files since `0743e0b4` (MEASURED):
  - **No one** on `0743e0b4..origin/agent/whole-game-upper` (`0` commits touch `config/look.json`, `src/world/lights.ts`, or `src/world/look.ts`; the 2 commits on `0743e0b4..07307998` are `a5da067` and `0730799` touching `src/main.ts` alone).

## 4(a). Which lines decide what each top map and the lamp's map draw, and why Sal's head alone would enter the lamp's map (RECKONED by file, not run)

- **Top maps' switch and filter** (`src/world/lights.ts`):
  - `src/world/lights.ts:1068`: `const menCast = Boolean(topShadowCfg) && frame.tier === "film" && live.lamp > 0;`
  - `src/world/lights.ts:1074`: `men[seat].top.castShadow = menCast;`
  - `src/world/lights.ts:1077`: `if (menCast) holdTopMaps();`
  - `src/world/lights.ts:1002-1035` (`holdTopMaps`): walks the whole scene graph for every `castShadow` mesh/points/line. Lines `1010-1014`:
    - Line `1012`: any mesh under `table` whose ancestor starts with `"every "` returns early (unhooked -> enters all three top maps and the lamp's map).
    - Line `1013`: `own = SEAT_NAMES.find((seat) => cur!.name === "${seat}.built") ?? null;` admits **every** `castShadow` mesh under `${seat}.built` into that seat's own top map (which is why `sal_jacket`, `cigar`, `cigar_3`, `vince_body`, and `donnie_body` enter their seat's top map alongside the heads).
    - Lines `1018-1024`: in `onBeforeShadow`, if `topMapSeat.get(shadowCamera)` is another seat (`seat !== own`), `geometry.setDrawRange(count + 3, 0)` suppresses the draw; `onAfterShadow` (lines `1026-1032`) restores the draw range.
- **Lamp's map (`world.light.lamp`)**:
  - `src/world/lights.ts:909-915` sets `lamp.shadow.mapSize`, `bias`, `normalBias`, `focus = cone.shadowFocus` (`0.95` from `config/look.json:15`, with `liveAngleDegrees = 38` from `config/look.json:13` via `src/world/look.ts:169-171`), `radius`, `camera.near = 0.05`, `camera.far = g.lamp.reachM`; lines `1053-1058` set `1024` on rough and `2048` on film.
  - `holdTopMaps` does **not** filter `world.light.lamp`: at line `1020-1021`, `topMapSeat.get(shadowCamera)` is `undefined` for `lamp.shadow.camera`, so the hook returns immediately.
  - Therefore, which meshes enter `world.light.lamp`'s shadow map is decided strictly by each mesh's `castShadow` flag (`src/scenes/sal/built/load.ts:48`, `src/scenes/vince/built/load.ts:56`, `src/scenes/donnie/built/load.ts:64`, where `sal_body` is excluded on rough at `sal/built/load.ts:48` and `SkinnedMesh`es set `frustumCulled = false`) and Three.js frustum culling against `lamp.shadow.camera` (pointing straight down from `now.bulb` with half-FOV `38 * 0.95 = 36.1 deg`, full FOV `72.2 deg`).
- **Why Sal's `head` alone (1 draw, 11,709 tris) would enter the lamp's map and not the other 8 of the 9 head-group draws (RECKONED)**:
  - The 9 head-group casting draws across the rough head GLBs (MEASURED from GLB JSON headers) are: Sal `head` (11,709), `eyeball_L` (428), `eyeball_R` (428); Vince `head` (12,646; Vince's eyeballs and toothpick carry `castShadow: false` per `tests/faces.head.vince.test.ts:14`); Donnie `head` (11,840), `eyeball_L` (216), `eyeball_R` (216), `teeth_upper` (230), `teeth_lower` (230).
  - Sal sits closer to the lamp's vertical axis than Vince or Donnie (`Sal` along `-Z`, vs `Vince`/`Donnie` out on `±X`). Sal's `head` mesh (`public/assets/men/sal-head.rough.glb`, `POSITION` min `[-0.107, -0.248, -0.183]`, max `[0.105, 0.108, 0.074]`, scaled by Sal's `headScale`) has a bounding sphere large enough to graze/intersect `lamp.shadow.camera`'s `36.1 deg` half-angle frustum, whereas Vince's and Donnie's heads sit farther off-axis outside the cone, and the small eyeball/teeth meshes have much smaller bounding spheres that stay outside it.
  - Because `holdTopMaps` leaves `lamp.shadow.camera` unfiltered, Sal's `head` is drawn into `lamp`'s shadow map as well as into `man-top-sal`'s shadow map when the top maps are ON (UNKNOWN whether the mouth builder's `OFF` run had Sal's `head` outside the lamp frustum or if his switch also toggled `holdTopMaps`/shadow flags; his paper `PAPER_b7552.md` stands for his measured numbers).

## 4(b). Lines for a heads-alone top-map rule, and tests of record reading those counts (RECKONED by file, not run)

- **Line count in `src/world/lights.ts:1010-1014` (RECKONED)**:
  - **2 to 4 lines** inside `holdTopMaps()` (`src/world/lights.ts:1010-1014`):
    - Matching `cur.name === "${seat}_head_mount"` instead of `cur.name === "${seat}.built"` (line `1013`) drops `sal_jacket`, `vince_body`, and `donnie_body` from the top maps (**1 line**).
    - Dropping `table`'s `every *` from top maps removes line `1012` (**1 line**).
    - Because `cigar` (520 tris) and `cigar_3` (224 tris) live inside `sal-head.rough.glb` (under `sal_head_mount`), excluding them from Sal's top map adds **1–2 lines** (e.g. checking `o.name` so `cigar` / `cigar_3` are not admitted into `own`).
    - Total: **2 to 4 lines** in `src/world/lights.ts` (not counting any separate tier-switch line or test updates).
- **Tests of record reading those counts / rules (MEASURED by file)**:
  1. `tests/table.pack.top-maps.test.ts:91-170`:
     - Lines `92-103` & `137-151`: assert each top map holds its own man's head + body + `table`'s `every *` (`expect(into).toEqual(names([...s.own[seat], ...s.things]))`, `expect(into.length).toBe(5)`). A heads-alone rule changes this contract.
     - Lines `153-169`: assert rough has `men[seat].top.castShadow === false` and no `onBeforeShadow`/`onAfterShadow` hooks.
  2. `tests/world.lights.test.ts:59, 174-194`: asserts `men[seat].top.castShadow` is `true` only on `film` with `lamp > 0`, `false` on `rough` or `lamp === 0`, and `mapSize` is `512x512`.
  3. `tests/room.pbr-and-budget.test.ts:340-348`: asserts exact casting light names (`["world.light.lamp", "world.light.man-top-donnie", "world.light.man-top-sal", "world.light.man-top-vince"]` on `film`, `["world.light.lamp"]` on `rough`).
  4. `tests/table.wholehand.browser.test.ts:109-110` and `config/showcase.json:1344-1364`: enforce rough-tier whole-hand caps `roughBudget.drawCallsMax = 100` and `roughBudget.trianglesMax = 200000`.

## 4(c). What Donnie's top light is set to today and where (MEASURED by file)

- **Config (`config/look.json:38-63`)**:
  - `lightGroups.lamp.men.seats.donnie = 1.0` (`config/look.json:41`).
  - `lightGroups.lamp.men.top` (`config/look.json:43-62`):
    - `dy = 0.9`, `dr = 0.76`, `ty = 1.03`, `tr = 0.88`
    - `angleDegrees = 16`, `softness = 0.35`, `decay = 0`, `strength = 6.2`
    - `shadow`: `mapPx = 512`, `bias = -0.0008`, `normalBias = 0.024`, `radius = 2.0`, `nearM = 0.4`, `farM = 1.65`, `intensity = 0.55`
  - `lightGroups.lamp.men.swing` (`config/look.json:77-81`): `perMetre = 1.0`, `min = 0.45`, `max = 1.35`.
- **Rig/direction helper (`src/world/look.ts`)**:
  - `SEAT_DIRECTIONS.donnie = [1, 0]` (`src/world/look.ts:72`).
  - `menRigConfig()` (`src/world/look.ts:97`) reads `look.lightGroups.lamp.men`.
  - `menSwingGain()` (`src/world/look.ts:138-150`) scales strength by bulb swing along `+X` (`1.0` at rest).
- **Light construction & per-frame placement (`src/world/lights.ts`)**:
  - `makeMenSpot("world.light.man-top-donnie", initMen.top, true)` (`src/world/lights.ts:919-945, 958`): colour `#ffe0b0` (`0xffe0b0`), `angle = degToRad(16)`, `penumbra = 0.35`, `decay = 0`, `distance = 0`, `shadow.intensity = 0.55`.
  - `placeMenSpot(...)` (`src/world/lights.ts:977-994, 1067-1075`):
    - `position = (restX + 0.76, restY + 0.90, restZ)`
    - `target = (restX + 0.88, 1.03, restZ)`
    - `intensity = 6.2 * now.lamp * 1.0 * swingGain` (`6.2` at rest with `now.lamp = 1`).
    - `castShadow = Boolean(topShadowCfg) && frame.tier === "film" && live.lamp > 0` (`true` on film with lamp on, `false` on rough or lamp off).
- **No other file overrides `world.light.man-top-donnie` intensity or placement** (MEASURED by grep across `src/`). (`src/world/lights.ts:93-112` carries two shader-side masks on Donnie's head — `DONNIE_LOWER_LID_LAUGH_SHADE` for the lower-lid pad and `DONNIE_FOREHEAD_KNEE` gated to `vHeadRestPos.y in [0.022, 0.038]` — leaving the cheek untouched.)
