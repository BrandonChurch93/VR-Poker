PAPER.B7826.30: B7826 4 (xii), the last of my own list by file: ROAD 1 of READ.B6742 (the player's all in inside a man's top up drops the man's payment action)
The men's builder. 12:25 PM MT, Dec 14 (TZ=America/Boise date). Root read 1674M free on /. On paper, BY FILE on de06a74e (scratch, CLOSED), with my own READ.B6742 of Dec 11 (by file on c080ba3b). No start; it was never read by a start. NOT TYPED. Nothing is called MET. src/core and config read, not touched.
Forecasts first: FORECAST.B7826.28 (ffeef0f3, my own papers), .29 (76279992, the repo's files).

MISSES FIRST
1. R2 of .28 FELL: I forecast the find was the game's or the table's. It is in the puppet's file, src/scenes/sal/puppet/system.ts.
2. R4 of .28 FELL: I forecast a later paper of mine said more. None does. The find lay in one paper for three days and in neither of my lists of today.
3. "ON THE LIST" in READ.B6742 47: which list that was is NOT SAID in the paper. UNKNOWN.
4. (c) of that line is a forecast about W1, the first table's paper of Dec 11, not a find in a tree. I do not carry (c) further; said so, not withdrawn by a reading.
5. NOT READ by name: any night in which it comes (my paper says a night played by name cannot show it: the made-up player moves no sooner than 72 ticks after his step; STATED by my own READ.B6742 24, by file then, not re-read today); whether the made-up player ever spends his last money in the shop inside a hand; how often a player by hand would do it; what is drawn on those ticks; src/game/game.ts 690-702 on de06a74e again today (read at 679-703 for PAPER.B7826.7).

EACH FORECAST
- R1 STOOD in the main, R3 STOOD (miss 4). Q1 STOOD, with the same line numbers as on c080ba3b. Q2 STOOD. Q3 is BY FILE, below.

BY FILE ON de06a74e
- src/scenes/sal/puppet/system.ts 734-739: the game's orders of one tick ("he tops up, then he calls") become a RUN; 749-751: the first starts now, the rest goes into his queue; 754-757: the next of the queue starts when the engine's time of the one before has passed.
- 740-743: "THE ROWS WHOLE ... an order that waits there is never thrown away by a later one: what waited goes first" holds only where keeps is true: config.game.orderedRowsWhole AND the man is in ROWS_WHOLE_MEN. config/showcase.json 617: the key is false. src/core/world.ts 244: ROWS_WHOLE_MEN = ["Sal"]. So keeps is false for every man today, and for Vince and Donnie whatever the key says.
- 749-750 with keeps false: all = run; queue = all.slice(1). A NEW order of the game replaces what he is doing AND what waited.
- So (Road 1): Vince or Donnie is asked on one tick to top up and to call or raise. The top up plays; the payment waits 24 ticks behind it (a call) to 28 (a raise) (PAPER.B7826.18). If inside that wait the player is all in for less, the game says stacks_returned to him (my READ.B6742 21: by the player's move, his ante, or by spending in the shop, which is not a step and can fall on any tick), and the men's answer is a must, "take stacks back" (src/scenes/sal/puppet/respond.ts 71). That must replaces the top up and DROPS the waiting call or raise: its action is never played.
- What the table does meanwhile, by my papers of today: the payment's stacks are stamped on the count of the top up (F1, PAPER.B7813.11) and go alone; and "take stacks back" has no row in Vince's or Donnie's played lists (PAPER.B7826.7), so the stacks come back alone too. By file the man is then drawn doing neither the paying nor the taking back.
- For Sal the same lines hold today (the key is false), but his top up and call are his own puppet's clips; NOT READ further.

WHAT IT IS AND IS NOT
- It is narrow: a window of 24 to 28 ticks (under half a second), and only a player by hand, or his spending in the shop, can fall in it. How often: UNKNOWN.
- It is not a new line of code's fault of this week: the lines are as on Dec 11.
- A mend, in words, NOT TYPED, not chosen: (1) the key and the list (orderedRowsWhole true with Vince and Donnie in ROWS_WHOLE_MEN) is the rule that already says "what waited goes first"; it is lent to the engine's owner and gates the game's clock, so it is the lead's and the engine's, not mine; (2) or, narrower, line 749 keeping the queue whenever the new order is "take stacks back": a line in src/scenes/sal/puppet/system.ts, B6419's, not granted. Neither is asked for.

FOUND, NOT MENDED, one old line carried into the list, worded: "If the player is all in for less within the 24 to 28 ticks a man's call or raise waits behind his top up, the man's paying action is dropped (src/scenes/sal/puppet/system.ts 749-750; the key at config/showcase.json 617 is false and ROWS_WHOLE_MEN is Sal alone). BY FILE since Dec 11, never read by a start; how often UNKNOWN; whose mend NOT RULED."

MY LIST IS RUN OUT BY FILE with this paper. What is left waits on a start (not granted) or on a word of the lead's, as PAPER.B7826.27 lists.

STANDING: nothing named, offered, laid, joined or mended; no bar MET; nothing typed; T5, T7 and the rail on the held payments NOT MET by name; 47016648 the named hash; de06a74e closed, scratch. Headset: UNKNOWN by name.
