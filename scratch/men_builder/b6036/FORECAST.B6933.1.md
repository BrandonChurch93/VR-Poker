FORECAST.B6933.1: the probe of all 242 pad points against the drawn rail (B6933 (1)), before its start
The men's builder. Clock read 3:51 AM MT, Dec 12 (TZ=America/Boise date). Root read 1796 MB free on /. Pushed before the start.
WHAT: a scratch branch scratch/men_builder-b6933-probe over the lift's reader 9fa14845 (so the lift 6e61bdeb is under it); tests/men.heldpush.test.ts alone, 73 lines added, no src line, no test of record. It reads mesh table.rail out of public/models/table/table.rough.glb and table.film.glb itself (the men's tests draw no table file) and, on each tick 47,408 to 47,470 of seed 2, asks of every pad point of Donnie's right hand whether it is under the rail's drawn face over its place (and over the rail's under face where there is one), and by how much. A print, no bar. Not type checked (vitest reads it as it is).
THE START, one process, no start under 1,640 MB (root reads 1796 MB), stop at 1,600; 0 MB on root (print to /dev/shm/men_builder-b6106/b6927/probe.txt):
NO_COLOR=1 timeout 88 npx vitest run tests/men.heldpush.test.ts : forecast 70 s, bound 88 s (yours).
FORECAST OF THE READING
- 1 passed. Every line of 3:03 AM's print the same (the PADS lines, the giver's touch 47,444 and let go 47,468, Donnie R's longest step 52.2 mm, no OVER line). 9 in 10.
- RAIL READ: rough 1,536 faces, film 6,144; at 545 mm out one face 11 to 12 mm over the felt's height; at 579 mm two faces, top 8.4 to 10.5 mm, lowest about 39 mm under; at 632 mm none. 9 in 10 (it is my file read of 3:33 AM again, by another reader).
- 47,408 to 47,419 (the hand coming up beside the table): 0 points under the rail's face. 7 in 10.
- 47,420 to 47,423 (lowest pad at 632 mm out): 0 points. 6 in 10; the doubt is a point of the innermost pad inside 600 mm.
- 47,424 to 47,427 (lowest pad 5.8 mm under at 579 mm out): points under the face on all four ticks, more than 19 of 242, deepest 14 to 18 mm on rough and up to 1 mm more on film. 8 in 10.
- 47,428 to 47,431 (lowest pad 0.5 mm over at 528 mm out): points under the face on all four, deepest 8 to 11.5 mm. 8 in 10.
- 47,432 to 47,435 (lowest pad at 476 mm out): I do not know which way: a thumb's or little finger's pad may still be over the ring. 0 to 40 points; even odds that there is any.
- 47,436 to 47,443: 0 points. 7 in 10. From the giver's touch 47,444 to 47,470: 0 points. 8 in 10.
- RAIL SUM: ticks with a point under the drawn face 8 of 63 (47,424 to 47,431), or 12 if 47,432 to 47,435 have any; all before the giver's touch; rough and film the same ticks.
WHAT STOPS: the row's own bar (no wrist step over 60 mm) is the only red there can be, and I forecast none. A reading on the worse side (points under the face from the touch on, or on more than 12 ticks, or deeper than 19 mm) is mailed first by tick. A start ended by its bound alone goes once more at 1.5 times the bound, 132 s (B6933 (4)).
Not named, not offered, not laid; no bar, pin, limit or test of record is changed.
