PAPER.B7833.3: B7833 4 (iii), my three reads decided at 12:26 PM: how an action's ticks are rounded; Donnie's top-up keys; the last beats of Vince's raise clips
The men's builder. 12:32 PM MT, Dec 14 (TZ=America/Boise date). BY FILE (src/scenes/sal/puppet/system.ts as on de06a74e, read at 12:26 PM before the checkout moved for the count; pipeline/blender/vince/actions.json read in place by one python3 process, nothing written). No start is in this paper. NOT TYPED. Nothing is called MET.
Forecasts first: FORECAST.B7826.31 (cb26222c), .32 (64b880ed); their STOOD and FELL lines and C109 are in FORECAST.B7833.1 (b1a53b3e).

MISSES FIRST
1. PAPER.B7826.18 was wrong in two places (C109): it gave a top up 24 ticks before ANY push; before a raise it is 28. And it called Donnie's keys NOT READ; my own PAPER.B7667.1 28 held them.
2. T1 of .31 FELL (I said not floored), B2 of .32 FELL in a number (home is 9 steps, I said 5 to 8), T4 FELL in a word (json, not python).
3. NOT READ by name: any of this on a drawn frame; whether the game ever tops a man up alone; the poses' own numbers (not opened, by my forecast).

THE ROUNDING, BY FILE
- ticksOf (system.ts 141-144): seconds x 60, ROUNDED to a whole tick, at least 1.
- The action's start (525): engineTicks = the greater of one step and (ticks FLOORED to whole steps of 4). 530 and 547: with the key false both actionUntil and busyUntil are T + engineTicks; 548-551: for a built man actionUntil alone is then moved to the clip's end.
- SUM, a top up (0.9 s) before a call (0.9 s): the run takes 0.9 s, each 0.45 s = 27 ticks, floored: 24 and 24.
- SUM, a top up before a raise (0.95 s): 0.9 x 0.95 / 1.85 = 0.4622 s = 27.73, rounded 28, floored 28; the raise 0.4878 s = 29.27, rounded 29, floored 28.
- So "24 or 28 ticks" of my READ.B6742 is: a top up waits 24 before a call, 28 before a raise. MEASURED once (my row, Dec 13): 68,312 to 68,335, 24 ticks, a call.

WHAT THAT CUTS OF THE TOP-UP CLIP
- Vince (26 steps; beats top_up_pocket 7 and 3 held, top_up_way 3, bet_grab 4 and 3 held, home 6 and 0; the pocket's pose is on step 6, still to step 9: my PAPER.B7667.1 27). Donnie (21 steps; keys home 0, pocket_reach 6, money_reach 14, home 20: PAPER.B7667.1 28).
- Before a call: steps 0 to 5 are drawn. The hand is one step short of the pocket, for both men.
- Before a raise: steps 0 to 6 are drawn. The hand arrives at the pocket's pose on its last drawn step and is cut there, for both men.
- In neither is a step of the way out of the pocket, or of the hand at his money, drawn.
- The found line of PAPER.B7826.18 is re-worded: "A top up before a push of the same tick is given 24 ticks (steps 0 to 5) before a call and 28 ticks (steps 0 to 6) before a raise; his top-up clip (Vince 26 steps, Donnie 21) is cut there, one step short of the pocket or on it. Whether that is meant: UNKNOWN; whose mend: NOT RULED (B7833 2 (c): the lead's and Brandon's, with the top up's form)."

ONE THING THE SAME LINES SAY OF THE PAYMENT, BY FILE, not carried further here (it is B7833 4 (vii)'s)
- The squeezed call or raise has busyUntil 24 or 28 ticks after it begins, not 54 or 57; its clip is drawn to its own end (call 16 to 30 steps or so; raise 28 or 35 steps). So after a top up the game's clock is free again 48 or 56 ticks after the order, while his hand is still on its way to the first touch. What the game then asks, and of whom, NOT READ.

THE LAST BEATS OF VINCE'S RAISE CLIPS (pipeline/blender/vince/actions.json; beats as [pose, steps, held])
- raise.1: bet_grab 4, 2; bet_push 5, 3; bet_grab 4, 1; bet_push 5, 1; home 9, 1. Sum 35.
- raise.2: bet_grab 4, 2; bet_toss_high 4, 2; bet_push 5, 1; home 9, 1. Sum 28.
- raise.3: lean_in_look 4, 2; bet_grab 4, 2; bet_push 5, 1; home 9, 1. Sum 28.
- B1 STOOD (35, 28, 28, as seconds.json). The tail of each is the way HOME: 9 steps and 1 held = 40 counts. With the SUM of PAPER.B7826.18 (the clip ends 29 to 34 counts after the last landing): the last stack lands 6 to 11 counts INTO the way home.
- No raise clip holds a lean back. raise.3 opens with a pose named lean_in_look (a lean IN, before the grab). So what PAPER.B7818.29 said stands with its C106: a lean back after a raise can only be the business one, from home, after the clip's end.
- Vince's lean back after his raise stays NOT READ by name on a drawn frame.

STANDING: nothing named, offered, laid, joined or mended; no bar MET; nothing typed under src, config, kit or pipeline; T5, T7 and the rail on the held payments NOT MET by name; 47016648 the named hash; de06a74e closed, scratch. Headset: UNKNOWN by name.
