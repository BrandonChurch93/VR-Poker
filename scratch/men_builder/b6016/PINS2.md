# B6016 (5): the twelve pins again, with the reads of B6016 (4) in them, one line a pin

Written 8:35 PM MT, Dec 10, 2026, by the men's builder. NO PIN IS REWRITTEN; this is a list. Scratch only.
"My tree" = scratch tip f4ddf42f, the whole read of 6:03 to 7:57 PM MT. "Joined tip" = 0743e0b4, each file read whole
there today 8:12 to 8:33 PM MT (detached checkout, disk 1,835 or 1,836 MB before each file, git status 0 lines).
0743e0b4 does NOT hold bb21df51, e21adde7, b6d9ada6 or any commit of my scratch line (git merge-base --is-ancestor).
3d532969 was not read: it differs from 0743e0b4 in src/scenes/table/cards.ts alone (git diff), and no mover needed it.
"Moved by": men.pacestep, men.facereads and men.headcost read whole on f2b398c5, 47016648, c999a1d6, d132284d,
bb21df51, e21adde7 and b6d9ada6, 8:14 to 8:33 PM MT (MEASURED). The first four read alike; the last three read alike.

| # | file, row | bar behind it | pin | my tree | joined tip 0743e0b4 | moved by | inside the bar |
|---|---|---|---|---|---|---|---|
| 1 | men.pacestep, Vince cutting sip.1, the count | 0 of the count (B3287 (3)); the row beside it is marked NOT MET | 64 of 549 | 27 of 551 | 79 of 549 (red there too) | 64 to 79: the faces' 2bad8517 (STATED by the file; before the joined tip). 79 to 27: bb21df51 (d132284d 79, bb21df51 27) | NO: 27 against 0; 37 under the pin |
| 2 | men.pacestep, Vince cutting sip.2, the count | as row 1 | 63 of 550 | 27 of 551 | 78 of 550 (red there too) | as row 1: bb21df51 | NO: 27 against 0; 36 under the pin |
| 3 | men.pacestep, sip.1, the start list (B3598 (3)) | NONE | 36 starts: 10 22 21 16 ... | 36 starts: 9 19 19 16 ... (27 earlier, 7 the same, 2 one step later) | at the pin (passes) | bb21df51 (d132284d passes, bb21df51 fails) | no bar |
| 4 | men.pacestep, sip.2, the start list | NONE | 36 starts: 10 22 21 16 ... | the same list as row 3's | at the pin (passes) | bb21df51 | no bar |
| 5 | men.facereads, Vince sip.1 cut by call then raise | 2.00 (the row beside it is marked NOT MET, waits on B3302) | 7.53 against 2.00 | 7.80 against 2.00 | at the pin (5 passed, 5 expected fail) | bb21df51 (d132284d at the pin, bb21df51 7.80) | NO: 0.27 FURTHER than the pin |
| 6 | men.facereads, Vince sip.2 cut by call then raise | as row 5 | 7.67 against 2.00 | 7.80 against 2.00 | at the pin | bb21df51 | NO: 0.13 FURTHER than the pin |
| 7 | men.headcost, seed 2, 40000 ticks | no sum of Vince's head asks the whole face (B3525 (1), B3539 (1)); the row beside it is marked NOT MET | Vince 4.65 a sum, 10 at the most | Vince 4.53, 10 at the most | at the pin (4 passed, 2 expected fail) | bb21df51 (d132284d at the pin, bb21df51 4.53) | NO: 0.12 nearer than the pin |
| 8 | men.headcost, seed 1987, 40000 ticks | as row 7 | Vince 4.96 a sum, 12 at the most | Vince 4.75, 12 at the most | at the pin | bb21df51 | NO: 0.21 nearer than the pin |
| 9 | men.headturn, seed 1987 Vince | 0.30 rad (B667 (b)) | 0.2597 rad (held to 0.005) | 0.2241 rad at tick 19984 | 0.2597 rad at tick 96348 (2 passed) | bb21df51 (prints of B5762: d132284d passes; e21adde7, bb21df51's code with words, reads 0.2241) | YES, by 0.0759 rad (the row's own bar line holds) |
| 10 | men.lookbound, Vince's minus rise | B2120 (3): 9 drawn steps ending on the grab; the largest step times 20 at or under 3.0 degrees | 0.03, 0.04, 0.04, six of 0.89/6 | 0.0631, 0.0638, 0.0642, 0.0642, 0.146, 0.15, 0.1487, 0.15, 0.15 | at the pin (8 passed) | b6d9ada6 (it writes the list in sip.ts; git) | NOT AS THE ROW READS IT: see below, over by one rounding |
| 11 | men.sip, Vince's minus rise | the same; and "no step of the share over 0.15" | the same | the same | at the pin (5 passed) | b6d9ada6 | NOT AS THE ROW READS IT: see below |
| 12 | men.siprelease, Vince's release (item 11) | the 0.24 rad rows beside it (B2145 (3)), by your B6016 (3); AND the file says a ruling stands behind the count six, see below | six sixths | 8 entries: 0.1959, 0.165, 0.1924, 0.1666, 0.0658, 0.064, 0.0755, 0.0748 | at the pin (10 passed; Vince's largest 0.1772, 0.1041, 0.1795 rad) | b6d9ada6 (built under B5762 (3), words e21adde7 first) | 0.24 rad rows: YES (0.2137, 0.2091, 0.2105). Six steps: NO, it is 8 |

