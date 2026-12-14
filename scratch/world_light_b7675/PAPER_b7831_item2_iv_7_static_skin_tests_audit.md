# B7831 Item 2(iv) Paper 7 (FOUND, NOT MENDED): Static-RGB Snapshot Audit of `tests/world.hand.skin.test.ts` and `tests/world.skin.grade.test.ts`

Date: 2026-12-14 (~12:35 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_7_static_skin_tests_audit.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Files read (`MEASURED`): `tests/world.hand.skin.test.ts`, `tests/world.skin.grade.test.ts`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: `tests/world.hand.skin.test.ts` uses hardcoded static `MEASURED` RGB literals for opponent hands.
  - Outcome: **FELL (scope)** (`MEASURED`: it DOES use hardcoded static `MEASURED_THUMB_BACK` and `MEASURED_REST_HANDS` literals from `agent/b1292-skin-and-eye` — never reading a live frame — **but** it covers **player's hands** via `PLAYER_HAND_SKIN_GRADE`, not opponent hands).
- **Forecast 2**: `tests/world.skin.grade.test.ts` tests `config/look.json` / `headsetgrade.ts` pure math.
  - Outcome: **FELL** (`MEASURED`: it tests `MEN_SKIN_GRADE` shader-string injection plus **12 hardcoded static `MEASURED_REST_BOXES` literals from commit `048b3f94` (B1292)** against `V1_REST_BOXES` at `<= 10.0` per channel, never reading a live rendered frame).

---

## 2. Findings (`FOUND, NOT MENDED`, `MEASURED` by code read)

1. **`tests/world.hand.skin.test.ts` (B1332 (2))**:
   - Lines 16–24 hardcode static `MEASURED_THUMB_BACK` and `MEASURED_REST_HANDS` literals from `agent/b1292-skin-and-eye` (`hand.whole` seed 1987, `eyes` view, ticks 2065 & 33).
   - Lines 97–111 assert `|MEASURED_THUMB_BACK - H5_THUMB_BACK| <= 12` and `MEASURED_REST_HANDS < 240` against those frozen constants — no live frame is rendered or read, and no burnt-pixel (`max(R,G,B) == 255`) check exists.
   - Note: `tests/world.hand.fan-skin.browser.test.ts` (audited in Paper 2 `fe8a5537f4`) now covers player hands live at the fan tick, leaving `world.hand.skin.test.ts`'s resting-hand `< 240` assertion as static-only.

2. **`tests/world.skin.grade.test.ts` (B1292 (1)/(2))**:
   - Lines 24–42 hardcode 12 static `MEASURED_REST_BOXES` literals (`sal_fh`, `sal_chk`, `vince_fh`, `vince_chk`, `donnie_fh`, `donnie_chk` on `rough` and `film`) measured on commit `048b3f94` (`hand.before-draw` seed 1987, `room.v1` tick 33, 1280x720) — **without even recording the pixel box coordinates** — and assert `|actual - V1_REST_BOXES| <= 10.0` against those frozen constants.
   - Consequently, live drift on `origin/main` (including Donnie's `donnie_cheek` `R = 235.1` / `14.1%` BURNT on film and `237.2` / `17.5%` BURNT on rough, vs frozen `MEASURED_REST_BOXES.donnie_chk = 205.8 / 207.0` — a **+29 to +30 RGB live drift**!) cannot turn `tests/world.skin.grade.test.ts` RED.

3. **Additional Guard Constraint for B7831 Item 2(ii) (`MEASURED` at `tests/world.skin.grade.test.ts:118`)**:
   - Line 118 asserts `expect(MEN_SKIN_GRADE[man].crownSoftCap).toBe(0)` for `man !== "sal"` (so `MEN_SKIN_GRADE.donnie.crownSoftCap === 0` is pinned).
   - Therefore Donnie's mid-face soft knee MUST NOT set `MEN_SKIN_GRADE.donnie.crownSoftCap > 0`; it must remain a separate config block as designed in `PAPER_b7831_item2_ii.md` (`a1c1bd4c02`).

---

## 3. Live Drift Check on Donnie Cheek (`MEASURED` from kept `origin/main` stills vs frozen `world.skin.grade.test.ts`)

| Box | Frozen `world.skin.grade.test.ts` `048b3f94` (`R/G/B`) | Live Kept `origin/main` `donnie_cheek` (`R/G/B`) | Burnt Share (`max == 255`) | Live Drift vs Frozen (`dR`) |
|---|---|---|---|---|
| Film `donnie_chk` (`[1055,255,1095,285]`) | `205.8 / 120.1 / 88.2` | `235.1 / 145.6 / 101.2` | **14.1% BURNT** | **+29.3** |
| Rough `donnie_chk` (`[1055,255,1095,285]`) | `207.0 / 121.8 / 89.9` | `237.2 / 148.0 / 103.8` | **17.5% BURNT** | **+30.2** |

(Note: exact pixel coordinates of `048b3f94`'s `donnie_chk` are not recorded in `tests/world.skin.grade.test.ts`; comparison uses our standard `donnie_cheek` box `[1055, 255, 1095, 285]`.)
