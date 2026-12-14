# B7953 Paper: 1-px Cause, Diff-to-Test Map, Kit Asks, and Next Ask (Clone 9724e9031)

## (a) The 1 px at x=687, y=363 in afe4d92eb1 (TOLD BY THE LINES)
- Pixel (MEASURED): x=687, y=363 (Sal's cigar hand, outside [530,355,625,420]), base [226,131,104] -> trial [225,131,104] (diff [-1,0,0]).
- Cause: afe4d92eb1 edits src/world/lights.ts:200-201 (MEN_BODY_SKIN_GRADE.sal capStart 0->0.30, capKnee 0->0.20). That enables capSnippet at src/world/lights.ts:1646-1649 (if bsSkinMask>0.001 && bsUp>0.001 && bsY>0.3000), with bsUp = smoothstep(0.32,0.72,vBodySkinWorldNY)*bsNearFelt (line 1644). Because capSnippet has no X-coordinate gate and film uses bsMask=1.0 on all sal_clay_skin (both hands), this single upward-facing near-felt pixel on Sal's cigar hand with bsY>0.30 was compressed by bsCapScale (-1/255 R).

## (b) Lines changed and which tests of record (from 1dec526364) read them
- b570dea921 changes src/world/lights.ts:1641-1645 (upExpr, bounceSide) and 1652-1653 (bsDonnieL, bsDonnieLScale):
  - tests/world.body.skin.test.ts:5, 68-103 (imports buildLights, checks shader injection on donnie_painted/donnie_clay_skin); lines 13-43, 105-114 check hardcoded V1_BOXES constants (no live draw).
  - tests/world.donnie.neckstep.test.ts:4, 47-60 (imports buildLights/DONNIE_NECK_FILL_STRENGTH, compiles donnie_clay_skin shader including donnieHandLift/bsDonnieNeck).
  - tests/world.sal.bodymask.test.ts:28, 82-92 and tests/world.hand.skin.seat.test.ts:24, 261-273 (sha256-hash src/world/lights.ts against pipeline/look/film-lab-record.json).
- afe4d92eb1 changes src/world/lights.ts:200-201 (MEN_BODY_SKIN_GRADE.sal.capStart=0.30, capKnee=0.20):
  - tests/world.body.skin.test.ts:5, 68-103 (imports MEN_BODY_SKIN_GRADE/buildLights, injects non-empty capSnippet on sal_clay_skin).
  - tests/world.sal.bodymask.test.ts:28, 63-97, tests/world.sal.bodymask.helpers.ts:150-160, 174-197, tests/world.sal.bodymask.whole.test.ts:10-13 (hashes lights.ts, runs rough LAB_ROW at hand.ante seed 42 checking handL/handR <= 1.0 Lab and tie/shirt/vest <= 6.0 Lab, plus GRADE_ROW at tick 1260).
  - tests/world.hand.skin.seat.test.ts:24, 261-273 (hashes src/world/lights.ts against film-lab-record.json). world.donnie.neckstep.test.ts does not read sal.

## (c) What the kit asks before either could be offered (quoted verbatim) and status
- kit/07-QUALITY-BAR.md:28: "Test the current build before asking anyone to judge it. Verify that it builds, tests pass and required files exist." -> BOTH UNMET (not built or vitest-run).
- kit/07-QUALITY-BAR.md:32: "The approved pictures match `references/approved/MANIFEST.sha256`" / "Every hash equal (`AGENTS.md`, stop condition 1)" -> BOTH MET (home MANIFEST 15 OK).
- kit/07-QUALITY-BAR.md:33: "`npm run build` and the tests of `kit/05-ARCHITECTURE.md`, Tests" / "Exit 0; the test report kept" -> BOTH UNMET (no build/test run).
- tests/world.sal.bodymask.test.ts:89 (and world.hand.skin.seat.test.ts:24): "Film Lab record sha256 mismatch for ${relPath} ...; run: ${RECORD_SCRIPT}" (RECORD_SCRIPT = node tools/record-film-lab.mjs) -> BOTH UNMET (film-lab-record.json not rebuilt).
- tests/world.sal.bodymask.helpers.ts:159-160: "expect(handLShift, ...).toBeLessThanOrEqual(1.0);" / "expect(handRShift, ...).toBeLessThanOrEqual(1.0);" -> b570dea921 UNTESTED (Donnie only); afe4d92eb1 UNTESTED & AT RISK (caps sal_clay_skin on rough).
- kit/shared/HOUSE-RULES.md:107: "18. Label claims MEASURED, STATED, or UNKNOWN. Keep untested claims apart from test results." -> BOTH MET in papers/mails; headset UNKNOWN.

## (d) ONE next ask, forecast, and cost
- Ask: ONE rough-only vitest start on afe4d92eb1 (staged in /dev/shm, no repo change): npx vitest run tests/world.sal.bodymask.test.ts -t "B1515" (LAB_ROW at hand.ante seed 42, sal.built alone) to measure handLShift/handRShift CIELAB against recorded roughHands.
- Forecast (RECKONED): tie/shirt/vest dE <= 6.0 (STOOD, masked on rough); handRShift [716,376,740,394] (cigar hand) <= 1.0 Lab (STOOD); handLShift [556,362,590,380] (Sal's right hand on screen-left) > 1.0 Lab (~3 to 10 Lab, FELL) because afe4d92eb1 removes 26.64% rough burn there, proving whether roughHands must be re-recorded before offering.
- Cost (RECKONED): 25-45 s wall time, <= 0.2 MB disk (logs in /dev/shm only), ~1,500 MB peak RAM (one Chromium, MemAvailable stays > 5,000 MB).

Standing: nothing named/offered/laid/joined; no bar MET; no test of record changed; both commits stay scratch; headset UNKNOWN.

## B7956 Item 4: Least form of afe4d92eb1 for handLShift <= 1.0 Lab at 0 px burnt (by file, not tried)
- Still 2 lines only (no new shader code, no X gate): src/world/lights.ts:200-201 changed from capStart: 0.30, capKnee: 0.20 to capStart: 0.44, capKnee: 0.06 (fallback if still > 1.0 Lab: capStart: 0.46, capKnee: 0.04).
- Why (by src/world/lights.ts:1646-1649): bsNew = capStart + (bsEx * capKnee) / (capKnee + bsEx) has asymptote capStart + capKnee = 0.50, identical to afe4d92eb1 (which held max R = 252, 0 px burnt on both rough and film).
- Why afe4d92eb1 shifts Lab more than needed (MEASURED on B7941 rough PNGs at hand.before-draw seed 1987): capStart 0.30 compresses unburnt mid-highlights (0.30 < bsY <= 0.44), producing dE = 2.97 on [548,376,598,404] (26.64% -> 0.00% burnt) and moving x=687, y=363 (R 226 -> 225), whereas clipping only burnt px to R=254 has a lower bound of dE = 0.12.
- Raising capStart to 0.44 leaves every pixel with bsY <= 0.44 untouched (bsCapScale = 1.0), compressing only the burn shoulder above 0.44 so Sal's right hand stays at 0 px burnt while minimizing box-mean Lab shift (and dropping the 1-px F5 miss at x=687).
- Caveat (UNKNOWN until measured): actual handLShift at hand.ante seed 42 ([556,362,590,380], tests/world.sal.bodymask.helpers.ts:159) depends on that pose's burnt share inside [556,362,590,380], not tried here.

## B7959 Item 3(ii): Forecast of node tools/record-film-lab.mjs (by file, NOT GRANTED / NOT RUN)
- Work (tools/record-film-lab.mjs): 1 Vite dev server (l.72-76) + 1 Chromium (l.103), 3 page loads, 4 stills at 1280x720: hand.ante seed 42 film (l.171), hand.ante seed 42 rough (l.173), hand.before-draw seed 1987 film + cuff mask (l.179-233) + skin_measure.py (l.54-63, 250-254).
- Seconds (RECKONED from B7950 film 87 s/still and B7941 rough 20 s/still): ~210-250 s total (85 s + 20 s + 85 s + 20-35 s mask/startup + <2 s python).
- Memory (RECKONED from B7950 film peak ~2,860 MB): ~2,800-3,000 MB peak RAM (MemAvailable stays ~3,800-4,100 MB on this sandbox).
- Disk (RECKONED): ~2-3 MB peak temp in os.tmpdir()/b2230-film-record-* (l.70, removed in finally at l.283); net persistent 0 MB (overwrites 3,566 B JSON).
- Every file written: (1) temp <tmpdir>/b2230-film-record-*/seat_film.png (l.246,248) & seat_film_cuff_mask.png (l.247,249), both deleted at l.283; (2) persistent pipeline/look/film-lab-record.json (l.15,277).

## B7965 Item 5(ii) / B7968 Item 2: What still stands between afe4d92eb1 and build/tests pass
- Row 2 lights.ts sum (by file): pipeline/look/film-lab-record.json holds the kept sha256 (read at tests/world.sal.bodymask.helpers.ts:17,28-33, checked at tests/world.sal.bodymask.test.ts:83-90 and tests/world.hand.skin.seat.test.ts:24); NO commit that changes src/world/lights.ts can pass Row 2 as the test of record stands without rebuilding pipeline/look/film-lab-record.json via node tools/record-film-lab.mjs (NOT GRANTED).
- Unmeasured live browser rows (0/3): tests/world.sal.bodymask.test.ts LAB_ROW (handLShift/handRShift <= 1.0 Lab, tie/shirt/vest <= 6.0 Lab) and GRADE_ROW (collar/tie/vest/jacket <= 1.0 Lab) remain unrun with references/approved present.
- Unrun build & suite: npm run build (dist/) and full kit/05-ARCHITECTURE.md Tests (incl. world.body.skin, world.hand.skin.seat, world.sal.bodymask.whole) have not been run on afe4d92eb1.
- Staging prerequisite: references/approved/ (75 MB copy, never symlinked) is now copied into /dev/shm/b7965_bodymask_out/work so vite.config.ts:7 and src/core/validate.ts:167 see all 14 approved pictures.
