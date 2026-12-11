# Way A's trial: the forecast, run by run, before any run (the lead's B6108 (3) and (5))

Dec 11, 2026, table_builder_twenty. One scratch trial on a branch of its own
(agent/blender-table-trial-keysa), cut from 03769158e7b1f101f42233b287589b21fed1914e: named, offered and laid
to no one. The bars are the paper's, kit/notes/table-keysask.b6039.md (2c3c75cb), bars 1 to 7, not changed
here. A bar NOT MET is mailed as numbers only, with no mend. Headset: UNKNOWN against every time.

In the lead's words (B6108 (4)): on the six lost nights 214 asks gave 0 answers off the kept place, so on
every night read A moves the kept place by 0.0 mm; it is built for the one made-up ask of 281 that reads
36.8 mm from money against 60.

That A does not cure a pile standing at the place when the way begins: UNKNOWN by name.

## The runs, in order, one at a time

1. Before the first line of the build: tests/table.keysask.test.ts on 03769158, run to its end, 9 rows.
   Forecast: A-1 red at 36.8 mm (roll.Sal.0). A-2 seed 14 red, 2 ways under 60 mm (tick 6,000 by both
   timings; of the second timing I am less sure). A-2 on seeds 1987, 2, 3, 7, 11, 12, 13 pass. So 2 red,
   7 pass.
2. The build, in `stepKeysTaken` of src/scenes/table/keysend.ts and nowhere else.
3. The same file on the build. Forecast: 9 of 9 pass. A-1's distance from money: I do not know the number;
   my guess is over 60 mm, as the paper has it. The place moved after the asked tick: on the one ask of
   seed 14 (2 ways of 562); on every other ask 0.0 mm. By how much on that one: I do not know.
4. Bar 4: tests/table.keysplace.test.ts and tests/table.keysend.test.ts, each alone, on the build.
   Forecast, as on 7ed25e2f: keysplace 2 of 2 pass; keysend 2 pass and 1 red, the row
   "WON, night.first, seed 5" on K2 (the lay's own, on my list).
5. A probe, on the base and on the build: the six lost nights (seeds 3, 7, 11, 12, 13, 14), the world alone,
   the sound's list read. The table's own step and the table's own `stepKeysTaken` are timed each tick from
   outside (the step wrapped in the probe, the function wrapped by the test runner's module mock; no line of
   src is changed for it).
   - Bar 5: where the keys lie 400 ticks after their way began, seeds 3 and 7: the same on base and build to
     0.1 mm. Forecast: the same, and the kept place changed on 0 ticks on all six nights.
   - Bar 3, a read with a forecast: one tick of `stepKeysTaken` with a place kept, on the build: median under
     1 ms, largest under 2 ms on this machine.
   - B6108 (5), print one: the sum of the asks over one take of the keys. Read as the sum of
     `stepKeysTaken` over the ticks it is called with a place kept, on the build, with the same sum on the
     base beside it (no ask in it). Forecast: such ticks 28 on seeds 3, 7, 12 and 13 and 10 on seeds 11 and
     14 (from his action's first tick to its grab mark less 2; one fewer each if the table sees his action a
     tick late). The sum 14 to 21 ms on the four and 5 to 8 ms on the two (28 and 10 asks at the 0.49 to
     0.73 ms a night's median read before). On the base under 0.5 ms a take.
   - B6108 (5), print two: the largest single tick of the table's step with the ask in it, on the build,
     with the same ticks on the base beside it. Forecast: I do not know the table's step alone on those
     ticks; my guess is under 3 ms with the ask in it.
6. Bar 6: the table's group on the build. Before, read on 7ed25e2f (the base's src, by git diff): 87 files,
   1,052 rows, 1 red (tests/table.keysend.test.ts, WON seed 5, K2), 1,050 pass, 1 expected fail.
   Forecast after: 88 files, 1,061 rows, the same 1 red, 1,059 pass, 1 expected fail.
7. Bar 7: `git diff --stat` of the base against the build names src/scenes/table/keysend.ts and the notes of
   this trial (this file, and the read when written); of src and tests, one file. `new WeakMap` in
   src/scenes/table 4; no import from src/shop; no line in src/hands; no standing row's line changed.
