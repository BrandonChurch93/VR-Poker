# WORDS, pushed before any code or run: the one scratch trial that lowers the cost of the walk (the lead's B6137 (3))

Written 3:35 AM Mountain Time, Dec 11, 2026, by men_builder. Disk now: 1889 MB MEASURED (floor 1,800 MB).
Tree: scratch/men_builder-b6106-p1 at 6604b2ff (the P1 trial, closed NOT MET on its bar (d) by the lead's B6137 (1);
no print showed a wrist step over 60 mm, each red came from the cost of the walk). Nothing below is run or written yet.

## What is built (my own files alone)

New branch scratch/men_builder-b6137-cost cut from 6604b2ff. Files: src/scenes/vince/built/man.ts,
src/scenes/donnie/built/man.ts, src/scenes/men/headsum.ts, and one new file src/scenes/men/walkkept.ts. No line of
src/faces/live.ts, src/talk/system.ts, config/showcase.json, Sal's drawer, package.json or any test file.

THE WALK KEPT. On 6604b2ff a drawing of step n walks steps first..n-1 from nothing every time it is drawn
(`pacedTo`, three copies). The trial keeps, per man, what the walk stood at after each walked step (the paced turn
of both readings, `was` and `was1`, and the turns before read so far, `befores`) under a key, and a later walk
with the same key starts at the step after the furthest kept one instead of at the first. The numbers handed on are
the ones the walk made itself the first time: nothing is rounded, eased or guessed. The end step (the step being
drawn) is never kept and never taken from the store.

THE KEY (everything the walked steps read, by my reading of the code; said as reading, not as proof):
- the world: seed; the three men's slices whole (JSON of world.men: src/faces/live.ts reads world.men, world.seed,
  world.talk.speaking and nothing else of the world, MEASURED by reading its 17 uses); world.talk.speaking whole;
  of world.things.list, in its order, every thing whose data carries mvSeat: mvSeat, mvKind, mvSince, mvFirst, mvNth,
  mvOf, mvFx, mvFy, mvFz, mvTx, mvTy, mvTz, each with its type (what reach.ts `onMove` and latestep.ts `onMove` read);
  world.tick where any number of the slices equals it, else -1 (both `onMove` ask `world.tick === s.actionSince`);
- the body's share handed to the faces' reader on this drawing (puff, smile, brow, and the laugh's since, until, open
  when his action is a laugh). It is read at the DRAWING's tick and laid on every walked step (man.ts `faceOf`,
  headsum `body`), and a smile can move the jaw that caps the head's pitch (src/faces/face.ts lines 239-256), so it
  is in the key; where it changes from tick to tick the store misses and the walk is walked as on 6604b2ff;
