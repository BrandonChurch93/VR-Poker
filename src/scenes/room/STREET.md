# The street outside: the schedule, the three rows, the hand-over

The room's events: when a car passes outside, when a horn sounds far off, from when a siren is due, and the rows of the three sounds. The manager's calls M54 and M69; `kit/addenda/014-the-siren-and-the-table.md`. Written by the owner of the room's events and of the table's folder, Dec 2, 2026 (Mountain Time). The numbers are of this branch with join 32's tree (`origin/join/32`, 814db8cf) merged in, unless a line names another tree.

Nobody in the build has heard any of this. Every number below is labelled MEASURED (read from a run named beside it), STATED (decided, with its reason) or UNKNOWN.

## Dec 7, 2026: the street laid on the scratch, and every row that moves with it (the lead's B2342 (3))

Written by the street's builder, Dec 7, 2026, 3:07 AM MT (the first writing said 3:09 AM; the clock read 3:07 AM). Brought up to the tree of 4:50 AM MT in the part "Since the table" at the end of this section; the table and the lines above that part stand as written at 3:07 AM. Everything below this section is of Dec 3 and its numbers are of the tree of that day (join 32); where the two differ, this section is the newer reading. The street is on `agent/room-street-on-next21` at c4161835, which holds the scratch's fa74ecc1. "Before" is fa74ecc1 alone; "now" is c4161835. Each file was read alone (`npx vitest run --project <its project> <file>`), MEASURED unless a word says otherwise.

What changed in the street since Dec 3: it no longer imports the talk. The talk's two calls (`sirenDue`, `sirensOf`) are handed to it (`streetDoor` in `street.ts`) by `makeSystems` in `src/core/systems.ts`. With the import the tree had one ring of 12 files (the sound reads the room's index, the room's index exports the street, the street imported the talk, the talk imports the sound) and 24 of the sound's 78 test files failed. `tests/room.street.joined.test.ts` holds both: a siren due is called in a whole night, and no room file imports the talk or the sound.

The three nights with the street on and with the street's own switch off (`streetOff(world)`), read as `tests/men.rowswhole.test.ts` reads them (key `config.game.orderedRowsWhole` false, last tick, first 16 of the chained sha256 of `world.game` and `world.talk`):

| Seed | Street off (the standing night) | Street on |
| --- | --- | --- |
| 2 | 67,059, e2a102439332e890, 13 hands | 67,079, fd4397abb6f27e6c, 13 hands |
| 3 | 96,413, e29b0a4233f47c91, 18 hands | 96,453, e717324755d08cc6, 18 hands |
| 1987 | 113,921, 17f7f3c7b2c59215, 23 hands | 113,921, bb9ca9c57a656d0f, 23 hands |

With the switch off the three nights are the standing ones to the chain. The gate's count is empty and `engineUntil` is written on 0 ticks, on and off.

### The rows that move

