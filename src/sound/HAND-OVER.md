# HAND-OVER of src/sound (the sound engine's sixth owner, sound_engine_six)

Written Dec 2, 2026, 2:07 PM Mountain Time, by the sandbox's clock (`TZ=America/Boise date`).
I started at 12:28 PM MT from 5c83835c. Nobody in the build can hear: nothing here says how
anything sounds. Every number is marked MEASURED (I ran it and read it), STATED (someone else said
it, or it follows from reading code and was not run) or UNKNOWN. The fifth owner's hand-over is this
file at commit 5c83835c (`git show 5c83835c:src/sound/HAND-OVER.md`, 393 lines): what it says of the
deal's sound (M49), of the plan before B215, of the one sample over -1 dB (B199) and of the 45 ids
still stands and is not written again here. The fourth owner's is at 60658d12, the third's at
0751a6e. README.md holds how each part works. `HANDOVER.md` beside this file is a one-line pointer
to this file; leave it.

## Where the work is

Everything of mine is on `origin/agent/sound-limiter`. None of it is on `main`: only the lead writes
`main`.

| Commit | What |
|---|---|
| 3ddbb9a3 | Merge of `origin/main` 02c76266 (join 30) |
| 29b2f9c6 | Job 1: `DEALT.md` and `dealt/*.json` as the tool wrote them on a worktree of main 02c76266 |
| ef2224a4 | `PLAYED.md` made again on the joined tree (one line: 174 files read, was 173). PUSHED at 12:32 PM MT |
| 781f9afd | B225: the count of files read is on the tool's own line and not in `PLAYED.md`; one test. PUSHED at 12:36 PM MT |
| 7d347328 | B215 in the tool, `testing/played.mjs`: the kit's own table read, `holds` in the kit's row first and the config second, `units` for "the man"; three tests; `plan.json` not yet changed |
| 6636bba4 | `plan.json` proposed again after B215 (66 PROPOSED, 3 UNKNOWN), `PLAYED.md` made again |
| b33f5846 | Merge of `origin/main` 544329da (records only). PUSHED at 12:42 PM MT |
| 508c28db | README: the two rows for `PLAYED.md` and `plan.json` |
| 071a0bd7 | B234, the lead's rulings: `plan.json` (all 69 entries RULED), `testing/played.mjs` (the mark RULED, `ruling`, `lead`, `notRuled`, `willOf`, `planCounts`), `PLAYED.md` made again, two tests, README |
| 9a8e63f4 | Merge of `origin/main` 5e51829b. PUSHED at 1:05 PM MT |
| e5103986 | M57 and M58: the static only in the radio's gap, the beds and the fan's tick trimmed, the numbers in config, the tests. PUSHED at 1:24 PM MT |
| 731f6917 | The lent place in `tests/sound.noplace.test.ts` (the lead's leave of 1:26 PM MT) |
| 5467ae05 | One more test in `tests/livesound.trim.test.ts`: the static's row in the gap carries the radio's place of three numbers |
| 83bcc8b4 | Merge of the buyer's cb79a678 (`sound/sounds.json` and `sound/SOUNDS.md`: the new `when` of `bed.radio_static`) |
| d1b2fbce | `PLAYED.md` made again (one line: that `when`). PUSHED at 1:31 PM MT |
| 0244d2cb | Merge of `origin/main` 090b0b93 (`kit/CLOCK.json` and `kit/PROGRESS.md` only). PUSHED at 1:34 PM MT. THE WHOLE RUN AND THE LAST MEASURES ARE ON THIS COMMIT |
| 4eee0a42 | Merge of `origin/main` 99e57c88 (`kit/CLOCK.json` and `kit/PROGRESS.md` only). MEASURED on it: tsc exit 0; `sound:played -- --check` exit 0; my 20 files, 270 tests passed, 46 s |
| the merge after fafdee6c | Merge of `origin/main` c2bd8de4 (`kit/PROGRESS.md` only); fafdee6c was this file's first push, at 2:07 PM MT, made before that merge (a slip: main had moved in the nine minutes since my merge of 99e57c88) |
| the last one | This file. Read `git log -1 origin/agent/sound-limiter` for its hash |

## What was asked and what stands

### JOB 1, both M49 tables on main after join 30. DONE, PUSHED, SENT.

MEASURED at 12:30 PM MT on a worktree of main 02c76266 with nothing else changed in it. Both runs of
`npm run -s sound:dealtable -- --preset P --seed N --keep` exit 0. The records name the tree
"02c76266 (a merge of 7dcc3ef2 and ada20a52)".

| take | cards | sounds | equal | same piece as the one before: by rest, by the log | starts before the leaving | mark to rest, worst | each value in ms (cards) | piece longer than the flight | tail still running at the next start of the same seat | rule 3 shut-outs | no piece left |
|---|---|---|---|---|---|---|---|---|---|---|---|
| hand.whole, seed 2 | 27 (20 deal, 7 draw) | 27 | yes, one a card | 0, 0 | 0 | 6.0 ms | -3.4 (12), +3.8 (12), +6.0 (3) | 20 | 4 | 16 | 0 |
| review.hand, seed 27 | 27 (20 deal, 7 draw) | 27 | yes, one a card | 0, 0 | 0 | 6.0 ms | -3.4 (11), +3.8 (11), +6.0 (5) | 22 | 3 | 15 | 0 |

- Sounds of no card: 0 and 0. Still in the air at the take's end: 0 and 0. review.hand: before its
  first tick (8252) 29 cards and 29 sounds of earlier hands are in the log and not in the counts.
- Every count equals the fifth owner's trial tree. `npx vitest run tests/livesound.dealhand.test.ts`
  on that tree: 1 test passed, 35 s; there it counts real cards.
- THE DRAW, READ in the code on 02c76266: every card of the draw sounds at its own slot, as the
  deal's cards do. `src/sound/deal.ts:163` sounds each row at `c.at`, the row's own `at`
  (`deal.ts:124`); `deal.ts:111` takes every row with `what: "dealt"` and does not read `draw`. The
  row's `at` is the card's slot in the seat's row for both: `src/scenes/table/cards.ts:231`, in
  `dealCard`, which the draw calls with `draw = true` (`src/scenes/table/index.ts:62`). MEASURED in
  the tables: each of the 14 draw rows of the two takes sounds at its own slot's place.
- The lead took it as measured (12:34 PM MT) and runs the two commands on main before Phase 5's gate.

### B225, the count of files read. DONE, PUSHED.

Join 30 added one `.ts` file under `src/`, `PLAYED.md` printed "Files read: 173", and
tests/livesound.played.test.ts failed 1 of 10 on the merged tree. RULED by the lead (B225): the
count is printed on the tool's own line (and on the line of `--check`) and is not in the file. No
test asserted the count, so no assertion went. One test added (one more file that plays nothing
leaves the file's text as it was). A line number that moves in a file that plays a sound still makes
`PLAYED.md` stale, and should: run `npm run sound:played` on the joined tree.

### JOB 2, B215 in the tool, and the plan proposed again. DONE, PUSHED, SENT.

In `src/sound/testing/played.mjs`:
- (a) `kitTable(text)` reads the table "Part or group | Unit | Method section" of kit/03-METHOD.md:
  each row's first cell, the units in backticks of its second, its line. `kitWordsOf(table)` gives
  `{ unit: [{ words, line, by }] }`; a row that ends in "the same" (line 49, Vince and Donnie) gives
  its units the words of the row above too, with `by` the line that says "the same". `readPlan`
  puts it in `plan.kitWords` and throws if the table is not found.
- (b) `holdsWhere(holds, unit, plan)`: the words may stand in a row of the kit's table for the unit
  first, in config/showcase.json's `what` second; in neither is a fault of the plan. The kit's row is
  read without regard to capitals (a cell's first word has one: "Cards", "Walls"); the config's
  words are read as they are, as before. `planHolds` and `planCell` put the place into the cell:
  `Holds "chairs": the kit's table (kit/03-METHOD.md:51)`.
- (c) an entry may carry `units` (two or more different units of the seven) in place of `unit`, only
  where the row's own thing holds "the man". Its `phase` is one number (a phase the kit states for
  the row, or the phase of every one of its units) or a list `{ unit: phase }` with each unit's own.
  `holds` must stand for every unit named. `unitsOf(e)` gives the units of any entry.
- (d) three tests beside B206's two in tests/livesound.played.test.ts (14 tests in the file then).
  ONE ASSERTION OF B206'S FIRST TEST IS REWRITTEN, told to the lead: it read
  `expect([...seven, "UNKNOWN"]).toContain(e.unit)`; an entry with `units` has no `unit`, so it now
  runs the same check over every unit the entry names, and adds that such an entry has no `unit`,
  two or more units, each one of the seven. Nothing else of the two tests is touched.
- (e) `plan.json`, MEASURED by the tool: 69 entries, 66 PROPOSED and 3 UNKNOWN (the three of the
  street) when I pushed it at 12:42 PM MT; 0 faults. That state is commit 6636bba4. The lead has
  since ruled all 69 (job 3, below).
  No mark was a ruling then. Each entry's line of `why` no longer says where the unit's words stand: the
  tool's cell says that. The plan as a table is the last column of `PLAYED.md`.

### JOB 3, the plan's rulings and the kit's holes.

DONE, PUSHED (071a0bd7 in 9a8e63f4), SENT.

The lead ruled all 69 entries at 12:52 PM MT (B234). In the plan and the tool now:
- Every entry is marked `RULED` and carries `ruling: "B234"`. `MARKS` is RULED, PROPOSED, UNKNOWN.
  A RULED entry is checked as a PROPOSED one was (unit of the seven, phase, `says`, `holds`, `why`)
  and must name a decision (B and a number).
- An entry marked PROPOSED or UNKNOWN is a fault since B234 (`notRuled`): the tool prints it, writes
  nothing and exits 2. The made-up plans of B206's and B215's tests still use PROPOSED and still
  pass: `planFaults` checks an entry's shape whatever its mark, and `notRuled` is added by
  `playedTable` on the real plan and tested on its own.
- The three of the street (`street.car_pass`, `street.horn_far`, `street.siren_pass`): unit `room`,
  phase 4, `says` "the street beyond the wall" (the row's own source), `holds` "walls" (the tool
  finds it in the kit's table, kit/03-METHOD.md:50). MY CHOICE of the two the lead gave: the ruling
  stands in the entry with the decision's number; the tool does not read kit/12-SOUND.md's section 8.
- The other 66: RULED as proposed; no unit and no phase changed. The lead's own words stand word for
  word in a field `lead` of ten entries (the three of the street, `peanut.head`, `cigar.cut`,
  `cigar.light`, `peanut.crunch`, `peanut.bowl`, `beer.crate`, `felt.brush`) and end those rows'
  plan cells in `PLAYED.md`. Among them: `cigar.cut` and `cigar.light` are the LAST of the table's
  things in its owner's order; `peanut.head` is all three men, for a peanut on bare scalp only.
- M49's table is `src/sound/PLAYED.md`, made by `npm run sound:played` (0.4 s). Its cell "the unit
  and phase that will" is now the ruling, for example `room, Phase 4 (RULED B234)`. `willOf(e)`
  makes it; a row with no ruled entry would say UNKNOWN. `planCounts(t)` makes the counts.
- MEASURED by the tool on 9a8e63f4: 88 rows; 19 played today by a line of the code; 69 planned
  (RULED); 0 UNKNOWN; 0 faults. Planned rows by unit as the entries name them: table 47, sal 4,
  room 4, vince 1, donnie 1, hands 1, shop 1, "sal and vince and donnie" 8, "vince and donnie" 2.
  Each unit counted in every row that names it: table 47, sal 12, vince 11, donnie 11, room 4,
  hands 1, shop 1 (10 rows name more than one). By phase: Phase 3: 3; Phase 4: 54; Phase 6: 8;
  Sal 3 with Vince 4 and Donnie 4: 4. Of the 69, 68 have their `holds` words in the kit's table
  and 1 (`felt.brush`, "denim cuffs") in config/showcase.json only.
- TEST ASSERTIONS CHANGED because the ruling changes what is true, each replaced by a tighter one,
  told to the lead: (a) "a row with no play says UNKNOWN" is now "its cell is a ruling: unit or
  units of the seven, a phase, RULED B and a number"; (b) the file's count line now reads "UNKNOWN:
  0. Planned ...: 69."; (c) "each entry's mark is PROPOSED or UNKNOWN" is now "is RULED and names a
  decision", and "its unit is one of the seven or the word UNKNOWN" is now "one of the seven";
  (d) the two lines that used the made-up mark "RULED" as a mark that is not allowed use "DONE".
  Two tests added (B234 on a made-up plan; B234 on the file). The file has 16 tests.
- THE KIT'S HOLES, sent to the lead as one list at 12:43 PM MT; he passes them to the manager and
  the build fills them with nothing: the street (now ruled to the room); what a peanut on hair
  plays (no row); the player's mouth for `peanut.crunch` (no unit names it); which man in the eight
  rows of "the man" that name all three; the case of `beer.crate` and the bowl of `peanut.bowl`
  (the kit's table names neither; ruled to the table); the sleeve of `felt.brush` (ruled to the
  hands). What I looked for and did not find, for the street: "street", "beyond the wall",
  "outside", "car", "horn", "siren" in kit/03-METHOD.md lines 46 to 57, in kit/08-BUILD-ORDER.md
  and in the units' words of config/showcase.json.

### JOB 4, the change at the seat when the voices get their pinned places (B205, M41, B220).

DONE for all five on both trees, SENT (1:06 PM MT). Nothing of it is a change in the repo.

"Plain play at the seat" (B220): the three nights of the guard's table and the two takes of record.
BEFORE is main 02c76266. AFTER is a trial merge, commit b6a4d32a, of 02c76266 with
`origin/agent/core` at 76db676a, which holds the engine's de3358a1 ("B205 (b) and (c)"; checked
with `git merge-base --is-ancestor`). It merged with no conflict, was never pushed, and nothing
under `src/sound` differs in it from 02c76266. All MEASURED:

| run | tree | holds | samples | ms | deepest change dB | limiter stretches, with no voice | holds with no voice | highest sample left / right dB (tick) | rows | started |
|---|---|---|---|---|---|---|---|---|---|---|
| take hand.whole s2 | before | 5 | 84 | 161 | -1.705 | 2, 0 | 0 | -4.653 / 0.905 (3904) | 211 | 143 |
| take hand.whole s2 | after | 4 | 59 | 138 | -1.529 | 2, 0 | 0 | -4.503 / 0.729 (3904) | 211 | 143 |
| take review.hand s27 | before | 19 | 748 | 509 | -2.657 | 14, 0 | 0 | 1.857 / 1.231 (3881) | 364 | 204 |
| take review.hand s27 | after | 15 | 645 | 438 | -2.316 | 11, 0 | 0 | 1.516 / 1.216 (3881) | 364 | 204 |
| night seed 2 | before | 26 | 1043 | 722 | -3.466 | 22, 0 | 0 | 2.666 / 1.674 (38638) | 1860 | 1558 |
| night seed 2 | after | 24 | 938 | 772 | -2.945 | 21, 0 | 0 | 2.145 / 1.373 (38638) | 1860 | 1558 |
| night seed 1987 | before | 29 | 1405 | 971 | -3.396 | 25, 0 | 0 | 2.596 / 1.778 (88233) | 3241 | 2704 |
| night seed 1987 | after | 25 | 1204 | 962 | -2.898 | 21, 0 | 0 | 2.098 / 1.450 (88233) | 3241 | 2704 |
| night seed 3 | before | 29 | 1084 | 881 | -3.278 | 27, 0 | 0 | 2.478 / 1.554 (82569) | 2685 | 2262 |
| night seed 3 | after | 21 | 946 | 678 | -2.749 | 19, 0 | 0 | 1.949 / 1.417 (82569) | 2685 | 2262 |

- Difference of the deepest change (after minus before; plus is less deep): hand.whole +0.176 dB,
  review.hand +0.341 dB, night 2 +0.521 dB, night 1987 +0.498 dB, night 3 +0.529 dB. The manager's
  line (M41) is a move of more than 5 dB or a hold with no voice: neither happened. 108 holds are
  listed before and 89 after; none says "voice: none".
- In all five the guard changes fewer samples in fewer holds after. One number goes the other way:
  night 2's time in holds is 722 ms before and 772 ms after. I did not look for why: UNKNOWN.
- The rows that sound at the deepest hold are the same before and after in all five. hand.whole:
  tick 3903, voice A6.43, one-shot fan.tick, radio bed.radio_static and radio.apero_hour.
  review.hand: tick 3878, voice A6.34, no one-shot, radio.niles_blues. Night 2: tick 38635, voice
  A6.34, no one-shot, radio.niles_blues. Night 1987: tick 88230, voice A6.34, no one-shot,
  radio.niles_blues. Night 3: tick 82566, voice A6.34, one-shot fan.tick, radio.in_your_arms. Each
  with bed.radio_static and the four beds (bed.fan_motor, bed.neon, bed.room_tone, bed.street).
  The deepest hold of a night is 178 to 184 samples in 137.08 ms before and 142 to 146 samples in
  109.71 to 109.73 ms after.
- Ids not on the list (the lines that are not bought yet): 45 in hand.whole, 0 in review.hand, 148,
  209 and 172 in the nights; the same on both trees. No file failed to fetch.
- After the page's guard (the limiter, then the fixed curve; B199's kind), samples over -1 dB,
  before / after: night 2: 6 / 3; night 1987: 6 / 2; night 3: 6 / 4; hand.whole 1 / 1; review.hand
  0 / 1. The highest is -0.999998 dB or lower. The lead's word of B199 stands: change nothing.
- The records are `out/work/sound/nightguard.*.json` in the two worktrees of my machine. They are
  not in the repo and go with the machine. The numbers above are what is kept.
- When the engine's branch lands on main, the "after" column is what main should then measure. A
  fresh owner checks it with the commands in the table of times below.

### M57 and M58, Brandon's notes on the sounds (the lead's mail of 1:09 PM MT; kit/addenda/012, sections 3.3, 3.4 and 5).

DONE, PUSHED (e5103986, then 731f6917 and 5467ae05), SENT.

What is built:

- M57. `bed.radio_static` no longer sounds under a piece of the radio. `stepStatic` in `system.ts`
  writes a `play` row with a fade on the tick the piece's `stop` row is written, and a `stop` row
  one fade before `world.room.radioQueue.nextAt`, so its fade ends on the tick the next piece
  starts. None before the night's first piece, none when no next piece is due (the radio is off),
  none while music that is not the radio's is open (Donnie's tape); a tape that starts in the
  middle of a gap stops the static at once. `TUNING.radioStaticAfterSeconds` is deleted.
  `testing/night.ts` sets `radioQueue.nextAt` in a gap, as the room does. `tape.hiss` is not changed.
