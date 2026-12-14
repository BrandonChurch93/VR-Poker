PAPER.B7839.36: B7839 1 (a): the two names, written BEFORE I type. src/scenes/donnie/built/played.ts, BUSINESS_OF.
The men's builder. 12:58 PM MT, Dec 14 (TZ=America/Boise date). BY FILE. Forecasts .33, .34, .35, each pushed and read back first. No start is made for (a).

MISSES, MINE, FIRST
1. The top: I cannot read it without a fetch. ls-remote reads origin main at 370d6d739334ed025963244ed2c6a7411634daf2 (12:56 PM); B7839 names 07307998; my paper held 1ab43d15. My clone holds none of the three. Whether played.ts is the same blob on the top is UNKNOWN. I type on my base, as B7839 1 allows.
2. The list of tests that import the file was cut at 14 lines by my own cap (all tests/men.*); the tests named scene.donnie.* were NOT PRINTED. Their count is read next (forecast at the foot).
3. No start: the change is not read by tsc or by any test. It is typed and read back by git diff only.

THE TWO NAMES, read again by file at 12:52 and 12:56 PM (played.ts on de06a74e and on 0743e0b4, the same blob 84eaa8227e32) and by PAPER.B7797.9 10 to 12 at 12:54 PM:
- line 46:   "drum the rail": "donnie.action.idle-at-the-table.4",
- line 47:   "eat a peanut": "donnie.action.idle-at-the-table.5",
They go. Lines 44 ("fix his hair": .2) and 45 ("play with his chain": .3) stay. Why these two (PAPER.B7797.9 11): both of Donnie's body files hold idle-at-the-table.1, .2, .3 and no .4 or .5.

WHAT CHANGES BY READING: NOTHING DRAWN. played.ts 76 to 79: "const biz = BUSINESS_OF[action]; if (biz && names.has(biz))". Today names.has is false for .4 and .5, so both actions already fall through to PART_OF (lines 38, 39: donnie.action.idle-at-the-table), where number 1 plays. With the two lines out biz is undefined and the same branch is taken.
THE TWO CLIPS as made clips are not dropped: they are on your list for the quality pass (B7837 4). The two ACTIONS stay everywhere: played.ts 38, 39 (PART_OF), donnie/character.ts 24, 25, donnie/parts.ts 32, 33, src/scenes/men/sipcuts.rows.json.

THE TESTS, BY FILE on 0743e0b4
- None names BUSINESS_OF (git grep over tests: 0 lines).
- They import the file: tests/men.clips 15, men.cutclock 40, men.emptyhold 64, men.facereads 42, men.fold 21, men.lean 26, men.moneyfar 43, men.moneyhand 37, men.pacebefore 132, men.pacedmix 45, men.pacestep 37, men.reach 20, men.rowact 29, men.seconds 22 (all .test.ts), and more not printed (miss 2). Four of them take the whole module ("import * as donnie").
- They name the two ACTIONS, not the list: tests/sound.businessmark.test.ts 21 ("drum the rail"), tests/men.sipcut.test.ts 22 ("eat a peanut"), a comment at tests/men.seconds.test.ts 13.
- No test under tests/ names donnie.action.idle-at-the-table.4 or .5 (the grep's only .4 and .5 are sal.*).
- FORECAST by reading: 0 tests turn red. 8 in 10. NOT READ BY A START.

THE BASE: 0743e0b4c... in full 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, the joined line of Dec 10 my clone holds. Branch: scratch/men_builder-b7839-names, ONE commit, the two lines out and nothing else in it. Not on de06a74e (the closed rise trial is not built on). Scratch: not offered, not laid.

FORECAST LINE for the next reads (for (b), the row), pushed here before them, at most 130 lines: git grep -c "donnie/built/played" 0743e0b4 -- tests | wc -l and the names past the 14th (20 lines at most); git grep -n "kind: \"man_tops_up\"\|kind: \"stacks_returned\"\|kind: \"move\"" 0743e0b4 -- src/game/events.ts and the 3 lines after each (16 lines at most, cut at 260): the three happenings' own fields; git show 0743e0b4:src/scenes/sal/puppet/system.ts lines 600 to 660 (61 lines, cut at 240): how the inbox takes a happening and on which count it is answered; git grep -n "export const makeManSystem\|clipSteps" 0743e0b4 -- src/scenes/sal/puppet/system.ts (12 lines at most, cut at 260).
FORECAST: E1. 16 to 30 tests import the file. 6 in 10. E2. man_tops_up carries man and an amount; stacks_returned carries seat and an amount; move carries seat and move. 7 in 10. E3. A happening written on count t is answered on the next puppet step (t rounded up to 4), as men.tells 128 says. 8 in 10.
STANDING: nothing named, offered, laid, joined or mended; no bar MET; no test of record changed; 47016648 the named hash; de06a74e closed, scratch, not moved. Headset: UNKNOWN by name; the emulator is not a headset. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read. I sent nothing to any builder, owner, joiner, reader or the clerk.
