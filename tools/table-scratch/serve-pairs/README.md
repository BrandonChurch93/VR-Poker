# serve-pairs: prints and probes of the lead's B4150 (3) and B4184, Dec 8, 2026

Scratch of the table's builder. Nothing here is run by the gate.

- `pairs_row_old.txt`, `pairs_row_new.txt`: tests/table.serve.pairs.test.ts before and under the trial 8dfc3555 (119 and 52 of 289).
- `firsts_moved.txt`: the 11 first places the trial moves, before and after, with their room.
- `serve-places.before-trial.json.txt`: src/scenes/table/serve-places.json as it was on cd132732.
- `apply_rule.py`: the script that wrote rule F into src/scenes/table/serve-list.ts.
- `rf_trial.txt`: tests/table.rocketflare.test.ts under the trial (6 of 10 either way).
- `usedup_old.txt`, `usedup_new.txt`: tests/table.usedup.test.ts before and after cd132732.
- `gate-8dfc3555.txt`: the group on 8dfc3555 and the reads on the scratch merge 151d25ab (not pushed), with their clock reads and loads.
- `cause.probe.ts.txt`, `cause.txt`: the 52 pairs left out under the trial, each by its cause (fine grid of 0.01 m, the search's turns).
- `reach.probe.ts.txt`: Sal's palm at the come-down of the glass at (-0.18, 0.07) and three other places (B4184 (1)). Its print: the glass at (-0.18, 0.07): palm.far 0.6007 against 0.6577, palm.middle 0.6484 against 0.7369.
- `floor.patch.txt`, `floor.probe.ts.txt`, `floor_16.txt`, `floor_24.txt`, `floor_32.txt`, `floor_1000.txt`: the trial read with a floor on the room of a moved first place (B4184 (2)); the patch was laid over 8dfc3555 for the read and taken off, it is on no commit. Floor 0 is the trial itself; floor 1,000 moves nothing and reads 119 as cd132732 does.
- `still-buy.mjs`: draws the stills of B4184 (3). `cells.py`: cuts the cells of a pair of such stills, as drawn, not scaled.

## Added Dec 8, 2026, evening (B4272, B4290, B4302)

- `takeoff6.probe.ts.txt`, `takeoff6.txt`: a thing put in the air over a bought thing Sal takes off (the take-off named by hand, the thing set by hand): where it rests after the lift. The bare falls that rest under 2 mm from a standing thing are here: keys over the bottle rocket 0.82 mm, keys over the firecrackers 1.88 mm (whiskey bottle).
- `takeoff7.probe.ts.txt`, `takeoff7.trial.txt`, `takeoff7.before.txt`: the same after the mend 1b73040c, on the trial's list and on the list before the trial (B4290: the keys after the die is lifted rest 10.45 mm from the ashtray).
- `tight.probe.ts.txt`, `tight.before.600.txt`, `tight.trial.600.txt`, `tight.floor8.600.txt`: each order bought on tick 20 of hand.draw, hand.pot, hand.showdown and night.later, seed 1, read at tick 600: where it lies and its least gap to another thing; before the trial, on the trial, on the trial with the 8 mm floor (8849d5ec).
- `floorT.patch.txt`, `floorT_4.txt`, `floorT_8.txt`, `floorT_16.txt`, `floorT_24.txt`: the floor put on the room on T's table (roomAt on T's table, not the file's fourth number, which is room on an empty table), read at 4, 8, 16 and 24 mm before 8 mm was committed as 8849d5ec.
- `serve-places.reach-plus-12mm.json.txt`: the maker's file on 3ae6afa1 with Sal's reach 12 mm longer for the run only (palmM 0.6697, fingertipM 0.7489); on no commit as code. The reach is not changed.
