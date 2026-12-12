# Offer-Readiness Paper — Side-by-Side (`0743e0b4e` vs `a5da067f6`)

Updated under B6958 (3). **Nothing is offered. No mend; no limit is changed.**
- Headset: UNKNOWN.
- Standing top: `0743e0b4e`.
- Trial branch: `scratch/engine-firstload-mount-first` (`a5da067f6` over `0743e0b4e`, `src/main.ts` `+2 / -0`, NOT offered, NOT laid).

---

## 1. Misses & Unread First

- **5 s reload limit (`tests/page.b3635-reload.test.ts`):** **the 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset.**
  - `film` reload on `a5da067f6`: MEASURED **RED** (`66.138 s` vs `5 s` on SwiftShader, B6944). Not started by us on `0743e0b4e`; STATED by the lead from the third reader's mail of 4:55 AM (on his own machine, not ours): red in `94 of 94` readings on `0743e0b4`.
  - `rough` reload on our machine: MEASURED **`5 of 6` over `5 s`** on `a5da067f6` (`4.92–5.65 s`) and **`6 of 6` over `5 s`** on `0743e0b4e` (`5.28–5.82 s`), called **neither MET nor NOT MET**. STATED by the lead from the third reader's mail of 4:55 AM (on his own machine, not ours): green in `88 of 94` on `0743e0b4` with prints of `4.16` and `4.56 s` in the last two.
- **`tests/page.contextlost.test.ts` Part 1 on `0743e0b4e`:** MEASURED **RED** on our machine (`AssertionError: expected 35 to be less than or equal to 32` at line `162:29`, `38.22 s`, `exit 1`, B6958). On `a5da067f6`: MEASURED **GREEN** (`41.21 s`, `exit 0`, B6944).
- **`npm run hostcheck` on `0743e0b4e`:** MEASURED **FAIL** (`firstLoad` `16 files, 31.11 MB` vs `25 MB` limit, B6899). On `a5da067f6`: MEASURED **PASS 14/14** (`firstLoad` `4 files, 4.74 MB` vs `25 MB`, B6920).
- **On paper / NOT READ until the lead's word (B6944 (3), B6958 (4)):** `npm run budget` whole (`~389 s`) and its live room; whole `npm test` (`~366` files, `4,245 s`); `tests/engine.headset.test.ts` (**NOT READ**).
- **Correction carried from `a8634ec00`:** `tests/page.b6822-beforeunload-hold.test.ts` does not exist on `0743e0b4e` or `a5da067f6` (existed only on put-aside scratch `67b717c94`).

---

## 2. Plain Line on `rough` Reload (`0743e0b4e` vs `a5da067f6` on Our Machine)

**No — the rough reload does not differ between `0743e0b4e` and `a5da067f6` by more than the spread inside either:** on our machine, `0743e0b4e` measured `5.467, 5.523, 5.82, 5.696, 5.705, 5.28 s` (least `5.28 s`, most `5.82 s`, spread `0.54 s`, mean `5.582 s`, median `5.610 s`, `6 of 6` over `5 s`) and `a5da067f6` measured `4.92, 5.431, 5.444, 5.114, 5.468, 5.65 s` (least `4.92 s`, most `5.65 s`, spread `0.73 s`, mean `5.338 s`, median `5.438 s`, `5 of 6` over `5 s`); the difference of means (`0.244 s`) and medians (`0.172 s`) is smaller than both within-tree spreads (`0.54 s` and `0.73 s`), and the ranges overlap from `5.28 s` to `5.65 s`.

---

## 3. Side-by-Side by File on Our Machine (`0743e0b4e` vs `a5da067f6`)