- M58. `trimDbOf` and `trimGainOf` in `levels.ts` read config `mix.trimDb` by a sound's id.
  `system.ts` writes a bed's trim into its row's `gain` (six places); `sounding` in `log.ts` does it
  for `fan.tick` and for any id the config names. The neon's level by the lamp is the room's rule
  times the trim: it still rises with the lamp off, by the same step (0.6 to 1), from its new level.
- THE CONFIG KEYS, `config/showcase.json`, block `mix` (the lead gave these for this job only):
  `mix.trimDb` = { "bed.room_tone": -6, "bed.fan_motor": -3, "bed.neon": -3, "bed.street": -3,
  "bed.radio_static": -6, "fan.tick": -3 }; `mix.radioStaticFadeSeconds` = 0.3; `mix.trimNote`
  (words). No number of M57 or M58 is in code.
- THE PAGE AND THE MIXER. Both play a row at its `gain`, follow its fade and its stop
  (`player.ts`, `ramp(gain.gain, row.gain * level, fade)`; `tools/lib/mixer.mjs`, `voicesOf` and
  `changes[].gain`). So `tools/mix.mjs` needed NO change and no file of `tools/` is touched.
  `tests/livesound.trim.test.ts` holds both to the row's number: the real player on the made-up
  graph, and `renderMix` with one row alone (MEASURED in the test: the mixer's output falls by the
  trim inside 0.05 dB; the mixer states a loudness to 0.01).