| File, before and now | Row | It holds | It reads now | Owner, and where it stands |
| --- | --- | --- | --- | --- |
| `tests/livesound.played.test.ts`, 16 passed; 13 passed, 3 failed | "the rows it marks as played are the rows the code plays now" | PLAYED.md marks 19 rows | the code plays 22: `street.car_pass`, `street.horn_far`, `street.siren_pass` added | The sound's owner. Written by him in 9f336b9b (STATED by him: 16 passed there) |
| the same | "B206, the plan: ... none has both" | 0 rows in both | 3: the three street rows, played at `street.ts` 221, 225, 212 and in `plan.json` | the same |
| the same | "B234, the file: all 69 entries are RULED ..." | 69 entries | stops on the same 3 rows; 66 entries is the sound's owner's number (STATED) | the same |
| `tests/livesound.listread.test.ts`, 5 passed; 4 passed, 1 failed | "seed 2: the list read ends in tick 71,388 with 1,941 sound rows; silent lengths in tick 67,059 with 1,869 ..." | 71,388 and 1,941; 67,059 and 1,869 | 71,348 and 2,557 (car 400, siren 218, horn 1); 67,079 and 2,431 (car 320, siren 240) | The sound's owner, in 9f336b9b, with one literal of `tests/sound.marknumbers.test.ts` (67059 to 67079, STATED by him) |
| `tests/talk.siren.test.ts`, 13 passed; 11 passed, 2 failed | "a night in which no siren is due is the night as it stands" | 0 sirens in seed 2 | 2 | The talk's builder: 1a502d98 (its three calls pass the street off) and 29e18bc5 (the street-on nights pinned). STATED by him: 14 passed on c4161835 with them |
| the same | "a siren due: two a night (minutes 7 and 14) > the nights are read" | last ticks 66,283 / 96,601 / 113,784 (seeds 2 / 3 / 1987) | 66,283 / 96,312 / 113,921, with 3 / 4 / 4 sirens | the same |
| `tests/men.lookstand.test.ts`, 3 passed; 0 passed, 3 failed | "seed N: every new look starts the stand-in's head from where it is, and no more looks throw the drawn head than the old rule gives" | `PINNED` 28 / 35 / 37 (seeds 2 / 3 / 1987) | 29 / 49 / 33. The bar before the pin (`big <= bigOld`) fails in none | The men's builder. Open |
| `tests/men.rowswhole.test.ts`, 3 passed; 2 passed, 1 failed | "with the key false the three nights are the standing ones, no step waits at the gate and nothing of it is written" | `STANDING`: the "street off" column above | the "street on" column above (the row stops on seed 2's last tick; the six numbers are read by the same loop in a file of my own, not kept) | The men's builder. Open: new standing readings, or `streetOff(world)` and the readings stay |
| `tests/men.headturn.test.ts`, 3 passed; 2 passed, 1 failed | "Vince's and Donnie's built heads turn no further than 0.30 rad in one drawn step ..." | pins (width 0.005): seed 2 Vince 0.2431, seed 2 Donnie 0.2342, seed 1987 Donnie 0.2246 | 0.2356 at tick 25900; 0.2269 at tick 14476; 0.2431 at tick 38564. The bar holds: no turn over 0.30 rad | The faces' owner (B2265). Open |
| `tests/shop.nomoney.test.ts`, 25 passed; 23 passed, 2 failed (read on cea01a8e and on cea01a8e with 9f336b9b merged) | "seed 122, the head still: the quarters pressed on 19831 leaves on 22329 ..." | after the first order, one: by guard, quarters, pressed 41431, left 48693, price 10 | two: by guard, darts, pressed 40831, left 45930, price 20; by short, ball, pressed 41131, left 45930, price 10 | The shop's builder. Open: whether the row's bar holds when both leave on one tick is his to say (B2371 (4)) |
| the same | "seed 9 of the ten nights: the darts leaves on 16096 ... the peanuts leaves on 22428, 975 ticks after the last G1.02 began (21453) ..." | the peanuts' last G1.02 on 21453 | 21458 (970 ticks before); both leaving ticks as held; no line of G1.m02 begun, none coming | The shop's builder. Open |

### Two files that hold no number: the engine's night against the night on paper

`tests/engine.test.ts` (23 passed before; 22 passed, 1 failed now: "plays the night on paper, happening for happening, with the real talk joined") and `tests/engine.keysnight.test.ts` (3 passed before; 1 passed, 2 failed now: "seed 5 to tick 51400 ..." and "seed 3 to tick 93300 ...") compare the engine's night with `runNight` of `src/game/night.ts`, which has no room and so no street. There is no number in them to write anew. MEASURED with a file of my own, not kept:

| Night | Street on | Street off |
| --- | --- | --- |
| seed 5 to tick 51,400 | 756 happenings; first differ at index 446: the engine says D1.164 at tick 32,020 (D1.m15, set off by talk.siren), the paper E4.04 at 31,919 | 755 happenings, the same as the paper |
| seed 3 to tick 93,300 | 1,342; first differ at index 319: D1.164 at 22,361 against E4.04 at 22,333 | 1,339, the same |
| seed 2 to the end | 998 against the paper's 996, last tick 67,079; first differ at index 458: D1.164 at 31,750 against E4.04 at 31,658 | 996, the same, last tick 67,059 |
| seed 3 to the end | 1,387 against 1,383, last tick 96,453; first differ at index 319 | 1,383, the same, last tick 96,413 |

So each of the three rows passes as written if its night calls `streetOff(engine.world)` before the first tick, and fails while the paper has no siren. The two roads are the lead's of Dec 2 (6:35 PM MT) as d6013785 on `origin/agent/core-street` took them, not laid here: the night on paper gets the room's sirens (`paperNight`, due from the start of the hands of `sirenHands`), or the test switches the street off. Which one is the lead's word; the joiner writes it.

### Since the table (Dec 7, 2026, 4:50 AM MT; the branch at 9df0aeec, which holds the scratch's b8784816)

The commits after the table, in order: 8264f2ad (the night on paper gets the room's sirens), 3568e3d3 (the merge of the scratch's b8784816; no conflict), 9df0aeec (the pins). MEASURED on 3568e3d3 with the pins of 9df0aeec in the tree, each file alone, unless a word says otherwise.

| File | Where it stands | Read on the merged tree |
| --- | --- | --- |
| `tests/engine.test.ts`, `tests/engine.keysnight.test.ts` | Mended in 8264f2ad by the lead's B2382 (2), the first road: the paper is `paperNight(seed)` of `src/capture/testing/papernight.ts` (from d6013785), which tells the talk a siren is due on the tick a hand of `sirenHands` starts. One new row holds the second road as a control: with `streetOff` the engine's night is the plain night on paper, seed 2 to the end, 996 happenings, no siren | 24 passed, 0 failed (180.4 s); 3 passed, 0 failed (30.2 s) |
| `tests/talk.siren.test.ts` | The talk's builder's 29e18bc5, in the scratch: the street-on nights pinned (67,079 / 96,453 / 113,921 with the three chains above) | 14 passed, 0 failed (247.5 s) |
| `tests/men.headturn.test.ts` | Pinned in 9df0aeec with the faces' owner's yes (3:15 AM MT): seed 2 Vince 0.2356, seed 2 Donnie 0.2269, seed 1987 Donnie 0.2431. STATED by him: a last pin is due once his 60902dfd and the street are joined | Before the pins the three read 0.2356 / 0.2269 / 0.2431; with them 2 passed, 0 failed, 1 expected failure (146.6 s). Not pins and not touched: seed 3 Donnie reads 0.2271 against 0.2321 (0.0050 off to four places, the width is 0.005; the row passes); seed 3 Vince, the marked reading, 0.2204 at tick 91,608 |
| `tests/men.lookstand.test.ts` | Pinned in 9df0aeec with the men's builder's yes (4:07 AM MT): 29 / 49 / 33. His caution: read again on the join that holds the faces' 60902dfd | 3 passed, 0 failed (83.4 s); by the old rule 29 / 49 / 33 |
| `tests/men.rowswhole.test.ts` | Pinned in 9df0aeec with the men's builder's yes: the "street on" column above | 3 passed, 0 failed (130.2 s) |
| `tests/shop.nomoney.test.ts`, seed 9 | Pinned in 9df0aeec with the shop's builder's yes (3:02 and 3:15 AM MT): line 290, g102 21453 to 21458 | 24 passed, 1 failed (47.3 s) |
| the same, seed 122 | Open, not a pin: the shop's builder restates the row himself (STATED by him) | the 1 that fails |
| `tests/livesound.played.test.ts`, `tests/livesound.listread.test.ts`, one literal of `tests/sound.marknumbers.test.ts` | The sound's owner's 9f336b9b (`origin/agent/pipeline-sound-street-lists`), not in the scratch and not on this branch (the lead's B2315) | Not read on the merged tree |

### The street's sound files on the real page (Dec 7, 2026, 5:25 AM MT)

MEASURED on 84dc281b with two files of my own in `tests/`, run and deleted, not kept. Nothing was played and nobody listened.

- The loader's plan (`loadRank` of `src/sound/loader.ts` over `public/audio/manifest.json`): 871 files in the queue, 599 of them in the button's share. `street.car_pass` stands at places 507 and 508, `street.horn_far` at 509, `street.siren_pass` at 510, all in the button's share, rank 3. `bed.street` stands at place 6, rank 0.
- The real page in the sandbox's headless browser (`?seed=2`, the vite server, `#sit` pressed, seated at 79 s): it asked for `street.car_pass.1.ogg` at 996 s after the page was opened, `street.car_pass.2.ogg` at 999 s, `street.horn_far.ogg` at 1,002 s and `street.siren_pass.ogg` at 1,009 s, each answered with status 200; `bed.street.ogg` came before the button, status 200. 546 audio requests by then, none with a status other than 200. The counts by the minute rose by 16 to 24 files a minute after the seat.
- UNKNOWN: how soon the four files come on a player's machine. In this sandbox they came 16 minutes and more after the page was opened; a street sound due before its file has come is not played (the loader's rule 4, STATED from its head comment, not measured here).

### The earliest tick each of the three rows is first due (the lead's B2485 (3); Dec 7, 2026, 5:31 AM MT)

For the sound's owner, so that he can place the files in the loader's order. MEASURED on 653b3870 with a file of my own in `tests/`, run and deleted, not kept: `carTicks`, `hornTicks` and `sirenHands` of `street.ts`, and the night on paper with the room's sirens (`paperNight(seed)`, the made-up player). 60 ticks a second; tick 0 is the night's first tick. The car and the horn are due by the seed and the tick alone, so their ticks are the same in a player's night as on paper. The siren is due from the start of a hand and starts when the talk lets it, so its ticks are the paper's and move with how fast a player plays.

| Seed | `street.car_pass`, first due | `street.horn_far`, first due | `street.siren_pass`: due from, and started on | Paper night |
| --- | --- | --- | --- | --- |
| 1 | tick 13,424 (223.7 s), take 1 | tick 78,656 (1,310.9 s) | hand 5, from tick 28,982 (483.0 s); started on 29,057 (484.3 s) | last tick 95,906, 17 hands |
| 2 | tick 16,187 (269.8 s), take 0 | tick 69,655 (1,160.9 s), after the night's last tick: no horn in this night | hand 5, from tick 26,482 (441.4 s); started on 31,318 (522.0 s) | last tick 67,078, 13 hands |
| 3 | tick 12,639 (210.7 s), take 0 | tick 84,762 (1,412.7 s) | hand 5, from tick 21,858 (364.3 s); started on 21,929 (365.5 s) | last tick 96,452, 18 hands |
| 1987 | tick 11,520 (192.0 s), take 0 | tick 85,442 (1,424.0 s) | hand 6, from tick 28,327 (472.1 s); started on 38,108 (635.1 s) | last tick 113,920, 23 hands |

- The least any seed can give, by the numbers of `STREET` alone: a first car on tick 7,200 (120 s), a first horn on tick 36,000 (600 s). Over seeds 1 to 500 the least first car read is tick 7,203 (seed 466) and the least first horn tick 36,014 (seed 462).
- The siren has no least tick by the schedule alone: siren 1 is due from the start of hand 5, 6, 7 or 8, and a hand's tick is the game's. On these four paper nights the earliest due is tick 21,858 (seed 3) and the earliest start tick 21,929 (seed 3).
- The take is the row's `take` (0 or 1 for the car, which has two pieces; the horn and the siren have one piece). STATED from `src/sound/player.ts` line 479, not measured: the player takes the piece `take` modulo the pieces it has, so take 0 would be `street.car_pass.1` and take 1 `street.car_pass.2`.
- The second siren of these four nights is due from hand 13 (seeds 1, 2, 3) and hand 15 (seed 1987): from ticks 68,247, 65,639, 64,900 and 74,896; started on 68,318, 66,452, 64,971 and 74,967. No car of these four nights is left out under a siren.
- The paper's last ticks read one less than the engine's for the same nights (67,078 on paper, 67,079 in `tests/men.rowswhole`; 96,452 and 96,453; 113,920 and 113,921). Why is UNKNOWN to me; it was not traced.
- UNKNOWN to me, not read: whether the night's tick 0 on the page falls on the press of Sit down or before it. `src/core/world.ts` (lines 567 and 568) names the screen "page" before Sit down and "seated" in the night.
- Beside these: the page in the sandbox asked for the first of the four files 996 s after it was opened and 917 s after the seat (the part above). The earliest first car of these four nights is due 192.0 s into the night.

### Read and not moved by the street

- The room's 19 files: 112 passed, 2 failed, both in `tests/room.views.test.ts`; the same 2 fail on fa74ecc1.
- The talk's other 20 files: 204 passed, 0 failed.
- Of the sound's 78 files, 24 failed with the ring; 22 of them pass again with the counts of fa74ecc1. The other 54 passed with the ring and were not read again after it was opened.
- The 29 night files: 26 pass (193 rows); the three that fail are in the table. `tests/men.cuts.test.ts`, which Dec 3's table below names, passes today (5 passed).
- Of the engine's 15 files, 13 pass; read with them and passing: `tests/capture.focus`, `tests/copy.seated`.
- The 31 browser files that import the room, each alone on my tip (4 on 0eb070e2, 25 on 8264f2ad, `tests/engine.headset` and `tests/engine.headsetgrade` on c4161835): 153 passed, 2 failed. The two are in `tests/scene.sal.collar.browser.test.ts` ("B1712 (1) ...": 7.3584 against 6; "B1712 (6) ...": 235 against 80) and fail on fa74ecc1 with the same values (6 passed, 2 failed there too).
- The unit group is the back reader's (STATED by him, 3:15 AM MT, on cea01a8e with 9f336b9b merged: 520 files, 4,609 rows, 6 failed, in `tests/engine.test`, `tests/engine.keysnight`, `tests/shop.nomoney` and `tests/table.fansteps`). `tests/table.fansteps` fails without the street too (MEASURED on cea01a8e alone: "largest 7.2 mm at tick 30731"; with the street "largest 5.5 mm at tick 6587"); it is a bar, not a pin, and not the street's.
- Read on the merged tree after the pins, each alone: the sound's other 54 files, 648 passed, 0 failed (648 on c4161835 too); `tests/sim`, `tests/tools.duck`, `tests/tools.mix`, `tests/tools.places`, `tests/tools.radiosampler`, `tests/world.bench`, `tests/world.flag`: 7 files, 56 passed, 0 failed.

## The files

| File | What it holds |
| --- | --- |
| `src/scenes/room/street.ts` | The schedule by the seed alone, every number with how it was read, and `stepStreet`, which writes the rows |
| `src/scenes/room/index.ts` | The room's system calls `stepStreet` after `stepRoom`; exports `street.ts` |
| `tests/room.street.test.ts` | The schedule alone over seeds 1 to 500; the rows of a car and a horn in a room stepped alone |
| `tests/room.street.nights.test.ts` | The whole nights of seeds 2, 3 and 1987 with the room's real schedule: the four rules of 014, section 3.7, the rows, the counts |
| `src/scenes/room/STREET.md` | This file |

`room.ts` is not changed. `src/scenes/table/` is not changed. No file of another owner is changed.

## The schedule (STATED, the room's owner's; M54: "The numbers are the room's owner's, logged")

Everything is a function of the seed (`valueAt` of `src/core/random.ts`): no clock, no `Math.random`, nothing kept between ticks, nothing added to `world.room`.

**The siren is due by the hand. The car and the horn come by the tick.**
Why the hand: the talk's `phase` is counted in hands (`config.game.phases`), and D1.m15 needs the middle of the night. A siren due at a tick would fall in the middle for one speed of play and outside it for another. A siren due from the start of a hand falls in the same phase for a slow and a fast player. Why the tick for the other two: a car and a horn ask nothing of the table, and their `when` is in minutes.

| What | Rule | Read from |
| --- | --- | --- |
| Siren 1 | Due in every night, from the start of a hand drawn evenly from the first half of the middle: hands 5, 6, 7, 8 | The row's `when`: "once or twice a night". D1.m15 needs `phase=middle`. The second half of the middle is left for the wait for a calm table |
| Siren 2 | In half of the seeds. Due from the start of a hand drawn evenly from the first four late hands: 13, 14, 15, 16 | "Once or twice": the kit weighs neither word, so evenly. At least five hands after siren 1. Outside the middle it has the same start and quiet and no exchange (014, section 3.6) |
| Car | One drawn gap of 120 to 300 s after tick 0, then one after each car | The row's `when`: "now and then, every few minutes"; "a few" read as two to five |
| Far horn | One drawn gap of 600 to 1,500 s after tick 0, then one after each horn | The row's `when`: "rarely"; read as far less often than a car |
| Beside a siren | A car or a horn that comes due while a siren's file plays (12 s from its start) is left out. A car already passing goes on | The room's owner's own rule, not the kit's: no car starts under the siren or under the words said after its fall |

A night that ends before a siren's hand has no siren from it. So a night shorter than five hands has none: the schedule has one due, and the night does not reach it. MEASURED on the paper nights of seeds 1 to 300 (the made-up player, `runNight`): 291 reach hand 5, 251 reach hand 8, 200 reach hand 13, 179 reach hand 16.

**The door** (`src/talk/system.ts`, the engine's owner's): on the tick the game's `hand_started` of a due hand is seen, the room calls `sirenDue(world)` once. The talk starts the siren at the first calm table. Each tick the room reads `sirensOf(world)` and writes the row on the tick a siren starts. The door fits as built; no change was asked.

## The rows

Written with `addSound`, as the room's other rows, by both of the room's systems (`system` and `systemAlone`). No level is written: gain 1, rate 1. The list has the three rows in the group `beds`, so the sound system gives them the level it gives a bed.

| Row | Written | Place |
| --- | --- | --- |
| `street.siren_pass` | `play` on the tick the talk starts the siren, key `street.siren_pass`; then a `set` on that key every 6 ticks for the file's 12 s | From `streetPath.from` to `streetPath.to` (15.8 m, 3 m outside the wall, from the seat's left to its right). At the middle of the line 6.0 s in; the manager measured the file's loudest slice at 6.10 s |
| `street.car_pass` | `play` on its tick, key `street.car_pass`, take 0 or 1 by the seed and the tick; then a `set` every 6 ticks for the file's 8 s | The same line, left to right (the row's `sounds_like`) |
| `street.horn_far` | `play` on its tick, no key | `streetAt`, the outside wall's middle. It does not move |

