# FORECAST.B7632.1 — the reads by file for B7632 (8), named before any of them

Clock read 4:47:23 AM MT, Sunday December 13, by the men's builder. Checkout de06a74e, tree clean. Root 1718 MB free, memory's available column 6880 MB, pgrep 0. No start; no process of the repo's; reads by rg and awk only.

## The reads, by words and lines

- R1: rg -n of the words `tickHz` and `puppetStepHz` in config/ (every file there), lines printed cut to 160 characters.
  Forecast: config/showcase.json holds tickHz 60 and puppetStepHz 15 as plain numbers, near l.640 and l.642 (the first table's lines on 0743e0b4, STATED), so waitTicks reads 4 by file on de06a74e. Worse side: either is not a plain number, or a second file of config holds another value.
- R2: rg -n of `puppetStepHz` under src/ and tests/men.reach.helpers.ts, lines cut to 160 characters, to see whether anything sets it other than the config (a preset, the night, a test's clock).
  Forecast: read from the config in one place of src/core and passed on; no preset of the night sets it; 4 to 14 lines. Worse side: a line that sets it by preset or by tier, which leaves waitTicks on my night UNKNOWN by file.
- R3: awk's print of tests/men.sipcuts.test.ts l.90 to 98, for C62 (what K is there).
  Forecast: a line that makes K from the clock's two numbers or names 4. Worse side: K is not there; then C62 reads "not on that line".
- R4: rg -n of `^export (function|const) (onMove|drawnOf|pushOf|cameAt|afterTopUp|lateOn)` in src/scenes/men/reach.ts, for point (iii) only (whether a words file outside the tree could print the branch itself).
  Forecast: drawnOf and onMove are exported; 2 to 6 lines. Worse side: neither is, and the branch cannot be printed without a line under src (which stays paper).

A read on the worse side stops that line and is said first. Nothing named, offered or laid. No bar MET.
