# B7973 Item 3 Paper: What an Offer of b570dea921 and afe4d92eb1 to the Joiner Would Need

Kit rule (kit/07-QUALITY-BAR.md:88, word for word):
"Keep the source revision with each still, clip and measure. When a shared change can affect a previously judged unit, compare fresh evidence with the kept evidence. Record any regression on the carried fault list; no fixed number of fixes applies. A change to `config/look.json`, `src/world/` or `src/faces/` can affect every unit. A unit that is `Accepted by Brandon` may not be changed by one: The critics, Until the sets exist."

1. What an offer needs: fresh vs kept evidence across affected units (room.v1, sal.seat, donnie.seat, hands.seat), no change to any unit Accepted by Brandon, plus npm run build and kit/05-ARCHITECTURE.md Tests green (kit/07-QUALITY-BAR.md:28,33).
2. Who rebuilds pipeline/look/film-lab-record.json and when: no kit rule names it (NOT FOUND in kit/ or AGENTS.md); kit/PROGRESS.md:53,71 logs the joiner rebuilding it via node tools/record-film-lab.mjs at merge, and standing ruling B3478 requires any offered/landed commit touching src/world/lights.ts to rebuild it in the same commit.
3. Parts of tests/world.sal.bodymask.test.ts after rebuild (by B7973 MEASURED numbers on afe4d92eb1):
- Row 1 (gates sal_clay_skin): GREEN (MEASURED PASS, 15ms).
- Row 2 (film Lab record sha256): GREEN once pipeline/look/film-lab-record.json is rebuilt on the offered lights.ts.
- Row 3 (LAB_ROW): RED (handL shift=2.09 > 1.0) against the old roughHands before rebuild; GREEN after rebuild re-records roughHands and filmLab (tie/shirt/vest <= 6.0 already passed; handRShift unmeasured before rebuild). For b570dea921 (Donnie only), Rows 1/3/4 are expected GREEN and Row 2 turns GREEN on rebuild.
- Row 4 (GRADE_ROW): GREEN (MEASURED PASS, collar=0.00 tie=0.00 vest=0.00 jacket=0.00 face=2.71).
4. Bar vs intent on Sal's right hand: tests/world.sal.bodymask.helpers.ts:159 (handLShift <= 1.0 Lab) guards against unintended rough hand-skin drift when masking clothing; afe4d92eb1 intentionally lowers Sal's right-hand highlights to clear 26.64% rough burn (-> 0.00%), moving handL by 2.09 Lab — tripping the old baseline on the intended fix. Whether the bar or record changes is NOT RULED and not typed here.