The car's two takes: the list has `takes` 2 and `keep` 1, and both files are shipped. `kit/12-SOUND.md`, section 4: "A `one` row with two takes keeps both ... The game picks between them by seed". The room's `takesOf` reads `keep`, so `street.ts` has its own `piecesOf` for this.

A `set` every 6 ticks (0.1 s) is 119 rows a siren and 79 a car. By arithmetic, between two rows the car moves 0.20 m and the siren 0.13 m. What a step of that size sounds like in the headset is UNKNOWN.

`streetOff(world)` is for tests only: the street does nothing in that world. The game never calls it.

## MEASURED

### The schedule alone, seeds 1 to 500 (`npx vitest run tests/room.street.test.ts`, 9 tests, under 1 s)

- One siren due in 251 nights, two in 249, none in 0, three in 0.
- Siren 1 due from hand 5: 131, hand 6: 118, hand 7: 115, hand 8: 136. Siren 2 from hand 13: 58, hand 14: 55, hand 15: 65, hand 16: 71.
- A car's gap 120.0 to 300.0 s; a horn's gap 600.2 to 1,499.8 s. In the first 30 minutes: 6 to 11 cars and 1 to 2 horns a night.

### The whole nights with the room's real schedule (`npx vitest run tests/room.street.nights.test.ts`, 8 tests, 162 s)

