# B6490 (4): SECOND TRIAL ON TOP OF d13ae142: THE CHEST'S YAW ASKED AT THE TICK ITSELF ON EVERY TICK: BARS IN WORDS AND FORECAST, BEFORE THE BUILD IS PUSHED OR RUN
sal2, written 2:10 PM MT, Dec 11, 2026. Scratch alone (branch agent/sal2-chest-yaw-at-tick-trial, parent d13ae142), not offered, not laid; the
lines' owners are told by the lead. WAY B is not built. No bar moves. No look is claimed.

## The change in words (src/scenes/sal/built/man.ts alone; serve.ts, src/faces, the puppet, every table file untouched)

With his face in its steps (`man.stepped`, the capture and my rows), right after `faceAt` the look's shoulders' yaw is asked a second time at
the tick itself (`shouldersYawAt(faceWorld, "Sal", faceTick, ...)`, the same `lookAtTick` unstepped). At the yaw on top (d13ae142's line 2355,
and its second lay at 2366) the chest takes the tick's yaw wherever the face's own shoulders' yaw is still the grid's as `faceAt` gave it.
DEFAULTS I TAKE, named: (a) where a hold of the shoulders has changed the face's yaw (the sip's hold, a card on its way, the look's share
under 1, a face handed in) the chest keeps that held yaw as today; (b) with his face smooth (the page) nothing changes: there `faceAt` is
already asked at the tick and man.ts holds the shoulders to his body's last step by the lead's earlier rulings (B2270, B2350); (c) line 2366
is changed with 2355 so the second lay does not undo the first. The head and eyes stay on the grid (src/faces untouched).

## Bars (B1, B3, B4, B5 as pushed in 7d23c086, unchanged; B2 by the lead's new words of B6474 (2))

B1. On the action's first tick on nights 11, 14, 16, 27 the hold's step is 30 mm or less.
B2 (new words). The hold's place after the keys' call equal to its place before within 0.1 mm on every tick of the keys' part, and no reader
of the hold between the move and the put-back (serve.ts:1254 and 1256 ruled no reader of the hold, B6490 (3)). Read here on nights 11, 14,
16, 27; the other eight nights stay UNKNOWN. B2 as pushed for d13ae142 stays NOT MET by its letter.
B3. Nights 21 and 13: every figure of the probe at ages 16, 24, 28, 44, 56 and on the five ticks about the start within 0.1 mm of today's.
B4. No row of mine green today turns red: (i) on 11, 14, 16, 27; (f), (g) and (j) on 14.
B5. The four files of others (men.salholdstands, men.salglassbetween, men.headturn, men.laughbuild): the same passes and fails before and
after (before: 3, 3, 2 and 30 passed on d13ae142).
Beside the bars, read and said: the first tick's step by the same parts as section 53; how many rows of my own file
(tests/scene.sal.keys-part.test.ts of 6a6963ec, run on the short nights by a working-tree copy) turn; the ms a tick if a row of mine reads it.

## Forecast

1. tsc exit 0.
2. First tick on nights 14 and 27: the shoulders' yaw laid on the chest goes 5.31 to 4.70 and 0.73 to 0.21 degrees (the grid's 6.83 to 4.70
   and 2.36 to 0.21 no more); the chest alone carries 6 to 9 mm; the step 8 to 16 mm on both. Nights 11 and 16: 6.8 and 9.0 mm within 0.1 mm.
   B1 MET on all four.
3. B2 by the new words: 28 of 28 ticks, 0.000 mm, the same four lines between: MET on the four nights.
4. B3: at ages 16, 24, 28, 44, 56 (grid ticks, where the tick's yaw is the grid's) every figure within 0.1 mm on nights 21 and 13; on the
   five ticks about the start of night 21 the two off-grid ticks differ by over 0.1 mm if his shoulders are on their way there. I say B3 MET
   on night 13 and least sure on night 21 (NOT MET there would not surprise me).
5. On nights 14 and 27 the hold now moves on the ticks between the grid's: 5 to 9 mm a tick at ages 1, 2, 3 (today 0.0 to 1.6 mm), and the
   steps at ages 4 and 8 change by up to 25 mm either way. On nights 11 and 16 every figure within 0.1 mm of d13ae142's.
6. B4: no row of mine green on d13ae142 turns red; the short nights' passes and fails as on d13ae142 (11, 16, 27: 4 failed, 1 passed; 14: 2
   failed, 3 passed). Row (h) stays red on the four nights; (h)'s largest on nights 14 and 27 within 30 mm of d13ae142's. Least sure: (d) and
   (j) on nights 14 and 27, which count steps; a count may move with the off-grid moves. Rows of mine that turn: 0.
7. B5: men.salholdstands 3 of 3 and men.laughbuild 30 of 30 as before. men.salglassbetween and men.headturn least sure: a row of either
   that reads his chest or head on a tick between the grid's with the face in its steps would turn; I say 3 of 3 and 2 of 2, each at one
   in three to turn. A red there is FORECAST as possible and is reported at the end with the rest, at once only if it is another file.
8. NOT among the four, named now so it is no surprise: tests/scene.sal.body-wholestep reads, by its own header, "left hold and right hold
   move 0 mm on every off-step tick of night.first seed 2 (bar 0.01 mm)". With the chest turned on every tick that row is FORECAST RED if
   run on this trial. It is run last if the clock allows, and said either way.
9. The ms a tick: no row of mine reads it (STATED from my file). One more `lookAtTick` a drawing with the face in its steps: I say under
   0.05 ms a tick more; not measured unless tests/scene.sal.draw-cost (not mine) is run: UNKNOWN until then.
10. Runs: tsc 6 to 12 s; the by-parts read 18 to 60 s a night; the probes 40 to 120 s a night; my rows 30 to 140 s a night; the four files
   142 to 401 s each. Root at each start 1,500 MB or more (B6490 (6): under it, no start), each run's low 1,555 or more; logs under /dev/shm.

At the first red I did not forecast: mail at once and change nothing more.