- A row the room writes itself (`rows: "all"`, only a build with no sound system) holds no trim.
  The game runs the room with `rows: "seen"`, so every such row in the game is the sound system's.
- OUTSIDE MY FOLDER, each by the lead's word: the config keys (1:09 PM); ONE comment in
  `src/scenes/room/room.ts` line 410 (1:19 PM); one place in `tests/sound.noplace.test.ts`
  (1:26 PM, commit 731f6917: the loop keeps the three placed beds; the line that says
  `bed.radio_static` is not a row with no place stays, on its own).
- STATED, not mine: `tools/radiosampler.mjs` writes static rows of its own under the pieces (lines
  39 to 46 and 79 to 82). The lead gave it to the tools' owner.

Every assertion I changed, and why. All for one of two reasons: the static no longer starts with
the music, or a bed's row now holds its trim. No test was deleted and none loosened.

- `tests/livesound.engine.test.ts`, "plays one piece of the radio at a time…": it held one static
  `play` on the first piece's tick. Now: no static `play` while a piece plays; each is on a piece's
  `stop` tick with the config's fade; each static `stop`'s fade ends on a piece's `play` tick.
- `tests/livesound.log.test.ts`, "makes the neon louder…": the `set` gain was 1 and the `play`
  gain 0.6; now each times the neon's trim. "puts each piece in the log once…": the static's rows
  were ["play"] at or before the music; now ["play", "stop"], the `play` on the piece's `stop`
  tick, the `stop`'s fade ending on the next `play`.