- the walk's own: the state walked (`st`, JSON), how he came in (`entered`, JSON), the first step, `deep`;
- the man's own: stepped or smooth; which reach is on him (man.ts); in headsum the config by identity and the
  options (stepped; the lines' map by identity).
The store: per built man (man.ts) and per head sum (headsum.ts, one a man for the life of the process), at most 24
keys, the oldest out first, the last 3 kept steps a key.

## What I do not know, said before the build

- UNKNOWN whether my reading of what the walk reads is whole. If the key misses something the walk reads, a kept
  number is handed where a fresh walk would give another. Bar (3) below is the measure of it, on three nights and the
  files read, and on nothing else.
- A config or a table changed in place between two drawings with the same world (a test that edits numbers of one
  object and draws again) is NOT in the key: UNKNOWN whether any test does it; a red row would show it in the files
  read, and the files not read stay NOT READ by name.
- headsum.ts is a reader the game itself calls. With the store it holds memory between calls where on 6604b2ff it
  holds none. That is the lead's to rule on; the trial shows the numbers only. Left out of headsum, the cost of one
  step of the game would stay where the P1 trial put it.
- "A drawing keeps no memory" (the comment at `pacedTo`) is no longer true of the walk's cost; it stays the bar for
  the numbers (bar (3)).

## Bars (mine to word; none is moved after the read)

1. EACH OF THE 16 ROWS ENDS INSIDE ITS OWN CLOCK, no clock raised: tests/men.wrists60 seed 1987 under 600 s; the 15
   second-start rows of tests/men.sipcuts under 30 s each. Read in the files as they stand, whole.
2. THE WRISTS' PRINTS WORD FOR WORD as on 6604b2ff: the MEASURED lines of men.wrists60 (three seeds), the lines of
   men.sipcuts that say "with a wrist step over 60 mm" and "no hand at it", and every printed MEASURED line of
   men.sipcuthome, men.cuts, men.reach, men.reachlook. Compared by diff against the P1 raws; one differing character
   outside a time in seconds is NOT MET.
3. NO DRAWN NUMBER CHANGES. (a) A scratch copy of men.wrists60 (out/work h.copy.py; prints alone, no source changed,
   its own clock 3,600 s, removed after) chains a sha256 over, on every tick of the three nights and for both men,
   the JSON of what drawAt gives (face, now, drawn, breathM, sipOff, breathAct), the two wrists' places as JavaScript
   prints them, and on every 8th tick the game's head sum (headDrawnAt and headDrawnNextAt). The three sums a seed,
   the last tick and the marks every 10,000 ticks are the same on 6604b2ff and on the trial's tip. (b) men.pacestep
   reads as on 6604b2ff: 16 failed | 5 passed, the band's pace 0 over in all seven, starts late 0, each printed
   reading the same. (c) The window print of P1's bar (c) (y.sh): 448 of 448 the same.
4. THE COST OF THE WALK FOR ONE STEP OF THE GAME, before and after, printed and labelled: men.headcost (whole faces
   asked a sum, mean and most; microseconds a sum), men.facereads (calls a drawing), the count of readings a drawing
   (z.sh). The bar: each mean of men.headcost and men.facereads on the trial's tip is under its reading on 6604b2ff.
   Whether a pin of those two files is met is printed beside, row by row, and is not this bar.
5. No row is red outside the rows named red here: men.pacestep's 16 (as on 6604b2ff) and whatever rows of
   men.headcost and men.facereads still stand over their pins (listed with old pin and reading). No pin, mark, tick,
   seed or clock changed; no row skipped; no test file changed.
If a bar is NOT MET I stop, say which and by how much, and build nothing further without the lead's word.

## Order of the runs (one process at a time; disk printed before and after each, lowest sampled each second)

R1 on 6604b2ff, before any code: h.sh, the three nights' sums ("before").
Then the build on the new branch (tsc; commit; push), then on the tip:
R2 h.sh ("after"); R3 men.pacestep; R4 y.sh; R5 z.sh; R6 men.headcost, men.facereads, men.startcost, men.sipcuthome,
men.reachlook; R7 men.wrists60; R8 men.sipcuts; R9 men.cuts; R10 men.reach.
The build may take more than one lay before R2; each lay's change is said in the mail. The tree goes back to
scratch/men_builder-b5978-rows (f0ce806f) after, clean, no tests/zz_ file.

## Forecast (to be marked right or wrong in the mail)

- R1: 1,900 to 2,600 s (men.wrists60 took 1,578 s on 6604b2ff; the sums add JSON and four head sums a man every 8th
  tick). R2: 600 to 1,100 s.
- men.sipcuts second-start rows: 13 to 22 s each (11.5-14.2 s on dbdcbcae; 39.1-45.6 s on 6604b2ff); file 260-420 s.
- men.wrists60: seed 2 110 to 220 s, seed 1987 190 to 330 s, seed 3 160 to 300 s (96, 168, 141 s on dbdcbcae; 372,
  654, 548 s on 6604b2ff, MEASURED from the raws); file 480 to 850 s.
- men.facereads calls a drawing: Vince 8.5 to 13 (7.80 dbdcbcae pin; 27.81 on 6604b2ff); Donnie 17 to 26 (16.14-16.54;
  53.25-53.71). men.headcost faces a sum: 4.6 to 8 (4.53-5.82; 13.92-29.86). Rows of both files may still stand over
  their old pins.
- z.sh mean readings a drawing: Vince rest 9 to 14 (25.38), Donnie rest 18 to 28 (50.75).
- Where the forecast is most likely wrong: how often the body's share changes from tick to tick while a pace is on
  (the store then misses); UNKNOWN until read.
- Disk: raws and TMPDIR in /dev/shm/men_builder-b6106 (made by the runs, mine); lowest forecast 1,860 MB or over
  (1,875 MB lowest in the P1 reads). Under 1,800 MB the run is stopped and mailed at once.

## Standing

47016648 stays the named hash. Nothing is named, offered, laid or moved; the trial is named to no one, on no line.
No clock raised, no row skipped, no pin, mark, tick or seed changed. Headset: UNKNOWN by name; every number here is
the emulator's unit rows in Node.
