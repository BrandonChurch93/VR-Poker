PAPER.B7923.207 (men_builder, 3:45 PM MT, Dec 14). NEXT 1 of B7923 8: the first table's WANTED 2 and 3, by file on the cut 6e1b7052 (git show, no checkout) and by today's print /dev/shm/men_builder-b6106/b7910/railcount.cut.txt. No start. Nothing typed in any file of record. Nothing here is MET.

MISSES FIRST
- Three forecasts where one was owed: .203 named eight reads, .204 and .205 and .206 widened it (parts (d), (e), (g), (i) and the push tick of (b) needed lines .203 did not name). Each was pushed and read back before its reads.
- .205 read (18): my cap of 14 lines ended at vite.config.ts l.260; the list runs to l.280. Read (21) found nothing: "WRIST_PACE_M =" is so written in neither file. The 60 mm of the heldpush bar is therefore STATED by that test's own title (l.123), not read at its constant.
- Guard: the lead's mail says tests/men.heldpush.test.ts has 255 lines; the cut's numstat says 256 in (l.255 is the bound, l.256 closes the describe). My paper stands.

STOOD / FELL: CJ1 STOOD. CJ2 STOOD IN PART. CJ3 STOOD. CJ4 STOOD. CJ5 FELL. CJ6 STOOD IN PART. CJ7 STOOD for money.ts alone. CJ8 STOOD as a forecast only. CJ9 STOOD. CJ10 STOOD IN PART (the value of game.order not printed). CJ11 STOOD. CJ12 STOOD (tests/men.heldpush.test.ts l.215: "stamped" is d.mvFirst). CJ13 STOOD.

(a) k. BY FILE: config/showcase.json l.640 "tickHz": 60, l.642 "puppetStepHz": 15 (group clock); src/core/config.ts l.14, l.16 carry them; src/scenes/table/index.ts l.122 k = clock.tickHz / clock.puppetStepHz. SUM: k = 4 ticks a puppet step; the 30 = 120 ticks = 2.0 s.

(b) THE SIX. What today's print gives: "since" (tests/men.padsin.helpers.ts l.433: the start tick of his paying action, NOT the tick the table was told), touch, let go, and in its STEP lines "from tick" (l.505: the first tick of the way in). What it does not give: the tick the table was told (index.ts l.105 "since: tick" on the WaitingPay), the tick pushed, and which end. The tick pushed below is the stack's mvFirst from my KEPT probes of Dec 12 (other scratch hashes, not the cut; the HELD lines of /dev/shm/men_builder-b6106/b7193, b7162, b7142, b7056, b7042, b7025); today's "from tick" is that tick + 1 in all six (SUM).
man, seed, kind | since (print) | mvFirst (kept, Dec 12) | after his action began: ticks, steps | from tick (print) | touch, let go (print)
Vince 1987 ante | 68336 | 68344 | 8, 2.0 | 68345 | 68356, 68380
Vince 1987 call | 93704 | 93711 | 7, 1.75 | 93712 | 93724, 93756
Vince 3 ante | 28648 | 28655 | 7, 1.75 | 28656 | 28668, 28716
Donnie 2 call | 47408 | 47420 | 12, 3.0 | 47421 | 47444, 47468
Donnie 1987 call | 38892 | 38900 | 8, 2.0 | 38901 | 38928, 38952
Donnie 3 raise | 85928 | 85930 | 2, 0.5 | 85931 | 85964, 85992
THE HOLD AS index.ts COUNTS IT (tick - w.since, l.130): NOT READ for five of six. For Donnie's call of seed 2 alone, tests/men.heldpush.test.ts l.9 STATES "Donnie's top-up from 47,384"; if the table was told on that tick the hold is 36 ticks = 9 steps (RECKONED, not measured). Today's TOP UPS lines read "top ups drawn 0" for both men on both tiers, so the print gives no top up tick.
WHICH OF THE THREE ENDS (ready l.129 to 133; the 30 l.130; at once by payNow l.107 to 117): NOT READ for all six. The print cannot tell ready from at once; the 30 is ruled out only where the hold is known under 120 ticks (Donnie seed 2, RECKONED).
THE ONE PRINT LINE THAT WOULD TELL IT, with no line in the table's file: world.things.waitingPay is on the world (src/core/world.ts l.190), so a count can read it each tick: on the tick an entry leaves the list, print seat, kind, w.since, the tick, tick - w.since, and "the 30" when tick - w.since >= 120, else "at once" when the game's happenings of that tick hold an ante_paid, move, keys_matched or stacks_returned (index.ts l.145, 169, 174), else "ready". For the three of seed 1987 the first table's own line (tests/table.payhold.test.ts l.139, "stamped +N ... begun +M" from the game's tick) gives the hold N; no print of it is kept in my hands.

(c) THE LONGEST. Counted from his paying action's start: Donnie's call of seed 2, 12 ticks = 3 steps (kept probe + SUM). Counted as index.ts counts it: NOT READ; the one known is 36 ticks = 9 steps RECKONED, against 120.

(d) A TAKE BY "first" OF A STACK NOT THE HIGHEST. Today's print cannot show one: it prints no stack id and no height. The kept probes print ids: Donnie's call at 38892 took stacks 16, 17, 19, 20 and not 18; Vince's call at 93704 took 22 and 40. An id is the making order (money.ts l.92, l.124), not a height, so a skip is seen and whether the skipped stack lay higher is NOT READ. BY FILE: money.ts l.155 to 156 ranks a stack "first" names before height; l.254 to 261 toPot moves the taken stack alone (spot "pot", pile -1, owner null, startPath slideOnly); no line of money.ts touches the stack above it. What the stack above then does (whether layAt or the path's landing seats it down) is NOT READ: those bodies are in files my reads did not name. The print line that would tell: for each taken stack its id, p[1] and rank, and every loose stack of his left behind with a higher p[1].