- `tests/livesound.radio.test.ts`: "keeps the static on under the music and through every gap"
  became "sounds the static only in every gap…": one `play` and one `stop` for each of four gaps,
  their ticks, the fades, the place, the level (-6 dB).
- `tests/livesound.player.test.ts`: three counts of started beds went from 5 to 4 (and placed
  from 4 to 3), because the static has not started in those short nights. "brings a bed to
  mix.bedsBelowVoiceDb…": `bed.street`, `bed.room_tone` and `bed.neon` are held to the old level
  times the trim. The static's level line and its two filters moved to a new test, "plays the
  static of the radio's gap through the same small speaker, at the beds' level less its trim",
  which runs to the first gap. "plays the radio as one small speaker…" now also holds that nothing
  else is on the radio's speaker while the piece plays.
- `tests/sound.noplace.test.ts` (the buyer's, lent): as above.
- NEW: `tests/livesound.trim.test.ts`, 14 tests: the config's numbers; each bed's row; the fan's
  tick; the neon's rise; the page; the mixer; none while a piece plays; the place; the gap's
  level; the fades; none before the first piece; none while the radio is off (15 s on, past the
  old 10 s); none while the tape plays; the tape in the middle of a gap.

MEASURED, the night of seed 2 run in node (18.66 min, 67179 ticks), rows counted in its sound log,
on main 02c76266 and on e5103986:

| | before (02c76266) | after (e5103986) |
|---|---|---|
| `street.siren_pass`, `street.car_pass`, `street.horn_far` `play` rows | 0, 0, 0 | 0, 0, 0 |
| `neon.flicker` `play` rows | 3 (ticks 5347, 25778, 48026) | the same 3 |
| `bed.radio_static` | 1 `play` at tick 0, gain 1, never stopped | 5 `play`, 5 `stop`: one pair for each of the 5 gaps, gain 0.501187, fades 18 ticks |
| `bed.room_tone` / `bed.fan_motor` / `bed.neon` / `bed.street` gain at tick 0 | 1 / 1 / 0.6 / 1 | 0.501187 / 0.707946 / 0.424768 / 0.707946 |
| `fan.tick`, 839 rows, mean gain | -11.747 dB | -14.747 dB |
| rows in the log | 1860 | 1869 |

The three street sounds are 0 because no line of the code plays them (planned: unit `room`,
phase 4, B234). Each static `play` is on the tick of a piece's `stop` (14961, 26331, 36658, 45985,
57258); each static `stop` plus 18 is the next piece's `play` (15159, 26530, 36775, 46086, 57421).

MEASURED, the page's guard (M41), before (02c76266, 12:35 and 12:50 PM MT) and after (e5103986):

