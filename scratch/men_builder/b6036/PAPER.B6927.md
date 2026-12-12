PAPER.B6927: the count on the lift (1), the drawn rail against the lowest pad (2), the rise eased by sum (3)
The men's builder. Clock read 3:35 AM MT, Dec 12 (TZ=America/Boise date). Root read 1796 MB free on /; 1,796 MB before the one start, lowest 1,796.

MISSES FIRST
1. (1): none of the forecast (FORECAST.B6927.1, holds 83b22681, pushed before the start).
2. (2) is read by file and for the LOWEST pad point alone, as asked. The other 241 points of the pads on those ticks are NOT READ against the drawn rail; no probe was started.
3. (2) took a script of my own over the two table files (python, about 1 s each, written to /dev/shm, 0 MB on root, no repo file). I took it as a read by file, not a start, and pushed no forecast for it. Yours to rule if that was wrong.
4. (3) is a sum, not a run: every number of it is UNKNOWN until built and read.
5. Found by (2), beyond what you asked: the pad at 528 mm out on 47,428 to 47,431 is under the rail's drawn face too, on the lift as on way one. Not mended.

(1) THE COUNT ON THE LIFT (MEASURED)
da1d50edcfcd6e448448021fa2a3c285758b46ac, branch scratch/men_builder-b6927-count, parent 6e61bdeb; the two files of fe7fa5a5 and nothing else (not type checked). 3:26:02 AM: 2 passed, 277 s (forecast 271, bound 339). Pushes drawn Vince 131 (3 held, 128 plain), Donnie 177 (3 held, 174 plain). With a pad point under the felt inside the rail before the first touch: 0 of 308 (was 12: held 6 of 6, Vince plain 6 of 128). Ticks under before the touch: Vince 0 of 1,980 (was 52), Donnie 0 of 3,604 (was 28). The other parts 0, tick totals as at 2:54 AM. Rough and film the same. Which of the two forms of the way in drew Vince's six: NOT READ.

(2) THE RAIL AS DRAWN, BY FILE
What is drawn in a browser is public/models/table/table.rough.glb and table.film.glb, mesh table.rail, set at the room's middle with no move (src/scenes/table/draw.ts line 1186; no node of the file is moved). STATED by the files. In a test no file is read and a flat ring 12 mm high stands in (draw.ts line 1211 to 1215), which is what reach.ts's topUnder models.
The rail's top over the felt's height (740.0 mm), by radius, least to most over 180 directions (MEASURED on the files by my read):
  out      rough            film
  517 mm   -0.9 to 0.4      -0.8 to 0.0
  520      2.8 to 3.6       3.2 to 3.5
  524      6.9 to 7.3       7.0 to 7.2
  528      8.2 to 8.8       9.1 to 9.4
  535      10.7 to 11.3     10.7 to 11.3
  545-560  11.0 to 12.0     11.3 to 12.0
  579      8.4 to 9.9       9.1 to 10.5
  590      2.8 to 5.3       3.9 to 6.0
  596      -2.3 to 0.2      -1.9 to 0.7
  600.5    no rail          no rail
So the rail is a rounded pad from 516 to 600 mm out, 12 mm high at its top, with an under face from about 579 mm outward (39 mm under the felt at 579). The table's body ends at 593 mm out, 8 mm under the felt. The tape (to 12.8 mm as filed, lifted 1.0 mm on rough) lies on Vince's side (x -0.59 to -0.34); Donnie sits at x positive, so it is not under his hand.
Against the lowest pad point (MEASURED by my prints of 2:39 and 3:03 AM, seed 2, rough; the same on way one and on the lift for the first eight ticks):
- 47,420 to 47,423: 6.6 mm under the felt's height at 632 mm out. No rail and no table there (the rail ends at 600, the chairs begin at 682). NOT inside the drawn rail: 32 mm beyond its outer edge.
- 47,424 to 47,427: 5.8 mm under the felt's height at 579 mm out. The rail's top there is 8.4 to 9.9 mm over (rough), 9.1 to 10.5 (film), its under face 39 mm under. INSIDE the drawn rail: 14.2 to 15.7 mm under its top on rough, 14.9 to 16.3 mm on film.
- Beyond what you asked, 47,428 to 47,431 at 528 mm out: on way one 4.7 mm under the felt's height, on the lift 0.5 mm over it. The rail's face there is 8.2 to 8.8 mm over (rough), 9.1 to 9.4 (film). Under the rail's drawn face by 12.9 to 13.5 mm (way one) and 7.7 to 8.3 mm rough, 8.6 to 8.9 mm film (the lift). The helper and the lift read the felt's height out to 529 mm, where the drawn rail has already risen 9 mm.
- From 47,432 on the lowest pad is at 476 mm out or less: over the felt, clear of the rail.
What it says: a pad of Donnie's is inside the drawn rail on 8 ticks of this way in (47,424 to 47,431), by about 15 mm and then about 8 mm, on the lift as it stands. The count of 0 of 308 does not see it. What is seen from a seat is UNKNOWN (no drawing read).