(e) A HOLD ENDED BY THE 30. BY FILE: on its own tick no line writes the action: index.ts l.132 pushes with the stamp's seat and kind, l.133 calls stampActionNow only "if (ready)". After that handsteps.ts stampMen l.434, 450 to 456 writes it: at once if his action began on first - 1 or later, else after waitTicks with whatever he is doing then, paying or not. The same holds for a hold ended at once by payNow (index.ts l.115; its comment says so). So such a stack can be stamped by an action that is not a paying one; tests/table.payhold.test.ts l.147 would read that red on seed 1987. Where index.ts calls stampMen: NOT READ (not in l.400 to 416).

(f) THE 30 IN CONFIG, a diff on paper, NOT TYPED:
config/showcase.json, group "table":
+    "payWaitsAtMostSteps": 30,
src/scenes/table/index.ts l.96:
-export const PAY_WAITS_AT_MOST_STEPS = 30;
+export const PAY_WAITS_AT_MOST_STEPS = config.table.payWaitsAtMostSteps;
(index.ts reads config already, l.181 config.game.stackValue.) NOT READ: whether a new key must also be listed in src/core/required-keys.json (the clock's two are, l.176, l.178) and typed; if so that is a second and third file, the engine owner's. MY WORD: STAND-IN, said so, as l.95 has it now. No number in hand shows a hold ended by the 30; the table keeps a like number in its own file (handsteps.ts l.343 to 344, STAMP_KEPT_SECONDS, marked TUNING). It is the first table's line and the lead's ruling.

(g) SAL. BY FILE he can have a held payment: src/game/game.ts l.1203 to 1208 tops up any seat that isMan; src/game/numbers.ts l.65 to 68 make the men from the order less "You", each required in config game.men, which holds Sal; index.ts l.162 and l.170 hold a payment of any seat but "You" when toppingUp (l.102 to 103) is true; tests/table.payhold.test.ts l.67 asks Sal built. The count's list does NOT hold him: tests/men.padsin.helpers.ts l.23 MEN = Vince, Donnie. Whether Sal topped up in the three nights: NOT READ (table.payhold's comment l.94 STATES the three of seed 1987 before tick 93,800 are Vince's and Donnie's). The print line that would tell: man_tops_up counted by man and night.

(h) THE ASKING ROW, a diff on paper, NOT TYPED, in tests/men.padsin.test.ts after l.100:
         expect(ways.length, "pushes counted").toBeGreaterThan(0);
+        const heldWays = ways.filter((x) => x.heldPay);
+        expect(heldWays.length, "held payments counted").toBeGreaterThan(0);
+        expect(heldWays.filter((x) => PARTS.some((part) => x.rail[part] > 0)).map((x) => `${x.man} seed ${x.seed} since ${x.since}: ${PARTS.map((part) => `${part} ${x.rail[part]}`).join(", ")}`), "held payments with a pad under the rail's drawn face on a tick of the push clip").toEqual([]);
Three lines in, none out. Its bound is the file's own, 600,000 ms an "it" (l.104), two of them (rough, film). Its cost by today: 289.03 s the file (285.46 s its own line), no more. What it would and would not ask: Vince and Donnie alone; a held payment as helpers l.438 marks it (mvFirst - mvSince > 1); the rail as the helper reads it drawn. The file's l.1 ("Not a test of record and no bar") and l.15 ("counted and printed, no bar") would then be untrue: two titles to re-word, the lead's to rule. A count of 6 is not pinned in the diff.
A CHEAPER ROW, one payment of the six: tests/men.heldpush.test.ts before l.250, one line asking that no row of railRows has inside[set] > 0. Cost 67 to 85 s (my Dec 12 lines, not run today).
WHAT tests/men.heldpush.test.ts ASKS ALREADY: one "it", one asking (l.250): no tick of the window with a wrist of Vince's over BAR_MM in one tick (60 mm by its title), seed 3, ticks 28,600 to 28,700, rough files, bound 300,000 ms. Its PADS, RAIL and RAIL SUM lines are prints and ask nothing. FOUND, NOT MENDED: its describe title (l.122) and its l.33 say seed 2; its constants say seed 3 (l.35).

(i) SECONDS AND GROUPS. tests/men.heldpush.test.ts: 67 to 85 s, and 25.75 s pointed at one window (my Dec 12 lines; not run today). tests/table.payhold.test.ts: NO measured second in my papers; the first table's note kit/notes/table-payhold.b6759.forecast.md l.67 forecasts "30 to 60 s" (STATED, a forecast); bound 120,000 ms; it plays seed 1987 to tick 93,800 of that night's 122,309. tests/men.padsin.test.ts: 289.03 s today.
GROUPS BY FILE: vite.config.ts is not one of the cut's ten files; none of the three names is in it; so all three fall in "unit" (l.326 to 330, project bound 30,000 ms, each "it" carrying its own). "nights" (l.338 to 343) takes NIGHT_TESTS (l.247 to 280) one file at a time, one worker. MY WORD: all three play a night of the whole game, so each belongs in NIGHT_TESTS if it is ever of record, as tests/men.rowswhole.test.ts (l.260) and tests/table.firstcall.test.ts (l.273) are; in "unit" they run beside every other file and seconds measured alone do not hold. FOUND, NOT MENDED: as the cut stands, a whole run of "unit" on it would take the three in. vite.config.ts is not my file.

STANDING: nothing named, offered, laid, joined or mended; no bar MET; a read by file, a sum and a kept print call nothing MET; no test of record changed; no giver typed; the cut 6e1b7052 not offered, not joined. Headset: UNKNOWN by name; the emulator is not a headset.
