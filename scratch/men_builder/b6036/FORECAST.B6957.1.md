FORECAST.B6957.1 — two correction lines, then the forecast of the rail count on W (B6957 (1) to (3))
Written 5:15 AM MT, Dec 12, before any start. Root 1795 MB free.

CORRECTION LINES (the pushed files are not rewritten)
C1. PAPER.B6947.3 (c94b55c6), the W row and its (W2) line: "47,432 between 102 and 112" was a MISS. Read at 4:56 AM MT on 7c19b4e4: 100.2 mm over the felt. The forecast line now reads 58.0, 99.8, 117.3, 114.8, 100.2, 97.3, 94.5, 91.9 as read. Cause as in RUN.B6947.4: the felt, not the rail, sets the height at 47,432.
C2. RUN.B6947.4 (1478a6de) says the lift's print is "of 10:51". That is the print's own clock. The lift's print (probe.txt) is of 3:51 AM MT.

A FINDING BY FILE, and what I decided (no start was made for it)
The lead's added stop (B6957 (3)) is "a step over your stop of 57 mm on any seed". The rail count as it stood (8e1ccd60) prints no wrist step at all: the lift's print of 4:33 AM MT has 0 lines with one (grep). Its helper already gathers them (tests/men.padsin.helpers.ts lines 262 to 264 and 542 to 544: the wrist's longest step in a tick through push clips with a stack of his on the move, by man and night; lines 496 to 528: each way in, step by step). With no second go, the count as it stood would have left the added stop blind.
Decided, mine: print lines only, in tests/men.padsin.test.ts alone (my own scratch reader): 15 lines added, 1 changed. Nothing is counted anew, no bar. Commit 2936eca2b2e60c321fc2137db94eb1a68b92b715 on scratch/men_builder-b6957-steps, parent 7c19b4e4 (W with the readers); src/ is 7c19b4e4's. The one start of (W3) stands on 2936eca2. This is other than "as your paper forecasts it" by those print lines; said here and in the mail.
What the new lines do NOT read: steps of a push clip drawn with no stack of his on the move (the form before the stamp); by file W does not change those ticks. The same numbers on the lift: NOT READ (the lift's count did not print them), so (4) can set W beside the lift on steps for seed 2 alone, from my row.

FORECASTS, one process at a time, 0 MB on root, prints under /dev/shm/men_builder-b6106/b6957/
(S0) timeout 10 npx tsc --noEmit -p . on 2936eca2: exit 0, 8 s. A type error: I mend the print lines once (a new commit, said), check again once; a second error stops me and I mail.
(W3) NO_COLOR=1 timeout 363 npx vitest run tests/men.padsin.test.ts on 2936eca2: 290 s, bound 363 s, ONE start, no second go.
 As PAPER.B6947.3 has it: 2 passed. Under the felt 0 of 308, tick totals the same. Against the rail as drawn before the first touch: Donnie 0 of 177, held 0 of 3 (the lift 3 of 3); Vince 0 of 131. Every plain line as at 4:33 AM: 0 of 302 before the touch, 0 between touch and let go. Vince's going home as at 4:33 AM: 19 | 41 of 131 pushes, 100 | 408 ticks, 0.5 | 2.6 mm. TOP UPS "drawn 0" (blind).
 The new STEP lines, rough and film alike:
  - Donnie's held call of seed 2 (since 47,408): one way in found; steps 54.5, 51.8, 53.8, 52.0, 52.1, 52.2 mm, each within 0.3; longest 54.5. 8 in 10. (Whether the way's first line also holds a step at the stamp's tick: NOT KNOWN; if so it is 42.7 or less.)
  - Donnie's held call of seed 1987 (since 38,892) and held raise of seed 3 (since 85,928), each one way in found: longest step between 44 and 57 mm. By sum, not by reading: late 4 makes about 7 steps of about 45 mm, and the lift's depth under the rail says W raises the wrist about 16 mm (1987) and about 20 mm (seed 3) in one step. 6 in 10; the raise of seed 3 is the nearer to 57.
  - Vince's three held payments: one way in each; longest step under 57 mm, no number: I have no reading of them. 7 in 10.
  - The wrist's longest step in a tick by man and seed (plain pushes among them): no number forecast; I have no whole-night reading. Under 60 mm is STATED by the bar of tests/men.wrists60 (not read whole in one start on any commit of mine). Ways in with a step over 57 mm: 0; 6 in 10. Over 60 mm: 0; 8 in 10.

STOPS for (W3)
- Mine, as PAPER.B6947.3 names them: a red; a tick under the drawn face before the touch on a held payment EXCEPT as the lead rules in B6957 (3): on any seed it is said first in the mail as a miss and does not stop (4); any plain line other than as at 4:33 AM.
- The lead's: a step over 57 mm on a held payment's way in, on any seed: W is put aside on scratch as B was, and I mail at once.
- A step over 57 mm anywhere else in the STEP lines (a plain push, or a held payment after its touch): I mail at once and say where; by file W does not change it, and the lift's number for it is NOT READ, so I do not rule whose it is.
- A line on the better side is said as a miss and does not stop me.
No start under 1,640 MB free on root; stop at 1,600 MB. Root read before and after each start.