(3) THE RISE EASED, BY SUM (not run)
What the sum stands on (MEASURED): raising the wrist raises the lowest pad by the same to 0.1 mm (5.2, 3.9, 2.3, 0.8 mm on the four lifted steps); the steps of the way in read 50.4, 50.5, 50.5, 42.7, 51.6, 51.8, 51.9, 52.0, 52.1, 52.2 mm on the lift.
Two easings, both only raising, on the two steps before the lifted ones:
  step     way one   the lift   A: hold the top   B: carry the lift back
  47,416   58.0      58.0       58.0              58.0
  47,420   99.8      99.8       102.3             105.0
  47,424   98.5      98.5       102.3             103.7
  47,428   97.1      102.3      102.3             102.3
  47,432   95.8      99.7       99.7              99.7
  47,436   94.5      96.8       96.8              96.8
  47,440   93.2      94.0       94.0              94.0
  47,444   91.9      91.9       91.9              91.9   (the touch)
A: three steps level, then a fall of 2.6, 2.9, 2.8, 2.1 mm. B: no rise after the top; a fall of 1.3, 1.4, 2.6, 2.9, 2.8, 2.1 mm.
The lowest pad over the felt's height, by step from 47,420: A: -4.1 (632 mm out), -2.0 (579), then 0.5, 0.5, 0.5, 0.5, 1.3. B: -1.4 (632), -0.6 (579), then 0.5, 0.5, 0.5, 0.5, 1.3.
The longest step: 52.2 mm at 47,444 in both, as on the lift. The step that takes the rise is 47,416 to 47,420: 42.7 mm now; A 45.2 mm, B 47.8 mm; both still the shortest of the way in.
Does a pad then go under the felt: inside 529 mm (the helper's reading) NO, in neither; the easing only raises. Against the drawn rail YES, still: at 579 mm out the pad stays inside it (B: 9.0 to 10.5 mm under its top on rough, 9.7 to 11.1 film; A: 10.4 to 12.5), and at 528 mm out it stays 7.7 to 8.9 mm under the rail's face. The easing mends (a) and not (b).
Which I would take: B. It leaves an even fall, makes the short step nearer its neighbours, and is the smaller rule to say (before the deepest step the lift is the deepest step's own). About 10 lines in reach.ts, since it needs the steps ahead read before the first lifted one. Not built.

ONE SUM MORE, FOR YOUR RULING ON THE WIDER LIFT (not run, the lowest pad alone)
To stand the lowest pad 0.5 mm over the DRAWN rail: 16.8 mm more wrist at 47,424 (to 115.3) and 14.6 mm at 47,428 (to 111.7), then the lift's own 99.7. Carried back onto 47,420 that step would be about 58.0 mm long (57.3 upright): 2 mm from the bar of 60. So a wider lift needs its easing over the rising steps before as well, and is not a small change. By the reach's own flat ring of 12 mm and 1 mm over, the numbers are about 2 mm more.

GUARD: B6927 against my papers: no hash or count differs. One name: B6927 (4)'s "your question on the namer's extra lines and your scratch row" was not in my 3:18 AM mail; the namer's lines are in PAPER.B6914 line 22 as yours to rule. I take (4) as ruled on that.

NOT DONE by name: the other 241 pad points against the drawn rail; the drawn rail against Vince's pads and against the other five held payments; what is seen from a seat; which form of the way in drew Vince's six; any easing built; the wider lift beyond paper; the count on 993a2475 and 0743e0b4; men.wrists60 whole in one start; men.rowswhole on the lift; the film tier of my row; standing way one on 0743e0b4 with the print lines out; the five counts on any way-one commit or the lift.

THE FIVE COUNTS (carried, not read again; not read on any trial hash of mine nor on 993a2475): feff06f0 and 4c45e1e9: 24, 24, 40, 41, 40; fc51f11b: 27, 27, 40, 41, 40; c6abe358 and f0ce806f: 27, 27, 68, 65, 68.

STANDING: the lift (6e61bdeb), its reader (9fa14845) and its count (da1d50ed) are scratch: not named, not offered, not laid. Way one is a scratch trial on both sides (his 6416aa46, my 37c5b713). R2 stays on scratch (e9a41626, 058b0574). 02c9d4bd, 66377daf, fe7fa5a5 scratch prints and count; d4656fd4, c54c2f83, bb594215 scratch trials. Nothing is offered, joined or laid; I call no bar MET. The scratch print lines come out before anything is offered. The easing, the wider lift, way two, R1, L1, the wider line and L-a on paper; R3 put aside. The words of tests/men.test.ts 418 stay, yours to rule. Trial 0c1b8ec2: no more runs. Nothing to the first table's builder since 2:11 AM; nothing to the joiner or Sal's scene's builder; nothing written to his branch. No bar, pin, limit, tick, seed, helper or test of record is changed. T5 and T7 stay NOT MET by name. Headset: UNKNOWN by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read. Vince's lean back after his raise, the drawn look of the ride, and the landing's sound stay NOT READ by name.
