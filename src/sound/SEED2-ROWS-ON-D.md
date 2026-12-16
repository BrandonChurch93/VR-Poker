# Seed 2 on D: why tests/livesound.listread.test.ts is red there, row by row (B8577)

Taken Dec 16, 2026, 5:55 to 5:59 AM MST, each on a clean detached checkout (git status: 0 lines), by the test's own
tool: `node src/sound/testing/nightguard.mjs --seeds 2 --take-only [--silent-lengths]`. All MEASURED. Hearing UNKNOWN.

| checkout | list read: end tick, rows | silent lengths: end tick, rows | the test file (blob) | the test |
|---|---|---|---|---|
| C 60f96dcea | 70,585, 2,949 | 67,217, 2,828 | 33b26d284 | not run here; its pins equal its night |
| D d436a9f3b | 70,585, 3,038 | 67,217, 2,916 | 33b26d284 (the same) | exit 1: 1 failed, 4 passed, at the first rows line (2949) |
| de1bad637 (D and this test only) | 70,585, 3,038 | 67,217, 2,916 | 1641c3db2 | exit 0: 5 of 5 |

Where the rows came from: one commit, 31f6747bb on agent/sound-on-c (4:36 AM MST), which D took whole.
src/sound/system.ts 0569b61cc, things.ts 470a9314a and loader.ts c1598a4b7 are the same blobs in 31f6747bb and in D
(in C: cd8a2f3f8, f6cad90f6, 592e42a09). That commit did not touch this test (its pins are the lead's), and D did not either.

- Gone: the row `{ action: "puff his cigar", mark: "knock", id: "cigar.ash" }` of system.ts (B8468: the drawn body taps no ash).
- New: four rows of system.ts (B8489): "fix his hair" and "play with his chain" play cloth.satin at Donnie;
  "turn to a man" and "turn to the player" play cloth.wool at Sal.
- Held by tests/sound.ashseen.test.ts and tests/sound.clothseen.test.ts.

The same in C and in D, both ways: the end ticks, 657 lines, 635 timed from the list, speech rows 396 and 387, the six
wordless rows (F1.23 at 11632, F1.18 at 35600, F1.16 at 39587, F1.23 at 45516, F1.16 at 48615, F1.22 at 54617), none
in the silent way, money.roll at 44198 in the silent way. Rows compared as tick, action, kind, id, source, key.

The patch (de1bad637, strict): the title and the two numbers, 2949 to 3038 and 2828 to 2916, and five comment lines.
Nothing else in the test moves. The silent line (2828) is never reached on D: the test stops at the list line.

sha256 of the row files (one row a line), first 8: C list aa8f2033, C silent b338544c, D list 92ac7ed9,
D silent 10b38216; de1bad637 the same two as D.

## The rows, by tick

**LIST**: C 2949 rows, D 3038 rows; gone 5 {"cigar.ash seat:Sal":5}; new 94 {"cloth.satin seat:Donnie":53,"cloth.wool seat:Sal":41}; the 2944 other rows equal one for one in order: true
- GONE (list): 13913 20049 33477 36689 49913
- NEW (list) cloth.satin seat:Donnie: 3948 6072 7556 8276 8532 11392 11668 14248 15300 15636 16336 19140 20544 21208 23272 23600 28408 28772 30716 31628 33444 34172 35316 37556 39164 39584 41700 44308 44644 45380 46628 52228 52936 54120 54992 55320 56592 57304 58120 59376 59708 61412 61780 62060 62444 64420 65556 65932 66224 66860 68480 69272 69528
- NEW (list) cloth.wool seat:Sal: 4707 6715 7075 7452 10523 10755 11255 13031 17211 18223 20631 24615 24803 25591 26959 27267 30107 31823 32527 35067 35471 36011 37863 40807 42347 42500 45183 46771 50127 51459 53763 54707 55843 56499 59887 60595 60791 63427 66595 66763 67251
**SILENT**: C 2828 rows, D 2916 rows; gone 4 {"cigar.ash seat:Sal":4}; new 92 {"cloth.satin seat:Donnie":47,"cloth.wool seat:Sal":45}; the 2824 other rows equal one for one in order: true
- GONE (silent): 18689 30829 33589 53065
- NEW (silent) cloth.satin seat:Donnie: 3760 6136 6900 7908 8600 10804 12056 16744 18636 19712 20064 21168 21984 26676 28280 29068 29444 29996 31472 33760 34392 35896 38572 40216 40864 42324 43032 44672 46628 48688 49168 52872 53816 55052 59388 59648 60796 61176 61796 62164 62440 62824 63924 65068 66208 66748 67008
- NEW (silent) cloth.wool seat:Sal: 4467 6435 6715 7092 9863 10095 10595 12359 13187 16139 16311 17095 19491 22835 23827 24919 27579 29231 29903 32343 32747 33287 35127 35256 37799 39303 39456 41979 43547 46307 47683 50031 50175 50943 52655 53487 56011 56939 57811 58011 60343 60507 63483 63655 64139