| | holds | deepest change (the count, M37) | the limiter's deepest | holds or stretches with no voice |
|---|---|---|---|---|
| take hand.whole seed 2, before | 5 (161 ms) | -1.705 dB | -1.905 dB | 0 |
| take hand.whole seed 2, after | 5 (161 ms) | -1.655 dB | -1.855 dB | 0 |
| take review.hand seed 27, before | 19 (748 samples, 509 ms) | -2.657 dB | -2.857 dB | 0 (14 stretches) |
| take review.hand seed 27, after | 19 (738 samples, 503 ms) | -2.540 dB | -2.740 dB | 0 (14 stretches) |
| night seed 2, before | 26 (1043 samples, 722 ms) | -3.466 dB | -3.666 dB | 0 (22 stretches) |
| night seed 2, after | 26 (1034 samples, 726 ms) | -3.416 dB | -3.616 dB | 0 (22 stretches) |
| night seed 1987, before | 29 (1405 samples, 971 ms) | -3.396 dB | -3.596 dB | 0 (25 stretches) |
| night seed 1987, after (run on 0244d2cb) | 30 (1400 samples, 967 ms) | -3.363 dB | -3.563 dB | 0 (25 stretches) |
| night seed 3, before | 29 (1084 samples, 881 ms) | -3.278 dB | -3.478 dB | 0 (27 stretches) |
| night seed 3, after (run on 0244d2cb) | 29 (1070 samples, 810 ms) | -3.252 dB | -3.452 dB | 0 (26 stretches) |

hand.whole has 84 samples held before and 85 after, in 2 limiter stretches both times. No alarm
(M41): the largest move of a deepest change is 0.117 dB (the review hand), and no hold and no
limiter stretch has no voice in any of the ten records. 0244d2cb differs from e5103986 in no code
(two tests, the buyer's words, `PLAYED.md`, two files of `kit/`).

Samples over -1 dB after the page's guard (B199): seed 2 has 6 before and 6 after; seed 1987 has 6
and 6; seed 3 has 6 before and 9 after, the highest -0.999999 dB both times. The fifth owner
wrote "at most 6 in a night"; it is 9 now. The lead's word on B199 is to change nothing.

THE PAGE'S OWN LOUDNESS for the take review.hand, seed 27, the page's guard on, the page's own
graph (`npm run -s sound:takepeak -- --take out/work/takes/review.hand.s27.take.json`), MEASURED,
integrated and gated (BS.1770), 161 s: -21.1 LUFS (-21.076) on main 02c76266; -20.2 LUFS (-20.237)
with M57 and M58. It rose by 0.84 LU though the beds went down. Why is UNKNOWN. One reading, not
tested: the measure leaves out blocks more than 10 LU under the mean, and with lower beds more
blocks with no voice fall out. The same tool reads a true peak of -0.87 dB before and -0.86 dB
after, against `mix.truePeakMaxDb` -1 dB: OVER by 0.13 and 0.14 dB, and it exits 1 on both trees.
The highest sample is -1.00 dB on both. M57 and M58 neither made that nor mended it.

The command for the counts is not in the repo (a one-off of mine): it runs `startNight({ preset:
"night.first", seed: 2, mode: "capture", autoplay: true })` of `src/capture/worldtake.ts` to the
game's end plus 120 ticks, as `nightOf` in `testing/nightguard.mjs` does, and counts
`world.sound.events` by id and action. 12 s.

### JOIN 31's TREE, measured for the lead (its mail of 1:53 PM MT). Nothing pushed.

The lead pushed the trial of join 31 as `scratch/join31`, commit 8f7401b2 (STATED by the lead: main
5786a043 with my 0244d2cb, pipeline-sound 33945eee, core d3e26ce0, tools-m36 422741a2). I measured
it in a worktree of its own (`git worktree add --detach wt-j31 origin/scratch/join31`, `npm ci`).
MEASURED there: nothing under `src/sound/`, `tests/livesound*`, `tests/sound.noplace.test.ts` or
`config/` differs from my 0244d2cb (`git diff --stat`, empty); `npx vitest run tests/livesound
tests/sound.noplace.test.ts` 20 files, 270 tests passed (57 s, beside a take), so NO TEST OF MINE
HOLDS A NUMBER THAT THE MERGE MOVES; `npm run -s sound:played -- --check` exit 0 (88 rows, 19
played today, 69 planned, 0 UNKNOWN; 190 files read, where my branch reads 174).

M41 on it, beside main 02c76266 and my own branch. All MEASURED, the page's guard on:

| run | tree | holds | samples | ms | deepest change dB | limiter stretches, with no voice | holds with no voice | rows | started |
|---|---|---|---|---|---|---|---|---|---|
| take review.hand seed 27 | main 02c76266 | 19 | 748 | 509 | -2.657 | 14, 0 | 0 | 364 | 204 |
| take review.hand seed 27 | my branch (M57, M58) | 19 | 738 | 503 | -2.540 | 14, 0 | 0 | 365 | 204 |
| take review.hand seed 27 | join 31, 8f7401b2 | 15 | 632 | 438 | -2.210 | 11, 0 | 0 | 365 | 204 |
| night seed 2 | main 02c76266 | 26 | 1043 | 722 | -3.466 | 22, 0 | 0 | 1860 | 1558 |
| night seed 2 | my branch (M57, M58) | 26 | 1034 | 726 | -3.416 | 22, 0 | 0 | 1869 | 1562 |
| night seed 2 | join 31, 8f7401b2 | 25 | 921 | 763 | -2.917 | 22, 0 | 0 | 1869 | 1562 |
| night seed 3 | main 02c76266 | 29 | 1084 | 881 | -3.278 | 27, 0 | 0 | 2685 | 2262 |
| night seed 3 | my branch (M57, M58) | 29 | 1070 | 810 | -3.252 | 26, 0 | 0 | 2700 | 2269 |
| night seed 3 | join 31, 8f7401b2 | 23 | 938 | 675 | -2.733 | 20, 0 | 0 | 2700 | 2269 |
| night seed 1987 | main 02c76266 | 29 | 1405 | 971 | -3.396 | 25, 0 | 0 | 3241 | 2704 |
| night seed 1987 | my branch (M57, M58) | 30 | 1400 | 967 | -3.363 | 25, 0 | 0 | 3258 | 2712 |
| night seed 1987 | join 31, 8f7401b2 | 25 | 1196 | 984 | -2.834 | 21, 0 | 0 | 3258 | 2712 |

Alarm (a deepest change more than 5 dB from main, or a hold or a stretch with no voice): none in the rows that are read.
Samples over -1 dB after the page's guard on join 31 (B199): take review.hand seed 27 2 (highest -0.999999 dB); night seed 2 2 (highest -1.000000 dB); night seed 3 0 (highest -1.000001 dB); night seed 1987 5 (highest -0.999999 dB).

The page's own loudness for the review hand on the three trees (`sound:takepeak`, the page's guard
on, integrated and gated): main -21.076 LUFS, true peak -0.871 dB; my branch
-20.237 LUFS, true peak -0.856 dB; join 31 -20.263 LUFS, true peak
-0.815 dB. `mix.truePeakMaxDb` is -1 dB: all three are OVER, and the tool exits 1 on all three.

