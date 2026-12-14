# Bars of Record Bearing on the Three Men's Hands (Clone 9724e9031)

1. tests/world.body.skin.test.ts (lines 1-4, 13-43, 68-114) — rough and film:
   Asks: MEN_BODY_SKIN_GRADE shader injection (bsSkinMask, menBodySkinV3) on sal_clay_skin, vince_painted/vince_clay_skin, donnie_painted/donnie_clay_skin, never clothing (lines 69-103); all 7 V1-visible boxes (6 men's hands + donnie_neck) within 10/255 per channel of V1_BOXES on both tiers (lines 13-43, 105-114; hardcoded MEASURED constants from hand.before-draw seed 1987 tick 33; exact box pixel coords NOT FOUND in file).
   Today's readings show: neither commit alters MEN_BODY_SKIN_MATS or clothing masks; at room.v1 hand.before-draw seed 1987 tick 4416, b570dea921 gives donnie_hand_L 184.3/125.7/92.5 (rough, 0.05% burnt) and 171.0/110.3/75.4 (film, 0.00% burnt) with 0 diff px on donnie_neck/donnie_hand_R; afe4d92eb1 gives sal_hand_R [548,376,598,404] 228.7/143.5/112.2 (rough) and 224.6/140.8/112.0 (film), both 0.00% burnt.
   Today's readings do NOT show: live vitest run of this file, tick-33 means in this file's unstated boxes, or 10/255 parity across all 7 boxes.

2. tests/world.sal.bodymask.test.ts (lines 1-3, 22-35, 63-97), tests/world.sal.bodymask.helpers.ts (lines 43-44, 56-69, 150-160, 174-197), and tests/world.sal.bodymask.whole.test.ts (lines 1-13) — rough live vs recorded film:
   Asks: (a) sal_clay_skin masked on rough and unmasked (float bsMask = 1.0;) on film (test lines 64-80); (b) pipeline/look/film-lab-record.json sha256 matches src/world/lights.ts (lines 28, 82-92, rebuilt via node tools/record-film-lab.mjs); (c) LAB_ROW at hand.ante seed 42 rough: tie/shirt/vest <= 6.0 CIELAB of recorded film, and handL [556,362,590,380] & handR [716,376,740,394] <= 1.0 CIELAB of recorded roughHands (helpers lines 150-160; whole-game in .whole.test.ts lines 10-13); (d) GRADE_ROW at hand.before-draw seed 1987 tick 1260 rough: collar/tie/vest/jacket <= 1.0 CIELAB on vs off (helpers lines 174-197).
   Today's readings show: both commits preserve rough maskExpr and film float bsMask = 1.0; b570dea921 moves 0 px on Sal on both tiers.
   Today's readings do NOT show: film-lab-record.json rebuild (required for any lights.ts change), hand.ante seed 42 Lab deltas (afe4d92eb1 caps Sal's right hand and could shift handL/handR > 1.0 Lab vs old roughHands), or GRADE_ROW at tick 1260.

3. tests/world.donnie.neckstep.test.ts (lines 1-2, 47-60) — unit shader check (lamp 1 vs 0):
   Asks: positive DONNIE_NECK_FILL_STRENGTH and lamp-scaled neck fill on donnie_clay_skin.
   Today's readings show: b570dea921 keeps bsDonnieNeck intact and moved 0 px on donnie_neck [1090,315,1126,328] and donnie_throat [1095,321,1111,336] on both tiers; afe4d92eb1 does not touch Donnie.
   Today's readings do NOT show: live vitest execution of this file.

4. tests/world.hand.skin.seat.test.ts (lines 1-6, 18-31, 261-273) — player hands (both tiers, hand.before-draw seed 1987 frame 30):
   Bears indirectly via line 24: film-lab-record.json sha256 pins src/world/lights.ts, so any landed lights.ts commit requires rebuilding the record and re-running this test.
   Today's readings show: 0 diff px on player_hands for both commits on rough and film; do NOT show live test run or record rebuild.

5. Burnt-pixel test of record for the three men's hands: NOT FOUND in tests/ of clone 9724e9031 (the 5% burnt threshold is standing review rule B7828, not a vitest bar).

Standing: nothing named/offered/laid/joined; no bar MET by any reading; no test of record changed; headset UNKNOWN.
