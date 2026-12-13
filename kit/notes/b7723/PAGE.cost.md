B7723 7. On paper, no start beyond the one of its 6, nothing typed.

(i) H'S WHOLE COST IN TESTS OF RECORD, as far as it is known
RUN UNDER H (tree 13599457), two starts: tests/table.slideback (12 rows), table.potfree (8), table.cards (16), table.dynamics (9): 45 rows.
- RED BY ITS OWN WORDS: 1 file, 1 row, 1 line: tests/table.slideback.test.ts l.449, "the pile's tops over the felt, mm": asks [6, 12, 12, 18], gets [6, 12, 18, 24]. MEASURED twice (the first start's red; the second start's print).
- l.118 of the same file was red in the first start ONLY because the row threw at l.449: with l.449 a print (the throwaway), every later line of the row and l.118 are not red. MEASURED in the second start. l.118 is no cost of H.
- Not red: the other 44 rows. MEASURED in the first start.
WHICH PIN A FOUND FAULT: l.449 does. It holds two of the pot's four stacks at one height (12 mm) lying in one another; the file's own note (l.104 to l.105) says by 61.5 mm. That is the fault found (NOT MET list, Added 45.176). l.118 pins no fault: it holds a rule (no pair at its own height), and the file counts the pot's own pairs apart from it (l.106).
NOT RUN UNDER H, so UNKNOWN: every other file. By file, the ones that lay pots: tests/table.letgo, table.rankingput, table.sim, table.physics, table.rideover, table.namedplace, table.twonights, table.fansteps, table.turnshort, table.tier-and-engine, table.answertaken, table.layout, and the hands' and men's nights. By one grep in the 8 files of tests/table.* that read the pot, no other row holds a pot stack's height; rows that hold a rise per tick or a night's own numbers were not searched.
SECONDS KEPT under H: table.dynamics 36.662; table.cards 21.472; table.slideback 2.611 (whole), 0.384 (the one row); table.potfree 0.478.

(ii) WITH THE MEN'S COUNTS (carried in B7723 4: the pose that reaches a man's own pile needs 64 counts for Vince, 60 for Donnie; his by his sum, not seen by me)
WHAT l.125 WOULD READ, FORECAST, if a count is a tick and count 0 is the tick bringStacks runs (both the carried words', UNKNOWN to me): delayTicks 64 + 4 n for Vince, 60 + 4 n for Donnie, in place of 1 + 4 n. Each stack leaves 63 (Vince) or 59 (Donnie) ticks later than today. For Vince's 19: the last leaves at 136 (today 73). For Donnie's 16: the last at 120 (today 61).
A DIFFERENCE SAID: B7714 6 carried "Vince's 19 on counts 5 to 77, Donnie's 16 on 17 to 77". By the file (money.ts l.125) 19 stacks wait 1 to 73 ticks and 16 wait 1 to 61. His counts are 4 and 16 later than the file's. So his count 0 is not the tick of l.125 by my reading: UNKNOWN which; the numbers above shift by that much.
WHAT ELSE AT THE TABLE WAITS ON A TOP UP'S STACKS LEAVING LATER, by file, FORECAST:
- The man's next payment. money.ts l.151 to l.156 (pushToPot): moneyOf (l.29) counts every stack he owns with spot pile, the waiting ones too; l.155 takes the HIGHEST first; a waiting stack is at the hold point, 200 mm over the felt, so it is the highest. A payment that comes while top up stacks still wait sends those to the pot straight from the air. The longer they wait, the more of a night's payments do this. How many a night: UNKNOWN.
- The game does not wait: index.ts l.121 only shows the event; the game's own clock goes on.
- A hand's steps for the move: onmove.ts l.157 to l.162 (a top up's waiting stack is hidden while his action is not written); l.161, l.162 are NOT TYPED and stay so.
- The draw of a waiting stack: draw.ts l.1,961 (way D), untyped.
- The hold found (scratch 796aa9b7, W1): FOUND, NOT MENDED; it waits on the same stacks.
- The places they go to: money.ts l.120 to l.123 are read once, at making; what the man pays from his piles meanwhile is not read again for the place, only for the height (cards.ts l.202).
- Sal's lift over his money reads stacks on their way (tests/scene.sal.money-top-landing lays 4 ticks apart, 30 ticks a way): only if the line changes for Sal too.
