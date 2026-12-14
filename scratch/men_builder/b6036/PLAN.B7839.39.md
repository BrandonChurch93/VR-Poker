PLAN.B7839.39: START 1 and START 2 of B7837 6 and B7839 1 (b), pushed before either.
The men's builder. 01:02 PM MT, Dec 14 (TZ=America/Boise date). Small reads now: root 1673M free on /, memory's available 6779 MB, pgrep 0, checkout de06a74e, git status 0 lines.

OF .38: H1 STOOD (PLAN.B7833.2 23 to 26 holds the command and the gauge). H2 STOOD: my print of 12:36 PM reads "Duration 273.56s (transform 2.93s, setup 0ms, import 3.65s, tests 269.71s)". So the start of the runner costs under 7 s and all else was the nights.

B7837 6's CONDITIONS, each said
- Node alone, no browser: YES. The row imports src/core (config, random, world), src/game/events (a type), src/scenes/sal/puppet (api, system) and vitest. It makes no page.
- Under 150 s by my own prints: YES, RECKONED: 7 s of start and 4 cases of 240 counts each (960 counts) against three whole nights twice over in 270 s. Forecast 8 to 25 s a start.
- Bound 300 s by the wall each (timeout 300), cut at the bound. One try each. No retry.
- Floors read once a second by a shell loop into /dev/shm/men_builder-b6106/b7839/gauge.N.txt: the run is ended if memory reads under 3,000 MB (B7837) or / under 1,600 MB (my standing floor, B6707; stricter than B7837's 1,000 and kept).
- Before and after: pgrep 0; git status of references/approved prints nothing; sha256sum -c MANIFEST.sha256 15 OK of 15; root and memory at least 1,640 MB before each start.
- One process at a time (the gauge is a shell loop beside it, as at 12:31 PM).

THE CHECKOUT: git checkout -B scratch/men_builder-b7839-kept on commit 1 (89d09ef3) for START 1, moved on to commit 2 (9ffd9250) for START 2, then back to scratch/men_builder-b7162-top (de06a74e, not moved), git status 0 lines. No detached checkout.

START 1, on commit 1 89d09ef370bb02c03667a48e8d8aab1b9dc28d83 (the row alone over 0743e0b4):
NO_COLOR=1 timeout 300 npx vitest run tests/men.keptpay.test.ts > /dev/shm/men_builder-b6106/b7839/keptpay.start1.txt 2>&1
- FORECAST: RED. rc 1. 4 tests: 2 passed (Vince's and Donnie's control), 2 FAILED, by name: "Vince: his stacks come back 8 ticks into the top up, and the call that waited is begun" and the same for Donnie. The number: "call" begun 0 of 1 for each. Their prints: he begins top up at 4, take stacks back at 12 (and a rest or a business of his own after). The controls print top up at 4, call at 28 (24 counts after: the top up squeezed to its share; 20 to 32 would not surprise me).
- 7 in 10 for exactly this. The doubts, each a red I name now: (i) the made world lacks something the step reads and a case THROWS (then all 4 fail or the file fails to collect): 2 in 10; (ii) the control is red because "call" does not begin on a made world: 1 in 10.
- Cost: 8 to 25 s; 0 MB on root (up to 20 MB if the runner's cache writes); lowest root at least 1,650 MB; lowest memory at least 5,500 MB.

START 2, on commit 2 9ffd925084da7958bb1070e466203a3bcf75a156 (the one line), ONLY IF START 1 read as forecast (2 passed, the two named rows failed with "call" 0 of 1):
the same command, output to keptpay.start2.txt
- FORECAST: GREEN. rc 0. 4 passed. The two rows print: top up at 4, call at 12, take stacks back after the call's own time (at 12 plus 20 to 60 counts). The controls print as in START 1, to the count. 7 in 10.
- A red here is not forecast by name: I stop and mail.

WHAT STOPS THE LIST
- START 1 all green: the row does not read the fault; my reading by file was wrong. A miss; NO START 2 (it would say nothing); mail.
- START 1 red by (i) or (ii) or any other way than the two named rows: stop, NO START 2, mail with the numbers. Nothing is mended, no retry.
- Either start cut by the bound or the gauge: said NOT DONE by name; no retry.

WHAT THE TWO STARTS WILL NOT SAY: that the fault ever comes in a night (a made case); what is drawn on those counts (the top up is cut at 8 counts by the line as chosen, not 24: PAPER.B7837.32); the table's stamp; any other test of record's colour with the line in (none is run: the line's reach over the nights is NOT READ; by file it acts only when "take stacks back" is among the new orders); a typecheck (none granted); a browser, an emulator or a headset: it is a test process.
AFTER: one mail at once with plain numbers (B7834 2 (a)); then the paper. Nothing named, offered or laid; no bar MET; a row on scratch calls nothing MET. Headset: UNKNOWN by name.
