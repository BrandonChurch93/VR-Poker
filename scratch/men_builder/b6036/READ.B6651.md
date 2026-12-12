The men's builder to the lead, clock read 7:10:53 PM Mountain Time, Dec 11, on B6651, B6658 and B6664. The pile's print is whole and the paper of B6664 (4) is written. I call nothing MET.

RAW PRINTS, read 7:10:53 PM:
df -m / : /dev/root          25189 23061      1857  93% /
hostname : space-sandbox
Lowest sampled in both runs 1,857 MB; free before each start 1,857 MB.

MISSES FIRST
1. T5 NOT MET by name, 103 of 103: at the touch the hold is 243.2 mm from the stack (Vince, 53 stacks) and 437.6 mm (Donnie, 50); the bar is 30 mm.
2. T7 NOT MET by name, 103 of 103: no stack rides to its let go; the top-up is over 24 or 28 ticks after its start, the let go would be at 64 (Vince) and 56 (Donnie).
3. Fallen in part: I forecast Donnie's top-up at 24 ticks; with a raise it is 28.
4. NOT READ for the paper: how near the wrist passes the table's point on the clip's steps between the pocket pose and the grab pose; the two numbers of the table's MAN_HOLD (named below by name only).
5. The pile read was a second read of the same build, decided by me (B6664 (2): it runs on). No third build.

THE PILE (B6651), by sum of the second read (MEASURED; build 7fcdc5b3, one process 7:01:16 to 7:08:39 PM, 443 s, exit 0, 3 of 3; throwaway copy tests/zz_b6651_p.test.ts removed at once; git status 0 lines, zz files 0; its PUSH lines (570) and TOPUP lines (103) byte for byte the 7:00 PM print's)
- Vince, 53 stacks: at the touch the hold is 369.5 to 436.2 mm from the stack's landing on his pile (on the level 341.5 to 410.6 mm; the hold 141 to 147 mm higher than the landing). Against the stack where it stands: 243.2 mm (level 238.0; the hold 50.0 mm lower).
- Donnie, 50 stacks: 441.5 to 454.0 mm from the landing on his pile (level 425.4 to 435.9; the hold 118 to 130 mm lower than the landing). Against the stack where it stands: 437.6 mm (level 303.7; the hold 315.0 mm lower).
- At the let-go step (never drawn in these top-ups) the hold is 108.0 to 153.8 mm from the landing (Vince) and 108.0 to 133.9 mm (Donnie). The hold's longest step in one tick from touch to let go: 49.9 mm and 56.4 mm.
- Each man's own top-up (MEASURED, six of six): with a call 24 ticks (Donnie 38868 and Vince 93680 on seed 1987, Donnie 47384 on seed 2), with an ante 24 (Vince 68312, seed 1987), with a raise 28 (Vince 28100 and Donnie 33400, seed 1). Its end as first written: 104 ticks after the start (Vince) and 84 (Donnie).
- Forecast of this read: all held (byte for byte; 243.2 and 437.6 again; over 100 mm to the pile; four of 24 and two of 28).

THE PAPER OF B6664 (4), by file, no run (MEASURED by file unless said)

(a) What ends each top-up 24 or 28 ticks after its start
- The game asks the top-up and the payment on one tick (src/game/game.ts 1202-1209, inside pay()).
- src/scenes/sal/puppet/system.ts 735-739: several orders of the game on one puppet step are a run; each is given its own seconds times (the last one's seconds over the sum) (actions.ts 77-82, runMostSeconds). A top-up's own seconds are 0.9 x the low of manMove = 0.9 s, 54 ticks (actions.ts 384-386; src/game/gaps.ts 27, manMove [1, 3.5]); a call's the same, a raise's 0.95 s. With a call the top-up is given 27 ticks, with a raise 28.
- system.ts 525 (start): the given ticks are floored to whole puppet steps of 4: 24 and 28. Line 547: busyUntil = start + those ticks. Line 551: actionUntil = start + the clip's whole length (the 104 and 84).
- The line that ends it: system.ts 754-757. On a puppet step where T >= orderedUntil(s) and his queue holds the next order, the next order is started. orderedUntil (346-347) is the lesser of busyUntil and actionUntil. So the payment starts 24 or 28 ticks in, over the top-up, and the table's stamp writes the cut on the tick his action's start changes (src/scenes/table/handsteps.ts 438).
- The condition in one line: the run's next order waits in his queue and the top-up's given ticks, not its clip's length, are over.
- config.game.orderedRowsWhole is false (config/showcase.json 617) and ROWS_WHOLE_MEN is ["Sal"] (src/core/world.ts 244): no row of Vince's or Donnie's holds the game's order back.

(b) What would have to hold for a stack to ride to its let go at 64 and 56
His action's start must not change before start + 64 (Vince) or + 56 (Donnie): the payment must begin no earlier. A top-up's own seconds unsqueezed are 54 ticks (52 on whole steps), under both, so no end of the squeeze alone is enough. One of three would have to hold: the top-up is given 64 or 56 ticks or more; or the let go's step is drawn inside the 24 or 28 given (at 4 ticks a step only steps 0 to 5 or 0 to 6 are drawn, and the touch is step 6); or the let go is named on a step inside the given ticks.

(c) T5 in words: where the hold stands against where the stack stands
- The hold the trial names is the joint of the bone hand_R (src/scenes/men/reach.ts 378, wristOfFile 823-846), in the room, as the body file poses step 6 of the clip "vince.action.top-up-his-money.1" (the key top_up_pocket of pipeline/blender/vince/actions.json: the hand at his pocket) and step 6 of "donnie.action.top-up-his-money.1" (the key pocket_reach).
- The stack stands where the table makes it: holdPointOf(seat) (src/scenes/table/cards.ts 546-549, used by bringStacks, money.ts 116-130): the seat's place moved MAN_HOLD.fromSeatM along its facing, at the felt's height + MAN_HOLD.aboveFeltM. Its own comment: "Where a seat's hand holds the fan when the men's units have not said: in front of his chest, over the rail." It is a point of the table, not a pose of either clip; no key of the clips is at it.
- So Vince's 243.2 mm is from his wrist at the pocket pose to that point before his chest: 238.0 mm on the level, the wrist 50.0 mm lower. Donnie's 437.6 mm: 303.7 mm on the level, the wrist 315.0 mm lower; his pocket reach is under the table's top (118 to 130 mm under the landing on his pile).

(d) The least change on each, as ways on paper (none built, none asked, nothing forecast of how it reads)
For T7 (the ride):
- U1, the puppet: in a run the payment waits for the top-up's let-go step. Touches src/scenes/sal/puppet/system.ts (735-757), a file of the B6419 list; or the config key orderedRowsWhole with src/core/world.ts ROWS_WHOLE_MEN (config and core: not mine). It puts every payment after a top-up 40 or 36 ticks later for Vince (64 less 24 or 28) and 32 or 28 for Donnie: rows' ticks move, and tests/scene.sal.ended-pace and tests/men.squeeze read the 24.
- U2, the men's drawing: the squeezed top-up drawn at a pace that reaches the grab pose inside its given ticks, as Sal's does (src/scenes/sal/built/handsteps.ts 172-177). Touches src/scenes/men/drawn.ts and each man's built/played.ts (the men's files) and the namer in src/scenes/men/reach.ts, since the move the giver reads carries no given ticks. In 24 ticks there are 6 drawn steps for 16 (Vince) or 14 (Donnie) of the clip; tests/scene.vince.body.test.ts 145-146 pins 4 ticks a step.
- U3, the trial's table alone (src/scenes/men/reach.ts, the trial's own lines): the let go named on a step inside the given ticks. Only steps 0 to 5 or 6 are drawn and the touch is step 6: there is no later drawn step to name. With no file changed beyond the trial T7 cannot read met.
For T5 (the hold):
- H1, the table: the top-up's stacks are made at, or their start is moved to, the giver's hold at the touch instead of holdPointOf. Touches src/scenes/table/money.ts (bringStacks) and src/scenes/table/handsteps.ts: the table's first builder's files, not mine.
- H2, the trial's table alone: the touch named on the step where the wrist passes nearest the table's point. Which step and how near: NOT READ (miss 4); and any step past 5 or 6 is not drawn in a squeezed top-up, so that touch would fall after the cut.
- H3, the giver's hold named as the pads and not the wrist joint (as the pushes do, reach.ts 1081-1090): touches the trial's lines in reach.ts; it moves the hold by the hand's own length, not by 243 or 437 mm.

