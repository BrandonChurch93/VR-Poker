# Offer Paper — `scratch/engine-firstload-mount-first` (`a5da067f6` over `0743e0b4e`)

Updated under B6999 (1).
- **Offer status:** `scratch/engine-firstload-mount-first` (`a5da067f6` over standing top `0743e0b4e`, `src/main.ts` `+2 / -0`) **is offered as of our mail of 6:10 AM MT, Dec 12, 2026** (passed to the joiner via the lead; `a5da067f6`'s commit subject stays as it is; the joiner's gates, the readers' whole read, and the lead's word decide the lay; nothing is laid by us).
- **Headset: UNKNOWN.** No mend; no limit is changed.

---

## 1. First — What Stays NOT MET or Not Read on `a5da067f6`

- **5 s reload limit (`tests/page.b3635-reload.test.ts`):** **the 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset.**
  - `film` reload on `a5da067f6`: MEASURED **RED** (`66.138 s` vs `5 s` on SwiftShader, B6944). Not started by us on `0743e0b4e`; STATED by the lead from the third reader's mail of 4:55 AM (his own machine, not ours): red in `94 of 94` readings on `0743e0b4`.
  - `rough` reload on our machine: MEASURED **`5 of 6` over `5 s`** on `a5da067f6` (`4.92, 5.431, 5.444, 5.114, 5.468, 5.65 s`) and **`6 of 6` over `5 s`** on `0743e0b4e` (`5.467, 5.523, 5.82, 5.696, 5.705, 5.28 s`), called **neither MET nor NOT MET**. STATED by the lead from the third reader's mails (his own machine, not ours): green in `88 of 94` (4:55 AM, last two `4.16` and `4.56 s`), over `5 s` in `7 of 99` all under `5.5 s` (6:09 AM).
