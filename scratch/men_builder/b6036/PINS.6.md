# B6036 (5), (6): the pins rewritten, the paper first. One line a row. Scratch alone.

Written 9:51 PM MT, Dec 10, 2026, by the men's builder. Named to no one; on no line. No bar moved, no mark changed.
Cause traced = whether I traced WHY the row moved inside the commit (which caller, which step). None is traced.

| # | file, row | old pin | new pin (the read now) | moved by | made to do it | cause traced |
|---|---|---|---|---|---|---|
| 1 | men.pacestep, Vince cutting sip.1, the count | 64 of 549 | NOT REWRITTEN, see below | bb21df51 (79 to 27) | NO | NO |
| 2 | men.pacestep, Vince cutting sip.2, the count | 63 of 550 | NOT REWRITTEN, see below | bb21df51 (78 to 27) | NO | NO |
| 3 | men.pacestep, sip.1, the start list (B3598 (3)); no bar | 36 starts: 10 22 21 16 10 22 21 17 10 22 21 15 10 22 21 16 10 22 21 17 10 22 21 16 10 22 21 16 10 22 21 17 15 27 26 17 | 36 starts: 9 19 19 16 9 19 19 17 9 19 19 16 9 19 19 16 9 19 19 17 9 19 19 17 9 19 19 16 9 19 19 17 14 24 24 17 | bb21df51 | NO | NO |
| 4 | men.pacestep, sip.2, the start list | the same but its 35th start 27 | the same list as row 3's new | bb21df51 | NO | NO |
| 7 | men.headcost, seed 2 | Vince 4.65 a sum, 10 at the most; Donnie 5.80 a sum, 20 at the most | Vince 4.53 a sum, 10 at the most; Donnie 5.80 a sum, 20 at the most | bb21df51 | NO | NO |
| 8 | men.headcost, seed 1987 | Vince 4.96 a sum, 12 at the most; Donnie 5.82 a sum, 20 at the most | Vince 4.75 a sum, 12 at the most; Donnie 5.82 a sum, 20 at the most | bb21df51 | NO | NO |
| 9 | men.headturn, Vince seed 1987 | 0.2597 rad (tick 96,348, idle) | 0.2241 rad (tick 19,984, pull in the pot); bar 0.30 | bb21df51 | NO | NO |
| 10 | men.lookbound, Vince's ease on the minus side by value | 0.03, 0.04, 0.04, six of 0.89 / 6; largest step 0.89 / 6 | 0.0631, 0.0638, 0.0642, 0.0642, 0.146, 0.15, 0.1487, 0.15, 0.15; largest step 0.15 | b6d9ada6 | YES | the list is the commit's own change |
| 11 | men.sip, the same list by value; the share at step 6 | the same; 0.11 | the same new list; 0.1911 | b6d9ada6 | YES | the same |

ROWS 3 AND 4, the two starts that went one drawn step LATER (MEASURED 9:50 PM MT by a scratch copy that prints
each start's name, removed after): the 12th start, push-a-bet.3 begun as the cutter after the sip's last cut of four
(cut after step 36 on this clip), 15 to 16; the 24th start, call.3 after the same cut, 16 to 17. The same two on
sip.1 and sip.2. 27 starts stand earlier (by 1 to 3 steps), 7 the same.

ROWS 1 AND 2 ARE NOT REWRITTEN BY ME, and why. The file's own words above the pins (STATED by
tests/men.pacestep.test.ts): "VINCE, cutting sip.1 and sip.2: RED BY NAME, pushed so by the lead's order (B3598 (2));
the counts stay at 64 and 63 and the rows fail until the faces' owner's mend in src/faces/live.ts (B3577) is read
against them." My table of 9:35 PM did not carry that line: my miss, the second of its kind today. B6036 (5) rules
from that table. Written at 27, the two rows would go green and B3598 (2)'s red would be gone. (Corrected 10:08 PM MT: the first
push of this paper said "with the faces' 15 steps over still in the count". That was not read. The file STATES the
15; whether they are among today's 27 is UNKNOWN.) They stay red by name until the lead rules with B3598 (2) in view.

HOW THE PIN AND THE NOT MET ROW ARE PARTED (rows 7 and 8). In men.headcost one string feeds both the pin row and the
title of the NOT MET row under it ("read on the line: ..."). B6036 (6): "no NOT MET line touched". So the NOT MET
row keeps its string, which is still what the line reads (the joined tip 0743e0b4 reads the old pin, MEASURED 8:12
to 8:33 PM MT), and the pin row takes a string of its own: the read now, with the old pin and bb21df51 in its title.

RED BEFORE (MEASURED today on the same source; f4ddf42f to the tip differs in tests/men.joinread, men.lookbound and
men.sip alone, by git): men.pacestep rows 3, 4 red 9:50 PM (the scratch copy) and in the whole read; men.headcost and
men.headturn in the whole read of 6:03 to 7:57 PM; men.lookbound and men.sip whole at 9:29 to 9:33 PM.
GREEN AFTER: each file read whole after its change, one at a time, before its commit.

ADDED 10:08 PM MT, after the change. The commits, one a file, on scratch: sip.ts note c891107c; men.siprelease
19e41348; men.pacestep 6ab8da40; men.headcost 5670e1ab; men.headturn 2b224e0a; men.lookbound a66a0be2; men.sip
dbdcbcae. GREEN AFTER, MEASURED 9:53 PM to 10:05 PM MT, each file whole: lookbound 8 passed; pacestep 2 failed (rows
1 and 2) | 12 passed | 7 expected fail; headcost 4 passed | 2 expected fail; siprelease 11 passed; sip 5 passed;
headturn 2 passed. tsc exit 0. The scratch copy holding six sixths: 1 failed; the copy asking 9: 1 failed; both
removed. A time in the first push of this paper (the probe said at 9:52 PM) was not read from the clock; it ran
9:50 PM.
