# A pile standing at the place (B6247 (3)), on the one-ask build e6404835: by file, then one run

Dec 11, 2026, table_builder_twenty. Scratch only: named, offered and placed to no one. Headset: UNKNOWN.

## By file (src of e6404835; no run)

- The kept place K is found on keys_lost: `freePlaceNear` from his point, room 3 mm
  (keysend.ts 108). The search reads the asked place, then rings 1 mm apart outward
  (letgo.ts 1383, `for (let d = ring; ...; d += ring)`), and answers the first free place: the nearest ring
  that holds one.
- On the tick the way begins the build asks once more and keeps the new answer only if it is NEARER his
  point than K (keysend.ts, `hyp2(again - point) < hyp2(take - point)`).
- With room asked for, a flat thing whose top is 4 mm or more over the felt (LET_GO.pileM) bars a place
  (letgo.ts 1208), 8 mm clear of the keys' outline (5 + 3).
- So, if between keys_lost and that tick a pile comes to stand at K and nothing that barred a nearer ring has
  gone: every ring nearer than K is barred as before, K is now barred too, the new answer lies on K's ring
  or farther, it is not nearer, it is not kept, and the keys' way goes to K, where the pile stands.

BY FILE IT FALLS: the one ask does not answer a pile standing at the kept place. It answers only the other
form: a place kept aside that could now be nearer (seed 14 as if from tick 6,000).

What the file does not answer: what becomes of the keys and of the pile at K (the way is a slide with
`slideOnly`); whether the search reads a pile that was put there by a probe. For that, one run, as the
lead's word allows.

## The one run: words and forecast, pushed before it

Seed 14 (keys_lost on tick 29,430; K kept from 29,431; the ask on 29,481; the way seen begun on 29,482),
src of e6404835 with 0 changes, the world alone, nothing drawn, one process. MADE UP: on world tick 29,476
one stack that lies alone on the felt, the farthest such from K, is set down with its middle at K
(-82.98, -459.51) mm, at rest. Printed: the stack; the answer of an ask made afresh on ticks 29,476 to
29,481 (the keys read as nobody's, as the build asks); where the way goes; the keys and the stack 400 ticks
after the way began. A made-up pile rules nothing; it is a print.

FORECAST
- With the stack at K the ask made afresh answers a place that is not K and is 8.0 mm or more from his
  point (K is 8.0 mm): not nearer, so not kept. The kept place changes on 0 ticks.
- The way begins on tick 29,482, to K, to 0.1 mm.
- 400 ticks later the keys do not lie clear of the stack: their outline is under 3 mm from the stack's
  outline (or over it), or the stack has been moved more than 1 mm from where it was put. Which of the two
  I cannot forecast; my guess is the keys at K with the stack's outline over theirs, the stack not moved.
- Under 30 seconds. Exit 0 (the probe's one row asks only that the night was stepped that far).
- A miss is said first. If no stack lies alone on the felt on that tick the probe says so and reads nothing.

## The one run, read (HEAD e43d8a71, src and tests as e6404835, 0 changes; START 7:34:00 AM, END 7:34:11 AM MT)

The forecast's last line is what came: NO STACK LAY ALONE. MEASURED on world tick 29,476: K is
(-82.98, -459.51) mm, 8.00 mm from his point; 6 stacks lie on the felt and each has a thing over it within
40 mm, so the probe made no pile and read nothing of one. With no pile: the way seen begun on world tick
29,482, to K, 0.00 mm from it; the kept place changed on 0 ticks. Exit 0, 1 of 1, 11 s (forecast under 30).

So: by file it falls (above); what becomes of the keys and of a pile at K is NOT READ. The lead's word was
for one run; I make no second one without his word (it would lift the top stack of a pile and set it at K).

## The mend, on paper (B6247 (4)); nothing built, nothing run

What is known and what is not. No way read has a pile at the kept place: 0 of the 562 made-up ways and 0 of
the 6 lost nights (the kept place changed on 0 ticks). How often a night puts one there: UNKNOWN. What the
slide does today when its end is under a pile: NOT READ.

By file, three things a mend has to keep apart on the tick the way begins:
1. the kept place K is free: keep the nearer of K and the new answer (today's rule; the new answer is then
   on K's ring or nearer);
2. K is barred by a thing ON ITS WAY (a gathered card passing): keep K. This is what way A was made for
   (seed 14 as if from tick 6,000: cards on a path bar the usual place for ticks, and the search steps
   toward his money, 36.8 mm from it);
3. K is barred by a thing AT REST (the pile): take the new answer, though it is farther.
The search cannot tell 2 from 3: it answers a place, not what barred the asked one.

M1, in keysend.ts alone (about 10 lines, no other file): on that one tick, before the comparison, K is read
against the things at rest only (where table, no path, not held; flat with its top 4 mm or more over the
felt, or not flat), by the outlines the table already keeps (landing.ts, footprintOf and gapBetween), the
keys' outline laid at K. Under 8 mm (5 + 3, the search's own clearance with room) from one of them: the new
answer is taken whatever its distance. Else today's rule.
- Cost: one outline and one gap for each thing near K on one tick of a take. NOT READ.
- Rows: none of the standing rows by their words. A new row would be needed with a made-up pile (the top
  stack of a pile set down at K), which is a bar of mine: words to you first.
- What it does not cure: if the pile is MONEY, the new answer lies 8 mm clear of it, and the row that asks
  60 mm from every piece of money off the pot (tests/table.keysask A-2, landing.ts's own gap) is not met at
  that place. One file cannot give that.

M2, in keysend.ts alone (2 lines): drop the comparison, the new answer always. By file it is the same as M1
in forms 1 and 3 (K free: the answer is on K's ring or nearer; K barred: the nearest free). In form 2 it
moves the place aside for a card passing on that very tick: the fault way A was made for comes back on one
tick of the take instead of one tick of keys_lost. Not taken.

C (my paper of Dec 10, kit/notes/table-keysplace.b6019.md): room by kind in the search, 60 mm for money,
0 by default so every call of today answers as today. queries.ts and letgo.ts. Rows at risk:
tests/table.steady-alloc, tests/table.freeplace, tests/table.sameplace. With M1 it cures a money pile at K:
the new answer is then 60 mm from it. How far from his point that lies: NOT READ.

Which I would take, if you rule a build: M1 alone first, its bars as words first: the seven of the one-ask
build as they stand, a made-up pile row (a stack at rest at K: the way ends 8 mm or more clear of it; a card
on a path at K: the way ends at K), and the tick's cost. C only when a night shows money standing at K.
Until then the row stays NOT MET by file, scratch only.

## Beside it, by the logs only (no run): the group on e6404835 against its base's print

B6247 (4) hung on (3) holding; it did not, so no group was run for it. The two prints I already hold, read
side by side: the table's group on d1710d18 (way A, the base of e6404835) and on e6404835 (6:47:53 to
7:00:13 AM today). MEASURED from the logs: the 88 file lines agree in name, row count and mark, 0 differ;
both read 1,061 rows, 1 red, 1,059 pass, 1 expected fail; the one red is the same row by name in both
(tests/table.keysend, "WON, night.first, seed 5", K2, 53,613 against 53,609). Of the rows the runner prints
by name (347 and 342; it prints the slow ones), 0 change their mark; 9 are printed in one log only, each a
pass. No row is pinned again.
