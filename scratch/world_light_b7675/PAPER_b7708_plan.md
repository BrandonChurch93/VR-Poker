# B7708 Paper — Item 4(i), 4(ii), and 4(iii) (Scratch Only; Nothing Named or Offered)

- **Timestamp (MT)**: `2026-12-13 09:33 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Two-part way stays **SCRATCH ONLY**; nothing named, offered, or laid; no bar MET (`STATED`).

---

## Item 4(i) — Kept-Stills Sheet (`b7708_kept_sheet.jpg`)

- File: `scratch/world_light_b7675/b7708_kept_sheet.jpg` (`1562x2056`), built from kept files alone (`07307998` vs B7703 `SCRATCH two-part blue 1.75`, seat & over, rough & film, 1x drawn + 3x on Donnie's two hands, each cell named in the picture with `blue 1.75` and `SCRATCH`) (`MEASURED`).
- For the lead's eye and Brandon only; goes to no reader (`STATED`). Key logged in `/tmp/world_light_sheet_keys.txt`, not pushed (`STATED`).

---

## Item 4(ii) — Pixels That Differ Outside Donnie's Two Hand Boxes (`MEASURED`)

Compared as-is kept stills against B7703's kept stills (`/dev/shm/b7703_out/{v1_rough_chg,v1_film_chg,over_rough_chg,over_film_chg}.png`), masking out Donnie's two measurement boxes (`seat`: R `[820, 430, 895, 480]`, L `[895, 465, 970, 520]`; `over`: R `[1080, 300, 1380, 560]`, L `[2360, 330, 2600, 450]`).

| View (`W x H`) | Pair Compared | `out_diff` px (`>0` / `>5`) | Region (`out_bbox`) | Largest Channel Diff (`loc`) | Moves Anything Else Seen? |
|---|---|---|---|---|---|
| `v1_rough` (`1280x720`) — raw vs kept `b7623_out/v1_base` | `b7623_out/v1_base` vs `b7703_out/v1_rough_chg` | `15,953` (`5,375`) | `[190, 116, 1022, 714]` | `172` at `(651, 318)` | Includes **`12,335`** px (`[190, 116, 848, 714]`, max `172`) from commit delta between `b7623_out` and `07307998` (`b7703_out/v1_rough_chg` vs `b7623_out/v1_changed` has exact `diff_px = 12,335, max = 172`) (`MEASURED`). |
| `v1_rough` (`1280x720`) — same-commit rough pair | `b7623_out/v1_base` vs `b7623_out/v1_changed` | `3,618` | `[880, 437, 1022, 541]` | `116` | **No.** `0` px differ outside `[780, 400, 1030, 560]`; 100% of `out_diff` is Donnie's hands/wrists/knuckles outside the two narrow boxes (`MEASURED`). |
| `v1_film` (`1280x720`) | `b7675_out/v1_film_base` vs `b7703_out/v1_film_chg` | `4,680` (`4,515`) | `[880, 434, 1022, 542]` | `121` at `(932, 464)` | **No.** `0` px differ outside `[780, 400, 1030, 560]`; 100% of `out_diff` is Donnie's hands/wrists/knuckles (`MEASURED`). |
| `over_rough` (`2720x1530`) | `b7623_out/over_base` vs `b7703_out/over_rough_chg` (`0` px diff vs `b7623_out/over_changed`) | `653,025` (`602,152`) | R-side `[877, 234, 1734, 1156]` (`365,937` px, max `122`); L-side `[1866, 214, 2719, 740]` (`287,088` px, max `124` at `(2566, 520)`) | `124` at `(2566, 520)` | **No.** In `over`'s close-up, the two measurement boxes cover only the hand cores; 100% of `out_diff` lies on Donnie's two hands/wrists (`MEASURED`). |
| `over_film` (`2720x1530`) | `b7675_out/over_film_base` vs `b7703_out/over_film_chg` | `808,022` (`792,696`) | R-side `[869, 215, 1744, 1163]` (`504,063` px, max `108` at `(1532, 685)`); L-side `[1862, 210, 2719, 745]` (`303,959` px, max `106`) | `108` at `(1532, 685)` | **No.** 100% of `out_diff` lies on Donnie's two hands/wrists (`MEASURED`). |

**Conclusion for Item 4(ii)**: Across all four views, the two-part way (`blue 1.75`) moves **zero pixels** outside Donnie's two hands/wrists (`vince`, `sal`, `donnie_neck`, table, cards, chips, glasses, and room are `0.0 / 255` unchanged) (`MEASURED`).

---

## Item 4(iii) — On Paper: What Naming the Two-Part Way Would Take (NOT GRANTED)

### 1. Lines by File
- **`src/world/lights.ts`, lines `1638–1653`** (16 lines):
  - `l.1638–1640` (Part 1, film-only Donnie hands `y <= 1.02`): on `entry.man === "donnie" && !isDonniePainted`, multiply `bsGrade` by `mix(vec3(1.16, 1.10, 1.75), vec3(1.0), smoothstep(0.94, 1.02, vBodySkinWorldPos.y))`.
  - `l.1641–1653` (Part 2, shared rough & film): `upExpr = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt`, `bounceSide = ""`, `bsDonnieL` removed, `bsDonnieNeck` fill kept.
- **`pipeline/look/film-lab-record.json`** (rebuilt in the same commit via `node tools/record-film-lab.mjs`): required by **B3478**, because `tools/record-film-lab.mjs:26` reads `src/world/lights.ts` (`MEASURED` by file read).
- **No other files** under `src/`, `config/`, or `tests/` are changed (`STATED`).

### 2. Tests and Readers Required for a Naming
- **B3478 mandatory tests** (must run on the same commit that edits `src/world/lights.ts` and rebuilds `pipeline/look/film-lab-record.json`):
  1. `node tools/record-film-lab.mjs` (rebuilds `pipeline/look/film-lab-record.json`),
  2. `tests/world.hand.skin.seat.test.ts` (browser test checking hand skin seat readings),
  3. `tests/world.sal.bodymask.test.ts` (browser test checking Sal body mask).
- **Additional check**: `tests/world.look.test.ts` (fast unit test, `< 5 s`, no Chromium) to verify look/light config invariants (`STATED`).
- **Readers**: per standing rules, no reader is sent a sheet or contacted unless the lead assigns one; if the lead calls a reader on a named commit, the sheet is drawn from that commit's stills with its key logged under B5541 (3) (`STATED`).

### 3. What F6 Adds and Whether a Naming Needs It
- **What F6 adds**: F6 is the separate runner executing `node tools/record-film-lab.mjs` + `tests/world.hand.skin.seat.test.ts` + `tests/world.sal.bodymask.test.ts` (and `tests/world.look.test.ts`) against the edited `src/world/lights.ts` (`STATED`).
- **Whether a naming needs it**: **Yes** — under **B3478**, any commit touching `src/world/lights.ts` (which `tools/record-film-lab.mjs` reads at `l.26`) MUST rebuild `pipeline/look/film-lab-record.json` in the same commit and pass `tests/world.hand.skin.seat.test.ts` and `tests/world.sal.bodymask.test.ts` (`STATED`).

### 4. The ONE Start We Would Ask (NOT GRANTED Until Lead Reads This Paper Back)
- **Scope**: ONE sequential F6 start on the scratch worktree (`lights.ts:1638-1653` applied):
  1. `node tools/record-film-lab.mjs` (`~45–60 s`, 1 Chromium at a time, lowest `MemAvailable ~4,500 MB`),
  2. `npx vitest run tests/world.hand.skin.seat.test.ts` (`~55–75 s`, 1 Chromium at a time, lowest `MemAvailable ~4,200 MB`),
  3. `npx vitest run tests/world.sal.bodymask.test.ts` (`~45–65 s`, 1 Chromium at a time, lowest `MemAvailable ~4,200 MB`),
  4. `npx vitest run tests/world.look.test.ts` (`~5 s`, no Chromium).
- **Reckoned totals**: `~160–205 s` total (`bound 360 s`, `>= 155 s` under bound); Gate (i) pre-start `MemAvailable >= 5,600 MB`, lowest `MemAvailable ~4,200 MB` (`+1,200 MB` above `3,000 MB` floor); `/` free `>= 1,800 MB`; 15-file gate (`MANIFEST 15 OK`) (`RECKONED`).
- **Not granted now**; awaiting the lead's ruling (`STATED`).
