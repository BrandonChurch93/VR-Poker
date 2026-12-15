# B7980 4(a) Corrections on B7979 List and B7973 Paper
1. On (i) Lab row after rebuilt record: `tests/world.sal.bodymask.helpers.ts:61,63,153,154` reads `roughHands` from `pipeline/look/film-lab-record.json` as baseline, and `tools/record-film-lab.mjs:174,267` writes `roughHands` anew from the running tree (`STATED`).
2. Therefore `PAPER_b7973_offer_needs.md` (`f3bb9edfeb`) l.11 STANDS: after a rebuild on `afe4d92eb1`, `roughHands` resets to `afe4d92eb1` and `handL`/`handR` shift goes to `~0 <= 1.0` (GREEN).
3. Taken back by line number — FALLS: `TESTS_b7979_lights_and_hands.md` (`37679a2a12`) l.3 (`world.sal.bodymask.test.ts` forecast RED after rebuild), l.4 (`world.sal.bodymask.whole.test.ts` forecast RED after rebuild), and l.22 (least set RED at Row 3 after rebuild).
4. Both `world.sal.bodymask.test.ts` and `world.sal.bodymask.whole.test.ts` forecast GREEN after a rebuild (`RECKONED`); the `2.09` Lab shift (`MEASURED` B7973) was against the kept record before rebuild.
5. On (ii) `"Every check must pass"`: `git show HEAD:kit/07-QUALITY-BAR.md` l.81-84 are sound checks and l.88 is Freshness; the phrase `"Every check must pass"` does not exist in `kit/` or `AGENTS.md` (`MEASURED`).
6. Taken back by line number — FALLS: `TESTS_b7979_lights_and_hands.md` (`37679a2a12`) l.22's quoted phrase `"Every check must pass"`.
7. STANDS: `PAPER_b7973_offer_needs.md` (`f3bb9edfeb`) l.3-4 (verbatim `kit/07-QUALITY-BAR.md:88`), `B3478` standing rebuild rule, and `B7980` Item 3 (kept-vs-fresh record table beside any hand-moving offer as l.88 evidence).