WHAT IN CORE d3e26ce0 MOVES A SOUND'S PLACE OR LEVEL AGAINST MAIN, by my reading of the two commits
(STATED; the numbers above are the measure):

- de3358a1 (`src/core/systems.ts`, `src/scenes/sal/puppet/rest.ts`): `makeSystems` now calls
  `setPlaces(soundPlaces(config))` once before a night, in every mode. On main nothing calls
  `setPlaces`, so a line's row takes its place from `mouth()` in `src/sound/places.ts`: a stand-in
  number from the config's seat and `STAND_IN_MOUTH` in `tuning.ts`. After it, a row whose source
  is `Sal.mouth` holds the built Sal's pinned mouth (`src/scenes/sal/built/places.json`), and
  `Vince.mouth` and `Donnie.mouth` hold the stand-in's mouth at rest (`mouthsAtRest`). So the `at`
  of every line's row can move, and with it the line's level by distance and its side at the
  seat. No row of a bed, a card, a chip or the radio is moved by it. Job 4's table (above) is
  that change alone, measured before and after.
- a1b0d97f (`src/scenes/sal/puppet/system.ts`): one line, `s.actionUntil`: an action Sal picks
  himself lasts the seconds of the performance drawn for it. No file of `src/sound/` reads the
  puppet (`rg "puppet|actionUntil" src/sound/*.ts` prints nothing), so it moves no place and no
  level by itself. MEASURED on the review hand: 365 rows and 204 started on join 31 and on my
  branch alike.

### M52 and M60, the manager's of 1:26 PM MT. NOT STARTED, by the lead's word. Steps and minutes by my reading of the code.

Nothing of this is built. The minutes are my guess from reading; none is measured. M54 (the three
street rows) is the room's.

M52 has three parts and a naming. My guess for all of it: about 2.5 to 3 hours for a fresh owner.
That is more than the manager's "about an hour", so the lead hears it before it is built (said in
my mail of 1:54 PM MT and in the hand-over mail).

What I read, MEASURED today on `public/audio/manifest.json` of 0244d2cb with a one-off count: 98
rows hold several pieces; every piece of them carries `peakDb`; in 73 of the 98 the order by
`peakDb` is not the order they were cut. So 73 rows can draw another piece once the list's order is
used. `cards.deal` is one of them: by `peakDb` its pieces run 0, 3, 4, 2, 1 (as piece numbers from
0), where today they run 0, 1, 2, 3, 4. `useBook` is called by `tests/livesound.ranking.test.ts`
and by nothing else (`rg useBook src tools tests`).

