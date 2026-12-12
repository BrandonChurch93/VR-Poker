# RUN.B7064.2 — the four starts of B7064 (3) on 6f4e741c (scratch), and (4) by file

Written 9:50:26 AM MT, Dec 12. Root free 1793M. Forecast: FORECAST.B7064.1 at 77f0126c, pushed 9:36 AM before the first start (it carries corrections C7 and C8 to RUN.B7056.2).
Checkout 6f4e741c83df2d6e27dd3dccda3d0767a63099f7, tree clean before and after; no file changed, no throwaway copy made.
MEASURED by me from my own prints unless marked STATED. Nothing is called MET.

## Misses, first
- None of the four starts missed its forecast: no red, no line over 60 mm, every line but the time lines letter for letter as the earlier print.
- Mine, said in the forecast and again here (C8): my 9:16 AM mail and RUN.B7056.2 said tests/men.reach-aftertopup.test.ts would read a push cut in over a risen step and might go red. By its own file it reads `drawnOf` and a second man with no reach, and the rise is in `apply` and `cameAt` only. It cannot see the rise. So B7064 (3)'s "the push cut in over a risen step first" was not read by start 1, and by none of the four.
- Reads made before the forecast, to write it, with no forecast of their own: the test's file, reach.ts, and greps of my earlier prints. Kept as readings.

## The four starts, one at a time
| # | file | wall (AM) | seconds | result | lines against the earlier print | root low MB |
|---|---|---|---|---|---|---|
| 1 | tests/men.reach-aftertopup.test.ts | 9:36:39 to 9:36:47 | 4.98 | 2 passed of 2, exit 0 | both MEASURED lines identical to d4656fd4's | 1,779 |
| 2 | tests/men.reach.test.ts | 9:36:52 to 9:42:16 | 322.08 | 10 passed of 10, exit 0 | 188 lines, 0 differ from 8e8ca908's (8:13 AM) | 1,779 |
| 3 | tests/men.rowswhole.test.ts | 9:42:31 to 9:45:08 | 154.21 | 3 passed of 3, exit 0 | 14 lines, 0 differ from 8e8ca908's (8:08 AM) | 1,781 |
| 4 | tests/men.padsin.test.ts (the rail count) | 9:45:16 to 9:49:54 | 275.03 | 2 passed of 2, exit 0 | 196 lines, 0 differ from 8e8ca908's (7:42 AM) | 1,779 |

Root 1,793 MB before and after each. 0 OVER lines in all four prints.
What the lines say:
- Start 1: Vince 234 cases, 179 with a late touch, 0 not home, 0 going back, 0 over the most, longest 57.8 mm; Donnie 189, 181, 0, 0, 0, 51.4 mm.
- Start 2: Vince's longest step through push clips 57.1 mm; Donnie 54.4 and 54.5 mm.
- Start 4: Vince pushes drawn 131; a pad under the rail's drawn face before the first touch 0; at any time of the push clip rough 19 (held 0 of 3), film 41 (held 1 of 3). Its TOP UPS lines read "top ups drawn 0": this count holds no top ups on this line of hashes.
What the four are and are not: they show the rise of 6f4e741c changes no line of these four files on the three nights. They do not read the rise itself; my three probes do (seed 3 and the two of seed 1987).
Prints: /dev/shm/men_builder-b6106/b7056/b7064.aftertopup.txt, b7064.reach.txt, b7064.rowswhole.txt, b7064.railcount.txt (not committed).

## (4) The cause of the 14.3 mm rise, by file (four lines)
1. The rise is `padsShort()` (reach.ts 1084 to 1098): the most any pad point is under the top beneath it plus 1 mm; `topUnder` (reach.ts 829) steps at the felt's edge from the felt's level to the rail's top, 12 mm higher.
2. On the call's night Vince's hand stands about 4 mm further out on the top up's step 1: wrist 666 mm out against 662 (MEASURED, my prints); his print reads -651.7, 820.9, 137.0 against -648.6, 820.0, 132.2 (STATED), and his rest before it already stands 3.5 and 4.4 mm aside.
3. So on that step 70 of 229 pad points stand past the felt's edge against 42 (MEASURED), and a lower point than on the ante's night must clear the rail's top: 14.3 mm against 10.1, with the wrist's own height 0.9 mm more.
4. UNKNOWN by name: which pad point rules (my prints hold no single point), and why his rest stands 4 mm aside on that night. No start was made for it.

## (4) On paper, not granted: the same rise on the way home
What is there now (MEASURED by file): after a push clip's last let go, when the reach's share is 0, `apply` answers null (reach.ts 1235, `if (shares.abs <= 0 && !paced) return null`). The way home is the clip's own pose, as the top up was before 6f4e741c; nothing lifts the pads.
What my own rail count reads there on 8e8ca908 (MEASURED, 7:42 AM print):
- Film, the way home of seed 3's ante (since 28,648, let go 28,716): 8 of 20 ticks with a pad point under the rail's drawn face, deepest 1.6 mm. This agrees with the first table's builder's 8 of 20 and 1.6 mm. Rough: 0 of 20.
- Film, all three nights: 41 of 131 pushes (1 held, 40 plain), 408 of 4,494 ticks, deepest 2.6 mm, at most 3 points on a tick. Rough: 19 of 131, 100 ticks, deepest 0.5 mm, at most 2 points.
- His "12 steps under the table's top, 3.1 mm" is not in my count (mine counts the felt inside the rail: 0 of 20). STATED.
What it would take:
- One branch in `apply` at that line, for Vince: on the clip's steps after its last let go, the same rise as `risenInTopUp` (up to 2 passes of `padsShort`, the arm solved with the hand's turn as posed). About 8 lines in src/scenes/men/reach.ts, my file. No body file, no clip, no head's file, no line in src/faces or src/talk.
- Starts for a scratch trial: type check (6 s), tests/men.wrists60.test.ts once (about 400 s, bound 520 s), tests/men.padsin.test.ts once (about 275 s, bound 360 s). About 680 s, root dip to about 1,779 MB.
Forecast:
- The 8 steps under the rail's drawn face: 0 of 20. The 12 steps under the table's top: 0 of 20. 8 in 10 for both. Ground: the same rise took his film reading of the top up from 118 points and 14 to 0 and 0 (STATED).
- The rise there about 4 mm at most (3.1 mm under the top and 1 mm over it), so far smaller than in the top up.
- The rail count on film: way home pushes with a pad under the drawn face 41 to 0; rough 19 to 0.
- The risk, by name: Vince's longest right wrist step of all three nights, 57.8 mm, lies on a way home (push-a-bet.2 steps 20 to 21, call.2 steps 20 to 21, push-a-bet.1 steps 16 to 17; MEASURED, wrists60 print). A rise that ends between those two steps makes it longer. My forecast: 57.8 to 58.8 mm, under 60 mm 8 in 10. Over 60 mm would be said first and the trial stopped.
- UNKNOWN: the way home's wrist steps one by one (no print of mine holds them); whether a plain push on film is deeper under the table's top than 3.1 mm.

## NOT DONE, by name
A push cut in over a risen step (no start of the four reads it; a probe for it is on paper only: a throwaway copy of tests/men.heldpush.test.ts with a push begun over the top up's step 1, 2 or 3 needs a night that holds such a cut, and none of the three does); film wrist steps in Vince's top up by me (the first table's builder's 55.3 mm is STATED); which pad point rules the 14.3 mm; the way home's rise (paper); the rest of the hand beside the pads and the forearm against the edge in the top up; other nights and seeds; what is seen from a seat. Headset: UNKNOWN by name; the emulator is not a headset.