THE SECOND BUILD, as mailed 7:01 PM (MEASURED): tip 7fcdc5b3 on top of 6cf665f0 on scratch/men_builder-b6614-topup, named to you only; two keys changed. T1 tsc printed nothing; T2 3 of 3, exit 0; T3 PUSH lines byte for byte P's; T4 103 of 103 written "top up" with the giver's steps; T6 no drawn step over 60 mm (longest 42.3 mm); T8 by file only, NOT READ by run. Each stack lands 36 to 42 ticks after its first tick. Work tree back on c080ba3b, git status 0 lines.

Holds: this mail is READ.B6651.md with the prints and sums of both reads.

THE FIVE COUNTS (carried, not re-read; not read on c080ba3b, 6cf665f0 or 7fcdc5b3): feff06f0 and 4c45e1e9: 24, 24, 40, 41, 40; fc51f11b: 27, 27, 40, 41, 40; c6abe358 and f0ce806f: 27, 27, 68, 65, 68.

STANDING LINES: F6 MET by the lead's call on the print for the row carrying the four lines; the row of record on 4c45e1e9 unchanged and red there; on c080ba3b the file is laid on my branch, not run under its name. Line and caption stay keyed (T1 not opened). The money's sound fault found, not mended; S1 unopened. W6 as ruled; W1, W3, W4, W5 not opened; no bar raised. R2 (b)'s p and q NOT READ; tests/men.joinread with the reach made NOT READ by name. B6354 (3) and (4) NOT MADE. The wider wrap, J1 and Way 2 unbuilt. headsum.ts untouched. No file of src/faces or src/talk changed; no test added in the faces' tree; Sal's drawer not touched. 47016648 stays the named hash. The trial not offered, not joined, not laid; nothing to the joiner; scratch tips named to no one but 6cf665f0 and 7fcdc5b3 to you. 1c770e9f stays paper. The yield closed NOT MET by name. No bar, mark, pin, tick, seed, clock or title changed; no row skipped. Vince's row at 18 steps; rows 1 and 2 of men.pacestep red by name. No fetch since 10:43 AM (ls-remote only). The landing's sound NOT READ; which piece and which clip of money.push played NOT READ. All of it ran in Node. Headset: UNKNOWN by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read.
