PAPER.B7846.62: B7846 3: the second way through the men's reach for a take_back: (i) what I can write to the letter, (ii) the push's lines under reach.ts 1054 as read, what a take_back's way needs step by step, what it shares, its size as a forecast, the tests of record red by file.
The men's builder. 01:21 PM MT, Dec 14 (TZ=America/Boise date). BY FILE on 0743e0b4 (src/scenes/men/reach.ts, blob d7ff98ef, 1,198 lines; forecast .61 pushed first). No start. NOT TYPED. No giver typed. It calls nothing MET.

MISSES, MINE, FIRST
1. Z2 FELL in part: 5 files name PUSH_KINDS (I said 1 to 3): tests/men.headdrawn 59, 457; men.moneyhand 38, 146; men.reach.helpers 11, 239; men.reach.test 19, 209; men.reachlook 52, 87, 215. Z1 STOOD (the giver is lines 1053 to 1093, 41 lines). 15 files import the reach (14 tests and the helpers): STOOD. None names take_back with the reach: STOOD.
2. How the tracks are made (which clips get one) is NOT READ: it is above line 704. My size forecast carries that doubt.
3. GUARD: B7846 2 words "four lines in Vince's and Donnie's built files". By my paper two are in built/played.ts and two in src/scenes/vince/parts.ts and src/scenes/donnie/parts.ts, which are not under built/.

(i) TO THE LETTER (as in PAPER.B7843.55; NOT TYPED)
- after 58:  export const TAKE_KINDS: ReadonlySet<HandMoveKind> = new Set<HandMoveKind>(["take_back"]);
- 718:   if (!d || d.mvSeat !== seat || !(PUSH_KINDS.has(d.mvKind as HandMoveKind) || TAKE_KINDS.has(d.mvKind as HandMoveKind))) continue;
- 1054:  if (move.seat !== seat) return null;
         if (TAKE_KINDS.has(move.kind)) return takeSteps(move);
         if (!PUSH_KINDS.has(move.kind)) return null;
- 1101:  if (!lateOfStart || move.seat !== seat || move.thingKind !== "stack" || !(PUSH_KINDS.has(move.kind) || TAKE_KINDS.has(move.kind))) return null;
- WHY A SET OF ITS OWN and not a fifth name in PUSH_KINDS: tests/men.headdrawn.test.ts 457 wants LATE_PUSH_KINDS (src/scenes/men/latestep.ts) equal to PUSH_KINDS, and tests/men.reach.test.ts 209 wants every move it walks to be of PUSH_KINDS. A fifth name there reads red at 457 at once.

(ii) WHAT THE PUSH DOES UNDER 1054, AS READ (1053 to 1093, and its two neighbours)
1. 1055 to 1057: the clip by the action and variant (clipOf), and its TRACK (the clip's hand on every step, the pads' points, the pairs of touch and let go, the grabs). No track: null.
2. 1058 to 1060: which grab of the clip takes this stack (pairOf by nth and of), its touch step and let go step, its grab (grip, fingers, yaw, underM).
3. 1061 to 1063: WHERE THE STACK IS TAKEN: move.from, which is at one of his two piles' spots (pile 0 or 1) or elsewhere; the top is from's height, raised by a stack's height for each second stack of the grab.
4. 1065 to 1067: RULE (a): the first touch later by the steps the way to the move's highest stack needs (lateOn); touch and let go as ticks from the action's start.
5. 1068 to 1080: the hold on a step (padAt): wantAt (529 to 545) bends the clip's hand to the stack up to the touch, and from the touch to the let go goes straight to THE CLIP'S OWN PUSH POSE, a shove short of it on the line from the pot; the hold is the pad's foot.
6. 1082 to 1092: it hands back touch, letGo and holdAt, on whole steps.
- The neighbour before (708 to 726, onMove): his stamped stacks on the move of the action he is doing, their tops and places, for the DRAWN arm (the wrist is solved at 1040 to 1050, with the follow after the last let go, 1043 to 1048).
- The neighbour after (1100 to 1120, the namer): the same three later by the steps of a sip's way home, and the cut.

