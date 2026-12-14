PAPER.B7843.49: B7843 4, on paper, by file: the tests of record that meet the one line (system.ts 749 on 9ffd9250), a forecast for each, and the ONE start I would ask for.
The men's builder. 01:11 PM MT, Dec 14 (TZ=America/Boise date). No start. NOT TYPED beyond the two named changes. Read on 0743e0b4 by git grep and git show (forecasts .45 to .48, each pushed first).

MISSES, MINE
1. .45 capped the names at 45; there are 50. The last five were read under .46.
2. .47 asked for a helper "playMenNight": no file exports that name. How soon a test's made-up player answers is NOT READ.
3. .47's words "all in" also match "fall inside". The two files it named (men.test 479, scene.sal.b707-sip-look 545) do NOT name the player's all in. Right count: 0 of the 29.
4. FORECASTS: M1 FELL (50, not 8 to 20). M2 STOOD on the count (4 namers). N1 FELL. N2 STOOD on 29, FELL by one on the names (men.test 47, a comment). N3 FELL. O1 FELL (0, not 3 to 10); none turns orderedRowsWhole on: STOOD. O2 NOT READ. O3 FELL (I hold prints of 441.63, 438.05, 433.37 and 236.34 s). P1 FELL (the 441.63 s is my own throwaway row of three whole nights, not men.test). P2 FELL (the hits were not all in at all).

FOUND, BY FILE, THE ONE THING THAT RULES THE REST
- The game says stacks_returned at ONE place: src/game/game.ts 702, inside playerIsAllIn (684 to 704). It is said ONLY when the PLAYER is all in, and to each man who put in more than the player's amount in this round. Not at a fold, not at a pot's end.
- The men's side: respond.ts 71 gives that man "take stacks back" as a must.
- The line (system.ts 749) acts only when that must comes while the man's queue is NOT empty. With an empty queue [...queue, ...run] is run: the same as before, to the tick.
- When is a man's queue not empty (keeps is false for all three: the key is off)? Only while the FIRST of two orders of one step goes: he tops up and then calls, raises or antes. By my own print of Dec 12 (b6614/t2.sum.txt, three whole nights, seeds 1987, 2, 1): the top up of such a pair lasts 24 to 28 ticks, 6 prints.
- SO: the line changes what is drawn only when the player goes all in, for less than that man put in, within 24 to 28 ticks (0.40 to 0.47 s) after that man topped up and moved. Then, without the line, his call or raise is dropped (START 1); with it, the top up is cut and the call or raise goes (START 2).
- NOT READ: whether the game takes a move of the player's that soon after the turn is his; how often it falls in a night.

THE TESTS, EACH WITH MY FORECAST WITH THE LINE IN (all by file; none run)
A. 21 that import the system file and play no night and no hands (by the words new Game(, startNight, playNight, playHands, runNight) and do not name stacks_returned. Forecast for each: GREEN, no row moves; the line cannot be reached, for no happening of that kind is made. 9 in 10 for the 21 together. The doubt: a helper that plays the game under a word I did not grep.
- faces.laugh-sound, livesound.listread, men.beforeshead, men.laughbeats-draw, men.limit, scene.sal.audio-and-perf, scene.sal.b1813-sip1-looks, scene.sal.befores-keep, scene.sal.befores-knocks, scene.sal.ended-pace, scene.sal.engine-integration, scene.sal.head-slice, scene.sal.lifecycle, scene.sal.loading, scene.sal.mouth-drawn, scene.sal.serve, scene.sal.vr-and-resilience, scene.sal.walkhome, sound.laughpool, sound.rest, world.sal.bodymask.
B. 29 that import it and play a night or hands. Forecast for each: GREEN, no row moves. 8 in 10 for the 29 together. The red I name: a night in which the made-up player goes all in inside those 24 to 28 ticks; there the man's row of actions moves (his call or raise appears, 24 counts later his take stacks back), and a row that pins his actions by tick would read red.
- faces.sal-laugh-nights, men.breathcorners, men.clips, men.cutclock, men.cuts, men.facereads, men.headcost, men.headdrawn, men.headturn, men.idle, men.laughcount, men.laughsaid, men.lookbound, men.lookstand, men.moneyhand, men.pacebefore, men.pacestep, men.rest, men.seconds, men.secondturn, men.sipcut, men.sipcuts, men.startcost, men.tells, men.test, men.walk, scene.sal.b707-sip-look, scene.sal.laugh-line-at-start, scene.sal.laugh-look.
C. 4 that name the words. Forecast for each: GREEN, untouched.
- tests/game.rules.test.ts 613, 614: the game's own row (one stacks_returned, to Donnie); it does not import the system file.
- tests/men.test.ts 47: a comment; the file is in B.
- tests/scene.sal.handsteps.test.ts 1, 93, 94: the table's giver, move kind take_back; it does not import the system file.
- tests/table.cards.test.ts 495: the action's name in a list; it does not import the system file.
D. The new row, tests/men.keptpay.test.ts (scratch): GREEN with the line, MEASURED (START 2); RED without (START 1).
NOT DONE, BY NAME: tests that reach the system file through another file (the scene's index, main, the capture) and not by its name; 199 tests hold startNight or its like. Their forecast is B's, by the same ground; their names are NOT READ.

THE ONE START I WOULD ASK FOR
- WHAT: on 9ffd9250, ONE throwaway row under tests/ (removed at once, B6248), three whole nights, seeds 1987, 2 and 1, the men's system as it is. It counts each stacks_returned to a man and reads, for each, whether his "take stacks back" began on the next step (the line did not act) or later (it did), with the tick and what he did between.
- WHY THIS ONE: it answers the only question the line raises in a whole night, and it says how often stacks come back to a man at all. A count of 0 where the line acted is the ground for B's forecast.
- TIME, from my own print: 441.63 s for the same three nights in one process (Dec 12; 186 s, 104 s, 148 s). The bound by your rule: twice, 884 s; if 600 s is your cap, then seeds 2 and 1 alone, 252 s by the print, bound 504 s.
- MY FORECAST for it: stacks come back to a man 0 to 6 times in the three nights; the line acts 0 times. 7 in 10. Red I name: it acts once or more; then the row prints the tick and the two actions.
- WHAT IT WILL NOT SAY: the colour of any test of record. The run an offer would need after it is B's 29 and the row with the line in; I hold prints for 3 of the 29 only (men.facereads 36.79 s, men.headcost 19.44 s, men.pacestep 11.29 s), so its time is UNKNOWN to me.

STANDING: the line and the names stay scratch, not offered; nothing named, laid or joined; no bar MET; no test of record changed; a read by file calls nothing MET. Headset: UNKNOWN.
