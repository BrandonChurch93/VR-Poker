PAPER.B7843.55: B7843 6, on paper, NOT TYPED: 5 (c) the four lines and the branch written out, the red said first; 5 (b) the least change on the men's side that lets Sal's look end with a hand at the cards.
The men's builder. 01:16 PM MT, Dec 14 (TZ=America/Boise date). BY FILE on 0743e0b4 (git show, git grep), forecasts .50 to .54 each pushed first. No start. Nothing typed. It calls nothing MET; nothing is seen: no draw.

MISSES, MINE, FIRST
1. C114, of PAPER.B7833.20 (2159f7ff), part B: I wrote "ONE BRANCH in src/scenes/men/reach.ts ... the hand's steps for a move of kind take_back, from the rake's own rows". reach.ts holds NO rake. It serves pushes only: line 58, PUSH_KINDS = ante, bet, call, raise; wantAt (529 to 545) is the push's shove toward the pot. A take_back is not one small branch: it is a second way through makeReach (361 to 1190). Its size is NOT READ; my guess is 30 to 80 lines.
2. C115, of FORECAST.B7843.52: I called R2 STOOD (a change in performanceAt alone). It FELL: once the action is over his state is "idle" (my own START prints: idle begins on the action's last tick), and performanceAt 184 holds home for "idle". The change cannot live in that one function.
3. Forecasts: Q1 FELL; Q2 STOOD; R1 FELL (FAN_WAY_TICKS is 12); R3 FELL; S1 half; S2 NOT READ to its source (draw.ts); T1 FELL; U1 STOOD (three places).

5 (c), THE RED FIRST
- tests/scene.vince.body.test.ts 114 ("played.ts parity with src/scenes/vince/parts.ts") reads RED if Vince's row is in one of his two files and not the other. The two Vince lines go in ONE commit or not at all. (BY FILE, paper 20; not run.)

5 (c), THE FOUR LINES AS THEY WOULD READ (on 0743e0b4; NOT TYPED; no builder is named for them)
- src/scenes/vince/built/played.ts, a new line after 27 ("pull in the pot": "vince.action.pull-in-the-pot",):
    "take stacks back": "vince.action.pull-in-the-pot",
- src/scenes/donnie/built/played.ts, a new line after 26:
    "take stacks back": "donnie.action.pull-in-the-pot",
- src/scenes/vince/parts.ts, a new line after 20 ("pull in the pot": () => standIn("vince.action.pull-in-the-pot"),):
    "take stacks back": () => standIn("vince.action.pull-in-the-pot"),
- src/scenes/donnie/parts.ts, a new line after 20:
    "take stacks back": () => standIn("donnie.action.pull-in-the-pot"),
- What they do alone: his body plays his pot's rake while the stacks come back on the table's own clock. The stacks are not in his hand: that is the branch's.
- Donnie's system is made with clipSteps (system.ts 548 to 552): his action would then last the clip's length, busyUntil unmoved.

5 (c), THE BRANCH, AS FAR AS I CAN WRITE IT (a giver: NOT GRANTED; tests/men.reach.test.ts 218 is a test of record)
- The three places that turn a take_back away today, each by PUSH_KINDS: reach.ts 718 (the things that are his in the hand), 1054 (a move's steps: "if (move.seat !== seat || !PUSH_KINDS.has(move.kind)) return null;"), 1101 (the late start).
- What I can write to the letter is the name and the gate:
    after 58:  export const TAKE_KINDS: ReadonlySet<HandMoveKind> = new Set<HandMoveKind>(["take_back"]);
    at 1054:   if (move.seat !== seat) return null;
               if (TAKE_KINDS.has(move.kind)) return takeSteps(move);
               if (!PUSH_KINDS.has(move.kind)) return null;
- What I can NOT write out from what I have read: takeSteps itself. It needs the rake's clip's track (touch at the stacks where they lie, move.from; let go at his money, move.to), no shove, the felt's floor as floorAt has it. The lines under 1054 that do this for a push are NOT READ. So "the one branch written out" is NOT DONE by name beyond the gate.
- The table's part, unchanged from paper 20: whether take_back is a named move at table/handsteps.ts 389 to 392.

5 (b), SAL'S LOOK, VARIANT 1: THE LEAST CHANGE ON THE MEN'S SIDE (NOT TYPED; no builder is named for src/scenes/sal/built)
- AS IT IS (paper 15, C112): the look is 80 ticks; the clip .2 is cut at its step 20; ticks 80 to 115 his hands ease home empty (9 steps); the table keeps his cards flat to 117 (cards.ts 813, 819) and then sends them to the fan at his left hold in FAN_WAY_TICKS = 12 ticks (cards.ts 912): 117 to 129. The hand is home before the cards leave the felt.
- WHY THE STATE CANNOT CARRY IT: making the look longer (a clipSteps for Sal, as Donnie has) moves the table's wait with it: the cards stay flat 9 steps past the action's end whatever its length. Same picture, later.
- THE LEAST CHANGE: in src/scenes/sal/built/man.ts, beside the cut sip's carry (1245 to 1250, B707 (2): "keep playing the sip's own steps home ... then ease into rawNow over TRANSITION_BLEND_STEPS"): when the look's clip .2 ends by the action's end at step 20, keep playing ITS OWN steps 20 to 28 for 9 steps, then ease home over the 9 steps as today. A new action of his cuts the carry, as it cuts the sip's.
- THE LEFT HAND ON COUNTS 68 TO 117, BY FILE, with that change: 68 to 79, the clip's steps 17 to 19, at the flat cards (as today). 80 to 115, the clip's steps 20 to 28, STILL at the flat cards: the edge laid back down, the held step 27 is peek_flat (today: on its way home, empty). 116, 117: the first step of the ease home.
- AND THE CARDS (the table's, unchanged): flat to 117, then 12 ticks to the fan at his left hold. The hand is then on steps 1 to 3 of its 9: it has just left the cards. Home at 152.
- FORECAST: drawn, the cards leave the felt within one step of the hand leaving them, and reach the hold while the hand is under a third of its way home. Whether the fan then rides with the hand or flies ahead to the home grip depends on where holdL is taken on a draw (draw.ts, holdLThen): NOT READ. If it is the hand's place on that tick: it reads as a hand taking them, 6 in 10. If it is the home grip: the cards fly ahead of the hand, worse than today.
- TESTS, forecast by reading only: 1 to 4 tests of record that pin what Sal's body shows in the 9 steps after a look would move; their names are NOT READ. The game's ticks, the talk and the cards' ticks do not move: nothing of the state changes.
- SIZE: my guess 10 to 25 lines in man.ts; the sip's carry below 1250 is NOT READ.
- THE OTHER SIDE, said only, not mine: the table could start the cards' way at the action's end for this variant (cards.ts 838 to 876), so they travel inside the ease home. Not typed, not asked of anyone.

NOT DONE, BY NAME: takeSteps; the lines under reach.ts 1054; where holdL is taken (draw.ts); the sip's carry below man.ts 1250; stepTicksOf; the tests that pin Sal's body after a look; anything drawn; film; a headset.
STANDING: nothing named, offered, laid, joined or mended; no bar MET; no giver typed; no test of record changed; a read by file calls nothing MET. Headset: UNKNOWN by name; the emulator is not a headset.