- PART 1, FIRST: a rule for the mark of `cards.deal.1` that reads the same in both sets. Today
  `TUNING.dealMarkSeconds[0]` is 0.4938 s (the opus file's loudest sample; 30 ticks at 60 Hz). The
  manager reads 0.4831 s on the mp3 (29.0 ticks). Steps: (a) read `tests/livesound.deal.test.ts`,
  the test that measures both sets (it needs ffmpeg); (b) choose the rule and write it at the head
  of `deal.ts`. Two rules that keep to the kit, for the lead to pick: the mark is measured on the
  cut itself (`audio/sfx/cuts/cards.deal.piece<N>.wav`, in the repo; 307 cuts are), and each set's
  own loudest sample must lie within one tick of it; or the mark is the middle of the loudest 20 ms
  window, measured on each set, and the two must round to the same tick. (c) change the five
  numbers in `tuning.ts` only if the rule gives other numbers; (d) the test holds the rule for all
  five pieces in both sets. About 35 minutes. Whether either rule gives one tick for both sets of
  piece 1 is UNKNOWN until it is run.
- PART 2: the draw goes by the list's `peakDb`, on the page and in the takes alike. Do NOT call
  `useBook` when the page has fetched its list: the fetch ends at a time no seed knows, so the
  piece drawn before and after it would differ and a night's log would no longer be the same in
  every mode. The way that keeps the log fixed: a small file in `src/sound/` (say `ranked.json`: id
  and order) written by a tool from the manifest's `peakDb`, as `PLAYED.md` is written (`npm run
  sound:ranked`, `-- --check`; one line in `package.json`), read by `plannedBook` in `book.ts`. A
  row with no shipped file keeps the cut order, as `bookFromManifest` does today. Tests: for every
  row of several pieces the page's order (`rankedOf`) equals the order by `peakDb` in the shipped
  list; the file is what the tool writes now; the order is by `peakDb` and never by `lufs` (the
  ranking test already holds that for `bookFromManifest`). Then: `dealMarkSeconds` is by piece
  number, so the marks stand; `DEALT.md` and `dealt/*.json` are made again (`sound:dealtable`, two
  commands, 34 s and 4 s); every test that names a piece number is read (15 files of
  `tests/livesound*` hold the word `take`; how many fail is UNKNOWN). About 60 to 75 minutes.
- PART 3: a dealt card's force follows the length of its flight. In `planCard` (`deal.ts`) the
  flight is `restTick - leaveTick`. Today every card is drawn and played at `TUNING.plainForce`
  (0.5), lines 121, 127 and 163. Steps: a map from the flight's ticks to a force (the shortest
  flight a little under 0.5, the longest a little over; the manager calls it a starting map); the
  numbers belong in config, which is not mine: ask the lead for the keys, as for M58; the force
  goes into `poolOfForce`, `pieceOfForce` and `sounding`; the map's ends are logged in `DEALT.md`
  by the tool; the seeded spread (`TUNING.levelSpreadDb`) stays as it is. The shortest and longest
  flights of seeds 2 and 27 are in `dealt/*.json` (read them first). Tests: force by flight at both
  ends and the middle; the mark still meets the rest. About 45 minutes.
- THE NAMING the manager asks for with the join, about 25 minutes: the count of rows whose draw
  changes (a night of seed 2 before and after, counted in the log by id and piece; my one-off count
  script is described at the end of the M57 section); the pieces of `cards.deal` across forces with
  their marks against the flights for seeds 2 and 27 (the two `sound:dealtable` commands); the
  largest distance of a mark from its card's rest (the same tables); the kept takes whose hashes
  move (the takes are the tools' owner's: ask it for the command; UNKNOWN to me).
- M41 goes with it: the two takes and three nights before and after (about 16 minutes of machine).

M60, a peanut on a head with hair plays `peanut.leather` at the head's place, 6 dB under the row's
level (a starting number). About 45 minutes for the sound engine's part.

What I read: no line of `src/` plays `peanut.head` or `peanut.leather` today (both are in
`plan.json`, RULED by B234: the head for sal 3, vince 4, donnie 4; the jacket for vince and donnie,
phase 4). `places.ts` knows `<man>.mouth` and the player's `head`; it has no place for a man's
head. Whether a head has hair is in no field of the world that I found (`rg -i hair
src/core/world.ts` prints nothing): STATED by the plan's words, it turns on the shop's tonic and
clippers, which are not built.

- Steps: (1) the number -6 goes into config (`mix`, a key such as `peanutOnHairDb`): not mine, ask
  the lead. (2) One small function in `src/sound/` that the unit which sees the hit calls, with
  the man, the point of the hit and whether that head has hair: bare, it adds a `peanut.head` row;
  with hair, a `peanut.leather` row at that point, its piece drawn by `peanut.leather`'s own stream
  (so "drawn as that row's pieces are drawn"), its gain the row's level less 6 dB. `sounding`
  needs one new field for "this many dB under" (it clamps at 1 today; nothing else changes). (3)
  Tests: the id, the place, the piece's stream, the gain against a plain `peanut.leather` row of
  the same force (6 dB inside the log's six places), the same log in every mode. (4) `plan.json`:
  the words of the `peanut.head` entry say a peanut on hair has no row; they change to M60 with a
  new ruling number from the lead, and the tool is run (`npm run sound:played`). (5) README, one
  row. The caller (who throws, who is hit, hair or bare) is the unit's owner's, phases 3 and 4.
- The manager also asks (M60's mail, point 11): when a take first shows a peanut on a bare head,
  name it to the manager with the piece drawn. Nothing to build for that.

### JOB 5, this file and the whole run.

DONE. The whole run, alone on the machine, on 0244d2cb (after it came only a merge of main
that moved two files of `kit/`, and this file; no code): `npx vitest run` exit 0 in 553 s. MEASURED: 141 files passed, 3 skipped (144); 1562 tests
passed, 22 skipped (1584). The 22 skipped are tests of built files that are not on this machine:
`tests/faces.body.sal.test.ts` 8, `tests/faces.head.test.ts` 8, `tests/look.winding.test.ts` 4,
`tests/pipeline-faces.test.ts` 2. `tests/engine.headset.test.ts` passed (it timed out once for
another owner, B217). An earlier whole run on 9a8e63f4 (before M57 and M58): exit 0 in 571 s, 140
files passed, 3 skipped; 1547 tests passed, 22 skipped.

## Requests in other folders, and what I touched there

No request is open. Outside `src/sound/` and `tests/livesound*.test.ts` I changed four things, each
by the lead's word: the keys `mix.trimDb`, `mix.radioStaticFadeSeconds` and `mix.trimNote` in
`config/showcase.json` (1:09 PM MT); ONE comment in `src/scenes/room/room.ts`, line 410 (1:19 PM
MT; no code); one place in `tests/sound.noplace.test.ts` (1:26 PM MT); and the merge of the buyer's
cb79a678, which brought `sound/sounds.json` and `sound/SOUNDS.md` as the buyer wrote them (I did
not edit either). No line of `package.json`, nothing in `tools/`.

For others, not requests of mine:

- The tools' owner has `tools/radiosampler.mjs` (lines 39 to 46 and 79 to 82): it writes static
  rows of its own under the pieces. STATED by my reading; the lead gave it to that owner.
- If M52's part 3 or M60 is built, their numbers want config keys: ask the lead first.

I made no paid call and used no credential. `git status --short references/approved` printed
nothing before every commit.

## How to work here

Every command I ran, with its time (MEASURED on this machine: 4 cores, 7 GB of memory):

| Command | Time |
|---|---|
| clone and check out the branch | under 1 min |
| `npm ci` | 6 s to about 1 min |
| `npx tsc --noEmit` | 2 to 20 s, exit 0 every time |
| `npx vitest run tests/livesound` | 42 to 49 s (19 files, 249 tests now; 18 files and 228 tests when I started) |
| `npx vitest run tests/livesound tests/sound.noplace.test.ts` | 43 s (20 files, 270 tests, on 0244d2cb) |
| `npx vitest run tests/livesound tests/sound.noplace.test.ts tests/tools.mix tests/tools.media` | 60 s (22 files, 305 tests, on d1b2fbce) |
| `npx vitest run tests/livesound.played.test.ts` | 1 s (16 tests) |
| `npx vitest run tests/livesound.dealhand.test.ts` (on main's tree) | 35 s |
| `npx vitest run` (whole, alone) | 553 s on 0244d2cb, exit 0: 141 files passed, 3 skipped (144); 1562 tests passed, 22 skipped (1584). 571 s on 9a8e63f4: 140 passed, 3 skipped (143); 1547 passed, 22 skipped (1569) |
| `npm run sound:played` and `-- --check` | 0.4 s |
| `npm run -s sound:dealtable -- --preset hand.whole --seed 2 --keep` | 33.5 s |
| `npm run -s sound:dealtable -- --preset review.hand --seed 27 --keep` | 4.2 s |
| `npm run -s take -- --preset hand.whole --seed 2` | 36 to 41 s |
| `npm run -s take -- --preset review.hand --seed 27` | 26 to 28 s |
| `npm run -s sound:nightguard -- --take out/work/takes/<name>.take.json --page` | 26 to 43 s |
| `npm run -s sound:takepeak -- --take out/work/takes/review.hand.s27.take.json` (the page's loudness and true peak; exits 1 today, see M57) | 18 to 20 s |
| the one-off count of a night's rows in node (not in the repo; end of the M57 section) | 12 s |
| `npm run -s sound:nightguard -- --seeds 2 --page` (18.7 min of play) | 3.1 to 3.4 min (185 to 205 s) |
| `npm run -s sound:nightguard -- --seeds 1987 --page` (31.7 min of play) | 4.9 to 5.9 min (291 to 355 s) |
| `npm run -s sound:nightguard -- --seeds 3 --page` (26.8 min of play) | 4.2 to 4.8 min (252 to 287 s) |

- Before every push: `git fetch origin`; `git merge --no-ff -m "<what>" -m "Co-authored-by:
  Perplexity <noreply@perplexity.ai>" origin/main` as a command of its own (never rebase, never
  force); `npm run -s sound:played -- --check` (a join can move a line that plays a sound);
  `npx tsc --noEmit`; `npx vitest run tests/livesound`; `git status --short references/approved`
  prints nothing; read `git log -1`; then the push. Add files by path, never `git add -A`.
- A measure on another commit: `git worktree add --detach <dir> <commit>`, `npm ci` there (6 s
  with a warm cache), and run the commands there. A trial merge is made the same way and never
  pushed: in such a worktree `git merge --no-ff` with both messages `origin/agent/core`. Today it
  merged with no conflict. Remove a worktree with `git worktree remove --force <dir>`.
- One night at a time on a machine of this size: a night's render is one whole take in the browser.
  Start a long job with `(set -m; cmd >log 2>&1 &)`.
- Never call `Math.max(...array)` on a whole render: it overflows the stack. Loop.
- Close only a browser you started, by its handle or its process number (B130). The tools here
  close their own.
- Every commit message ends once with `Co-authored-by: Perplexity <noreply@perplexity.ai>`.

## The next steps for a fresh owner, in order

1. `git fetch origin`, check out `agent/sound-limiter`, `npm ci`, and merge `origin/main` with both
   messages. Then `npm run -s sound:played -- --check`: if a join moved a line that plays a sound,
   or the buyer changed a row's words, it says so; run `npm run sound:played`, read the diff,
   commit.
2. JOIN 31 carries M57 and M58 and the core's d3e26ce0 to the page (STATED by the lead and the
   manager). Its trial tree is measured in the section "JOIN 31's TREE" above. When join 31 is on
   main, run the same on main: the take `review.hand` seed 27 (`take`, then `sound:nightguard --
   --take ... --page`, then `sound:takepeak`) and the nights of seeds 2, 3 and 1987, and compare
   with the join-31 rows (all four are read). Tell the lead at once
   if a deepest change is more than 5 dB from main 02c76266 or a hold has no voice (M41).
3. TWO THINGS MEASURED TODAY THAT ARE NOT MENDED AND NOT MINE TO RULE. Name them to the lead if
   they are still open: (a) `sound:takepeak` on the take `review.hand` reads a true peak of -0.87
   dB on main 02c76266 and -0.86 dB with M57 and M58, against `mix.truePeakMaxDb` -1 dB, and exits
   1 on both; the highest sample is -1.00 dB on both. (b) The same take's loudness rose from -21.1
   to -20.2 LUFS though the beds went down; why is UNKNOWN. The tool prints only the gated number.
   A measure with no gate, on both trees, would say whether the gate is the cause; that is a small
   change in `testing/takepeak.mjs` (mine) if `levelLufs` of `tools/lib/mixer.mjs` can give it
   (not read by me).
4. M52 and M60: the steps and my guessed minutes are in their section above. M52 is more than an
   hour by my guess: the lead hears it before it is built. Neither is started. Until the lead says,
   `useBook` (`log.ts`) stays as it is.
5. THE PLAN IS RULED WHOLE (B234). When a unit's owner builds a thing and a line of the code starts
   to play its sound, the tool will say "played today ... and in the plan; it may be one only":
   take that entry out of `plan.json` and run the tool. Do not change a unit, a phase or a mark
   without a new word of the lead; a new ruling gets its own number in `ruling`. The manager's
   word (M60's mail, point 7): a plan file counts as "by a tool" only if the tool refuses a bad
   entry; `sound:played` refuses the faults its tests name (`tests/livesound.played.test.ts`).
6. Job 4's "after" rows were a trial of the core's de3358a1 alone on main 02c76266. Join 31's tree
   holds it together with M57 and M58, so step 2 stands in for running job 4 again.
7. A new trim or another fade for M57 and M58 is a change of `mix.trimDb` or
   `mix.radioStaticFadeSeconds` in config and of nothing in code; `tests/livesound.trim.test.ts`
   reads the config's numbers, but it also holds today's numbers by value (lines 36, 37, 166 and
   169) and those lines change with them, by the lead's word. A row the room writes itself
   (`rows: "all"`) holds no trim; the game does not run that way.
8. If the engine changes when a `dealt` row is written, read the head of `src/sound/deal.ts` first,
   then run the two `sound:dealtable` commands of job 1 and `tests/livesound.dealhand.test.ts`.
9. B199's samples over -1 dB after the page's guard (6 in a night on main; 9 in the night of seed
   3 with M57 and M58; -0.999998 dB or lower):
   the lead's word is to change nothing.
10. My three worktrees, `/home/user/workspace/wt-main`, `wt-after` and `wt-j31`, are on my
    machine only and go with it. Nothing of them is on the remote; the trial merge b6a4d32a was
    never pushed. On a fresh machine make your own (see "How to work here").
11. The fifth owner's hand-over (`git show 5c83835c:src/sound/HAND-OVER.md`) holds the longer story
    of the deal's sound, the limiter and the 45 ids. Read it for any of those.
