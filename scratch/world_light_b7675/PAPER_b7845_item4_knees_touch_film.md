# B7845 Item 4 Paper (By File and Line, No Start): Do the Two Knees (`38ed4dcb91`) Touch What the FILM Tier Draws? — **YES**

Date: 2026-12-14 (~1:22 PM MST)
Order: B7845 Item 4 ("It waits on ONE answer, on paper, by file, no start: do the two knees touch what the FILM tier draws, yes or no, by file and line? If no: say so with the lines, and the rough reading is the whole reading; I rule on an offer then. If yes: it waits on a film pair.")
Branch: `agent/world-light-b7768-neck` (read-only code inspection; no start)

---

## 1. Pre-Read Forecast and Outcome

- **Forecast 4-1**: **YES** — both Sal's `capStart=0.30, capKnee=0.20` and Donnie's `DONNIE_MIDFACE_KNEE` (`0.60, 2.00`) compile and execute on both `film` and `rough` tiers (neither is gated by `isRoughTier`).
  - Outcome: **STOOD** (`MEASURED` directly from `src/world/lights.ts` at commit `38ed4dcb91`).

---

## 2. Exact File and Line Proof (`MEASURED`, `src/world/lights.ts` at `38ed4dcb91`)

1. **Sal's hands soft knee (`capStart: 0.30, capKnee: 0.20`) — TOUCHES FILM (`YES`)**:
   - Defined at **`src/world/lights.ts:206–216`** (`MEN_BODY_SKIN_GRADE.sal`, lines `213–214`: `capStart: 0.30, capKnee: 0.20`).
   - Hooked for every material in `MEN_BODY_SKIN_MATS` at **`src/world/lights.ts:1621`** (`const entry = MEN_BODY_SKIN_MATS[mat.name]`).
   - Emitted into the fragment shader at **`src/world/lights.ts:1664–1667`** (`const capSnippet = spec.capKnee > 0 ? ... : ""`) and injected at **`src/world/lights.ts:1701`** (`${capSnippet}`).
   - **`isRoughTier`** (`src/world/lights.ts:1626`, `const isRoughTier = frame.tier === "rough"`) gates ONLY `roughComp` (lines `1628–1630`) and `isSalRough` mask expression (line `1650`). It does **NOT** gate `capSnippet`. Therefore Sal's knee runs on **both `film` and `rough`** (on film `v1_film_base.png`, `sal_R_hand_burnt [548, 378, 595, 395]` is `24.0%` BURNT).

2. **Donnie's mid-face soft knee (`DONNIE_MIDFACE_KNEE`, `knee: 0.60, slope: 2.0`) — TOUCHES FILM (`YES`)**:
   - Defined at **`src/world/lights.ts:125–132`** (`yLo: -0.074, yLoFull: -0.064, yHiFull: 0.022, yHi: 0.038, knee: 0.60, slope: 2.0`).
   - Emitted at **`src/world/lights.ts:1439–1443`** (`const donnieMidfaceKneeSnippet = manKey === "donnie" ? ... : ""`).
   - Condition is **`manKey === "donnie"` alone** — **NOT gated by `frame.tier` or `isRoughTier`**. Therefore Donnie's mid-face knee runs on **both `film` and `rough`** (on film `v1_film_base.png`, `tight_cluster [1044, 221, 1129, 251]` is `10.6%` BURNT).

---

## 3. Consequence Under B7845 Item 4

- **Answer**: **YES** — both knees in `38ed4dcb91` touch what the FILM tier draws. Per B7845 Item 4, `38ed4dcb91` remains on scratch and waits on a film pair.