Run on 374b2a4c (162 s) and again with join 32's tree 814db8cf merged in (165 s): the same numbers, to the tick. The siren's span is the shipped list's (0.73 to 10.19 s of 12 s). "Before" is the same night with no span given, in which the talk drops every siren that is due: its chain is the standing one of `tests/talk.siren.test.ts`. The chain is the first 16 of the chained sha256 of `world.game` and `world.talk`.

| | Seed 2 | Seed 3 | Seed 1987 |
| --- | --- | --- | --- |
| Hands | 13 | 18 | 23 |
| Sirens due (from hands) | 2 (5, 13) | 2 (5, 13) | 2 (6, 15) |
| Sirens started | 2 | 2 | 2 |
| Siren 1 started | hand 6 (middle), second 522.0, 80.6 s after it was due | hand 5 (middle), second 365.5, 1.2 s after | hand 8 (middle), second 635.1, 163.0 s after |
| Siren 2 started | hand 13 (late), second 1,107.5, 13.6 s after | hand 13 (late), second 1,082.8, 1.2 s after | hand 15 (late), second 1,249.5, 1.2 s after |
| D1.m15 said | to 1 siren (siren 1) | to 1 (siren 1) | to 1 (siren 1) |
| Its three lines after the siren's start | Donnie 7.20 s, Sal 10.80 s, Vince 12.20 s | the same | the same |
| Starts of level 3 or 4 held back | 0 (longest 0.0 s) | 0 | 0 |
| Lines being said on the tick a siren started | 0 | 0 | 0 |
| Hands with an exchange or story, each exactly one | 7 | 11 | 15 |
| Cars | 4 (4 due, 0 left out) | 8 (8 due) | 8 (8 due) |
| Far horns | 0 | 1 | 1 |
| Street rows of the night's sound log | 545 of 2,415 | 881 of 3,588 | 881 of 4,141 |
| Chain before | e2a102439332e890 | a62cb5907cf039ee | ce02366e72ee7eff |
| Chain now | fd4397abb6f27e6c | 40362208811fb041 | bd7c4194c24e419f |
| Last tick before, now | 67,059, 67,079 | 96,524, 96,875 | 113,921, 113,921 |
| Lines before, now | 385, 387 | 524, 528 | 658, 661 |
| Hands whose lines changed | 2 | 14 | 1 |

