PAPER.B6933: the probe of all pad points against the drawn rail (1), and easing B against the wider lift (2)
The men's builder. Clock read 3:54 AM MT, Dec 12 (TZ=America/Boise date). Root read 1796 MB free on /; 1,796 MB before the one start, lowest 1,796. Forecast first: FORECAST.B6933.1 (holds 548b3136), pushed before the start.

MISSES FIRST
1. One miss of the forecast, in the probe's check line: at 545 mm out it counts 2 faces and at 579 mm 4, where I forecast 1 and 2. The heights are as forecast (11.4 / 11.6 mm; 9.1 / 9.7 mm; lowest 39.1 / 39.2 mm under; none at 632 mm). My check places lie on the line z = 0, which I take to be a seam of the mesh where each face is met twice; that cause is NOT READ. It does not touch the count of points (a point is counted by the highest and lowest face, not by how many).
2. No red, no reading on the worse side, no start ended by its bound; B6933 (4) was not used.
3. The probe is not type checked (vitest reads it as it is).
4. (2) is a sum, not a run: UNKNOWN until built and read. It is of ONE payment (Donnie's of seed 2). The other 307 ways in are NOT READ against the drawn rail.
5. My miss of 3:33 AM stands as you ruled it: a script with no forecast. No script was run since.

(1) THE PROBE (MEASURED)
1f97403ffb0a156933108c3616762ef708587520, branch scratch/men_builder-b6933-probe, parent 9fa14845 (the lift's reader; the lift 6e61bdeb under it). tests/men.heldpush.test.ts alone, 73 lines added. Pushed, read back by ls-remote; tree clean.
3:51:21 AM: 1 passed, 71 s (forecast 70, bound 88). Every line of 3:03 AM's print is there unchanged (0 lines differ).
Pad points of Donnie's right hand under the rail's drawn face, of 242, by step (the four ticks of a step read the same):
  step     points out (mm)   over the ring   under the face, rough          film
  47,408   643 to 735        0               0                              0
  47,412   638 to 731        0               0                              0
  47,416   634 to 727        0               0                              0
  47,420   620 to 717        0               0                              0
  47,424   568 to 670        134             77, deepest 15.1 mm (579 out)  77, 15.7 mm
  47,428   520 to 622        203             83, deepest 8.8 mm (533 out)   84, 9.1 mm
  47,432   471 to 575        95              0                              0
  47,436   422 to 528        18              0                              0
  47,440 to 47,470 (the touch 47,444 to the let go 47,468 and after)   0     0                              0
Sum: ticks with a pad point under the drawn face 8 of 63 (47,424 to 47,431), all before the giver's touch, none from it on; rough and film the same ticks.
What it says: on the lift as it stands, a third of the pad's points are inside the drawn rail for two steps (8 ticks, 0.13 s) of this way in, by up to 15.7 mm and then 9.1 mm. 47,420 to 47,423 are clear (the innermost point is 20 mm beyond the rail). 47,432 to 47,439 are clear though points are over the ring. What is seen from a seat is UNKNOWN.

(2) EASING B AGAINST THE WIDER LIFT, BY SUM (not run; this one payment)
The wider lift here is W: on a way in, raise the wrist until every pad point is 0.5 mm over the rail AS DRAWN. By the probe that is 16.2 mm more at 47,424 and 9.6 mm more at 47,428 than the lift has; nothing more from 47,432 on.
The sum's footing: it gives the lift's own steps back to 0.1 mm (42.7, 51.6, 51.8, 51.8, 52.0, 52.1, 52.1 against the 42.7, 51.6, 51.8, 51.9, 52.0, 52.1, 52.2 read).
Wrist over the felt (mm), steps 47,416 to 47,444:
  the lift          58.0  99.8   98.5   102.3  99.7  96.8  94.0  91.9
  B                 58.0  105.0  103.7  102.3  99.7  96.8  94.0  91.9
  W, as it falls    58.0  99.8   114.7  111.9  99.7  96.8  94.0  91.9
  W carried back    58.0  116.0  114.7  111.9  99.7  96.8  94.0  91.9
  W spread          63.0  116.0  114.7  111.9  99.7  96.8  94.0  91.9   (47,412 at 10.0: the three rising steps made even)
                    longest step   against 60   pad in the drawn rail             rises after the top
  the lift          52.2 mm        7.8 under    8 ticks, to 15.7 mm               3.8 mm in one step
  B                 52.2           7.8 under    8 ticks, to 10.5 mm               none
  W, as it falls    53.7           6.3 under    none                              14.9 mm up in one step, 12.2 mm down in one
  W carried back    58.7           1.3 under    none                              none before the fall of 12.2 mm
  W spread          53.7           6.3 under    none                              none before the fall of 12.2 mm
B mends the bump and not the rail. W mends the rail; carried back in B's way it comes within 1.3 mm of the bar on this payment, so I would not build it so: another payment with a deeper pad would go over. W spread over the rising steps keeps 6.3 mm under the bar, but it changes the first steps of the way, which the lift and B leave alone.
A caution on W: reach.ts knows the rail only as a flat ring 12 mm high from 517 to 600 mm (topUnder). W by that ring and its 1 mm over lifts more than the drawing needs (18.8 mm at 47,424, to 117.3) and goes on lifting at 47,432 and 47,436, where points are over the ring but clear of the drawn pad; carried back, its step would be about 61.2 mm, OVER the bar. W by the drawing needs the rail's rounded shape in reach.ts: 8 or so heights by radius taken from the file, a new number of mine to keep true to the file. Yours to rule whether that is wanted.
THE COST TO THE COUNT. I read this as: what each does to the 0 of 308, and what a new reading costs.
- Both only raise the wrist on a way in, so by sum the count stays 0 of 308 under either. 9 in 10 for B, 8 in 10 for W (a larger change of the arm).
- The count cannot see the rail at all: it reads the felt's height inside 529 mm. Under W its 0 would say nothing of what W is for. W needs the count taught the drawn rail (the probe's reader in the count's helper copy, about 40 lines, scratch): one start, about 300 s by guess, UNKNOWN until run.
- Starts for either build, each its own: type check 8 s, my row with the probe 71, men.reach 327, the three nights of men.wrists60 103, 145, 170, the count 277: 1,101 s. W adds the rail count, about 300 s.

WHAT I WOULD DO FIRST, before either build: the rail count on the lift as it stands (the count's two files with the probe's reader, over 6e61bdeb, one start, about 300 s, forecast first). It says how many of the 308 ways in have a pad in the drawn rail and how deep. If it is the six held payments alone, W is a mend of the trial and worth its lines. If plain pushes have it too, it is a matter of the reach on every push, older than this trial, and yours to rule apart from way one. Then, of the two: B now (small, about 10 lines, no new number), W only on your word after that count.

GUARD: B6933 against my papers: one name differs. B6933 says "a pad of Donnie's inside the drawn rail on 8 steps"; my paper 24da7e9d and this probe say 8 TICKS, which are 2 steps. No hash or count differs.

NOT DONE by name: the drawn rail against the other 307 ways in, Vince's among them; the way back over the rail after a let go; what is seen from a seat; the cause of the doubled faces in the check line; which form of the way in drew Vince's six; B or W built; the count on 993a2475 and 0743e0b4; men.wrists60 whole in one start; men.rowswhole on the lift; the film tier of my row (the film RAIL is read, the men are rough); standing way one on 0743e0b4 with the print lines out; the five counts on any way-one commit or the lift.

THE FIVE COUNTS (carried, not read again; not read on any trial hash of mine nor on 993a2475): feff06f0 and 4c45e1e9: 24, 24, 40, 41, 40; fc51f11b: 27, 27, 40, 41, 40; c6abe358 and f0ce806f: 27, 27, 68, 65, 68.

STANDING: the lift (6e61bdeb), its reader (9fa14845), its count (da1d50ed) and the probe (1f97403f) are scratch: not named, not offered, not laid. Way one is a scratch trial on both sides (his 6416aa46, my 37c5b713). R2 stays on scratch (e9a41626, 058b0574). 02c9d4bd, 66377daf, fe7fa5a5 scratch prints and count; d4656fd4, c54c2f83, bb594215 scratch trials. Nothing is offered, joined or laid; I call no bar MET. The scratch print lines come out before anything is offered. B, W, way two, R1, L1, the wider line and L-a on paper; R3 put aside. The words of tests/men.test.ts 418 stay, yours to rule. Trial 0c1b8ec2: no more runs. Nothing to the first table's builder since 2:11 AM; nothing to the joiner or Sal's scene's builder; nothing written to his branch. No bar, pin, limit, tick, seed, helper or test of record is changed. T5 and T7 stay NOT MET by name. Headset: UNKNOWN by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read. Vince's lean back after his raise, the drawn look of the ride, and the landing's sound stay NOT READ by name.
