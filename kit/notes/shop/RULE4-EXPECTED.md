# Rule 4 on 9a228d22 merged with the joiner's tip 3d532969: the red expected, by row and by name

Written 1:42 PM MT, Dec 10, by the shop's builder, by the lead's B5966 (2), and pushed before the first run. Forecasts,
STATED, from my own carried list and from what I know of the tip. A red row that is not on this list is a new red and
goes first in the mail.

**The tree.** A local merge, pushed nowhere, on branch tmp/rule4-litcarry: fcab55c7d176abda286fe498a46068fd0d14f585,
parents 9a228d22a00684fad6df31b5671efba959db3b54 and 3d532969e4cbbdee711ac2e2ff9962a75e84be64, no conflict
(vite.config.ts merged by git). MEASURED by `git diff --stat`: the src of 9a228d22 is the src of 1e8988f6 (no line
differs); the merge brings from the joiner's side 21 files of src (one of the shop's, src/shop/flare3d.ts, commit
cdef09248) and one shop test file more, tests/shop.flarewall.browser.test.ts. So the group is 89 files, not the 88 of
section 28. The build 7284e227, 8f4a19ab, f94cef8e and 46008707 are not in this tree.

**The way.** tsc first. Then the 89 files of `ls tests/shop.*.test.ts`, each alone, one after another
(`npx vitest run --project unit <file>`, `--project browser` for a file named .browser.), the unit files first, then
the browser files; before each file the free disk, its start and its end. Then tests/table.dealjoin.test.ts,
tests/shop.economy-stress.test.ts and tests/hands.playthrough.test.ts, each alone (`--project unit`), with its start,
its end and the free disk before it. No limit touched; a row that falls on its time is red and is said.

## Expected red, by row

| file | expected | rows expected red, by name |
| --- | --- | --- |
| tsc | exit 0 | none |
| tests/shop.printpicture.browser.test.ts | 2 failed, 30 passed, 4 skipped (36) | "P15: the snap's own print is not in its picture: ..." on the rough tier and on the film tier (B5656: P15 stays a red row) |
| tests/shop.flareglow.browser.test.ts | 1 failed, 3 passed (4) | "(c) the falling-off: R is over 240 on at most 0.35 of the cloth px of the ring 25 to 55 px out from the bright end", the light's (B5643). Its number was 2883 of 4696 cloth px, 0.614, on trees without cdef09248; this tree holds cdef09248, so the number is UNKNOWN and may differ. If (c) passes here that is said first as well, as a row not as forecast. |
| tests/shop.oneshadow.test.ts | 22 passed (22) | none; the prints as on the base: 44 carries lit, 257 unlit, 424 mm, 431 mm. The old two rows are red on the build only, and the build is not in this tree. |
| tests/shop.flarewall.browser.test.ts | 5 passed (5) | none. STATED from the commits' messages alone (H1 mended by cdef09248, H8 a guard); I hold no run of this file on this line. Any red row in it is a new red. |
| the other 85 files of the group | each exit 0 | none. The counts of section 28's read on the base stand as the forecast (e.g. by-hands 88 passed and 4 expected fail, print 35 passed and 3 expected fail, cap 40 passed, economy-stress 12 passed). |
| tests/table.dealjoin.test.ts, alone | 0 failed | none |
| tests/shop.economy-stress.test.ts, alone | 12 passed (12) | none |
| tests/hands.playthrough.test.ts, alone | 0 failed | none |

## Carried lines that are not rows of this tree

Not expected red here because the tree does not hold them: the old two rows of oneshadow on the build (7284e227);
the first-drawing row 13 against 10 and bar 4 at 6 and 7 against 5 (the trial's rows, read with scratch tools on
1e8988f6 and the build); P6 and P8 (f94cef8e); the three rows of 8f4a19ab; seed 166's row, cause UNKNOWN: if a row
falls at seed 166 here it is said first with its file and its time.

## Limits

The group takes about 51 minutes by section 28's read (3,073 s for 88 files) and more with the 89th. If a file
stalls or the free disk falls under 2,000 MB (my floor, STATED), that file is stopped, named with the why, and the
next is run (B5966, 3).