All three of these seeds have two sirens due. Among seeds 1 to 500, 251 have one.

No start of level 3 or 4 came due inside a quiet in these three nights, so the hold was not seen at work here. The engine's own hard schedule (`tests/talk.siren.test.ts`) is where it is.

In seed 2, siren 2 starts at tick 66,452 in the night's last hand, and the night ends at tick 67,079: the night ends 10.5 s into the siren's 12 s.

### The lines that changed, by hand (said before, said now)

Printed in full by the test ("THE COUNTS of 014, section 3.7"). In short:

- Seed 2, hand 6: `E4.04 E4.05 E4.06` before; `D1.164 D1.165 D1.166` now (D1.m15 is the hand's one exchange). Hand 12: `D1.99 D1.100` before; `E4.04 E4.05 E4.06` now, and `A6.38` added, `B1.07` now `B1.09`.
- Seed 3, hand 5: `E4.04 E4.05 E4.06` before; `D1.164 D1.165 D1.166` now. Then every hand from 6 to 18 differs: the exchanges that were said move to other hands (E4.m02 from hand 5 to 6; the story D2 from hand 10 to 9; D1.99 from hand 12 to 11; D1.56 from hand 7 to 12), `D1.79 to D1.82` and `D1.124 to D1.127` are no longer said, `D1.149 D1.150` and `D1.154 to D1.159` are, and small lines of blocks A and B change with the draws.
- Seed 1987, hand 8: `D1.164 D1.165 D1.166` added. Nothing else changes.

## The mix with the street's sounds in it (the manager's call M41)

The call: tell the lead at once if, in plain play at the seat, the deepest change the sound guard makes is over 5 dB with these sounds in it, or a hold has no voice in it. MEASURED: nothing is over 5 dB, and no hold has no voice in it.

The trees: "c76017c3" is the branch before the street and before join 32. "814db8cf" is join 32's tree (`origin/join/32`). "With the street" is this branch with 814db8cf merged in (ed4c9fbf); on it the siren starts in plain play, because the sound's `soundingSpanOf` is there.

| Run | Tree | Holds | Held | Deepest change | Limiter: stretches, with no voice, deepest |
| --- | --- | --- | --- | --- | --- |
| Take `review.hand`, seed 27 (2.7 min) | 814db8cf, no street | 15 | 438 ms | -2.210 dB | 11, 0, -2.410 dB |
| | with the street (one car, no siren) | 15 | 438 ms | -2.210 dB | 11, 0, -2.410 dB |
| Night of seed 1987 (31.7 min) | c76017c3, no street | 25 | 984 ms | -2.834 dB | 21, 0, -3.034 dB |
| | with the street (2 sirens, 8 cars, 1 horn) | 25 | 984 ms | -2.833 dB | 21, 0, -3.033 dB |
| Night of seed 2 (18.7 min) | c76017c3, no street | 25 | 763 ms | -2.917 dB | 22, 0, -3.117 dB |
| | with the street (2 sirens, 4 cars) | 24 | 763 ms | -2.800 dB | 21, 0, -3.000 dB |
| Night of seed 3 (27.0 min) | c76017c3, no street | 23 | 675 ms | -2.733 dB | 20, 0, -2.933 dB |
| | with the street (2 sirens, 8 cars, 1 horn) | 21 | 669 ms | -2.722 dB | 18, 0, -2.922 dB |

- The take: the car starts at the take's tick 6,860. No siren falls in it: the take is of an early hand. `sound:takepeak`, with the street and without: true peak -0.82 dB, loudness -20.3 LUFS, "No fault" by the page's limits.
- The nights without the street were run on c76017c3, not on 814db8cf: there was no time for a second 13 minutes. NOT MEASURED: the three nights on 814db8cf with `streetOff`.
- Holds inside a siren's 12 s: 0 in the three nights. Holds from 1 s before to 20 s after a siren's start: 0.
- Holds while a car's file plays: 0 (seed 1987), 2 (seed 2: -1.402 dB with the line A6.27, and the night's deepest, -2.800 dB with A6.34), 1 (seed 3: -0.032 dB with A9.16). Each has a voice in it.
- With the cars and horns and no siren (374b2a4c, before the join): seed 2's deepest was -2.978 dB, 0.061 dB deeper than without; seeds 1987 and 3 did not move in any number.
- The counts of holds move in seeds 2 and 3 with the siren because the lines of those nights change (the table of the nights above). STATED, not proved hold by hold.
- **The three lines of D1.m15 are not played in these renders.** `D1.164`, `D1.165` and `D1.166` are among the render's "ids not on the list" (212, 149 and 182 ids in the three nights; 209, 148 and 172 without the street). So the mix above has the siren and not the three voices after it. Whether files for them exist anywhere is UNKNOWN here; it is not the room's.
- UNKNOWN: how the siren, the car and the horn sound at the seat. Nobody in the build has heard them.