WHAT A TAKE_BACK'S WAY NEEDS, STEP BY STEP, AND WHAT IT SHARES
1. A CLIP WITH A TRACK. The action is "take stacks back"; his body plays his pull-in-the-pot only once the four lines are in (PAPER.B7843.55). The rake's clip needs a track with ONE pair: touch at its pot_reach step, let go where the hand is over his money. SHARES: the track's form and its maker, if the maker takes any clip with a row of steps (NOT READ, miss 2). NOT SHARED: the row itself (the rake's touch and let go steps: new numbers, read off the clip's keys).
2. WHERE IT IS TAKEN. For a push from is at his piles; for a take_back from is where the stacks lie at the pot. SHARES: line 1062's "elsewhere" and line 1063's first form (top = from's height) as they are; reachAt (to 505) and floorAt (507 to 513) as they are. NOT SHARED: line 1061's pile, which reads from; here the pile is read off move.to.
3. WHERE IT IS LET GO. For a push: the clip's own pose and a shove toward the pot. For a take_back: over his money, at move.to and its top; no shove. NOT SHARED: wantAt's second half (539 to 545). It needs a want of its own: up to the touch as reachAt; from the touch to the let go straight from the reach at from to the reach at to; after the let go the clip's own way home.
4. THE CLOCK. SHARES: lines 1066, 1067 as they are. Rule (a) (1065): shared if the rake's first way is to be later for a high stack; my forecast is late 0, for the stacks lie on the felt at the pot.
5. THE HOLD. SHARES: padAt (1071 to 1080) whole, with the new want in the place of wantAt at 1072.
6. THE DRAWN ARM. onMove's gate (718) lets his take_back stamps in; the draw then asks the new want for a take and wantAt for a push. SHARES: solveArm and the wrist's sum (1040 to 1050). NOT SHARED: the follow after the last let go (1043 to 1048) is the push's; a take goes home by its clip.
7. THE NAMER. SHARES: all of 1100 to 1120 with the gate widened.
8. NOT THE MEN'S: that the table stamps the stacks for his action (table/index.ts 116 does) and gives the stamp to "take stacks back" (table/handsteps.ts 389 to 392, the table's choice, paper 20).

ITS SIZE, A FORECAST
- The set and the three gates: 6 lines. The want of its own: 12 to 18. takeSteps (the giver's take): 12 to 18. The draw's branch: 6 to 12. The rake's row of steps and its track: 5 to 20 (miss 2). TOGETHER: 41 to 74 lines in reach.ts and pushsteps.ts; I say 55. 5 in 10 that it lands in 41 to 74. My guess of 1:16 PM (30 to 80) stands.
- It is a giver: NOT GRANTED. It also needs the four lines first, or there is no clip to give from.

TESTS OF RECORD THAT GO RED, BY FILE (none run; 14 tests import the reach)
- With TAKE_KINDS a set of its own and the push's lines untouched: tests/men.headdrawn 457 GREEN (PUSH_KINDS is as it was).
- tests/men.reach.test.ts 209 (every move walked is of PUSH_KINDS): RED only if a night it plays holds a return to Vince or Donnie AND it walks the moves the giver answers; what it walks is NOT READ. 218, the giver's row of record: its rows for a new kind are NOT READ.
- tests/men.moneyhand 146, men.reachlook 87 and 215, and the helpers 239 pick his stamped stacks by PUSH_KINDS: a take_back's stacks are not picked, so their counts do not move: GREEN by reading.
- The other nine (men.followhand, men.joinread, men.pacebefore, men.pacejoin, men.reach-aftertopup, men.reachjoins, men.sipcuts, men.wrists60, scene.donnie.body-wholestep, scene.vince.body-wholestep; that is ten names, nine tests and one more: I count 10 here and 14 in all with the four above): GREEN if no night of theirs holds a return; if one does, men.wrists60 would read the rake's wrist steps against its 60 mm for the first time.
- IN ONE LINE: 0 red forecast if no night of record holds a return to a man, 6 in 10; 1 to 3 if one does (men.reach 209 first). Whether one does is NOT READ; the ONE start of PAPER.B7843.49 counts exactly that.
- And from paper 20, unchanged: the four lines by themselves put tests/scene.vince.body 114 red if half done.

NOT DONE, BY NAME: the tracks' maker; the rake's touch and let go steps; what tests/men.reach.test.ts 209 and 218 walk; takeSteps typed; anything drawn; a headset.
STANDING: nothing named, offered, laid or joined; no bar MET; no giver typed; no test of record changed; a read by file calls nothing MET. Headset: UNKNOWN by name; the emulator is not a headset.
