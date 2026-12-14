PAPER.B7813.17 (men_builder, 11:19 AM MT, Dec 14): the two "why UNKNOWN" lines of PAPER.B7813.4, held against the first table's builder's STATED numbers. BY FILE on de06a74e and by SUMS on the print. NOT TYPED, no start. Nothing is mended; a read by file calls nothing MET.

GUARD: nothing in B7813 differs from my papers.

## Misses first
- C96, a correction of PAPER.B7813.4 and of my 11:09 mail: "7 over 210 of 66 payments" counted payments only. Of the men's 85 moves (66 with stacks, 19 with none) 8 came more than 210 counts after turn_started: the 7, and Vince's move with no stacks at 10515 (296).
- G2 STOOD in half: the wait found is on a line being said; no wait on a "busy" man was found in the lines read.
- Reads: src/game/gaps.ts 1-60 (of 86); src/game/night.ts 60-72, 181-188, 209-213, 233-242, 276-286, 364-382 on the rg's pointing (64 lines of 431). The rest of both NOT READ. The talk's hook (src/talk) NOT READ: not mine to open for this.

## By file
- src/game/gaps.ts 18, 27: manAnte 0.5 s; manMove 1 to 3.5 s, "a man thinking before his move", drawn from the seeded stream "pace". At 60 counts a second: 30, and 60 to 210. G1 STOOD: the first table's builder's numbers are the gap's own.
- src/game/night.ts 181-186, 210-211, 283: when a man's step comes up its due tick is the tick plus that gap.
- src/game/night.ts 370-376: on the due tick, "A man does not move while he is saying a line; a dealer's step waits on Sal": the night asks the hook mayMove(who, tick, view) and, while it says no, waits tick by tick. So a step comes on its gap OR LATER, never sooner.

## The print against it (SUMS)
- No man's move came under 60 counts after his turn_started (least 64): BORNE.
- 77 of the men's 85 moves came within 60 to 210. The 8 later: Vince 5171 (219), 10515 (296, no stacks), 22866 (219), 28531 (286), 46041 (298); Donnie 6907 (360), 28853 (322), 46469 (283). Sal none (64 to 188; why none NOT FOUND by file, G4 STOOD).
- By the file's rule each of the 8 is the gap and a wait on his own line. Whether he was saying a line on those ticks is NOT PRINTED: the print holds no line of the talk.
- Antes: Vince's 30 counts after Donnie's on 13 hands of 13; Sal's 30 after Vince's on 11 of 13, 60 once (40914 to 40974) and 121 once (68311 to 68432, the hand of Vince's top up). By the same rule a later ante is a wait on Sal's line; NOT PRINTED whether one was said. G3: the rule STOOD by file; "a whole 30 added" FELL (the wait is tick by tick; 60 and 121 are not both whole thirties).
- Donnie's ante after ante_called: 59 at the least (59, 82, 103, 105, 194, and 1,431 on the first hand), not 30. What step lies between the call and his ante is NOT READ.

## One line for the lead to carry
The first table's builder's "30" and "60 to 210" are the least a man's step waits and its drawn range; a night with the talk adds a wait on the man's line on top (night.ts 370-376). A table that needs the time from turn_started to the move must take it as 60 or more with no upper bound from the gap alone: the longest in this print is 360 counts.
