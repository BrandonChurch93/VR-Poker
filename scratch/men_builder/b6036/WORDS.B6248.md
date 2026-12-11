# WORDS.B6248: forecast of the reads on feff06f0, pushed before the first. men_builder, 7:28 AM MT, Dec 11, 2026

Tip feff06f0 (scratch/men_builder-b6235-road), named to no one. Node alone, one process at a time, prints to
/dev/shm, floor 1,800 MB (now 1,876). No drawing. No row pinned again, no bar moved or reworded, no row skipped.
No file under tests/ is laid for these reads: each file is run as it stands.

## How "against f0ce806f" is read (decided by me)

I hold no print of these twelve files that I can show to be f0ce806f's but two (the 468 cuts of
PAGE.B6214 by a copy; tests/men.facereads, r6082). So each file is read TWICE, on feff06f0 and then on f0ce806f
(git switch between two clean scratch branches; six files differ), and the two prints are laid side by side
line by line. A row "moves" where its MEASURED line, its title's result or its failure text differs.
Timing words (ms, s) in a line are not counted as a move.

## 1. tests/men.moneyfar, the two rows (-t "NOT MET (B3155 (3)): Vince"): rough yaw 0 and film yaw 0

Both are marked expected-fail (it.fails). On f0ce806f: rough 138 of 468 cuts with a right-wrist step over
(MEASURED 6:33 AM by a copy of its two sips' rows); film NOT READ by name till now, its header says the same.
FORECAST on feff06f0: rough between 0 and 40 of 468 cuts over, left wrist 0; film the same count as rough.
WHERE MOST LIKELY WRONG: (a) cuts where the reach solves the arm on the join's steps: the build reads the
wrists by the book's arms, the row by the drawn hand; (b) steps whose own step from rest is 59 to 60 mm, a
hair either side. IF THE COUNT IS 0 the row will print FAILED: the mark it.fails then reads "expected to fail
and passed". That is the mark's red in tests/men.moneyfar, not in the build's six files; I do not strike the
mark. Cost: 30 to 120 s (film is the larger file), 0 MB.

## 2. The eleven files, in the lead's order, each on feff06f0 then on f0ce806f

- men.pacestep (21 rows). Rows 1 and 2 by name: "Vince, cutting sip.1: the read is made, and its count is the
  one the row below says (64 of 549 drawn steps of the count)" and the same for sip.2 (63 of 550). Read at
  12:10 AM on e2777294's tree: 27 of 551 each, RED. FORECAST: both stay red; their counts move (the join's held
  steps move the turn by 0 where they moved it 0.25): 27 of 551 to between 15 and 40. Its print "(i) THE HOLD
  ... the turn moved on 72" falls for Vince's two sips. Donnie's four titles: counts may move, so up to 3 of
  his "count is the one" rows may turn red. The "start by start, the one pinned" rows: up to 5 red (the step by
  which the pace lets the turn stand comes later where the band was held). MOST LIKELY WRONG: these pins.
- men.pacebefore (12 rows): green; it reads `before`, which the build does not touch. Up to 1 red.
- men.pacejoin (3): green; the body and the sum take the same band.
- men.secondturn (2): green or 1 red; a second start is paced through `joinedPaceOf`, and its numbers may move.
- men.sipcuts (15, one marked expected-fail): the wrists' steps after cut sips get shorter by up to 1.3 mm on
  held steps and longer on the next; up to 4 rows' numbers move; red only where a count is pinned exactly.
- men.joinread (3): green.
- men.wrists60 (4): green; no step over 60 mm that was not; the nights' numbers may move in the first decimal.
- men.facereads (2, one marked): the bars 2.00 and 4.00 stay NOT MET; 7.80 and 16.14 to 16.54 move by under 0.5.
- scene.men.heads (8 its; 12 rows read): 12 of 12; Donnie and the sum are read here and in joinread, pacejoin.
- men.walk (3): green, the counts as they are: the build walks no start.
- men.startcost (1): as on f0ce806f; a row on ms, so its number is not the same twice.
A RED IN THE BUILD'S OWN SIX FILES would be a throw (TypeError) out of joinBandAt: forecast none.
Cost: UNKNOWN per file (I hold no print of their whole times); about 20 to 40 min for the 22 runs. 0 MB.