## Rows 10 and 11: the lines after the pin, READ (B6016 (4)(c))

Scratch copies tests/zz_b6016c_lookbound.test.ts and tests/zz_b6016c_sip.test.ts, the row alone, every line from the
pin on read with expect.soft so the row reads to its end; copies removed, git status 0 lines, the files on my branch
unchanged. MEASURED 8:33 PM MT on f4ddf42f:

- men.lookbound's row. HOLD: Donnie has no value of his own; the share moves on steps 4 to 12 (9 steps ending on the
  grab). FAIL, pin by value: the list; the largest step "close to 0.89 / 6" (reads 0.15000000000000002).
  FAIL, THE BAR'S OWN LINE: "largest step times 20 at or under 3.0" reads 3.0000000000000004. Over by 0.0000000000000004.
- men.sip's row. HOLD: the rise sums to 1; steps 0 to 3 are 0; a clip that grabs sooner keeps the common share; from
  the grab on the share is the common one; no step under 0; the common share's largest 0.2407; the face takes the
  minus share only on that side; from -15 degrees the shoulders' largest drawn step 2.25 degrees and from -20
  degrees 3 (that line, "at or under 3.0", holds). FAIL, pin by value: the list; nine by-step lines against the old
  list; "both.minus close to 0.11" (reads 0.1911). FAIL, THE BAR'S OWN LINES: "most at or under 0.15" reads
  0.15000000000000002 (over by 0.00000000000000003); "most times 20 at or under 3.0" reads 3.0000000000000004.
- WHAT THAT IS: the list's entries are 0.15 exactly; the rows read a step as the difference of two running sums of
  the share, and that difference rounds one float step above 0.15. As the rows are written, B2120 (3)'s bar line is
  NOT MET on my tree by that rounding, in both files. My 6:16 PM "inside by the list's own numbers" was the list's
  numbers, not the rows' read; the rows' read is this. I change nothing: no bar line, no list.

## Row 12 (item 11): NOT WRITTEN at 8

- I CAN name what B6016 (3) asks: the commit that made the list eight is b6d9ada6 ("the ONE build of Vince's release
  list for the clip of bb21df51; NOT MET by name (B5762 (3))"), its words pushed first as e21adde7.
- BUT my 6:16 PM list missed a line of the code, and your ruling rests on that list. src/scenes/men/sip.ts says of
  Vince's release (STATED by the file): "His value: the same six steps (the lead's B706 (1): \"nothing again 6 steps
  after it\"), each giving back the same sixth". The row has a line for it after its first line (every step from
  `back` + 6 on has a share of 0), NOT READ today because the row stops at "expected 8 to be 6". By the list's own
  numbers (my sum, not a row's read) 0.1503 of the look is still off at `back` + 6; e21adde7's own words: "the look
  comes back over 8 drawn steps where today it is back in 6".
- So the equal sixths are the mend's shape (B2182 (3)), as you ruled; the COUNT six is tied by the file to B706 (1).
  Whether B706 (1) is a bar on Vince's release I do not hold in the lead's own words: UNKNOWN. Writing the row at 8
  would write over that line. The row stays red by name until you rule on the eight against B706 (1).

## The new pace rows, red first (B6016 (4)(d))

walkOutPaceOf of src/scenes/vince/built/man.ts made to answer undefined on every call (what its callers took before
it stood), working tree alone, never committed. MEASURED 8:34 PM MT: the two rows "Vince, seed 2, tick 38880", rough
and film: 2 passed, NOT RED; the MEASURED lines are the same to the last digit as with the hunk in (0 of 5 walked
steps over, 0 off, the turn's step 0.000, hand_R 52.1 mm). The two rows hold no bar by this way too.
That this way of taking it out bites (MEASURED, the whole file with the hunk out, 8:34 to 8:39 PM MT): 2 failed | 21
passed (23). The two that fail are the laid rows, "a lean back laid by hand over Vince's sip on step 10", rough and
film: 6 walked steps over bar (i) and 9 off bar (ii). No other row turns, the two new ones among them.
man.ts put back: sha256 5c64a123 before and after, git status 0 lines, HEAD f4ddf42f.

## Said plainly

- One read died and was read again: d132284d men.pacestep at 8:14:18 PM ended "Worker exited unexpectedly" with 1 of
  21 rows run (the print is kept as d132284d.men.pacestep.killed.txt). Why: UNKNOWN. Read again whole at 8:33 PM:
  2 failed | 12 passed | 7 expected fail, 79 of 549 and 78 of 550.
- The disk was read once before the two (c) reads (1,835 MB), not before each: my slip. Each took under 10 seconds.