## The siren and D1.m15 on one night (the manager's call M94)

MEASURED on ed4c9fbf, seed 3, hand 5 (`npx tsx out/work/scratch/m94.ts 3`, 0.5 minutes; the scratch file is not in git: it calls `sirenNight(3, [], sirenSpanOfTheList())` and prints its sirens and lines). Ticks at 60 a second.

| What | Start tick | End tick |
| --- | --- | --- |
| The siren due | 21,857 | |
| The siren's `play` row (`street.siren_pass`) | 21,929 | the 12 s file ends at 22,649; the last `set` row is at 22,643 |
| The siren as the talk holds it (`soundEndTick`, the list's sounding end 10.19 s) | 21,929 | 22,540 |
| The siren's quiet | 21,929 | 22,733 |
| `D1.164` Donnie | 22,361 | 22,457 |
| `D1.165` Sal | 22,577 | 22,649 |
| `D1.166` Vince | 22,661 | 22,733 |

- `D1.164` starts 179 ticks (2.98 s) before the talk's end of the siren's sound and 288 ticks (4.8 s) before the file's end. `D1.165` ends on the tick the file ends. `D1.166` starts 12 ticks after it.
- No line of the three is cut (`cutTick` null). The three have no voice file (the lead's finding, M94: said silent with their captions).
- The page's night is not the helper's night tick for tick. MEASURED on the page (capture, `night.first`, seed 3, the made-up player on from tick 0): the siren's `play` row is at tick 22,121, 192 ticks later, and the three lines keep the same distances from it: `D1.164` 22,553 to 22,649, `D1.165` 22,769 to 22,841, `D1.166` 22,853 to 22,925. Why the page is 192 ticks later is UNKNOWN: not looked into.
- The still: `out/work/m94/caption.s3.png` (not in git; sent to the lead), 1280x720, tier rough, the player's eyes, at the page's tick 22,584 with the caption of `D1.164` in the engine's list (`"They're not... are they?"`, from tick 22,553 to 22,649). Command: `node out/work/scratch/caption.mjs 3 22100 out/work/m94/caption.s3.png` (0.3 minutes). It opens the page with `tools/lib/page.mjs`, calls `reset(3, "night.first")`, `setAutoplay(true)`, `setCaptions(true)`, steps to tick 22,100, then tick by tick until a caption of the three is in `world.ui.captions`, 30 ticks more, and `still("eyes")`.

## Outside my files: asked of the lead, not done by me

1. **The sound's owner.** Remove the three entries `street.car_pass`, `street.horn_far`, `street.siren_pass` from `src/sound/plan.json`; run `npm run sound:played` to rewrite `src/sound/PLAYED.md`; mend `tests/livesound.played.test.ts` where it holds "69 entries" and "the three of the street are the room's in Phase 4". Why: the room plays the three today, and the tool says "played today and in the plan; it may be one only".
2. **The engine's owner.** `tests/talk.siren.test.ts` gives its own sirens and holds the standing chains of nights with no siren. With the room's schedule live, its nights get the room's sirens too. Asked: `sirenNight` of `src/capture/testing/sirens.ts` takes a fourth argument `street = true` and calls `streetOff(world)` (exported by `src/scenes/room`) right after `startNight` when it is false; `tests/talk.siren.test.ts` passes false in all its calls. `tests/room.street.nights.test.ts` uses the helper as it is today.

## The tests that fail with the street in, and why

The whole `npx vitest run`, once, alone, on ed4c9fbf (374b2a4c merged with join 32's tree 814db8cf), started 6:07 PM MT: MEASURED 937.8 s by vitest, 15.6 minutes by the clock. 177 test files: 168 pass, 6 fail, 3 skipped. 1,901 tests: 1,854 pass, 9 fail, 38 skipped.

- The 9 failing tests are in the 6 files of the table below. All 9 have the street as their cause: 3 by the plan's three entries, 6 because a siren now starts in a plain night (the room's schedule is live and the sound's `soundingSpanOf` is on this tree), so the night is no longer the standing one.
- The two known on main did not fail here: `tests/sound.notebuy.test.ts` (24 tests pass) and `tests/pipeline-faces.test.ts` (11 pass, 2 skipped).
- Skipped whole: `tests/faces.body.sal.test.ts` (8), `tests/faces.head.test.ts` (8), `tests/look.winding.test.ts` (4). Skipped inside files that pass: `tests/scene.sal.joined.test.ts` 13, `tests/pipeline-faces.test.ts` 2, `tests/scene.sal.played.test.ts` 1, `tests/scene.sal.loading.test.ts` 1, `tests/scene.sal.places.test.ts` 1. None is the room's.
- Before the join (374b2a4c, where no siren started in a plain night): 900.7 s; 166 files, 160 pass, 3 fail, 3 skipped; 1,741 tests, 1,698 pass, 5 fail, 38 skipped. The four files of the engine and of the men passed there.
- MEASURED on 814db8cf alone (join 32's tree, no street; `npx vitest run tests/engine.test.ts tests/engine.keysnight.test.ts tests/men.cuts.test.ts tests/men.rowswhole.test.ts`, 3.4 minutes): 4 files pass, 33 tests pass. So the 6 failures of those four files and of `tests/talk.siren.test.ts` come with the street.

| Test | Fails | Why | Whose mend |
| --- | --- | --- | --- |
| `tests/livesound.played.test.ts` | 3 tests | The three street rows are played today and still stand in `src/sound/plan.json`; `PLAYED.md` is not rewritten | The sound's owner (request 1) |
| `tests/talk.siren.test.ts` | 1 test: "a night in which no siren is due is the night as it stands" | Its nights get the room's sirens (2 where it expects 0) | The engine's owner (request 2) |
| `tests/engine.test.ts` | 1 test: "plays the night on paper, happening for happening, with the real talk joined" (seed 2) | The night on paper has no siren; the engine's night now has the room's two, and its lines differ | The engine's owner: the night on paper gets the same sirens, or the test calls `streetOff(world)` |
| `tests/engine.keysnight.test.ts` | 2 tests: seed 3 to tick 93,300 and seed 5 to tick 51,400 | The same: the night beside the night on paper has sirens the paper has not | The engine's owner, the same mend |
| `tests/men.rowswhole.test.ts` | 1 test: "with the key false the three nights are the standing ones" | It holds the standing last ticks and chains (seed 2: 67,079 where it holds 67,059) | The men's owner: new standing readings, or `streetOff(world)` |
| `tests/men.cuts.test.ts` | 1 test: "no held thing leaves a hand without a move of its own" | Seed 2, in the night as it now is: "Sal's cigar at tick 40048 (puff his cigar cut by call for the cards)". A cut the standing night did not have. Whether it is a fault of the men's cuts or only of this night is UNKNOWN | The men's owner |

## Commands and their minutes

| Command | Minutes |
| --- | --- |
| `npx tsc --noEmit` | under 0.1 |
| `npx vitest run tests/room.street.test.ts` | under 0.1 |
| `npx vitest run tests/room.street.nights.test.ts` | 2.7 (nine whole nights) |
| `npm run -s take -- --preset review.hand --seed 27` | 0.5 |
| `npm run -s sound:nightguard -- --take out/work/takes/review.hand.s27.take.json --page` | 0.6 |
| `npm run -s sound:takepeak -- --take out/work/takes/review.hand.s27.take.json` | 0.3 |
| `npm run -s sound:nightguard -- --seeds 1987,2,3 --page` (the three whole nights) | 12.4 to 12.9 |
| `npx tsx out/work/scratch/m88.ts` (not in the repo: the 300 paper nights against the schedule) | under 0.1 |
| `npx vitest run` (the whole run, alone) | 15.6 (937.8 s) |

`tools/HANDOVER.md` names no command for the three whole nights; the one above is from the head of `src/sound/testing/nightguard.mjs`. The records of the runs are in `out/work/sound/` (git-ignored). The take, the guard and the peak each start a browser of their own and close it themselves.

## The next steps for a fresh owner

1. `git fetch origin`; `git merge --no-ff -m "Merge origin/main into agent/room-table" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" origin/main`; `npx tsc --noEmit`; `npx vitest run tests/room.street.test.ts tests/room.street.nights.test.ts` (17 tests). The branch already holds join 32's tree (814db8cf); the lead said main brings only `kit/` files and his records on top of it.
2. When the two requests above are done by their owners and are on main: run `npx vitest run tests/livesound.played.test.ts tests/talk.siren.test.ts`. Both should pass. If the engine's owner takes another way than `streetOff`, remove `streetOff` from `street.ts` and its one test line.
3. If Brandon or the manager moves a number: every number of the schedule is in `STREET` at the top of `street.ts`, with its reason. `tests/room.street.test.ts` reads the hands' windows from `STREET` and from the config, and holds the gaps `[120, 300]` by value: change that line with the number. Then run the nights test: the chains and the counts above will move, and this file's tables with them.
4. Open, for the lead and the manager to decide (asked, not answered when this was written):
   - **Nights with no siren.** MEASURED over seeds 1 to 300 with the paper nights' hands: no siren in 30 nights, one in 165, two in 105 (the schedule alone has one due in 139 and two in 161). The 30 end before siren 1's hand. 9 of the 300 end before hand 5 and have no middle. With siren 1 always due from hand 5 (`firstInMiddleShare` small enough for one hand) the 30 would be 9. Not changed.
   - **How often a place is written.** A `set` every 6 ticks: 545 to 881 street rows in a night's log of 2,415 to 4,141. `moveEveryTicks` is the one number.
   - **The quiet and the car.** A car that started up to 8 s before a siren goes on under it. In the three nights no car's 8 s touch a siren's 12 s (read from the cars' and sirens' seconds in the test's print), so this was not seen. If it is not wanted, the rule is in `stepStreet`.
5. Not done, and why:
   - The three nights on 814db8cf with the street off (the "before" of the nights is of c76017c3): 13 minutes that were not there.
   - No picture, no listening: nobody in the build can hear.
   - `src/scenes/table/`: nothing was needed there; nothing changed.
