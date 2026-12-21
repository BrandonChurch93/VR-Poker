# First-night watch click

Base W `6a079079debe33207f3134b72289507f734b856f`. One focused Vitest invocation, one pass:

    node_modules/.bin/vitest run --project unit --maxWorkers=1 tests/hands.mouse-watch-intro-b16120.test.ts

Live-mode simulation, night.first, seed 1987, timed dialogue list, 16:9 room view. W down tick 20, release 21. Both clicks were move/down/move/up at the same tick, aimed anew at the current watchButton center. Both had E1.01 speaking at click time, UI watch up, active right, neither hand holding anything.

| Click tick | Center in normalized view | Dial facing eye (dot) | Wrist to reading target | Next 150 ticks |
| --- | --- | ---: | ---: | --- |
| 22 | −0.214286, −0.933263 | 0.928876 | 275.568 mm | No watch.help or Help change |
| 172 | 0.167112, −0.541228 | 0.968256 | 0.000346 mm | watch.help and Help opened tick 222 |

Ticks are system ticks before the engine increments world.tick. The rising click falls outside the less-than-4-mm readiness gate in src/hands/sources/mouse.ts, not outside the projected dial. The test allows one early opening or none and requires the settled control to open exactly once. This is a simulation of one precise input sequence, not a browser replay or proof of where another player clicked.

Preparation 1.105 s and focused invocation 8.615 s wall, each estimated 60 s with 120 s group cutoff, over 5 GiB free before each. No game edits.
