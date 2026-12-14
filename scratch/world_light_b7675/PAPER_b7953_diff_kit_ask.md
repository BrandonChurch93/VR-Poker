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