| File / Check | Standing Top `0743e0b4e` (Our Machine) | Trial `a5da067f6` (Our Machine) |
| --- | --- | --- |
| `npm run typecheck` | UNKNOWN | MEASURED PASS (`4.51 s`, `exit 0`, B6920) |
| `npm run build` | MEASURED PASS (`22.2 s`, `exit 0` on 1.5x retry `38 s`, B6958) | MEASURED PASS (via `hostcheck`, B6920) |
| `npm run hostcheck` | MEASURED FAIL (`firstLoad` `16 files, 31.11 MB` vs `25 MB`, B6899) | MEASURED PASS 14/14 (`38.33 s`; `firstLoad` `4 files, 4.74 MB`; `untilReady` `52 files, 64.83 MB`, B6920) |
| `npm run measure -- site` | UNKNOWN | MEASURED PASS (`0.51 s`, `exit 0`, `283.06 MB / 400 MB`, `firstLoad 4.74 MB / 25 MB`, B6930) |
| `glmem.mjs --all` | MEASURED `237.06 MB / 256 MB` (`exit 0`, B6899) | MEASURED `237.06 MB / 256 MB` (`32.65 s`, `exit 0`, B6930) |
| `npm run draws` | MEASURED `exit 0` (`101 s`, 6 moments, B6899) | MEASURED `exit 0` (`99.34 s`, identical 6 moments, B6930) |
| `tests/page.b2821.test.ts` (5) | UNKNOWN | MEASURED 5/5 passed (`111.05 s`, 1.5x retry `112 s`, `EXIT=124` teardown, B6920) |
| `tests/page.test.ts` (16) | UNKNOWN | MEASURED 16/16 GREEN (`112.28 s`, `exit 0`, B6926) |
| `tests/page.b3531-worker.test.ts` (4) | UNKNOWN | MEASURED 4/4 GREEN (`119.34 s`, `exit 0`, 1.5x retry `170 s`, B6930) |
| `tests/page.b4045-reloadparts.test.ts` (4) | UNKNOWN | MEASURED 4/4 GREEN (`261.69 s`, `exit 0`, 1.5x retry `338 s`, B6930) |
| `tests/page.seatpress.test.ts` (2) | UNKNOWN | MEASURED 2/2 GREEN (`26.33 s`, `exit 0`, B6930) |
| `tests/engine.test.ts` (23) | UNKNOWN (`23/23 GREEN` on `0b9bc51d7` in B6920) | MEASURED 23/23 GREEN (`223.48 s`, `exit 0`, B6930) |
| `tests/page.settier.test.ts` (2) | UNKNOWN | MEASURED 2/2 GREEN (`219.55 s`, `exit 0`, B6930) |
| `tests/page.contextlost.test.ts` Part 1 | MEASURED **RED** (`38.22 s`, `exit 1`, `35 <= 32` at line 162, B6958) | MEASURED GREEN (`41.21 s`, `exit 0`, B6944) |
| `tests/page.contextlost.test.ts` Part 2 | MEASURED GREEN (`37.28 s`, `exit 0`, B6958) | MEASURED GREEN (`38.03 s`, `exit 0`, B6944) |
| `tests/page.contextlost.test.ts` Part 3 | MEASURED GREEN (`53.12 s`, `exit 0`, B6958) | MEASURED GREEN (`56.25 s`, `exit 0`, B6944) |
| `tests/page.b3635-reload.test.ts` `B4837` | MEASURED GREEN (`1.62 s`, `exit 0`, B6958) | MEASURED GREEN (`1.60 s`, `exit 0`, B6944) |
| `tests/page.b3635-reload.test.ts` `film` | Not started by us (B6958 (2)). STATED by lead from third reader's 4:55 AM mail (other machine): red `94/94` | MEASURED **RED** (`154.71 s`, `exit 1`, `66.138 s` vs `5 s`, B6944) |
| `tests/page.b3635-reload.test.ts` `B4478` | Not started by us (B6958 (2)). STATED by lead from third reader's 4:55 AM mail (other machine): green `94/94` | MEASURED GREEN (`104.05 s`, `exit 0`, B6944) |
| `tests/page.b3635-reload.test.ts` `B4561` | Not started by us (B6958 (2)). STATED by lead from third reader's 4:55 AM mail (other machine): green `94/94` | MEASURED GREEN (`238.96 s`, `exit 0`, B6944) |
| `tests/page.b3635-reload.test.ts` `rough` (×6) | MEASURED `5.467, 5.523, 5.82, 5.696, 5.705, 5.28 s` (`6/6 > 5 s`, B6958). STATED by lead from third reader's 4:55 AM mail (other machine): green `88/94`, last two `4.16` and `4.56 s` | MEASURED `4.92, 5.431, 5.444, 5.114, 5.468, 5.65 s` (`5/6 > 5 s`, B6926/B6930/B6944) |
| `npm run budget` whole & live room | On paper (B6944 (3), B6958 (4)) | On paper (B6944 (3), B6958 (4)) |
| Whole `npm test` (~366 files) | On paper (B6944 (3), B6958 (4)) | On paper (B6944 (3), B6958 (4)) |
| `tests/engine.headset.test.ts` | NOT READ (B6944 (3), B6958 (4)) | NOT READ (B6944 (3), B6958 (4)) |

---

## 4. Standing Status

- **Not offered; not laid.** No mend; no limit is changed.
- Put-aside scratch branches remain untouched and not offered: `67b717c94`, `e705dfa18` (on this renderer the wait is moved before the offer, about 5.3 to 5.6 s of it, not removed), `57a0bd702`, `22d8ec2a0`.
- Other active scratch branch (not offered): `scratch/engine-probe-unstub` (`0b9bc51d7`).
