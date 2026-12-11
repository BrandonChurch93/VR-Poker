# B6036 (7): which callers of faceAt give the 0.27 and the 0.13 more a drawing on Vince's cut sip. On paper.

Written 12:14 AM MT, Dec 11, 2026, by the men's builder. By files and scratch prints; no build; no row, pin, bar or source
file changed. For the lead's ruling on the two pins of tests/men.facereads (rows 5 and 6); I rewrite nothing.

HOW IT WAS READ (MEASURED 12:10 to 12:12 AM MT Dec 11). A scratch copy of tests/men.facereads.test.ts (f.copy.py;
removed after each run) keeps, for each call of faceAt inside a drawing WITH the pace, the lines of
src/scenes/vince/built/man.ts on the stack. Run on d132284d (the commit before the mover), on bb21df51 (the mover) and
on the scratch tip; Vince's two rows alone. man.ts is the same bytes on all three (sha256 5c64a1232efe...), so a line
number names the same line on each. bb21df51 changed 12 files, all data (his clips' steps and what is measured from
them); no .ts file. Every call is asked twice by one caller (lines 371 and 396: the face is read again from where the
eyes stand after the turns), so every count below is even.

THE CALLERS, by the file:
- line 602, the drawing's own face. 2 calls a drawing, always. A drawing with no pace makes these alone (2.00).
- line 486, in paceBeforeOf: the turn before, read as it was drawn (the shoulders' yaw at the step before the action).
- line 471, in paceBeforeOf: the pace the action before came in with (the turn before the action before that), read
  when it is not taken exact from the slice.
- line 565, in joinedPaceOf: the turn at the join's tick, the end of a walked way home, read with the walk's pace.
- line 532, in walkOutPaceOf: the turn the sip was paced from, for a walk-out before the grab.

THE COUNTS (MEASURED), calls and calls a drawing:

| caller | sip.1 before (d132284d) | sip.2 before | after (bb21df51), sip.1 and sip.2 alike | more, sip.1 | more, sip.2 |
|---|---|---|---|---|---|
| second starts, drawings | 884, 7,072 | 884, 7,072 | 717, 5,736 | | |
| line 602 | 14,144 = 2.0000 | 14,144 = 2.0000 | 11,472 = 2.0000 | 0 | 0 |
| line 486 | 23,208 = 3.2817 | 23,208 = 3.2817 | 18,760 = 3.2706 | -0.0111 | -0.0111 |
| line 471 | 7,644 = 1.0809 | 7,644 = 1.0809 | 6,860 = 1.1960 | +0.1151 | +0.1151 |
| line 565 | 4,744 = 0.6708 | 5,704 = 0.8066 | 4,648 = 0.8103 | +0.1395 | +0.0038 |
| line 532 | 3,508 = 0.4960 | 3,508 = 0.4960 | 3,028 = 0.5279 | +0.0319 | +0.0319 |
| all | 53,248 = 7.5294 | 54,208 = 7.6652 | 44,768 = 7.8047 | +0.2753 | +0.1396 |

The rows print 7.53, 7.67 and 7.80: the 0.27 and the 0.13 are these +0.2753 and +0.1396.

WHAT IT SAYS.
1. No caller makes more calls than before. Every caller's count of calls FELL (the sip is 43 steps where it was 51
   and 54, so the read has 717 second starts where it had 884). The number a drawing rose because the drawings that
   are left are, in a larger part, the ones that ask most.
2. sip.1's 0.27: line 565 gives +0.14, line 471 +0.12, line 532 +0.03, line 486 -0.01.
3. sip.2's 0.13: line 471 gives +0.12, line 532 +0.03, line 565 +0.00, line 486 -0.01.
4. The two sips differed before by line 565 alone (4,744 against 5,704 calls) and are alike now, caller by caller.
5. Drawings by what they ask (the callers of one drawing), before sip.1 / before sip.2 / after:
   471 and 486 twice and 602 (8 calls): 3,638 / 3,158 / 2,870; 486 twice, 565, 602 (8): 1,050 / 1,050 / 682;
   486, 532, 565, 602 (8): 880 / 880 / 864; 471, 486 twice, 565, 602 (10): 184 / 664 / 560; 532, 602 (4):
   528 / 528 / 360; 486 twice, 602 (6): 446 / 446 / 110; 532, 565, 602 (6): 258 / 258 / 218; 486, 532, 602 (6):
   88 / 88 / 72. The part of the drawings that ask 10: 2.6% / 9.4% / 9.8%.
6. The tip reads the same as bb21df51, caller by caller, both sips (MEASURED).

NOT TRACED, UNKNOWN: which second starts left the read and which stayed, by name; why sip.1 had fewer joins read
through line 565 than sip.2 on the old clip.

Prints: f/d132284d.f.raw.txt, f/bb21df51.f.raw.txt, f/e2777294.f.raw.txt, f/callers.sum.txt, f.done.txt.
