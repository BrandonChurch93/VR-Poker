# B7749 Paper — Item 1(i)–(v) (Reading & Sums Only, Scratch Only)

- **Timestamp (MT)**: `2026-12-13 11:19 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Reading & sums only; zero starts, zero edits under `src/`, `config/`, `tests/`, `public/`, or `pipeline/`; nothing named, offered, or laid; no bar MET (`STATED`).

---

## 1(i) — The Film Lab Record (`tools/record-film-lab.mjs`, `pipeline/look/film-lab-record.json`, and B3478) (`MEASURED` by file read)

- **What `tools/record-film-lab.mjs` reads (`l.18–35`)**: hashes 15 tracked input files (`sal-body.film.glb`, `sal-head.film.glb`, `left-hand.film.glb`, `right-hand.film.glb`, `room.film.glb`, `table.film.glb`, `config/look.json`, **`src/world/lights.ts` (`l.26`)**, `src/world/look.ts`, `src/world/materials.ts`, `src/hands/built.ts`, `src/hands/sleeve.ts`, `src/scenes/sal/built/man.ts`, `src/scenes/sal/puppet/system.ts`, `src/capture/focus.ts`), and calls `pipeline/look/bench/hands_tools/skin_measure.py` (`l.16, 54–63`).
- **What it writes (`l.15`)**: `pipeline/look/film-lab-record.json` with keys `script`, `resolution`, `sha256` (all 15 file hashes), `salBodymask` (`filmLab` for Sal's tie/shirt/vest/handL/handR + `roughHands` for Sal's rough handL/handR), and `handSkinSeat` (`film` median/luma/over240Red for player's left_hand, right_hand, and cuffs).
- **What moves in `pipeline/look/film-lab-record.json` when `src/world/lights.ts` moves**: `sha256["src/world/lights.ts"]` ALWAYS changes; `salBodymask` and `handSkinSeat` pixel values stay unchanged for Donnie-only edits (since Sal and player hands are untouched by Donnie-only lines).
- **Every test of record that reads `pipeline/look/film-lab-record.json`**:
  1. `tests/world.hand.skin.seat.test.ts:16, 18–31, 43–48` (checks `sha256` of 11 tracked files including `src/world/lights.ts:24`, then compares player hands & cuffs).
  2. `tests/world.sal.bodymask.test.ts:21–31` via `tests/world.sal.bodymask.helpers.ts:17, 30` (checks `sha256` of 10 tracked files including `src/world/lights.ts:29`, then compares Sal's Lab & rough hand readings).
- **Does rebuilding it start a browser or draw anything?**: **YES** (`tools/record-film-lab.mjs:72–190`). It spawns a Vite dev server (`l.72`), launches Chromium via `tools/lib/browser.mjs` (`l.103`), and draws **3 full `1280x720` stills** plus a GPU cuff-mask pass:
  1. `hand.ante`, `seed 42`, `tier=film`, `step(2)`, `eyes` (`l.117, 171`);
  2. `hand.ante`, `seed 42`, `tier=rough`, `step(2)`, `eyes` (`l.117, 173`);
  3. `hand.before-draw`, `seed 1987`, `tier=film`, `step(30)`, `eyes` + GPU cuff mask pass (`l.179–210`).
- **Kept seconds for `tools/record-film-lab.mjs`**: **`UNKNOWN`** (no kept run-time print exists in the repo; `PAPER_b7708_plan.md` held only estimates).
- **Where B3478 is written and what it asks**: B3478 does not appear in `kit/`, `src/`, or `tests/` in this checkout — it is a standing ruling carried in our session instructions (`PAPER_b7675_prelaunch.md:39`, `PAPER_b7708_plan.md:38–51`). In plain words: any commit that touches a file hashed by `pipeline/look/film-lab-record.json` (including `src/world/lights.ts`) must rebuild `pipeline/look/film-lab-record.json` with `node tools/record-film-lab.mjs` in the same commit and pass `tests/world.hand.skin.seat.test.ts` and `tests/world.sal.bodymask.test.ts`.

---

## 1(ii) — Where Kept Seconds for the Four Test Files Were Checked (`MEASURED` by file read)

Places checked without a start:
1. `kit/` (all files) — no kept run seconds for any of the four test files.
2. `src/*/HANDOVER.md` (all handover logs) — no kept run seconds for any of the four test files.
3. `scratch/world_light_b7675/PAPER_*.md` — only estimates in `PAPER_b7708_plan.md:56–57` (`~55–75 s`, `~45–65 s`), no actual kept run seconds.
4. `git log --grep` for `record-film-lab`, `world.hand.skin.seat`, `world.sal.bodymask`, `world.donnie.neckstep`, `world.body.skin` — no kept run seconds in commit messages.
- **Conclusion**: **`UNKNOWN` stands** for kept run seconds of all four test files (`tests/world.hand.skin.seat.test.ts`, `tests/world.sal.bodymask.test.ts`, `tests/world.donnie.neckstep.test.ts`, `tests/world.body.skin.test.ts`).

---

## 1(iii) — Impact of the Men's Builder's Shadow-Set Finding (`src/scenes/donnie/built/load.ts:68–73`) (`MEASURED` by file read)

- Checked `load.ts:68–73`: when `extras.shadowDraw` is present, `geometry.setDrawRange(0, set.start)` restricts the main pass to the primary triangles, and `onBeforeShadow` / `onAfterShadow` switch to `(set.start, set.count)` for the shadow pass only (`MEASURED`).
- **Which earlier sums of ours rested on counting the `376` (`[0.680, 0.395, 0.275]`) or `179` (`[0.835, 0.705, 0.495]`) vertices as main-pass geometry, and what each becomes**:
  1. **`PAPER_b7733_result.md` Item 7(ii) & `PAPER_b7739_plan.md` Item 5(ii)** counted all `5,187` vertices of `donnie_painted` (including shadow-set copies). Restricted to **main-pass drawn vertices** (`962` skin vertices all at `[0.640, 0.307, 0.211]`, `0` cream vertices):
     - `l.879` at `(0.16, 0.22)`: catches `0.0102` on hands at `b = 1.02`, `0.8943` on hands at `b = 1.30`, and **`0.00%` of main-pass cloth** (was `4.65%` when counting the `179` shadow-set cream vertices).
     - `l.879` at `(0.24, 0.30)`: catches **`0.00%` of main-pass hands** and **`0.00%` of main-pass cloth** at both `b = 1.02` and `b = 1.30` (was `25.49%` skin / `4.65%` cloth when counting the `376` and `179` shadow-set vertices).
     - `bsSkinMask` (`l.1634` in place of `l.879`): catches **`100.00%` of main-pass skin (`962/962`)** and **`0.00%` of main-pass cloth** (and `0.00%` of shadow-set cloth too).
  2. **`PAPER_b7733_result.md` Item 7(iii)** used `[0.680, 0.395, 0.275]` as rough neck vertex colour — that rests on the `376` shadow-set vertices and is **superseded** by our B7739 visual & numerical finding that the bare neck `[1090, 315, 1126, 328]` is drawn by `donnie_clay_face` (head), not `donnie_painted` (body).
  3. **All rendered still readings (B7711–B7744)**: **unchanged** — they were measured directly from drawn main-pass pixels.

---

## 1(iv) — Film Hands by Sum (Reading Only, Nothing Chosen) (`MEASURED` & `RECKONED`)

- **What carries the left film hand's red (`+6.2 -> -7.0`, drop `-13.2`) and green (`-3.4 -> -8.2`, drop `-4.8`) down**: **way Part 2** (`lights.ts:1650–1652` removing `bsDonnieLScale = vec3(2.08, 1.26, 1.58)`), which removes the `2.08x` red and `1.26x` green left-hand-only boost — partially offset by the film branch's `1.16` red / `1.10` green grade and shadow bounce (`RECKONED`).
- **By sum, the film hand grade bringing BOTH film hands nearest `0` (minimax across all 6 channels, accounting for `bsCapScale` soft-knee damping `~0.78` on R and `~0.95` on L)**:
  - **Minimax film hand grade**: **`vec3(1.26, 1.19, 1.95)`** (in place of `vec3(1.16, 1.10, 1.75)`).
  - **Forecast `seat_film_R`**: **`[152.4, 101.8, 77.7]`** (`delta_v1 [+0.4, +4.4, -0.4]`, `maxAbs 4.4`, down from `4.1` with R/B within `0.4` of `0`).
  - **Forecast `seat_film_L`**: **`[184.5, 110.7, 92.3]`** (`delta_v1 [-0.5, -4.4, +0.4]`, `maxAbs 4.4`, down from `8.2` — cutting worst error nearly in half).

---

## 1(v) — Bare Neck Sub-Chin Multiplier on Paper (Not Typed) (`STATED` & `RECKONED`)

Insertion point: inside `world.lights:headSkinColor` (`src/world/lights.ts:1465`, right after `diffuseColor.rgb = mix(...)`), gated on `manKey === "donnie"` (using `vHeadRestPos` already declared at `l.1379, 1388`; `smoothstep` kept monotonically increasing `edge0 < edge1`):

```ts
...(manKey === "donnie"
  ? [
      "  float dnNeckMask = (1.0 - smoothstep(-0.135, -0.105, vHeadRestPos.y)) * sgMask;",
      "  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.554, 0.410, 0.299), dnNeckMask);",
    ]
  : []),
```

- **Forecast on every test of record it could touch (by file, not run)**:
  - `tests/world.skin.grade.test.ts`: **GREEN** (`MEN_SKIN_GRADE.donnie` untouched; face/mouth/cheek pixels lie above `y = -0.105` so `dnNeckMask = 0.0`).
  - `tests/scene.donnie.mouth-tone.test.ts`: **GREEN** (mouth box sits at `y = -0.084 +- 0.012 > -0.105` -> `dnNeckMask = 0.0`).
  - `tests/world.donnie.hairhue.test.ts`: **GREEN** (upper head hair lies above `y = 0`).
  - `tests/world.donnie.neckstep.test.ts`: **GREEN** (`DONNIE_NECK_FILL_STRENGTH`, `hfDownCap`, `bsDonnieNeck` untouched).
  - `tests/world.hand.skin.seat.test.ts` & `tests/world.sal.bodymask.test.ts`: **RED** unless `node tools/record-film-lab.mjs` is rebuilt in the same commit (B3478); **GREEN** with rebuild.
