# B7433 (5) Paper — Proposed Sheet-Reader Change Line & Test-of-Record Map

- Status: **PROPOSED, NOT MADE** (`STATED`). Zero code lines, zero test files, and zero weights changed. Zero starts, no script run.
- Base tree: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`src/` and all tests of record untouched).
- Own branch `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Prior note: `pipeline/faces/b7400_vince_c_vs_a_blind_sheet_plan.md` at `f58e440be36121ebbbe76bdbb9a4feb46afdfbe2` (sha256 `491df1099b4a51285d84eb22c1da6c2a62ca8a55314ab39ccf404a14f4b8c2dc`).

## 1. File & Lines That Would Be Touched (`MEASURED` by file read)

- File: `tests/faces.sheet-reader.ts`
  - Tree commit: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`
  - File sha256: `b8b31664244fec57ce200ccad225100ab1e0a34c2e9251a107350ee64537f0a4`
- Exact lines inside `loadHeadPictureReader` (lines `363-559`):
  - **Lines `520-525`**: replace the discrete rest-vertex subsets `uOuter`/`lOuter` and `avgY` rest averages (`uOutRest`/`lOutRest`) with triangle-interpolated `x = 0` middle-column surface-profile sampling of the outer upper and lower vermilion crests at fixed vertical offsets from `uRestY`/`lRestY` (using `head.indices`, `head.base`, `head.part`, and `head.targets` already loaded on `head`).
  - **Lines `536-538`** (inside `measureMouth`): compute `uOutPeak`, `lOutPeak`, and `dMouthOpenMm` from those triangle-interpolated `x = 0` outer-lip surface samples instead of `avgY(pos, uOuter, uPeakY)` and `avgY(pos, lOuter, lPeakY)`.
- Untouched: all other lines in `tests/faces.sheet-reader.ts` (`mouthGapRestMm`, `mouthGapMm`, `mouthGapIod`, `dMouthSeamMm`, `measureBothEyes`, `readHeadGlb`) and all other files in `src/` and `tests/`.

## 2. Tests of Record That Read Those Lines (`MEASURED` by file search on `0743e0b4`)

All 19 tests of record that call `loadHeadPictureReader` (excluding scratch files `tests/faces.b7357-*.scratch.test.ts`, `tests/faces.b7364-*.scratch.test.ts`, `tests/faces.b7374-*.scratch.test.ts`, and excluding `readHeadGlb`-only tests `tests/faces.donnie-chin.test.ts`, `tests/faces.donnie-laugh-mouth.test.ts`, `tests/faces.sheet-reader.test.ts`):

### A. Read `dMouthOpenIod` or `dMouthOpenMm` (5 tests of record; asserted values could move)

1. `tests/faces.laugh-shapes.test.ts` — calls `measureMouth` at line `68`; asserts `dMouthOpenIod` at line `98` (Vince `>= 0.213`), line `164` (Donnie `>= 0.295`), and line `184` (Sal `>= 0.176`).
2. `tests/faces.laugh-squeeze.test.ts` — calls `measureMouth` at line `384`; asserts `dMouthOpenIod` at line `428` (Sal `>= 0.176`), line `446` (Vince `>= 0.213`), and line `459` (Donnie `>= 0.295`).
3. `tests/faces.smile-scowl.test.ts` — calls `measureMouth` at line `316`; asserts `dMouthOpenIod` at line `348` (Sal smile `>= 0.176`).
4. `tests/faces.vince-laugh-v1.test.ts` — calls `measureMouth` at line `47`; asserts `dMouthOpenIod` at line `53` (Vince `<= 0.22`).
5. `tests/talk.mouth-drawn.test.ts` — calls `measureMouth` at line `167`; reads `dMouthOpenMm` on each speaker's rough head into `findRuns(openings)` for word-start/end timing checks (`review.hand` lines `245-255`, `peanut.in_glass` lines `257-272`). Added here; B7400 (7) listed only the four `dMouthOpenIod` tests.

### B. Call `measureMouth()` for `mouthGapMm` / `mouthGapIod` only (3 tests of record; execute lines `520-525` and `536-538`, do not read `dMouthOpen*`)

1. `tests/faces.b3670-vince-opening.test.ts` — `measureMouth` at line `19`; asserts `mouthGapIod >= 0.235` at line `23`.
2. `tests/faces.sal-spoken-jaw.test.ts` — `measureMouth` at line `61`; reads `mouthGapMm` at line `83`.
3. `tests/scene.sal.lip-seam-parity.test.ts` — `measureMouth` at lines `44-45`, `55-56`; asserts film-vs-rough `mouthGapMm` diff `<= 0.5 mm` at lines `50`, `61`.

### C. Call `loadHeadPictureReader()` without calling `measureMouth()` (11 tests of record; execute lines `520-525` at reader setup only)

1. `tests/faces.donnie-m74-eye-aim.test.ts` (line `147`)
2. `tests/faces.laugh-floor.test.ts` (line `97`)
3. `tests/faces.lid-rule.test.ts` (lines `76`, `101`, `144`, `186`)
4. `tests/faces.lips-gap-rest-sort.test.ts` (lines `14`, `19`)
5. `tests/faces.sal-card-look.test.ts` (lines `70`, `280`)
6. `tests/faces.sal-laugh-iris.test.ts` (line `66`)
7. `tests/faces.seat-head-turn.test.ts` (lines `312`, `346`)
8. `tests/faces.vince-donnie-card-look.test.ts` (line `81`)
9. `tests/head.sal-b2953-scowl-upper-lid.test.ts` (line `25`)
10. `tests/head.sal-b2960-half-blink-slivers.test.ts` (line `8`)
11. `tests/scene.sal.jaw-open-parity.test.ts` (line `17`)

### D. Unread file (`UNKNOWN`)

- `tests/faces.eye-disc-drawn.test.ts` stays NOT READ per standing rule; whether it imports `loadHeadPictureReader` is `UNKNOWN`.