- **Whole `npm test` (~366 files, `4,245 s`):** on paper only (not run as one whole start by us).
- **Real headset:** `Headset: UNKNOWN` (`tests/engine.headset.test.ts` passed 8/8 in the WebXR emulator below; the emulator is not a headset).
- **Budget live room:** stays on paper per B6926 (4).
- **Context-loss Part 1 wording:** stays on paper at `b013727d4` (no change to `tests/page.contextlost.test.ts` without the lead's word).
- **Absent file correction (from `a8634ec00`):** `tests/page.b6822-beforeunload-hold.test.ts` does not exist on `0743e0b4e` or `a5da067f6` (existed only on put-aside scratch `67b717c94`).

---

## 2. Prints Added Under B6999 (1)

### Whole `npm run budget` on `a5da067f6` (MEASURED, B6976 (2); forecast `389 s`, bound `487 s`, pushed at `66d021b51`)
- **GREEN (`EXIT=0`) in `403.89 s` (`6 min 43 s`):**
  - `rough` (`1280x720`, 4 samples): `3.14 s` a frame (median of 6: `3.21, 3.13, 2.91, 3.14, 2.95, 3.14`; draw `3.10`, PNG `0.03`), `351,292` triangles in `84` draws a sample (heads `233 ms`, smoke `2,166 ms`, shadows `208 ms`).
  - `preview` (`1280x720`, 4 samples): `10.12 s` a frame (median of 4: `10.00, 10.08, 10.35, 10.16`; draw `10.08`, PNG `0.04`), `1,541,560` triangles in `86` draws a sample (heads `1,278 ms`, smoke `6,168 ms`, shadows `1,695 ms`).
  - `film` (`1280x720`, 16 samples): `40.79 s` a frame (median of 2: `40.85, 40.73`; draw `40.75`, PNG `0.04`), `1,544,208` triangles in `86` draws a sample.
  - `film` (`2720x1530`, 16 samples): `141.92 s` a frame (draw `141.78`, PNG `0.14`), `1,544,208` triangles in `86` draws a sample.
  - `budgets.rough`: `179,740` triangles built of `200,000` (inside); `84` draws a sample of `100`, the lamp's shadow pass included (inside). Texture memory is not measured here.

### `tests/page.contextlost.test.ts` Part 1 (`3 + 3` Starts, MEASURED, B6969 (2); forecast `50 s`, bound `63 s`, pushed at `1fe8c7e43`; neither tree called MET)
- **On `0743e0b4e` (3 of 3 GREEN in B6969; 1 prior RED `35 <= 32` in B6958 -> `1 red of 4`):**
  1. `37` ticks in 30 frames after restore vs bar `39` (before loss: `24` ticks in 20 frames; `41.25 s`, `EXIT=0`).
  2. `31` ticks in 30 frames after restore vs bar `36` (before loss: `22` ticks in 20 frames; `37.76 s`, `EXIT=0`).
  3. `32` ticks in 30 frames after restore vs bar `36` (before loss: `22` ticks in 20 frames; `39.00 s`, `EXIT=0`).
- **On `a5da067f6` (3 of 3 GREEN in B6969; 1 prior GREEN `29 <= 36` in B6944 -> `0 red of 4`):**
  1. `31` ticks in 30 frames after restore vs bar `36` (before loss: `22` ticks in 20 frames; `38.81 s`, `EXIT=0`).
  2. `32` ticks in 30 frames after restore vs bar `39` (before loss: `24` ticks in 20 frames; `37.75 s`, `EXIT=0`).
  3. `31` ticks in 30 frames after restore vs bar `38` (before loss: `23` ticks in 20 frames; `37.40 s`, `EXIT=0`).

### `tests/engine.headset.test.ts` on `a5da067f6` (MEASURED, B6985 (2); forecast `740 s`, bound `925 s`, pushed at `efb9e80f2`)
- **8/8 GREEN (`EXIT=0`) in `429.57 s` (`7 min 10.9 s` wall):**
  - 4 unit tests passed; 4 WebXR emulator tests passed:
    - `"starts a session from Sit down..."`: `152.14 s` (`readyMs=2120.9 ms, pumps=1 of 400`).
    - `"M45 in the emulator..."`: `131.29 s` (pump hold `faults: 0`, `lost ticks: 0`; frames handed on `faults: 0`).
    - `"seats the player at 1280x720 and 4 samples..."`: `76.07 s` (`readyMs=2025.9 ms, pumps=1 of 400`).
    - `"draws the first frame and enables Sit down... delayed past 400 pumps"`: `35.61 s` (`readyMs=17463.5 ms, pumps=1 of 400`).
  - The emulator is not a headset; real headset behavior stays `UNKNOWN`.

---

## 3. Plain Line on `rough` Reload (`0743e0b4e` vs `a5da067f6` on Our Machine)

**No — the rough reload does not differ between `0743e0b4e` and `a5da067f6` by more than the spread inside either:** on our machine, `0743e0b4e` measured `5.28–5.82 s` (spread `0.54 s`, mean `5.582 s`, median `5.610 s`, `6/6 > 5 s`) and `a5da067f6` measured `4.92–5.65 s` (spread `0.73 s`, mean `5.338 s`, median `5.438 s`, `5/6 > 5 s`); the difference of means (`0.244 s`) and medians (`0.172 s`) is smaller than both within-tree spreads, and the ranges overlap from `5.28 s` to `5.65 s`.

---

## 4. Side-by-Side by File on Our Machine (`0743e0b4e` vs `a5da067f6`)

| File / Check | Standing Top `0743e0b4e` (Our Machine) | Trial `a5da067f6` (Our Machine) |
| --- | --- | --- |
| `npm run typecheck` | UNKNOWN | MEASURED PASS (`4.51 s`, `exit 0`, B6920) |
| `npm run build` | MEASURED PASS (`22.2 s`, `exit 0`, 1.5x retry `38 s`, B6958) | MEASURED PASS (via `hostcheck`, B6920) |
| `npm run hostcheck` | MEASURED FAIL (`firstLoad` `16 files, 31.11 MB` vs `25 MB`, B6899) | MEASURED PASS 14/14 (`38.33 s`; `firstLoad` `4 files, 4.74 MB`; `untilReady` `52 files, 64.83 MB`, B6920) |
| `npm run measure -- site` | UNKNOWN | MEASURED PASS (`0.51 s`, `exit 0`, `283.06 MB / 400 MB`, `firstLoad 4.74 MB / 25 MB`, B6930) |
| `glmem.mjs --all` | MEASURED `237.06 MB / 256 MB` (`exit 0`, B6899) | MEASURED `237.06 MB / 256 MB` (`32.65 s`, `exit 0`, B6930) |
| `npm run draws` | MEASURED `exit 0` (`101 s`, 6 moments, B6899) | MEASURED `exit 0` (`99.34 s`, identical 6 moments, B6930) |
| `npm run budget` (whole) | On paper (not started by us in B6976) | MEASURED GREEN (`403.89 s`, `exit 0`, B6976) |
| `tests/engine.headset.test.ts` (8) | Not started (a5da067f6 passed, B6985) | MEASURED 8/8 GREEN (`429.57 s`, `exit 0`, emulator only, B6985) |
| `tests/page.b2821.test.ts` (5) | UNKNOWN | MEASURED 5/5 passed (`111.05 s`, 1.5x retry `112 s`, `EXIT=124` teardown, B6920) |
| `tests/page.test.ts` (16) | UNKNOWN | MEASURED 16/16 GREEN (`112.28 s`, `exit 0`, B6926) |
| `tests/page.b3531-worker.test.ts` (4) | UNKNOWN | MEASURED 4/4 GREEN (`119.34 s`, `exit 0`, 1.5x retry `170 s`, B6930) |
| `tests/page.b4045-reloadparts.test.ts` (4) | UNKNOWN | MEASURED 4/4 GREEN (`261.69 s`, `exit 0`, 1.5x retry `338 s`, B6930) |
| `tests/page.seatpress.test.ts` (2) | UNKNOWN | MEASURED 2/2 GREEN (`26.33 s`, `exit 0`, B6930) |
| `tests/engine.test.ts` (23) | UNKNOWN (`23/23 GREEN` on `0b9bc51d7`, B6920) | MEASURED 23/23 GREEN (`223.48 s`, `exit 0`, B6930) |
| `tests/page.settier.test.ts` (2) | UNKNOWN | MEASURED 2/2 GREEN (`219.55 s`, `exit 0`, B6930) |
| `tests/page.contextlost.test.ts` Part 1 | MEASURED 1 RED (`35 <= 32`, B6958) + 3 GREEN (`37<=39`, `31<=36`, `32<=36`, B6969) | MEASURED 4 GREEN (`29<=36`, B6944; `31<=36`, `32<=39`, `31<=38`, B6969) |
| `tests/page.contextlost.test.ts` Part 2 | MEASURED GREEN (`37.28 s`, `exit 0`, B6958) | MEASURED GREEN (`38.03 s`, `exit 0`, B6944) |
| `tests/page.contextlost.test.ts` Part 3 | MEASURED GREEN (`53.12 s`, `exit 0`, B6958) | MEASURED GREEN (`56.25 s`, `exit 0`, B6944) |
| `tests/page.b3635-reload.test.ts` `B4837` | MEASURED GREEN (`1.62 s`, `exit 0`, B6958) | MEASURED GREEN (`1.60 s`, `exit 0`, B6944) |
| `tests/page.b3635-reload.test.ts` `film` | Not started by us (B6958 (2)). STATED by lead from third reader's 4:55 AM mail (other machine): red `94/94` | MEASURED **RED** (`154.71 s`, `exit 1`, `66.138 s` vs `5 s`, B6944) |
| `tests/page.b3635-reload.test.ts` `B4478` | Not started by us (B6958 (2)). STATED by lead from third reader's 4:55 AM mail (other machine): green `94/94` | MEASURED GREEN (`104.05 s`, `exit 0`, B6944) |
| `tests/page.b3635-reload.test.ts` `B4561` | Not started by us (B6958 (2)). STATED by lead from third reader's 4:55 AM mail (other machine): green `94/94` | MEASURED GREEN (`238.96 s`, `exit 0`, B6944) |
| `tests/page.b3635-reload.test.ts` `rough` (×6) | MEASURED `5.467, 5.523, 5.82, 5.696, 5.705, 5.28 s` (`6/6 > 5 s`, B6958). STATED by lead from third reader's mails (other machine): `88/94` green, `7/99 > 5 s` all `< 5.5 s` | MEASURED `4.92, 5.431, 5.444, 5.114, 5.468, 5.65 s` (`5/6 > 5 s`, B6926/B6930/B6944) |
| Whole `npm test` (~366 files) | On paper | On paper |

---

## 5. Put-Aside Scratch Branches

Untouched and not offered: `67b717c94`, `e705dfa18` (on this renderer the wait is moved before the offer, about 5.3 to 5.6 s of it, not removed), `57a0bd702`, `22d8ec2a0`. Other active scratch branch (not offered): `scratch/engine-probe-unstub` (`0b9bc51d7`).
