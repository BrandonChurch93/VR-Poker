# B6042 (4), B6045 (5), B6052 (3)(4)(5): THE REACH, THE CARRY AND THE WAY HOME, ON PAPER
sal2, written 10:54 PM MT, Dec 10, 2026. No build of any way. No bar moved. No test line added. Nothing named, offered or laid.
The carry's part is the paper at f7cc25e0 (kit/notes/sal2/PAPER.b6041.carry.md); it stands, and section 3 here only adds to it.
Labels: MEASURED (I ran it; the command is given), RECKONED (arithmetic on measured numbers; not drawn), STATED, UNKNOWN.

## 0. The short result
1. THE REACH: by the read no way inside my part brings the hold under 60 mm a whole step on both nights while the touch stays where
   row (a) lets it stand. Straight and even, 8 whole steps (the most row (a) allows): 64.3, 40.0, 67.2, 61.1 mm (nights 3, 7, 11, 12).
   Under 60 mm needs 9 steps on nights 3, 11 and 12: the touch at age 36, 7.2 ticks after the grab mark. So by B6042 (4) no way of
   the reach is built. Three words cannot all hold: 60 mm, the grab mark where it is, the touch within 4 ticks of it.
2. THE SHOULDER steps 121.6, 119.0, 160.6, 116.6 mm in one whole step of the reach: the lean comes on in two or three steps. The
   elbow cannot be under 60 mm while the shoulder is not. The mend is the lean's own (keysPlanAt, mine), which B5845 (2) keeps unbuilt.
3. THE CARRY: as f7cc25e0. Even steps in 7 are 51.8 to 56.2 mm on the measured chords; in 9, 40.3 to 43.7 mm.
4. THE WAY HOME: the hold is under 60 mm on three nights and 60.3 mm once (night 12, age 68). Its red is the elbow at age 84
   (113.5, 105.0, 121.8, 216.5 mm), which way (d) was built for and did not mend. No further way passes a read tonight.
5. THE ACTION'S LENGTH does not hold it: reach 9 steps + carry 7 steps = 64 ticks, 8 ticks left of 72. Inside ages 0 to 84 (the
   part's own end) it holds with a way home of 5 steps (39.2 to 45.9 mm even), and only with the carry in 7.
   PUT RIGHT 11:17 PM MT (section 11): that puts the let go at age 64, 6 ticks after the release mark, and row (a) asks the let go
   within 4 ticks of it. I had weighed only the row's first half. It fits by ticks and it breaks row (a) as the release mark stands.
6. THE TOUCH'S 30 mm is height, and no way of timing changes it: the hand's lowest drawn point is 5.2 to 9.2 mm over the felt from
   age 24 to 60 and the hold stands about 33.6 mm above that point. 8 mm lower puts the skin at or in the felt.
7. THE OTHER MEN'S MONEY (B6052 (4)), MEASURED: the piles are the pot by the table's own stamp, but they are NOT on their way. They
   STAND at the pot's place and it is the hand that goes into them, 26 of 26, 44 of 44 and 74 of 74 point-ticks while they stood.
   My word of 10:36 PM ("the pot on its way") was wrong in that. A take 4, 8 and 12 ticks later (nights 3, 7, 12) reads none: RECKONED.
8. THE SHORT ACTION (B6052 (3)): four files, three of them the puppet's. Each mend in words is in section 7 with its cost.

## 1. What in my part sets the reach's 7 whole steps and the touch at age 28
- src/scenes/sal/built/keys.ts (mine): KEYS_TICKS = touch 28, letGo 56, end 72, rest 84. 28 ticks / 4 = 7 whole steps (ages 4 to 28).
- Why 28: the puppet's grab mark stands at 0.4 of the action's written 72 ticks = age 28.8 (src/scenes/sal/puppet/actions.ts, the
  action "take the keys", line 335 on; not mine; B6017: the grab mark stays). Row (a) of tests/scene.sal.keys-part.test.ts asks the
  touch within 4 ticks of that mark, so the touch can stand at age 32 at the latest: 8 whole steps.
- The way: way() eases by u*u*(3 - 2u) and lifts by sin(pi*e) * KEYS_WAY_RISE_M (40 mm). The place it goes to is the keys' own,
  (0, 744, -70) with KEYS_HOLD_OVER_M 8 mm over; the place it starts from is the clip's hold at that tick, which is not mine to choose.
- The lean: keysPlanAt gives 25 deg over 140 mm of the place's distance from his rest shoulder, times the arm's weight
  (KEYS_BLEND_TICKS 10). It is at its full 25 deg within three whole steps, and the shoulder goes with it.

## 2. THE REACH: the read, and each way against it
MEASURED (on the join in the working tree alone: rows' commit 6a6963ec + keysend.ts of 7ed25e2f, rough;
`PL_SEED=N npx vitest run tests/zz.b6042.places.test.ts --project unit`, exit 0 four times; prints at c901128a,
kit/notes/sal2/prints/b6042/places.join.seedN.txt and places.join.sums.txt):
| night | hold, age 0 to 28, straight | largest step now: hold / elbow / shoulder (age) | shoulder's chord | stretch at the touch |
|---|---|---|---|---|
| 3 | 514.6 mm | 108.8 (8) / 178.7 (12) / 121.6 (12) | 304.8 mm | 1.000 (544.9 of 545.0 mm), ages 24 to 32 |
| 7 | 320.2 mm | 74.6 (20) / 218.6 (4) / 119.0 (8) | 351.3 mm | 0.852 |
| 11 | 537.7 mm | 178.3 (8) / 466.1 (12) / 160.6 (8) | 325.7 mm | 0.850 |
| 12 | 488.7 mm | 103.6 (16) / 208.3 (4) / 116.6 (16) | 351.3 mm | 0.860 |
Ways for the hold (RECKONED on the straight chords; a drawn way is never shorter than its chord, so each number is a floor):
| way | touch at age | nights 3, 7, 11, 12, mm a whole step | ticks | row (a) | by the read |
|---|---|---|---|---|---|
| R0 as it is: ease, 7 steps | 28 | 108.8, 74.6, 178.3, 103.6 (MEASURED) | 0 | holds | red |
| R1 even, no ease, 7 steps | 28 | 73.5, 45.7, 76.8, 69.8 | 0 | holds | cannot: not built |
| R2 even, 8 steps | 32 | 64.3, 40.0, 67.2, 61.1 | 4 | holds, at its edge | cannot: not built |
| R3 even, 9 steps | 36 | 57.2, 35.6, 59.7, 54.3 | 8 | breaks (7.2 ticks after the mark) | under 60 by 0.3 mm on night 11; needs a ruling on row (a) or the mark |
| R4 even, 10 steps | 40 | 51.5, 32.0, 53.8, 48.9 | 12 | breaks (11.2 ticks) | under 60 with 6 mm of room; same ruling |
| R5 the keys lie nearer him | 28 or 32 | needs a chord of 480 mm (8 steps): 34.6, 57.7, 8.7 mm nearer on nights 3, 11, 12; or 420 mm (7 steps): 94.6, 117.7, 68.7 mm nearer | 0 or 4 | holds | the table's file, not mine (B5503); not read |
| R6 the mark later in the action | 36 | as R3 | 8 | holds if the mark is at 0.5 | the puppet's actions.ts, not mine; B6017 keeps the mark |
- R1 and R2 are the only ways that are mine alone and inside every standing word. Neither can come under 60 mm on nights 3, 11
  and 12, so by B6042 (4) neither is built. I propose no build of the reach.
- What each does to the touch's 30 mm: nothing (section 5). To the elbow's place over the felt (row (i)): UNKNOWN for all; (i) is
  green on night 3 and red on night 7 as it stands and no way here was drawn. To the hand's room over the money: R3 and R4 put the
  hand over the keys 8 and 12 ticks later, which is where section 6 reckons the other men's piles empty on nights 3, 7 and 12.
- The shoulder: even over 7 steps its chord is 43.5 to 50.2 mm a step, over 9 steps 33.9 to 39.0 mm (RECKONED). So the lean spread
  evenly over the whole reach brings the shoulder under 60 mm without a tick. That is the lean's change, kept unbuilt by B5845 (2);
  I name it and build nothing. With it unbuilt, no way of the hold brings the elbow under 60 mm: the elbow hangs from the shoulder.
- The elbow itself under even steps of hold and shoulder: UNKNOWN. I have no read that draws it without a build.
- Night 3 is at full stretch at the keys (1.000 from age 24 to 32). Going into and out of the stretch the elbow steps 127.5 and
  134.0 mm whatever its side (MEASURED, prints/b6041/elbowside.read1.seed3.txt). Only R5, or more lean than 25 deg, takes it out.

## 3. THE CARRY: what the places read adds to f7cc25e0
- MEASURED chords of the hold, age 28 to 56: 362.9, 391.5, 393.7, 391.3 mm (the earlier paper reckoned on 398.2 mm).
- Largest whole steps now, hold / elbow / shoulder: 85.0 / 134.0 (age 36) / 66.7 (48); 86.6 / 113.1 (44) / 74.2 (44);
  87.1 / 109.6 / 73.4; 86.6 / 108.7 / 71.7 mm. The shoulder is over 60 mm on the carry too: the lean going off (section 8, read 1).
- Even in 7 steps (way A, no tick): 51.8, 55.9, 56.2, 55.9 mm flat. Even in 9 (way C, 8 ticks): 40.3, 43.5, 43.7, 43.5 mm.
- Row (i) and the room over the money under A or C: UNKNOWN, not drawn. The touch's 30 mm: not changed by either.
- The way I would take is still C, and it still waits on the first table's place (B6041 (5), B6045 (5)). With the reach in 9
  steps as well, C does not fit before age 84 (section 4); A does, with 3.8 to 8.2 mm of room under the bar.
  PUT RIGHT 11:17 PM MT (section 11): C, D, E and F of f7cc25e0 let go at ages 64, 64, 68 and 72: 6, 6, 10 and 14 ticks after the
  release mark at age 58. Each breaks row (a)'s second half as that mark stands. A (56) and B (60) hold it. I take back C as my word.

## 4. THE WAY HOME, and whether the action's length holds all three
- MEASURED chords of the hold, age 56 to 84: 197.7, 195.9, 199.9, 229.4 mm. Largest whole steps now, hold / elbow / shoulder:
  51.8 / 113.5 (84) / 39.5; 50.9 / 105.0 (84) / 38.4; 52.6 / 121.8 / 39.4; 60.3 (68) / 216.5 (84) / 40.9 mm.
- The hold: even in 7 steps is 28.0 to 32.8 mm; even in 5, 39.2 to 45.9 mm; even in 4, 49.0 to 57.4 mm. Under 60 mm either way.
  Night 12's 60.3 mm at age 68 is the ease's middle and goes with the ease.
- The elbow at age 84 is where the arm's weight goes out (KEYS_BLEND_TICKS: 0.896, 0.352, none) and the rig's elbow at a low
  weight does not stand near the clip's. Way (d) (114765f1) was built for it and closed NOT MET: (h) 124.6 / 126.0 mm.
  I have no other way for it that I have read. UNKNOWN; none proposed.
- The length. Reach 9 steps (36 ticks) + carry 7 (28) ends at age 64; 8 ticks are left of the written 72: two steps of 98.0 to
  114.7 mm. So inside the action's 72 ticks the three do NOT fit under 60 mm. Inside the part's own end, age 84 (the default of
  B6052 (2)): reach 36 + carry 28 + home 20 = 84, home in 5 steps of 39.2 to 45.9 mm (RECKONED). With the carry in 9 the home has
  12 ticks: 65.3 to 76.5 mm, over. With the reach held at 8 steps (row (a) kept) everything fits and the reach stays red.
  PUT RIGHT 11:27 PM MT (B6068 (1)): "reach 36 + carry 28 + home 20" lets go at age 64, 6 ticks after the release mark (age 58). It
  breaks row (a)'s second half as that mark stands. The fit above is a fit by ticks only. Section 14 has the table.
- A hand at rest at age 84 is 12 ticks after the action ends, as now. UNKNOWN what his next action's arm does in those ticks.

## 5. THE TOUCH'S 30 mm (the row "keys moving with no hand"; B6045 (5), read 2)
- MEASURED (the places read): the hold over the felt at the touch 41.2, 41.3, 50.0, 40.2 mm = 37.2, 37.3, 46.0, 36.2 mm over the
  keys in height; flat distance hold to keys 20.8, 10.1, 13.6, 10.5 mm. The part asks 8 mm over the keys = 12 mm over the felt.
- MEASURED: from age 24 to 60, on all four nights and on every whole step, the lowest bone (little_3_R) stands 26.5 to 30 mm and
  the lowest drawn point of the hand 5.2 to 9.2 mm over the felt. The hold is about 33.6 mm over that lowest point.
- So the cause I carried as UNKNOWN is this: the hand cannot come lower, because its own lowest skin is at the felt. At the
  part's 12 mm the skin would stand about 21 mm under the felt.
- By files, WHAT keeps it there (RECKONED, a candidate, not measured): after keysHandOver in src/scenes/sal/built/man.ts (mine,
  lines 2377 to 2388 on a484f8f5) liftBlendClearance(servePlan.side) runs because the keys' plan has carrying: false. It turns the
  arm about the shoulder (0.35 rad a round at the most, 5 rounds) until every probe and tip stands 0.002 + 0.03 * weight over the
  felt. Which line does the lifting is UNKNOWN; a print inside man.ts would say, and I add none without the lead's word.
- What follows for the row (RECKONED): with the flat distance as it stands, 30 mm from hold to keys needs the hold 15.6, 9.1,
  19.3 and 8.1 mm lower (nights 3, 7, 11, 12). The lowest drawn point, 5.2 to 9.2 mm over the felt now, would then stand between
  about 14 mm under the felt and 1 mm over it. By the read a lower hold alone cannot be drawn with the skin clear of the felt on
  both nights: not built.
- Ways that are not timing, none read: T1 the hand's own shape at the keys (flatter fingers, so the hold is less than 33.6 mm over
  its lowest skin; mine, Sal's built hand shapes; UNKNOWN by how much). T2 where on the hand the keys ride (the table's keysend.ts;
  not mine). T3 the row measuring from the hand's skin and not from the hold (a bar; no bar moves; I do not ask for it).

## 6. THE MONEY: the roll at ages 64 to 67 (B6042 (6)) and the other men's piles (B6052 (4))
### 6.1 The other men's piles, MEASURED
Words pushed first at 4f877226 (kit/notes/sal2/WORDS.b6052-4.md). Then, disk 1,638 MB before and after:
`PT_SEED=N npx vitest run tests/zz.b6052.pot.test.ts --project unit` for N = 3, 7, 12, exit 0 three times, ended 10:49:38 PM, on
the join in the working tree alone, rough. Prints: kit/notes/sal2/prints/b6052/pot.join.seedN.txt (this commit).
| night | the table's events (one tick) | the take | piece (whose now) | point-ticks: world / drawn | while it moved / stood | ages |
|---|---|---|---|---|---|---|
| 3 | pot_pushed to Donnie, keys_lost: 101160 | 101164 to 101236 | stack.Donnie.3 (Donnie) | 26 / 26 | 0 / 26 | 24 to 25 |
| 7 | pot_pushed to Donnie, keys_lost: 72514 | 72516 to 72588 | stack.Sal.20 (Donnie) | 40 / 40 | 0 / 40 | 24 to 27 |
| 7 | | | stack.You.3 (Donnie) | 4 / 4 | 0 / 4 | 24 to 27 |
| 7 | | | stack.You.5 (Sal's own, no stamp) | 4 / 4 | 0 / 4 | 4 to 7 |
| 12 | pot_pushed to Vince, keys_lost: 64885 | 64888 to 64960 | stack.Vince.7 (Vince) | 62 / 62 | 0 / 62 | 24 to 32 |
| 12 | | | stack.You.19 (Vince) | 12 / 12 | 0 / 12 | 24 to 26 |
| 12 | | | roll.Sal.0 (Sal's own, no stamp) | 8 / 8 | 0 / 8 | 64 to 67 |
- The table's own stamp on every other man's piece when hit: mvKind pot, mvSeat the winner, mvFirst the tick after pot_pushed,
  mvSince the very tick the take begins, from the pot's place (-54.0, 749.0, -1.7) (and (-84.4, 755.0, 2.2), (83.1, 755.0, 42.8)).
  So: they ARE the pot, and the winner's pull of it begins on the same tick as Sal's take.
- They are NOT on their way when hit. Each stands at its place in the pot at every whole step from age 0 until it leaves the
  table's list: gone by age 28 (night 3; night 7's stack.You.3; night 12's stack.You.19), by age 32 (night 7's stack.Sal.20), by
  age 36 (night 12's stack.Vince.7). They are on the list again at the winner's seat from age 56, 60 and 64. Where a piece is
  between (in the winner's hand, I take it) was not read: UNKNOWN.
- WHICH PATH CROSSES: the hand's. The pot stands; the hand, over the keys from age 24, reaches into it. The keys lie at
  (0, 744, -70) and the pot's first pile at (-54.0, 749.0, -1.7): 87.1 mm between their middles, and a banded stack is 134 by 63 mm.
- The world's place and the drawn place give the same counts on all three nights: row (j) reads what is drawn.
- MY SLIP: at 10:36 PM I reckoned these as "the pot on its way to its winner". The stamp is the pot's; the "on its way" was
  wrong. Nothing was built on it.
### 6.2 A take that begins after the pot has gone (RECKONED: the hand's drawn points kept as they were, set against the drawn
piles D ticks later; the hand is not redrawn from a later rest and the keys are not moved)
| night | D = 0 | D = 4 | D = 8 | D = 12 and every D to 96 |
|---|---|---|---|---|
| 3 | 26 | 0 | 0 | 0 |
| 7 | 44 | 30 | 0 | 0 |
| 12 | 74 | 52 | 13 | 0 |
- So: yes. A take that begins 4 ticks later (night 3), 8 (night 7) and 12 (night 12) reads no point of his hand in another man's
  pile at any age 0 to 84; 12 ticks, three whole steps, empties that part of row (j) on all three nights.
- It does NOT empty row (j): Sal's own money stays in it, 4 point-ticks at ages 4 to 7 on night 7 (stack.You.5) and 8 at ages
  64 to 67 on night 12 (roll.Sal.0), at every D. And night 11 is not in this read.
- The same is reached without waiting by a touch that is later in the take (R3, R4: 8 and 12 ticks). Night 12 needs the whole 12.
- Who would make a take begin later: the game (keys_lost a pace after pot_pushed) or the puppet (the take waiting on another
  man's pull). Neither file is mine. In my part alone only the touch's age moves, and that is section 2's ruling.
### 6.3 The roll at ages 64 to 67
- MEASURED (10:35 PM money rows; places read): roll.Sal.0 lies at (-155.0, 767.0, -340.0), 66 by 54 by 54 mm, its top 54 mm over
  the felt, 100.4 mm from the kept place (-83.0, 744.0, -459.5) to its side, on the little finger's side of the hand.
- At age 64 the hold is 64.9 mm over the felt and 28.3 mm flat from the kept place; the hand's lowest drawn point is 28.1 mm over
  the felt, under the roll's top. At age 68: 108.6 and 71.8 mm. Rough: 7.6 mm inside (night 11) and 6.2 mm (night 12) at ages 64
  to 67. Film: inside from age 48, 10.7 and 6.6 mm. Least room on the carry, rough: 1.7 / 2.5 mm at age 48.
- So the hand leaves the kept place sideways before it is over the roll's top, and on film it comes in beside it too low as well.
- Ways, none drawn (RECKONED): W1 up first: the way home rises before it goes across, so the lowest point is over 54 mm at age
  64: the hold about 93 mm over the felt, 52 mm more than at let go in two whole steps, 26 mm a step beside 14 mm flat: under
  60 mm. Costs no tick. It does nothing for the film's ages 48 to 56 on the carry, which need the same on the way in: the carry's
  lift (KEYS_CARRY_RISE_M 30 mm at the middle, none at its end) held to the end and let down at the place.
  W2 the kept place further from the roll: the table's file. W3 the hand turned so its little finger's side is not toward the
  roll: UNKNOWN, a hand shape, not read.
- UNKNOWN: whether W1 puts the keys' own drop over the 60 mm rule in height, and what row (i) reads under it.

## 7. THE SHORT ACTION (B6052 (3), B6053)
### 7.1 The limits of my scratch read, in my words
`SH_SEED=N npx vitest run tests/zz.b6042.short.test.ts --project unit`, nights 11 and 3, exit 0 (prints/b6042/short.seed11.txt,
short.seed3.txt at 04bce8e1). It ran the night's engine alone: no built man was seated and the talk list was not read. So its
tick numbers are that run's and not the rows' (night 3's take begins at 95852 there and at 101164 with the built man seated and
the list read). What it MEASURED: on night 11 pot_pushed to Sal and keys_lost on one tick (36566); "pull in the pot" 36568 to
36608 (40 ticks) with "take the keys" waiting; "take the keys" 36608 to 36636 (28 ticks). On night 3 (pot to Donnie) the take is
72 ticks. NOT measured: the two lengths with the built man seated. The rows on the join read 85 ticks of a window there, which
does not say the action's length. The cause below is BY FILES.
### 7.2 The lines (as on 6a6963ec)
- src/game/game.ts (the game's; not mine), line 897: `this.emit({ kind: "pot_pushed", to: result.winners })`; line 905, in the
  same call: `this.emit({ kind: "keys_lost" })`. One tick.
- src/scenes/sal/puppet/respond.ts (the puppet's; STATED the engine's owner, B191, kit/PROGRESS.md line 810), line 95:
  pot_pushed gives the winner `{ action: "pull in the pot", must: true }`; line 104: keys_lost gives the dealer
  `{ action: "take the keys", must: true }`. When Sal is both, two musts on one step, the pull first.
- src/scenes/sal/puppet/system.ts, lines 736 to 739: the seconds of each must; `squeeze = runMostSeconds(seconds) / totalSeconds`;
  each gets `ticksOf(seconds[i] * squeeze)`. Lines 746 to 751: the first starts, the rest wait in his queue.
- src/scenes/sal/puppet/actions.ts, lines 76 to 82: runMostSeconds is the seconds of the LAST, "because the game's pace runs on
  from the last thing it asked and gives no more time for the ones before".
- The sum (RECKONED): 1.8 s + 1.2 s squeezed into 1.2 s: 0.72 s and 0.48 s = 43.2 and 28.8 ticks, floored to whole puppet steps:
  40 and 28. The same as measured.
- In my part: keys.ts holds fixed ages (28, 56, 72, 84). In a take of 28 ticks the grab mark falls at age 11.2 and the keys
  leave 17 ticks before my touch.
### 7.3 Mends in words, with what each costs
| mend | whose file | the take's length | what it costs | by the read |
|---|---|---|---|---|
| S1 each must keeps its own seconds (no squeeze) | system.ts | 72, after a pull of 108 | every run of two for every man grows (top up then call or raise): the game's pace gives no more time, so the next thing the game asks arrives inside the run; and by lines 746 to 751, with orderedRowsWhole false, a new must REPLACES the queue: the waiting take can be thrown away | on night 11 none in 421 ticks (7.4); UNKNOWN whether the longer run moves the game |
| S2 the squeeze kept for all runs but this pair; the take waits its turn at its own 72 | system.ts or respond.ts | 72, begins 40 or 108 ticks after keys_lost | as S1 but for this pair alone; the keys lie on the felt that long after they are lost; Sal deals next, and that must can replace the waiting take | UNKNOWN, the same |
| S3 the take first, the pull after | respond.ts | 40 (0.72 s) | still short: the pull's 1.8 s is then the last, squeeze 0.6 | cannot: 40 is not 72 |
| S4 keys_lost a pace after pot_pushed | game.ts | 72 | the night's ticks change on every night with a keys' hand after that hand: every row that pins a tick of such a night | UNKNOWN which rows |
| S5 my part scales its ages to the action's real length | keys.ts (mine) | 28 | touch at age 11, let go at 22: a reach of 537.7 mm in 2 or 3 whole steps, 179 to 269 mm a step | cannot come under 60 mm: not built |
| S6 on such a night Sal pulls the pot and the take is not a must (it waits as a may until he is free) | respond.ts | 72 if it starts | a may can be dropped; the keys could lie unclaimed | UNKNOWN |
- The puppet's other rows a change of the squeeze touches, by name (read by files, none run): tests/scene.sal.ended-pace.test.ts
  (row 1 pins the squeezed top up of 24 ticks at step 21); tests/men.squeeze.test.ts (B752: a push squeezed to 28 ticks, the
  table PUSH_LEAST_TICKS and pushVariantFor); tests/scene.sal.plainchange.test.ts (its header names a squeezed call).
- STRUCK 11:19 PM MT, wrong by the file: "The row I reckon would be seen red first under S1: tests/scene.sal.ended-pace.test.ts,
  row 1, because it reads the 24 ticks themselves." Rows 1 to 4 of that file make their state by hand with 24 ticks written in
  (GIVEN = 24) and row 5 compares the entry with whatever the puppet gave; tests/men.squeeze.test.ts gives its lengths by hand too.
  None of the three reads the squeeze of system.ts, so by their words none turns red under S1 or S2 (section 13 has them read).
  What I read by files as the row that would under S1: tests/men.test.ts, "every action of the game ends before the game asks the
  same man for the next one" (line 434 on 6a6963ec). RECKONED, not run.
- With nothing mended, the rows red first are mine: (f), (g) and (j) on night 11 in tests/scene.sal.keys-part.test.ts, as read.
- My word, if asked: S2, in the puppet's owner's hands. The read I asked of myself is in 7.4; what is left is whether the game
  waits on the puppet.

### 7.4 ADDED 10:57 PM MT: Sal's next must, MEASURED with the built man seated (my default of the 10:54 PM mail)
Words first at a9cc4725 and 9d2200ce. `NM_SEED=N npx vitest run tests/zz.b6052.nextmust.test.ts --project unit`, nights 11 and 3,
then night 11 again with the read's end printed; exit 0 three times; on the join in the working tree alone, rough; disk 1,638 MB
before and after; ended 10:56:56 PM. Prints: prints/b6052/nextmust.join.seed11.txt, nextmust.join.seed3.txt, nextmust2.join.seed11.txt.
- Night 11, built man seated, talk list read: keys_lost and pot_pushed to Sal at tick 39780; "pull in the pot" 39784 to 39824,
  40 ticks, with "take the keys" waiting; "take the keys" 39824 to 39852, 28 ticks. So 40 and 28 stand with the built man seated.
  That UNKNOWN is closed.
- Night 11: from then to the read's end at tick 40201, 421 ticks after keys_lost, with the night not over, the world names no
  other action for Sal. A take that waited its turn at full length (S1 or S2: 4 + 108 + 72) would end 184 ticks after keys_lost,
  237 ticks before the read's end. So on night 11 no next must of his falls inside it, as the night runs now.
- Night 3: Sal's next action of the game is "gather the cards", 416 ticks after keys_lost.
- STILL UNKNOWN: whether a longer run would itself move what comes next. BY FILES: the note at respond.ts lines 91 to 94
  (B931 (2)) says hand_ended is the pot + 120 ticks, the table gathers the cards then, and a gather of Sal's once "blocked
  hand_ended via mayMove(Sal) until actionUntil + 1". A run that ends 184 ticks after keys_lost stands 64 ticks past that + 120.
  I have not read mayMove or the table's index.ts for it, and on night 3 his gather began 416 ticks after, not 120. So: a
  candidate cost of S1 and S2 is that the table's gather waits on him; not measured.
- BY FILES, new: the action "take the keys" is of kind "react", not "game" (the read prints the kind). By system.ts line 716 a man
  with an empty queue in an action that is not of the game is free, and by line 759 a free man may begin a may. So a may can cut
  the take once it has begun. It did not on nights 3, 7, 11, 12. UNKNOWN whether it does on another night.
- NOT READ: the game's happenings in that span. world.game.happenings held 0 entries at the read's end; it is the tick's own
  list, so my count from its length saw nothing. Part 2 of the words read nothing and I claim nothing from it.
- MY SLIP in the runner: the second run's print file was first filled from the first run's log (one name in the runner was not
  changed). The file in this commit is made again from the second run's own log; the first five lines are the same in both.

## 8. The two reads by files of B6045 (5)
1. THE LEAN'S FALL of 6.8 and 7.4 deg in one whole step (the left hold's red on the carry). File: src/scenes/sal/built/keys.ts,
   keysPlanAt, lines 104 to 118 on a484f8f5. MINE. `need = clamp((d + 0.055 - (palmReachM - 0.14)) / 0.14, 0, 1) * 25 deg`, d the
   distance from his rest shoulder to the hold's place, times the arm's weight; man.ts line 2002 applies it (serveRig.applyLean).
   25 deg over 140 mm is 0.179 deg a mm: 6.8 and 7.4 deg are 38 and 41 mm of d in one whole step. The sum is the take-off's own
   (takeoff.ts, leanForTarget), carried into the keys' part. The same sum sets the shoulder's 117 to 161 mm on the reach.
2. THE HOLD'S 37.2 AND 37.3 mm OVER THE KEYS: section 5. MEASURED that the hand's lowest drawn point is at 5.2 to 9.2 mm over the
   felt; BY FILES the candidate is liftBlendClearance in src/scenes/sal/built/man.ts (MINE); which line lifts is UNKNOWN.

## 9. UNKNOWN, in one place
- The elbow under any even way (no read draws it without a build). Row (i) under any way.
- Which line holds the hand up (section 5). What flatter fingers would give (T1).
- Where the pot's piles are between leaving the table's list and lying at the winner's seat.
- Whether a longer run of Sal's moves the game's next tick (7.4). Whether a may cuts the take on another night (7.4).
- (Closed in 7.4: Sal's next must on night 11; the lengths 40 and 28 with the built man seated.)
- Whether B5845 (2) would let the lean be spread; I treat it as kept unbuilt.
- What his next action's arm does in the 12 ticks after the action's end.
  (READ in part, section 15.2: the next action is idle on nights 3, 7, 12; the arm's draw not read.)
- What holds end_hand for the 7 and 13 ticks after +120 on nights 11 and 12 (section 15.1).

## 11. ADDED 11:21 PM MT (B6058 (3)): THE GRAB MARK, every reader of it, and the reach in 9 with the mark moved. BY FILES; no run, no build
All lines as on 6a6963ec unless said.
### 11.1 What sets it
- src/scenes/sal/puppet/actions.ts (the puppet's), lines 335 to 344, the action "take the keys": seconds fixed(1.2); two keys:
  `{ at: 0.4, R: R("pot", 0.03), holdR: "keys", mark: "grab" }` and `{ at: 0.8, R: R("money", 0.05, 0.1), holdR: null, mark: "release" }`.
- src/scenes/sal/puppet/api.ts, lines 137 to 143, marksOf: the mark's tick is `actionSince + Math.round(key.at * (actionUntil -
  actionSince))`. For 72 ticks: grab at age 29 (28.8), release at age 58 (57.6). For the short 28: grab at age 11, release at 22.
- So ONE number, the key's `at`, sets three things at once: the mark's tick, the tick the stand-in puppet's right hand is at the
  pot (pose.ts line 308 on, toldAt reads the same keys), and the tick the puppet says he holds "keys" (pose.ts lines 369 to 384).
### 11.2 Every reader
| reader | file and lines | whose | what it does with the grab mark of the take |
|---|---|---|---|
| marksOf, actionMarks, marksNow | src/scenes/sal/puppet/api.ts 137 to 146 | the puppet's | makes the tick |
| the puppet's pose and hold | src/scenes/sal/puppet/pose.ts 308, 369 to 384, 596; draw.ts 155; system.ts 428 to 434 | the puppet's | reads the key's `at`, not the mark: the stand-in's hand and its held thing move with it |
| stepKeysTaken | src/scenes/table/keysend.ts 106 to 111 (119 to 124 on 7ed25e2f), called from src/scenes/table/index.ts 366 to 368 | the table's | begins the keys' way two ticks before the mark, so the world's keys first leave the middle on the mark's tick |
| the sound | src/sound/system.ts 251 to 264 (soundsOfMarks) | the sound's | reads every man's marks; its table MARK_SOUNDS (246 to 248) has one row, "drum the rail" / "knock": no sound hangs on this mark today |
| the deal's record | src/scenes/table/index.ts 218 to 221; src/capture/testing/drawwait.ts 75 | the table's; the capture's | read "card:" marks of the deal only: not this mark |
| my part | src/scenes/sal/built/keys.ts 28 (KEYS_TICKS) and its header lines 3 to 17; keysMoveOf 81 to 101 | mine | does NOT read the mark: the ages 28 and 56 are written numbers, and the move's first tick is the action's or the table's stamp |
| row (a) | tests/scene.sal.keys-part.test.ts 182 to 184, 272 to 273 | mine | the touch within 4 ticks of the grab mark; the let go within 4 ticks of the release mark |
| K4 and its giver | tests/table.keysend.test.ts 173 to 176, 201 to 203, 211 to 218, 242 to 245 | the table's | makes a giver whose touch IS the grab mark and whose let go IS the release mark; K4: off the middle no later than the grab mark's tick |
| the nights' record | tests/men.test.ts 204 | the puppet's | lists every mark of every started action; I found no line there that pins this one (not read to the end) |
| other "grab" words | built seconds.json, glass.json, head.json, holds.measured.json ("grab": a clip's step of the glass); src/shop/* (a hand on a man) | others' | not this mark |
- tests/sound.businessmark.test.ts line 104 gives a "grab" row of its own to the sound with a business action: not the take.
- NOT READ: src/core/HANDOVER.md beyond the grep; tests that read marks through men.test.ts's record.
### 11.3 The reach in 9 whole steps with the mark moved by the least (RECKONED on the measured chords of section 2)
- The touch at age 36. Row (a) needs the grab mark at age 32 or later. It stands at 29. THE LEAST IS 3 TICKS: `at` from 0.4 to
  between 0.4375 and 0.4514 (31.5 to 32.5 of 72; 4/9 = 0.4444 is age 32 exactly). The touch then stands 4 ticks after the mark.
- What moves with it, by the readers above: the table's keys leave the middle 3 ticks later (the world's place at age 32, their
  way begun at age 30); the stand-in's hand is at the pot 3 ticks later; K4's own giver touches at age 32. Drawn with my part the
  keys stand till my touch at age 36 whatever the mark (onmove.ts: standing till his touch): 4 ticks after the world's keys have
  left. That gap is 1 tick today (touch 28, mark 29, the other way round). UNKNOWN what the table's rows make of 4.
- WHAT IT LEAVES, and here the paper's section 4 was wrong: row (a)'s second half holds the let go within 4 ticks of the release
  mark, age 58. With the release mark where it is the let go stands at age 60 at the latest: the carry has 6 whole steps.
  Even and straight: 60.5, 65.3, 65.6, 65.2 mm (nights 3, 7, 11, 12). OVER 60 mm on all four. So with the grab mark alone moved
  the reach comes under and the carry goes red. By the read it is not a way.
- With the release mark moved too, by the least, 2 ticks (age 58 to 60; `at` from 0.8 to between 0.8264 and 0.8403): let go at
  age 64, carry in 7 steps 51.8, 55.9, 56.2, 55.9 mm; way home ages 64 to 84 in 5 steps 39.5, 39.2, 40.0, 45.9 mm. All under
  60 mm, even and straight, RECKONED; the least room is 0.3 mm (the reach, night 11, 59.7 mm) and 3.8 mm (the carry).
| part | ages | whole steps | nights 3, 7, 11, 12, mm a step, even and straight | marks |
|---|---|---|---|---|
| reach | 0 to 36 | 9 | 57.2, 35.6, 59.7, 54.3 | grab 29 to 32 (+3) |
| carry | 36 to 64 | 7 | 51.8, 55.9, 56.2, 55.9 | release 58 to 60 (+2) |
| way home | 64 to 84 | 5 | 39.5, 39.2, 40.0, 45.9 | none; at rest 12 ticks after the action's end, as now |
- WHAT IT DOES NOT GIVE: the shoulder and so the elbow (section 2: the lean), the touch's 30 mm (section 5), the elbow at age 84
  (section 4), row (i). Each number is a floor: a drawn way with any rise or ease is longer than its chord. The reach on night 11
  has 0.3 mm and on night 3 2.8 mm; with the 40 mm rise of way() as it is, neither would hold. So even with both marks moved the
  reach in 9 is under 60 mm only as a flat, even, straight way. In 10 steps (touch at 40, the grab mark at 36 or later, +7) it
  is 51.5, 32.0, 53.8, 48.9 mm, and then the carry has 6 steps before age 64 or the way home 4 after 68.
- Night 11 as it runs (the take 28 ticks long) holds none of this: section 7.
- Nothing here is built, and B6058 (2) rules that tonight none of the three moves.

## 12. ADDED 11:21 PM MT (B6058 (5)): the table's gather and Sal's action. BY FILES; no run
All lines as on 6a6963ec.
- THE STEP: hand_ended is said by the game's step end_hand (src/game/game.ts 911 to 927). The night makes that step due
  `paceSeconds.gatherCards` after the step before it (src/game/night.ts 224 to 225 and 283; src/game/gaps.ts 41: 2 s = 120 ticks)
  and, being a dealer's step (night.ts 64, DEALER_STEPS), asks `hook.mayMove(dealer)` before it advances (night.ts 355 to 356,
  372 to 373).
- THE GATE: mayMove (src/game/system.ts 81 to 100; the same in src/scenes/sal/puppet/night.ts 84 to 87) says no while the man's
  `busyUntil` is not null and the tick is under it; then the rows' gate, which needs config.game.orderedRowsWhole true (it is
  false: config/showcase.json line 617); then the talk's own mayMove (src/talk/adapter.ts 228 to 233).
- WHO IS BUSY: src/scenes/sal/puppet/system.ts line 547: `s.busyUntil = def.kind === "game" ? T + busyTicks : null`. "pull in the
  pot" is of kind game: the gather is held until its end. "take the keys" is of kind react (actions.ts 335 to 336): it writes
  busyUntil null. THE TAKE HOLDS NOTHING.
- SO, MEASURED BY FILES: the table's gather at the pot + 120 ticks is still held by an action of Sal's until its end, but only by
  an action of kind game. As the night runs the pull ends 44 ticks after keys_lost and holds nothing at + 120; the take never does.
- A TAKE ENDING AT + 184 would not hold the gather. It is the other way round: on hand_ended the table gathers (src/scenes/
  table/index.ts 126 to 128) and respond.ts line 96 gives Sal the must "gather the cards"; by system.ts 734 to 751 that must cuts
  what he is doing and replaces his queue. Under S1 (pull + 4 to + 112, take + 112 to + 184) a hand_ended at + 120 would cut the
  take at its age 8. Under S2 with the pull left at its squeezed 40 (take + 44 to + 116) the take ends 4 ticks before + 120.
- WHAT THE NIGHTS SHOW (MEASURED, section 7.4): hand_ended does not come at + 120. Sal's gather begins 416 ticks after keys_lost
  on night 3, and on night 11 not within 421. Something holds end_hand about 296 ticks longer. By the files the only holder left
  is the talk's mayMove (a man saying a line). UNKNOWN BY NAME: that it is the talk, and that it would hold as long on every night.
  READ 11:27 PM MT, section 15: on nights 3, 7, 11 and 12 hand_ended is said on the tick Sal's own line B12.15 ends. MEASURED.
- One more by files: game.ts 912 and 926: after a lost keys' hand end_hand ends the night (finishNight "lost_keys_hand"). So no
  deal follows the take; his next must is the gather, then the night's end.
- THE PAPER'S 7.4 PUT RIGHT: the "candidate cost" there (the table's gather waiting on a longer take) does not stand: a react
  holds nothing. The cost of S1 is the reverse, the gather's must cutting the take, if hand_ended comes before the take ends.

## 13. ADDED 11:22 PM MT (B6058 (6)): the three rows named for the short action, read alone on the join. MEASURED
Forecast pushed first at ad5df03d (kit/notes/sal2/WORDS.b6058-6.md): green, green, green. Then, on the join in the working tree
alone (6a6963ec + keysend.ts of 7ed25e2f, put back after), each file alone, one process, rough, disk 1,638 MB before and after,
ended 11:20:18 PM:
| file | command | exit | count | forecast |
|---|---|---|---|---|
| tests/scene.sal.ended-pace.test.ts | npx vitest run tests/scene.sal.ended-pace.test.ts --project unit | 0 | 5 green of 5 | held |
| tests/men.squeeze.test.ts | npx vitest run tests/men.squeeze.test.ts --project unit | 0 | 3 green of 3 | held |
| tests/scene.sal.plainchange.test.ts | npx vitest run tests/scene.sal.plainchange.test.ts --project unit | 0 | 4 green of 4 | held |
Prints: kit/notes/sal2/prints/b6058/rows.join.scene.sal.ended-pace.txt, rows.join.men.squeeze.txt, rows.join.scene.sal.plainchange.txt.
- The squeeze itself is in the first file's print (row 5, the puppet alone): "a top up and a call asked on one step: top up since
  68 given 24; call since 92 given 24". Two musts of one step, each 24 ticks.
- None of the three reads the take or the pull. They are green with the short action red beside them, and by their words they
  stay green under S1 and S2 (section 7.3's struck line).
- No row was written: all three stood already. No row for the take's written length through the puppet exists in these files; the
  one I would write on scratch (a pull and a take asked on one step, the take's length read) I have not written, since B6058 (4)
  takes the mends to their owner and (6) asked the three.
### 13.1 ADDED 11:33 PM MT: the row not yet written, "the take plays its written length", on scratch. MEASURED
Words and forecast first: 95fe3ef7, kit/notes/sal2/WORDS.b6058-6-writtenlength.md. The row: kit/notes/sal2/scratch/
zz.b6058.writtenlength.test.ts; in no test list of the repo; no source changed. On the join in the working tree alone, rough, built
man seated, one process, one night a run: `WL_SEED=N npx vitest run tests/zz.b6058.writtenlength.test.ts --project unit`.
Disk 1,637 MB before, 1,637 after (1,636 while it ran); ended 11:33:02 PM. Prints: kit/notes/sal2/prints/b6058/writtenlength.join.seedN.txt.
| night | exit | colour | the take after keys_lost | ticks, of 72 written | grab, release (ages) | his action before it | forecast |
|---|---|---|---|---|---|---|---|
| 3 | 0 | green, 1 of 1 | 4 to 76 | 72 | 29, 58 | idle | held |
| 7 | 0 | green, 1 of 1 | 2 to 74 | 72 | 29, 58 | idle | held |
| 11 | 1 | RED, 0 of 1: "(2) the world names the action for its written length: expected 28 to be 72" | 44 to 72 | 28 | 11, 22 | pull in the pot, 4 to 44 | held |
| 12 | 0 | green, 1 of 1 | 3 to 75 | 72 | 29, 58 | idle | held |
- The written length is read from the puppet's own list (actionOf("take the keys").seconds([]) x tickHz = 72); the row holds no
  number of mine. It stops at its first red, so on night 11 its third point (the marks) is not reached; the print carries them.
- Section 14.4's marks on night 11 (ages 11 and 22) are MEASURED by this print, no longer reckoned.
- The row is seen red where the short action is. It is on scratch and stays there: B5464, no test line added before the lead's word.

## 14. ADDED 11:27 PM MT (B6068 (3), (4)): BOTH MARKS, every reader, and one table of the ways. BY FILES and RECKONED; no build
### 14.1 What sets the two marks (6a6963ec)
src/scenes/sal/puppet/actions.ts 335 to 344: grab `at: 0.4` (line 341), release `at: 0.8` (line 342). src/scenes/sal/puppet/api.ts 141:
tick = actionSince + Math.round(at x (actionUntil - actionSince)). The length is the action's own, as it plays.
### 14.2 Every reader, both marks (the take only; section 11.2 has the lines for the grab mark)
| reader | file and lines | whose | grab | release |
|---|---|---|---|---|
| marksOf, actionMarks, marksNow | src/scenes/sal/puppet/api.ts 137 to 146 | the puppet's | makes its tick | makes its tick |
| the stand-in's pose and hold | puppet/pose.ts 308, 369 to 384, 596; draw.ts 155; system.ts 428 to 434 | the puppet's | reads `at` 0.4: hand at the pot, holds "keys" | reads `at` 0.8: hand at his money, holds nothing |
| stepKeysTaken | src/scenes/table/keysend.ts 106 to 111 (119 to 124 on 7ed25e2f; LEAVES_AFTER_TICKS line 48, 52 there) | the table's | the world's keys leave the middle on its tick (their way begun 2 ticks before) | NOT READ by this file: line 108 (121) asks for "grab" alone; the let go it draws to is my steps' (its header, line 29; 33 on 7ed25e2f) |
| the sound | src/sound/system.ts 251 to 264; MARK_SOUNDS 246 to 248 | the sound's | no row | no row |
| my part | src/scenes/sal/built/keys.ts 28, 81 to 101 | mine | not read: touch is the written 28 | not read: let go is the written 56 |
| row (a) | tests/scene.sal.keys-part.test.ts 183, 272 | mine | abs(touch - grab) no more than 4 | line 184, 273: abs(let go - release) no more than 4 |
| the table's giver and K4 | tests/table.keysend.test.ts 174, 202, 209 to 211, 242, 245 | the table's | giver's touch IS the mark; K4: off the middle no later than its tick | 175, 203, 211, 243: giver's let go IS the mark; rides from grab to it; "a let-go mark" after the grab |
| the pushes' rows | tests/men.test.ts 176; tests/men.squeeze.test.ts 36 | the puppet's | not read | read for PUSHES (ante, push a bet, call, raise, match the keys: men.test.ts 51) and for a push given by hand: NOT the take |
| the nights' record | tests/men.test.ts 204 on | the puppet's | lists every started action; no line found that pins either mark of the take (not read to the end) | the same |
### 14.3 The ways, one row each. Marks as they stand on a 72-tick take: grab age 29, release age 58
M = MEASURED on the join (places read, prints at c901128a); R = RECKONED on the measured chords, even and straight unless said:
a floor, since a drawn way with a rise or an ease is longer than its chord. Nights 3, 7, 11, 12. mm a whole step, the largest.
Ways A to F are the carry's of f7cc25e0 (there on one chord of 398.2 mm; here on the four measured: 362.9, 391.5, 393.7, 391.3).
They change the carry alone: the reach stays as it is drawn. The way home is given to the part's end at age 84, even.
| way | touch | let go | (a) first half | (a) second half | reach | carry | way home to age 84 |
|---|---|---|---|---|---|---|---|
| as it is: ease, 7 + 7 + 7 steps | 28 | 56 | held (1 before) | held (2 before) | 108.8, 74.6, 178.3, 103.6 M | 85.0, 86.6, 87.1, 86.6 M | 51.8, 50.9, 52.6, 60.3 M |
| A even, 7 steps | 28 | 56 | held | held | as it is M | 51.8, 55.9, 56.2, 55.9 R | as it is M |
| B half steps at both ends, 8 steps | 28 | 60 | held | held (2 after) | as it is M | 51.8, 55.9, 56.2, 55.9 R | 6 steps: 33.0, 32.7, 33.3, 38.2 R |
| C even, 9 steps | 28 | 64 | held | BROKEN (6 after) | as it is M | 40.3, 43.5, 43.7, 43.5 R | 5 steps: 39.5, 39.2, 40.0, 45.9 R |
| D half steps at both ends, 9 steps | 28 | 64 | held | BROKEN (6 after) | as it is M | 45.4, 48.9, 49.2, 48.9 R | 5 steps: 39.5, 39.2, 40.0, 45.9 R |
| E the ease kept, 10 steps | 28 | 68 | held | BROKEN (10 after) | as it is M | 53.7, 57.9, 58.3, 57.9 R (0.148 of the chord) | 4 steps: 49.4, 49.0, 50.0, 57.4 R |
| F the ease kept, 11 steps | 28 | 72 | held | BROKEN (14 after) | as it is M | 49.4, 53.2, 53.5, 53.2 R (0.136 of the chord) | 3 steps: 65.9, 65.3, 66.6, 76.5 R, over |
| G reach in 9, the grab mark alone moved to age 32 | 36 | 60 | held only with the mark moved (4 after 32); BROKEN as it stands (7 after 29) | held (2 after) | 57.2, 35.6, 59.7, 54.3 R | 6 steps: 60.5, 65.3, 65.6, 65.2 R, over | 6 steps: 33.0, 32.7, 33.3, 38.2 R |
| H reach in 9, both marks moved (grab 32, release 60) | 36 | 64 | held only with the mark moved; BROKEN as it stands (7 after) | held only with the mark moved (4 after 60); BROKEN as it stands (6 after 58) | 57.2, 35.6, 59.7, 54.3 R | 7 steps: 51.8, 55.9, 56.2, 55.9 R | 5 steps: 39.5, 39.2, 40.0, 45.9 R |
- Read across: no row has the reach, the carry and the way home all under 60 mm with both halves of row (a) held as the marks stand.
  A and B hold the row and leave the reach red. C to F break the second half and leave the reach red. G holds neither the carry
  nor the first half as it stands. H is under 60 mm on paper in all three and needs both marks moved; B6068 (2): not ruled, nothing moves.
- In f7cc25e0 the way home kept its 28 ticks and moved with the let go: then its steps are as measured now (R, the same shape) and
  the part ends at age 88 (B), 92 (C, D), 96 (E), 100 (F), past the 84 of B6052 (2). The column above holds the end at 84 instead.
- Not in any row, UNKNOWN or red whatever the way: the shoulder and the elbow (section 2), the touch's 30 mm (section 5), the
  elbow at age 84 (section 4), row (i).
### 14.4 Which length each number stands on (B6068 (4))
- Every M and every R of the table stands on my part's own written ages (touch 28, let go 56, at rest 84, counted from the move's
  first tick; keys.ts line 28). The part does not read the action's length. So the hold's steps are the same whatever the take plays.
- The held and broken columns stand on a take of 72 ticks: grab 29 (28.8), release 58 (57.6).
- The take as it plays, MEASURED 11:27 PM MT with the built man seated (section 15's read, prints/b6058/endhand.join.seedN.txt):
  night 3: 72 ticks (4 to 76 after keys_lost); night 7: 72 (2 to 74); night 12: 72 (3 to 75); night 11: 28 (44 to 72).
  The 40 of my earlier mail is not the take's: it is "pull in the pot" on night 11 (4 to 44), which runs before the take.
- So on nights 3, 7 and 12 the marks fall at ages 29 and 58 and the table's columns hold as written. On night 11 they fall at age 11
  (11.2) and age 22 (22.4) of a take that is over at age 28. There the touch at 28 is 17 ticks after the grab mark and the let go
  at 56 is 34 after the release mark: BOTH halves of row (a) broken on night 11 for every row of the table, A to H and as it is
  (RECKONED from the marks' ticks). The world's keys leave the middle 17 ticks before my touch (B6041 (4)).
- If the take played 40 ticks (no night read does): grab 16, release 32. RECKONED.

## 15. ADDED 11:27 PM MT: what holds end_hand after the keys are lost (my default of the 11:23 PM mail). MEASURED
Words first: e2fd5f56, kit/notes/sal2/WORDS.b6058-endhand.md. On the join in the working tree alone, rough, built man seated, one
process: `EH_SEED=N npx vitest run tests/zz.b6058.endhand.test.ts --project unit`, N = 3, 11, then 7, 12; exit 0 four times;
disk 1,637 MB before and after; ended 11:25:53 PM. Prints: kit/notes/sal2/prints/b6058/endhand.join.seedN.txt. Ticks after keys_lost:
| night | pot_pushed, keys_lost | the take | Sal's line B12.15 | hand_ended | Sal's "gather the cards" | from +120 until hand_ended |
|---|---|---|---|---|---|---|
| 3 | +0 | 4 to 76 | 93 to 413 | +413 | 416 to 524 | Sal's own line on 293 ticks; Sal busy on 0 |
| 7 | +0 | 2 to 74 | 91 to 411 | +411 | 414 to 522 | Sal's own line on 291; busy 0 |
| 11 | +0 | 44 to 72 (pull 4 to 44) | 127 to 447 | +447 | 448 to 556 | Donnie's sound F1.31 (3 to 127) on 7; Sal's own line on 319; busy 0 |
| 12 | +0 | 3 to 75 | 133 to 453 | +453 | 455 to 563 | Donnie's sound F1.34 (2 to 133) on 13; Sal's own line on 319; busy 0 |
- hand_ended is said on the very tick Sal's line B12.15 ends, on all four nights (413, 411, 447, 453). That is the talk's mayMove,
  its first rule: the seat asked is saying a line (src/talk/engine.ts line 1538, `liveVoices().some((v) => v.speaker === seat &&
  !v.under)`). Sal is never busy in the span. My forecast held on both points.
- The line is 320 ticks long on every night. So the table's gather, which begins on hand_ended (src/scenes/table/index.ts 126 to
  128), stands 411 to 453 ticks after the keys are lost, not 120.
- On nights 11 and 12 the first 7 and 13 ticks after +120 have Donnie's sound live and Sal silent. By the files another man's
  voice holds Sal only at level 1. Whether F1.31 and F1.34 are of level 1, or the step is due later than +120 on those nights, is
  UNKNOWN BY NAME: the level and the due tick are inside src/talk and src/game and are not in the world I read.
- WHAT IT SAYS OF A LONGER TAKE: on these four nights a take of its written 72 ticks begun after a pull of 72 (night 11: 76 to
  148) ends 299 ticks before hand_ended. The must "gather the cards" would not cut it there. RECKONED from the measured ticks. For a
  night where B12.15 is not said, or is short: UNKNOWN; B12.15 was said on all four I read.
- LIMITS OF THE READ, mine: (i) the world's tick stands one ahead of a happening's own tick, and I sum each tick BEFORE its step.
  So each print has 1 tick of "neither" at the edge (the tick the line ends and hand_ended is said) and nights 11 and 12 one more
  where Donnie's sound ends and Sal's line begins on the same step. They are the read's edges, not a gap in the hold. (ii) The
  print's last run reads "+413 to +412" and the like: my sum's end is written one short. The counts are right; that line is not.
  (iii) Four nights. (iv) Autoplay, capture mode, rough; no browser.
### 15.1 ADDED 11:30 PM MT: the 7 and 13 ticks on nights 11 and 12, BY FILES (6a6963ec); no run. Stays UNKNOWN BY NAME
- The due tick: src/game/night.ts 224 to 225 gives end_hand the wait paceSeconds.gatherCards, and line 283 sets dueTick = the
  tick the step before it was done + ticksOf(that wait). pot_pushed is at +0 on all four nights. So +120 if ticksOf does not
  scale; ticksOf itself NOT READ.
- The gate at the due tick, in order: Sal busy (src/game/system.ts 83): 0 ticks, MEASURED. The rows' gate: off
  (config/showcase.json 617). The talk (src/talk/engine.ts 1536 to 1545): (i) Sal's own voice live: not until +127 / +133 by the
  world's list; (ii) a play of level 1 waiting or live; (iii) the first turn of a hand after an exchange at the shuffle.
- script/moments.json: B12.m04 ("You lose it, and the game is over"; B12.15 Sal "a beat", B12.16 Donnie "right away", B12.17
  Vince "a beat") is of LEVEL 2, not 1. So clause (ii) does not hold through that moment by its level.
- F1.31 and F1.34 are rows of kind "sound" in block F1 of script/lines.json ("a quick giggle", "a nervous laugh"); no moment of
  moments.json names them by id. Which play carries them and at what level: NOT READ.
- So by the lines I read no clause says no from +120 until Sal's line is live on nights 11 and 12, and hand_ended waits all the
  same. What holds those 7 and 13 ticks is UNKNOWN BY NAME. Not read: ticksOf; whether the talk's own list holds Sal's line from
  an earlier tick than world.talk.speaking shows (the line "lands a beat"); the level of the play that carries Donnie's sound.
- On nights 3 and 7 the question does not arise: Sal's line is live from +93 and +91, before +120.
### 15.2 ADDED 11:30 PM MT: Sal's next action after the take, MEASURED in the same prints
"idle" on all four nights, 16 ticks: 76 to 92, 74 to 90, 72 to 88, 75 to 91 after keys_lost. So in the 12 ticks between the
action's end (age 72) and the part's rest (age 84) his action is idle on nights 3, 7 and 12. What the arm draws in them: not read.

## 16. ADDED 11:58 PM MT Dec 10 (B6070): THE TAKE'S LENGTH, mended on a trial branch NOT TO LAY, and the ways read again
### 16.1 The mend
- File src/scenes/sal/puppet/system.ts, folder src/scenes/sal/puppet/, the one line that makes `run` (line 739 on 6a6963ec; now
  lines 739 to 743: 4 lines of comment and the line). One commit c2ad106d4afa3ddeb5f5bca7fb08d189ee14b201 on 6a6963ec, branch
  agent/sal2-take-length-NOT-TO-LAY, read back by ls-remote the same. 5 insertions, 1 deletion.
- What it does: in a run of musts given on one puppet step, a must whose action is not of kind "game" keeps its own seconds;
  the musts of kind "game" are squeezed as before (same squeeze, same sum). By files the musts of kind react are two: "take
  the keys" (respond.ts 104) and "good night" (respond.ts 36).
- WHOSE FILE, the default I took where two words meet: B6053 says I change no line under src/scenes/sal/puppet/; B6070 (5) says
  a cause under src/scenes/sal/ is mine to mend now; kit/PROGRESS.md line 810 STATES the puppet is the engine's owner's (B191).
  So the mend is made, and it sits on a branch whose name ends NOT-TO-LAY, named and offered to no one. The lead rules the lay.
- NOT MENDED and said as found: "pull in the pot" still plays 40 of its written 108 ticks on night 11 (kind game, squeezed as
  before). It is not in the bar of B6070 (6).
### 16.2 The bar of B6070 (6), read. MEASURED on the mended join (c2ad106d with keysend.ts of 7ed25e2f laid over in the working
tree alone), rough, one process at a time, disk 1,636 MB before and after each. Runner kit/notes/sal2/scratch/b6070.run.sh.
| read | command | exit | count |
|---|---|---|---|
| types | `npx tsc --noEmit` | 0 | |
| ended-pace | `npx vitest run tests/scene.sal.ended-pace.test.ts --project unit` | 0 | 5 of 5 |
| men.squeeze | `npx vitest run tests/men.squeeze.test.ts --project unit` | 0 | 3 of 3 |
| plainchange | `npx vitest run tests/scene.sal.plainchange.test.ts --project unit` | 0 | 4 of 4 |
| the scratch row, "the take plays its written length" | `WL_SEED=N npx vitest run tests/zz.b6058.writtenlength.test.ts --project unit`, N 3, 7, 11, 12 | 0, 0, 0, 0 | 4 green of 4 nights (was 1 red, 3 green) |
| both halves of row (a) | `HV_SEED=N npx vitest run tests/zz.b6070.halves.test.ts --project unit` | 0, 0, 0, 0 | 4 of 4 nights |
| end_hand | `EH_SEED=N npx vitest run tests/zz.b6058.endhand.test.ts --project unit` | 0, 0, 0, 0 | prints |
| places | `PL_SEED=N npx vitest run tests/zz.b6042.places.test.ts --project unit` | 0, 0, 0, 0 | prints |
| tests/men.test.ts | `npx vitest run tests/men.test.ts --project unit` | 0 | 27 of 27 |
- The take, ticks after keys_lost: night 3: 4 to 76; night 7: 2 to 74; night 11: 44 to 116 (was 44 to 72); night 12: 3 to 75.
  72 ticks on all four, marks at ages 29 and 58 on all four. (The halves print counts night 11 as 43 to 115 from the tick the
  happening is shown; the same 72 ticks.)
- Nothing cuts it: on night 11 Sal's actions read pull in the pot, take the keys (72 ticks, whole), idle (16 ticks, 116 to 132).
  hand_ended stays at +447, Sal's line B12.15 127 to 447, the table's gather 448 to 556. The lead's reckoning in B6070 (6)
  (a take ending 116 ticks after keys_lost has room) is right: MEASURED, 331 ticks of room before hand_ended.
- Both halves of row (a) on all four nights: the move's first tick at age 27, touch age 28, let go age 56, grab mark 29,
  release mark 58: first half 1 tick apart, second half 2 ticks apart, both inside the row's 4. On night 11 they were 17 and 34
  apart before the mend.
- Nights 3, 7, 12: the end_hand prints and the places prints are byte for byte what they were before the mend (`cmp`). No
  happening of those nights moved by a tick in these prints.
- THE FORECAST (words at 713e992a and b48e98d6, pushed before the run) held on every point read: three files green, the
  scratch row 4 green, no row of tests/men.test.ts turned (27 of 27), nights 3, 7, 12 unmoved, the take uncut.
- THE LIMITS OF THIS READ, in my words: unit project, the puppet with the built man seated, four nights; no picture drawn; the
  whole of tests/scene.sal.keys-part.test.ts and the other scene.sal.* and world.sal.* files were NOT run on the mend, so
  nothing here is fit to be named. tests/men.test.ts was not read on the unmended join in this run: its 27 of 27 is the mend's
  alone, no before beside it.
### 16.3 The 7 and 13 ticks after plus 120 (B6070 (7)): STAY UNKNOWN BY NAME
The end_hand read was run again in the same run (no draw). On night 11 the 7 ticks +120 to +126 carry Donnie's sound F1.31 as
before the mend; nothing new is printed about what holds end_hand there; night 12's 13 ticks are byte for byte as before.
ticksOf's scale and the level of the play that carries F1.31 and F1.34 are still not read.
### 16.4 The ways read again on four nights, both halves, with the take whole. Marks: grab age 29, release age 58 on ALL FOUR
Only night 11's places moved: chords reach 537.9 mm (was 537.7), carry 392.8 (was 393.7), way home 200.2 (was 199.9). Its
largest measured steps: reach hold 178.3 (as before), carry hold 86.6 (was 87.1), home hold 52.6 (as before); elbow 466.1,
108.5 (was 109.6), 121.8; shoulder 160.6, 71.6 (was 73.4), 39.4. M and R as in 14.3; RED rows first.
| way | (a) first half | (a) second half | reach | carry | way home to age 84 | reads |
|---|---|---|---|---|---|---|
| as it is: ease, 7 + 7 + 7 | held (1) | held (2) | 108.8, 74.6, 178.3, 103.6 M | 85.0, 86.6, 86.6, 86.6 M | 51.8, 50.9, 52.6, 60.3 M | RED: reach, carry, home on night 12 |
| A even, 7 steps | held | held | as it is M | 51.8, 55.9, 56.1, 55.9 R | as it is M | RED: reach; home on night 12 |
| B half steps at both ends, 8 | held | held (2 after) | as it is M | 51.8, 55.9, 56.1, 55.9 R | 6 steps: 33.0, 32.7, 33.4, 38.2 R | RED: reach |
| C even, 9 steps | held | BROKEN (6 after) | as it is M | 40.3, 43.5, 43.6, 43.5 R | 5 steps: 39.5, 39.2, 40.0, 45.9 R | RED: reach, second half |
| D half steps at both ends, 9 | held | BROKEN (6 after) | as it is M | 45.4, 48.9, 49.1, 48.9 R | 5 steps: 39.5, 39.2, 40.0, 45.9 R | RED: reach, second half |
| E the ease kept, 10 steps | held | BROKEN (10 after) | as it is M | 53.7, 57.9, 58.1, 57.9 R | 4 steps: 49.4, 49.0, 50.1, 57.4 R | RED: reach, second half |
| F the ease kept, 11 steps | held | BROKEN (14 after) | as it is M | 49.4, 53.2, 53.4, 53.2 R | 3 steps: 65.9, 65.3, 66.7, 76.5 R | RED: reach, second half, home |
| G reach in 9, grab mark alone to age 32 | BROKEN as it stands (7 after 29) | held (2 after) | 57.2, 35.6, 59.8, 54.3 R | 6 steps: 60.5, 65.3, 65.5, 65.2 R | 6 steps: 33.0, 32.7, 33.4, 38.2 R | RED: first half, carry |
| H reach in 9, both marks moved (32, 60) | BROKEN as it stands (7 after 29) | BROKEN as it stands (6 after 58) | 57.2, 35.6, 59.8, 54.3 R | 7 steps: 51.8, 55.9, 56.1, 55.9 R | 5 steps: 39.5, 39.2, 40.0, 45.9 R | RED: both halves as the marks stand |
- Read across: STILL NO ROW of the nine has the reach, the carry and the way home under 60 mm with both halves of row (a) held as
  the marks stand. What the mend changed: night 11 now reads as the other three do (before it, both halves broke on night 11
  for every row). What it did not change: the reach.
- H's room on night 11 is now 0.2 mm (59.8 against 60), was 0.3: a margin, not a plain pass, and a floor at that (the drawn
  reach path on night 11 is 593.8 mm in 7 steps, longer than its chord; over 9 even steps along the path it would be 66.0 mm).
- The reach stays NOT MET by name. No way is chosen or built here; B6068 (2) stands, no mark moves.
### 16.5 Found, not mended in this step (B6070 (8)); lines as on 6a6963ec
- "take the keys" is of kind react (src/scenes/sal/puppet/actions.ts 336) and holds no gather: `busyUntil` is set for actions
  of kind "game" alone (src/scenes/sal/puppet/system.ts 547), and the game's gate reads it (src/game/system.ts 81 to 100). So
  the game does not wait on the take.
- hand_ended gives Sal the must "gather the cards" (respond.ts 96). By puppet/system.ts 734 to 751 a new must cuts an action
  that is not a whole row of the game's; a take still running when hand_ended is said would be cut. On these four nights the
  take ends 331 to 378 ticks before hand_ended (337, 337, 331, 378) (MEASURED); on other nights UNKNOWN.
- By file a may can begin over an action of kind react (the man counts as free, puppet/system.ts about 716). Whether one does
  on nights other than 3, 7, 11, 12 stays UNKNOWN by name (B6058 (7)).
## 17. ADDED 12:17 AM MT Dec 11 (B6075): the before, the whole keys-part file on both joins, the musts the line leaves whole, and a tenth way
### 17.1 B6075 (4)(a), (b). MEASURED, unit project, one process at a time; disk 1,636 MB before the first, 1,635 after the last
Runner kit/notes/sal2/scratch/b6070.whole.sh; words and forecast first at b9a15e5c. Unmended join: 6a6963ec with keysend.ts of
7ed25e2f laid over in the working tree alone. Mended join: c2ad106d with the same lay-over.
| read | join | command | exit | count |
|---|---|---|---|---|
| tests/men.test.ts | unmended | `npx vitest run tests/men.test.ts --project unit` | 0 | 27 of 27 |
| tests/men.test.ts | mended (section 16.2) | the same | 0 | 27 of 27 |
| tests/scene.sal.keys-part.test.ts, whole | unmended | `npx vitest run tests/scene.sal.keys-part.test.ts --project unit --reporter=verbose` | 1 | 22 red, 6 green of 28 |
| tests/scene.sal.keys-part.test.ts, whole | mended | the same | 1 | 22 red, 6 green of 28 |
- RED on both joins, the same 22 by name (`diff` of the rows' names and marks, times taken out: nothing): the hand at the keys he
  takes, 4 (nights 3, 7; film, rough); the elbow's joint (h), 4; the hand against his money (f), (g), 6 (nights 7, 11, 12; film,
  rough); the hand against every pile (j), 8 (nights 3, 7, 11, 12; film, rough).
- GREEN on both joins, the same 6: the hand against his money on night 3, film and rough; the elbow (i) on nights 3 and 7, film and
  rough. (Section 10 lists (i) on night 7 red: that was the base's read. On both joins it reads green; MEASURED here.)
- The mend turned no row of either file. tests/men.test.ts by name on both joins: the same 27.
- The 28 prints: 24 byte for byte the same on both joins (nights 3, 7, 12). Night 11's four move in one number only: "take the
  keys" 39824 to 39896 where it read 39824 to 39852. Every measure in them is as it was (bone-ticks 4 at ages 64 to 67, least
  height -3.4 mm, point-ticks 72 film and 16 rough, deepest 10.7 and 7.6 mm): the table's part runs by its own written ages.
- THE FORECAST held on every point. Prints: kit/notes/sal2/prints/b6070/whole/.
### 17.2 B6075 (4)(d). BY FILES (c2ad106d), no build: every must not of kind "game" that the line now leaves whole
The puppet's file serves all three men (makeManSystem: src/scenes/sal/, donnie/, vince/). A must is made in two places only:
respond.ts (`must: true`) and system.ts 706 to 711 (an action that waited for his cards: "look at his cards", kind
game). Of every action a must can name, two are not of kind game (actions.ts 336, 619: "take the keys", "good night"); both are answered by the dealer alone
(`me === dealer(c)`), and config/showcase.json game.dealer is Sal. So for Donnie and Vince the line changes nothing: no must
of theirs is of another kind. Alone in its run a must is not squeezed before or after (the squeeze is last / sum = 1).
| must | kind | written | when it is in a run of two | before the mend | now | what is behind it, and how much later |
|---|---|---|---|---|---|---|
| take the keys (respond.ts 104) | react | 1.2 s, 72 ticks | behind "pull in the pot", when the dealer is among the winners of the keys' hand: pot_pushed and keys_lost are said in one call (game.ts 897, 905) | 28 ticks (0.48 s) | 72 | nothing in the run (it is last). Its own end is 44 ticks later at the most (MEASURED night 11: 72 to 116 after keys_lost). The pull before it is as it was, 40. |
| good night (respond.ts 36) | react | P.goodNight x 0.5 = 2.0 s, 120 ticks | night_ended is said alone by its own step (game.ts 942 to 947, `next = null`), 4 s by the pace after the night's last happening (night.ts 226, 227). A run of two only if a waiting "look at his cards" of his falls due on that very step (system.ts 706; it waits 8 s at the most, line 114) | 48 ticks (0.81 s: squeeze 1.35 / 3.35) | 120 | "look at his cards" (kind game, 1.35 s written, squeezed to 0.54 s as before) would begin 72 ticks later at the most, after the night has ended and the game asks no more. RECKONED. Whether any night shows this run: UNKNOWN. |
- The game's gate: `busyUntil` is set for kind game alone (system.ts 547), so neither must holds a step of the game, before or
  after the mend. MEASURED on night 11: hand_ended on the same tick, +447.
- A must that comes while a react action runs cuts it at once (it is not a whole row of the game's: system.ts 749 on the mended file), as before;
  so no later must waits behind the take or the good night. config/showcase.json game.orderedRowsWhole is false as the file
  stands: then a new must also replaces what waits in his queue (system.ts 753 to 755 on the mended file).
- The least room behind the take BY FILES: end_hand comes 2 s (120 ticks) after pot_pushed by the pace (night.ts 224, 225) if
  nothing else holds it; the take ends 116 ticks after keys_lost at the most (4 + 40 + 72). 4 ticks, RECKONED. On the four
  nights the room is 331 to 378 ticks, MEASURED, because Sal's line holds end_hand.
- Also read: the puppet's ticksOf is `Math.round(seconds * tickHz)`, tickHz 60 (system.ts 141 to 144); a mark's tick is
  `actionSince + Math.round(at * length)` (api.ts 141).
- CORRECTED Dec 11, 2026 (B6130 (3); section 20): the table's line on "good night" above is WRONG in one point, and the slip is
  mine. A waiting "look at his cards" cannot fall into good night's run: system.ts line 705 keeps what waits off every step
  that brings a must. So good night is alone in its run, 120 ticks before the mend and after it, and nothing is pushed later
  behind it. The line is left as it was written, with this beside it.
### 17.3 B6075 (7). A TENTH WAY, on paper only: the take written longer, both marks later in the same proportion. RECKONED; no build
What I take the way to be, said before the numbers: the take is L ticks; the marks stay at 0.4 and 0.8 of it (actions.ts 341,
342); the part keeps its three legs in the proportion it has now (touch 28, let go 56, rest 84 on 72), each leg n whole steps of
4 ticks: touch at age 4n, let go at 8n, rest at 12n. L on the 4-tick grid nearest 72n/7. "More than a margin" I take, in my
words and before the read, as 3 mm or more under 60, by the chord AND along the drawn path; the lead may set another.
Lengths: the chords and the drawn paths of section 16.4 and places.sums.txt (reach 514.6/522.5, 320.2/354.0, 537.9/593.8,
488.7/493.2; carry 362.9/376.9, 391.5/392.1, 392.8/393.5, 391.3/391.9; home 197.7/209.4, 195.9/206.3, 200.2/212.1, 229.4/241.0).
Even steps; nights 3, 7, 11, 12; mm a whole step.
| n a leg | L | marks | touch, let go | (a) halves | reach by chord | reach along path | carry chord / path, the largest | home chord / path, the largest |
|---|---|---|---|---|---|---|---|---|
| 7 (as written) | 72 | 29, 58 | 28, 56 | held 1, 2 | 73.5, 45.7, 76.8, 69.8 | 74.6, 50.6, 84.8, 70.5 | 56.1 / 56.2 | 32.8 / 34.4 |
| 9 | 92 | 37, 74 | 36, 72 | held 1, 2 | 57.2, 35.6, 59.8, 54.3 | 58.1, 39.3, 66.0, 54.8 | 43.6 / 43.7 | 25.5 / 26.8 |
| 10 | 100 | 40, 80 | 40, 80 | held 0, 0 | 51.5, 32.0, 53.8, 48.9 | 52.2, 35.4, 59.4, 49.3 | 39.3 / 39.4 | 22.9 / 24.1 |
| 11 | 112 | 45, 90 | 44, 88 | held 1, 2 | 46.8, 29.1, 48.9, 44.4 | 47.5, 32.2, 54.0, 44.8 | 35.7 / 35.8 | 20.9 / 21.9 |
| 12 | 124 | 50, 99 | 48, 96 | held 2, 3 | 42.9, 26.7, 44.8, 40.7 | 43.5, 29.5, 49.5, 41.1 | 32.7 / 32.8 | 19.1 / 20.1 |
- THE SHORTEST LENGTH: 112 ticks written (1.867 s), 11 whole steps a leg. Least room 6.0 mm (the reach along the drawn path on
  night 11, 54.0). At 100 ticks the chord has 6.2 mm of room but along the path the reach on night 11 is 59.4: 0.6 mm, a margin.
  At 92 it is over 60 along the path (66.0).
- THAT IS FOR EVEN STEPS. With the ease kept as it is drawn (the largest step now 0.30 of the path on night 11: 178.3 of 593.8),
  reckoned roughly as the largest step x 7 / n: the reach on night 11 is 113.5 at 11 steps, 104.0 at 12, 59.4 at 21 (a margin),
  56.7 at 22 (L 220 to 228). So the tenth way holds at 112 only if the reach is also drawn even, which is a change of the part's
  shape besides its length. A drawn way with a rise is longer than both numbers: each is a floor.
- THE ROOM IN TIME, MEASURED from the prints of section 16: the take begins 4, 2, 44, 3 ticks after keys_lost, so at 112 it ends
  at +116, +114, +156, +115 and the part rests at +136, +134, +176, +135. hand_ended is at +413, +411, +447, +453: 291 ticks of
  room at the least. But Sal's own line B12.15 begins at +93, +91, +127, +133 and does not move with the take (night 11, before
  and after the mend: +127). So at 112 the take runs under the first 23, 23, 29 ticks of his line on nights 3, 7, 11 (not on
  night 12). By file that line starts no action of his (parts.ts 8 to 15 names six lines; B12.15 is not one). How a line said
  over the take reads to the eye: not judged here.
- WHAT IT WOULD CHANGE, by files: actions.ts 337 (`fixed(1.2)`), under src/scenes/sal/puppet/ (B6053: not mine to change); the
  part's written ages in the table's file (touch 28, let go 56, rest 84; not mine); the rows that read those ages and the
  marks (keys-part 184, 272, 273; table.keysend.test.ts 175, 203, 211, 243); the scratch row's 72. It stands on c2ad106d being
  laid: without it the longer take is squeezed again behind a pull.
- Not in the table, red or UNKNOWN whatever the way: the elbow and the shoulder (largest steps on night 11: 466.1 and 160.6 mm
  in the reach as drawn), the touch's 30 mm, the money rows (f), (g), (j).
- Nothing of this is built. The reach stays NOT MET by name.
## 18. ADDED 2:07 AM MT Dec 11 (B6075 (4)(c), B6084 (2)): every other scene.sal.* and world.sal.* file on the mended join; row (i) three times
### 18.1 B6075 (4)(c). MEASURED, each file alone, one process and one page at a time; 12:19 to 2:04 AM MT; disk 1,635 MB before, 1,634 after
Words and forecast first at d3f7abec; runner kit/notes/sal2/scratch/b6075.c.sh. Mended join: c2ad106d with keysend.ts of 7ed25e2f
laid over in the working tree alone. `npx vitest run tests/<file> --reporter=verbose`: 85 files in the project unit, 19 in the
project browser (vite.config.ts, BROWSER_TESTS). The keys-part file is in 17.1 and not in these 104.
- 104 files read: 97 exit 0, 7 exit 1. Rows: 467 green, 12 red, 12 expected fail (the marks that stand in the files:
  steptalk 3, collar-fold-dark.browser 1, collar.browser 1, eye-glint.browser 2, world.sal.sockets 5), 491 in all. No file was
  stopped by the runner's guard; none is NOT READ.
- RED FIRST, the 7 files, each then read alone on the unmended join (6a6963ec with the same lay-over) in the same run:
| file | project | mended join | unmended join | by name |
|---|---|---|---|---|
| tests/scene.sal.idle-sipcut.test.ts | unit | 4 red, 2 green of 6 | 4 red, 2 green | the same rows: row 1, four parts (right wrist, left wrist, right hold, left hold) |
| tests/scene.sal.lip-rim.test.ts | unit | 1 red, 5 green of 6 | 1 red, 5 green | the same row |
| tests/scene.sal.rough-lid-dots-and-crease.test.ts | unit | 2 red, 1 green of 3 | 2 red, 1 green | the same rows |
| tests/scene.sal.b2701-iris-lower-arc.browser.test.ts | browser | 2 red of 2 | 2 red | the same rows |
| tests/scene.sal.lid-rim.browser.test.ts | browser | 1 red of 1 | 1 red | the same row |
| tests/scene.sal.lower-lip-step.browser.test.ts | browser | 1 red of 1 | 1 red | the same row |
| tests/world.sal.bodymask.test.ts | browser | 1 red, 3 green of 4 | 1 red, 3 green | the same row: "film Lab record matches current film assets and light settings" (the pin; the record's sha for src/scenes/sal/built/man.ts) |
- Every red row on the mended join is red by the same name on the unmended join (`diff` of the rows' names and marks, times
  taken out: nothing, 7 files of 7). The mend turned none of them. All 7 are on the lists: idle-sipcut row 1 (mine), the seven
  reds under Sal's head's builder (lip-rim 1, rough-lid-dots-and-crease 2, b2701 2, lid-rim.browser 1, lower-lip-step.browser 1),
  the film Lab record row. None is a red I did not forecast by file; the counts I did not forecast.
- THE LIMIT OF THIS READ, in my words: the 97 files that read exit 0 on the mended join were NOT read on the unmended join. So
  a row the mend turned from red to green would not show here; whether there is one is UNKNOWN by this read. Of the files read
  on both joins (men.test.ts, the keys-part file, these 7) none turned either way. tests/scene.sal.body-wholestep reads 27 of 27
  and tests/world.sal.bodymask.whole 2 of 2 on the mended join; on the unmended join they are not read tonight.
- tests/scene.sal.draw-cost, which judges milliseconds measured on this machine, read green (5 of 5); one reading.
- Prints: kit/notes/sal2/prints/b6075/ (mended.rows.txt, unmended.rows.txt, the two red lists, the rows' names of the 7 on both).
### 18.2 B6084 (2). Row (i) on night 7, three readings on the mended join. MEASURED
Words first at 42aad2fa; runner kit/notes/sal2/scratch/b6084.i.sh.
| reading | when (MT, Dec 11) | command | exit | film | rough |
|---|---|---|---|---|---|
| 1 | 12:09 to 12:16 AM | the whole file (17.1) | 1 (the file's other reds) | green | green |
| 2 | 2:05 to 2:06 AM | `npx vitest run tests/scene.sal.keys-part.test.ts --project unit --reporter=verbose -t "seed 7: \(i\)"` | 0 | green | green |
| 3 | 2:06 AM | the same | 0 | green | green |
- The row's two prints are byte for byte the same in all three (`cmp`): keys_lost 72515, "take the keys" 72516 to 72588, 85
  ticks read; under the felt inside the table's edge (600 mm) on no tick. Readings 2 and 3: 2 passed, 26 skipped by the filter.
- THREE GREENS OF THREE: by the lead's rule the list's line "(i) on night 7" is struck in section 10 below, with the date and
  the three readings beside it.
- SAID WITH IT, so the strike is not read wider than it is: the three readings are on the mended join, and the unmended join
  reads the same once (17.1). Both carry the table owner's keysend.ts of 7ed25e2f. On the base without it (the rows' commit
  6a6963ec as it stands, kept print of B6042) the row read RED: under the felt on 4 ticks, ages 48 to 51. So the row is green
  where that file is laid and was red where it is not.
## 19. B6117 (5). THE HAND'S DISTANCE FROM THE KEYS AT THE TOUCH (age 28), from kept numbers alone, no run
What stood before: section 5 (lines 96 to 113; first pushed in 573d11eac8c78464ed921a3dc5ede0c4f665a4d2) holds the height, the
flat distance and the cause of the height. It does not hold the split along and across, nor the three closers. This page adds them.
Kept prints read (MEASURED by the places read of B6042 and B6070; reckoned from them now by a sum, no run):
/tmp/k/b6070/places.join.seed{3,7,11,12}.txt (the mended join; nights 3, 7, 12 byte-same as the unmended join) and
/tmp/k/b6042/places.join.seed11.txt (the unmended join). On this branch: kit/notes/sal2/prints/b6070/places.mended.seedN.txt.
How the words are used: ALONG = on the flat line from Sal's right shoulder to the keys' place (minus = the hold short of the keys,
on Sal's side; plus = past them). ACROSS = flat, square to that line. HEIGHT = the hold over the keys' place (744 mm; felt 740 mm).
The keys lie at (0, 744, -70) at age 28 on every night. The part asks the hold 8 mm over the keys, 0 along, 0 across.

| night | tree | along | across | height | flat | hold to keys | arm's stretch of 545.0 | shoulder to keys, flat | lowest skin over felt |
|---|---|---|---|---|---|---|---|---|---|
| 3 | both joins | -20.8 | +1.2 | 37.2 | 20.8 | 42.6 | 544.9 | 616.0 | 7.6 |
| 7 | both joins | +10.0 | +1.4 | 37.3 | 10.1 | 38.6 | 464.1 | 505.1 | 9.0 |
| 11 | unmended join | +13.5 | +1.7 | 46.0 | 13.6 | 48.0 | 463.5 | 501.1 | 13.1 |
| 11 | mended join (c2ad106d, not laid) | +12.0 | +1.5 | 40.9 | 12.1 | 42.6 | 466.2 | 503.2 | 11.0 |
| 12 | both joins | +10.4 | +1.3 | 36.2 | 10.5 | 37.7 | 468.7 | 505.1 | 8.7 |
(all mm. Raw, hold minus keys, x / y / z: night 3 -13.0 / 37.2 / -16.3; night 7 +5.0 / 37.3 / +8.8; night 11 mended +6.1 / 40.9 /
+10.4; night 12 +5.3 / 36.2 / +9.1.)

What the table says, in my words:
- HEIGHT is the large part on every night (36.2 to 46.0 mm, where the part asks 8). Section 5's cause stands: the hand's own
  lowest skin is 7.6 to 13.1 mm over the felt at the touch.
- ACROSS is 1.2 to 1.7 mm on every night: nothing to close.
- ALONG has two kinds. Night 3: the hold is 20.8 mm SHORT, and the arm is at its full stretch (544.9 of 545.0 mm) with the
  shoulder 616.0 mm from the keys, 111 mm further than on the other nights (505 mm). Nights 7, 11, 12: the hold is 10.0 to
  13.5 mm PAST the keys with the arm not stretched (464 to 469 of 545).
- RECKONED, not measured: the 10 to 13.5 mm past on nights 7, 11, 12 is the same lift as the height. A turn of the arm about the
  shoulder that raises the hold 29 mm at 505 mm out (0.058 rad) carries it outward by the shoulder's height over the hold
  (about 190 mm) times that turn = about 11 mm. Which line does the lifting stays UNKNOWN (section 5).
- With the flat distance as it stands, 30 mm from hold to keys needs the hold 15.6, 9.1, 19.3 (unmended; 13.4 mended) and 8.1 mm
  lower; with the flat distance closed, 7.2, 7.3, 16.0 (10.9 mended) and 6.2 mm lower. The lowest skin stands 7.6, 9.0, 13.1
  (11.0) and 8.7 mm over the felt: with the flat distance closed, 30 mm fits over the felt by 0.4, 1.7, -2.9 (0.1 mended) and
  2.5 mm. RECKONED from the table; the skin would be at the felt within 3 mm, drawn by no run.

THE THREE THINGS, what each could close and by how much:
| thing | whose file | along | across | height |
|---|---|---|---|---|
| the keys' kept place, (0, 744, -70) | the table's (the keys' thing; keysend.ts carries it; which line sets the place is UNKNOWN, not read). Not mine; I change no table file (B5825, B6013) | night 3: up to the whole 20.8 mm if the place stood that much nearer Sal's shoulder, RECKONED (the arm is at full stretch). Nights 7, 11, 12: 0, RECKONED: the hold's aim follows the keys, and the 10 to 13.5 mm past is the lift's | 0 (1.2 to 1.7 mm stand) | 0 by the place itself: the keys lie on the felt and the hand's skin is at the felt. A place where the keys RIDE higher in the hand is section 5's T2, UNKNOWN by how much |
| Sal's lean | mine: src/scenes/sal/built/keys.ts (keysPlanAt, 25 deg at the most) and built/man.ts. "The lean's change is not built" (B5845) | night 3: the whole 20.8 mm if the shoulder came 21 mm or more nearer, RECKONED; on the other nights it stands 111 mm nearer. Why night 3's shoulder stays at 616 mm is UNKNOWN from kept numbers. Nights 7, 11, 12: 0 to the first order, RECKONED | 0 | 0, RECKONED: the height is held by the skin at the felt, not by the shoulder. Whether a changed lean turns the hand flatter is UNKNOWN |
| the take's length | src/scenes/sal/puppet/actions.ts line 337 (72 ticks), not changed on my branch of record (B6053 (2)); the touch's age 28 is mine, built/keys.ts line 28 | 0 by the length alone, RECKONED: the hold comes to its aim at age 28 whatever the action's length. With the touch moved later too (the tenth way, 17.3, not built): night 3's shoulder stands 616.0, 609, 599, 585 mm from the keys at ages 28, 32, 36, 40 (MEASURED in the kept print, the part as it is), 31 mm nearer in 12 ticks; whether that holds under a longer take is UNKNOWN | 0 | 0, MEASURED in kind: from age 24 to 60 the lowest skin stands 5.2 to 9.2 mm over the felt on every whole step (section 5); a later touch finds the same hand |

So, by kept numbers: none of the three closes the HEIGHT, which is the large part on all four nights. The keys' place or the lean
could close night 3's 20.8 mm along (RECKONED); the take's length alone closes nothing. What could close the height is none of
the three: the hand's shape at the keys (T1, mine, UNKNOWN by how much), where the keys ride on the hand (T2, the table's), or the
row's own measure (T3, a bar; no bar moves; I do not ask for it). Nothing here is built; the reach stays NOT MET by name.


## 20. B6130 (3). THE TWO FILES BEHIND THE FOLLOWER, by files alone (c2ad106d), no run
Files read: src/scenes/sal/puppet/system.ts (lines 627, 669 to 681, 703 to 761, 871) and src/scenes/sal/puppet/respond.ts (every
`must: true`, lines 36 to 104), with actions.ts for each action's kind. WHICH MAN EACH SERVES: all three. system.ts is
makeManSystem, taken by Donnie's scene by name (src/scenes/donnie/index.ts 6 and 20) and by Vince's (STATED in 17.2, not
re-read now); respond.ts answers for whichever man `me` is (system.ts 627). The dealer's answers are Sal's by
config/showcase.json game.dealer.
RED FIRST, MY SLIP: section 17.2 said a waiting "look at his cards" could fall into one run with "good night" and then begin 72
ticks later. By the file it cannot. system.ts 705: `midGame = musts.length > 0 || s.queue.length > 0 || ...`; 706: what waits
for his cards is made a must only `!midGame`. On the step that brings good night, musts.length is 1, so what waits stays waiting.
- Every action a `must: true` of respond.ts can name, 26 in all, read for its kind in actions.ts: 24 are of kind game; two are
  of kind react: "take the keys" (actions.ts 335, 336) and "good night" (618, 619). Both are the dealer's alone (respond.ts
  104, 36). Donnie and Vince have no must of another kind: the mend's line changes no tick of theirs.
- The mend's line changes a tick only where one step brings two or more musts and one of them is not of kind game. Alone in
  its run a must has squeeze 1 (last / sum), before the mend and after it.
| must not of kind game | can it stand in a run of two | before | now | what is behind it | pushed later, at the most |
|---|---|---|---|---|---|
| take the keys (Sal, as dealer) | yes: behind "pull in the pot", when pot_pushed and keys_lost come in one call and he is among the winners (respond.ts 95, 104) | 28 ticks | 72 ticks | nothing in the run: it is the last. The pull before it is 40 ticks as before | NOTHING pushed later. Its own end is 44 ticks later at the most |
| good night (Sal, as dealer) | no, by files: night_ended is said alone by its own step (game.ts sayNightEnded, `next = null`), and what waits for his cards is held off that step (system.ts 705, 706) | 120 ticks | 120 ticks | nothing in the run | NOTHING, 0 ticks |
- What comes AFTER either, on a later step, is not pushed later by the mend, by files: a new must while a react action runs is
  not `inRow` (system.ts 749 asks kind game), so it starts at once and cuts it (753 to 755), as before the mend. A may also
  starts over a react action (`free`, line 716, then 763 on), as before.
- So what the mend changes behind the take is not WHEN a follower begins but WHAT it cuts: a must or a may that begins 29 to 72
  ticks after the take's start cut nothing before (the take had ended at 28) and now cuts the take. By files the next must
  of Sal's is "gather the cards" at hand_ended, 120 ticks after pot_pushed by the pace at the earliest: 4 ticks of room
  behind the take's end at 116, RECKONED (17.2). MEASURED on the four nights: 331 to 378 ticks of room. Whether a may begins
  over the take on other nights stays UNKNOWN BY NAME (B6058 (7)).
- If a waiting look at his cards is still there when good night has begun (only if the night ends with no hand_ended and no
  hand_started before it, which empty what waits by `cards: "none"`, system.ts 681; whether any night does: UNKNOWN), it falls
  due on a later step as a run of its own and cuts good night at once, the same before the mend and after it.
- LIMIT OF THIS PAGE, in my words: files alone, no run. I did not re-read game.ts for every call that can say two happenings at
  once to the dealer; 17.2's reading (pot_pushed with keys_lost, game.ts 897, 905) stands as it was.

## 21. B6130 (4). THE REACH: where the height comes from, by parts and by files. FILES AND KEPT NUMBERS ALONE, no print
Why no print: every way I have of making one writes to disk (a scratch test file copied into tests/ and vitest's own cache), and
the lead's leave was for a print that writes nothing. So this page stands on files and on the kept prints of section 19, and
every part that a print would settle is marked RECKONED. Lines are of the rows' commit 6a6963ec (built/man.ts, built/keys.ts).

BY FILES, the order on the keys' part (man.ts 2359 to 2388, mine):
1. keysPlanAt (keys.ts 107 to 118) gives the hold's aim: the keys' place + KEYS_HOLD_OVER_M 8 mm (keys.ts 38, 66).
2. serveRig.applyArm, then keysHandOver (keys.ts 187 to 248): the hand is levelled as far as the wrist's guard lets it
   (levelHand, keys.ts 147; the guard, built/wrist.ts) and the arm's two bones are turned so the HOLD stands on the aim.
   If the aim is further than the arm is long, the arm goes straight at it: `Math.min(a + b - 1e-4, ...)`, keys.ts 213.
3. liftBlendClearance(servePlan.side) (call man.ts 2387; body 570 to 634) turns the whole arm about the shoulder, up to 5
   rounds, until every probe and every tip is over the felt by the margin. Probes: the hold and the hand's and fingers' bones
   (man.ts 488 to 491). Tips: a point 35 mm along each last finger bone (man.ts 492, 614). The margin here is 2 mm: line 600
   gives `0.002 + 0.03 * max(stackW, restRightWeight)` and the call at 2387 passes neither, so both are 0.
   (Section 5 wrote "0.002 + 0.03 * weight" without saying the weight is 0 at this call. It is 2 mm, not 32.)

THE HEIGHT BY PARTS (mm; hold over the keys' place at age 28; nights 3, 7, 11 unmended join, 11 mended join, 12):
| part | 3 | 7 | 11 u | 11 m | 12 | label | file and owner |
|---|---|---|---|---|---|---|---|
| A. the part's own ask over the keys | 8.0 | 8.0 | 8.0 | 8.0 | 8.0 | by file | keys.ts 38, mine |
| B. the lift over that | 29.2 | 29.3 | 38.0 | 32.9 | 28.2 | MEASURED as the height less 8; that step 3 above makes it is RECKONED | man.ts 2387 and 570 to 634, mine |
| A + B = the height | 37.2 | 37.3 | 46.0 | 40.9 | 36.2 | MEASURED (section 19) | |
The lift's size, by what the file asks: the lowest tip or probe stands 2 mm over the felt, and the keys' place is 4 mm over it
(744 and 740; the table's). So the hold stands over the lowest tip by the height + 2:
| the hold over the hand's lowest tip | 39.2 | 39.3 | 48.0 | 42.9 | 38.2 | RECKONED | |
|---|---|---|---|---|---|---|---|
| B1. hold over the lowest bone's joint (little_3_R) | 12.4 | 11.1 | 14.0 | 12.1 | 10.4 | MEASURED (hold over felt less bone over felt) | the hand's pose after levelHand and the guard: keys.ts 147, built/wrist.ts, mine |
| B2. that joint over the lowest tip | 26.8 | 28.2 | 34.0 | 30.8 | 27.8 | RECKONED (bone over felt less 2), of the tip's 35 mm | the last finger bones' droop at the touch: which file writes the fingers' curl under "take the keys" is UNKNOWN, not read (candidates: the clip's hand pose, built/handsteps.ts mine, or the puppet's pose.ts); the 35 mm is man.ts 614, mine |
| the lowest drawn skin over the felt | 7.6 | 9.0 | 13.1 | 11.0 | 8.7 | MEASURED | |
| so the 35 mm tip reaches lower than the drawn skin by | 5.6 | 7.0 | 11.1 | 9.0 | 6.7 | RECKONED | man.ts 614, mine |
Which finger's tip is the lowest is UNKNOWN (the kept print names the lowest bone, not the lowest tip). If it is the little
finger's, its last bone points 50 to 76 degrees under level at the touch (asin of B2 / 35), RECKONED.

WHAT BY FILES could lessen the lift, each with its file and owner (none built, none proposed for laying):
- the tip's length, 35 mm, down to the drawn finger's end: 5.6 to 11.1 mm, RECKONED. man.ts 614, mine. It serves every call
  of the lift, both hands, all his actions: a change there is wide.
- the fingers flatter at the touch: up to B2 in kind; by how much UNKNOWN. File UNKNOWN as said above.
- the wrist's guard letting the hand lie more level: UNKNOWN by how much. built/wrist.ts, mine; the row's bar (e) stands on it.
- the margin: 2 mm at the most. man.ts 600, mine.
- where the keys ride on the hand: the table's keysend.ts; lines not read; it waits for the lead's word (B6130 (5)).
- For the row's 30 mm with the flat distance closed the lift must fall by 7.2, 7.3, 16.0 (10.9 mended), 6.2 mm (section 19).

NIGHT 3, 20.8 mm SHORT ALONG AT FULL STRETCH: what by files could bring the keys inside the arm's reach
MEASURED: stretch 544.9 of 545.0 mm, which is keys.ts 213's `a + b - 1e-4` to the tenth of a millimetre: the aim is beyond the
arm, and the hold stops short on the line to it. The shoulder is 616.0 mm from the keys, flat; 505 mm on the other nights. Its
place at age 28 is (-356.2, 954.6, -572.6) against (-306.6, 940.9, -471.4) on night 7: 101 mm further back, 50 mm further out.
| what | file and lines | owner | by how much |
|---|---|---|---|
| more lean for the keys | keys.ts 49 (25 deg at the most) and 115; serve.ts 214 (27 deg, the rig's own most), applied at man.ts 2002 | mine; serve.ts read and proposed on only (B6021); "the lean's change is not built" (B5845) | UNKNOWN in degrees; it must bring the shoulder 21 mm or more nearer |
| the trunk's turn toward the keys | man.ts 1986: takeYaw is given for the take-off's plan alone; 2342, 2353: the chest turns by his look's shoulders' yaw + takeYaw | mine (man.ts); the look's yaw comes from the face's sum, not mine | UNKNOWN. Whether night 3's 101 mm is his shoulders turned with his look is UNKNOWN: the kept print holds no yaw |
| the pose he is in when the take begins | the puppet's clip under the take and what he did before it: at age 0 on night 3 the shoulder is 866 mm off, 817 on nights 7 and 12 | src/scenes/sal/puppet/, not changed on my branch of record | UNKNOWN |
| the keys' kept place nearer him | the table's; keysend.ts; lines not read | the table's owner; waits for the lead's word | 20.8 mm or more along, RECKONED |
| a later touch | keys.ts 28 (mine) with the grab mark, actions.ts 341 (the mark stays, B6017) | mine and the puppet's | row (a) lets the touch stand at age 32 at the latest: the shoulder is then 7 mm nearer (616.0 to 609), not enough, RECKONED |
| the arm's length, 295 + 250 mm | the body's bones | not mine to change; not proposed | - |
The first three are the ones in my own files or in what my part reads; which of them is the cause of night 3's 111 mm is
UNKNOWN from files and kept numbers. One print would say it: the chest's yaw, the lean in degrees and the rest shoulder at ages
0 and 28 on nights 3 and 7. I make it only with the lead's word, since it writes a scratch test file and vitest's cache.

## 22. ADDED Dec 11, 2026 (B6135, B6139): the print, the fingers' trial 5cad8157 CLOSED NOT MET, what the 8 mm bar measures, a bar proposed, night 3's yaw on paper
### 22.1 The print (B6135 (2)). MEASURED; whole in kit/notes/sal2/READ.b6135-print.md and prints/b6135/print.seed{3,7}.txt
At age 28, nights 3 / 7: the five tips over the felt 40.8, 25.1, 14.4, 5.3, 71.4 / 42.4, 26.8, 16.1, 7.0, 71.8 mm (index, middle, ring,
little, thumb); the hold 41.2 / 41.3; the lift at the keys' call one round of 2.02 / 3.31 deg, driven by the little finger's tip
alone, which stood 19.3 / 28.8 mm UNDER the felt before it; the lean 25.00 deg asked and applied on both; the rest shoulder the
same on both; the look's shoulders' yaw -17.45 deg on night 3 (-9.36 at age 0, -18.69 at age 20), 0.00 on night 7.
CORRECTION beside section 21: "the 35 mm tip reaches 5.6 to 11.1 mm under the drawn skin" was WRONG. MEASURED: 2.3 and 2.0 mm.

### 22.2 The fingers' trial 5cad8157 (B6135 (3)): CLOSED NOT MET BY NAME (B6139 (1)); not mended in place; named and offered to no one
Branch agent/sal2-keys-fingers-trial, on 6a6963ec. My two files alone: built/keys.ts (`keysFingersLevel`, `KEYS_TIP_M` 0.035,
`KEYS_FINGERS_TURN_MOST_RAD` 0.9) and built/man.ts (three finger bones named, one call after `keysHandOver`, before the lift).
Bars and forecast pushed first (4b8d0b4b, WORDS.b6135-3-fingers-trial.md). Read on the join (keysend.ts of 7ed25e2f laid over in the
working tree, put back after). One process at a time, 3:04:13 to 3:23:47 AM MT; disk 1,633 MB before each, 1,619 at the lowest.
MEASURED: `PL_SEED=<n> npx vitest run tests/zz.b6042.places.test.ts --project unit`, exit 0 on each. At age 28, nights 3, 7, 11, 12:
| | night 3 | night 7 | night 11 | night 12 |
|---|---|---|---|---|
| the hold over the keys' place (height) | 19.0 | 19.5 | 29.2 | 18.1 |
| lower than kept (37.2, 37.3, 46.0, 36.2) by | 18.2 | 17.8 | 16.8 | 18.1 |
| along (under 0 is short) | -26.5 | +4.1 | +7.9 | +4.0 |
| the hold to the keys' place, straight | 32.6 | 19.9 | 30.3 | 18.5 |
| the hold over the felt | 23.0 | 23.5 | 33.2 | 22.1 |
| the lowest drawn skin over the felt, age 28 | -0.1 | 1.2 | 5.8 | 0.8 |
| the least of it on the whole steps of ages 24 to 60 | -0.1 (age 28) | 0.4 (age 52) | 1.6 (age 52) | 0.4 (age 32) |
THE BARS:
- 1 (height 8.5 mm or less on all four): NOT MET, as forecast; the forecast's 12 to 16 mm was missed high (18.1 to 29.2).
- 1b (lower than kept by 15 mm or more): MET on all four.
- 2 (the lowest drawn skin 2.0 mm or more over the felt on every whole step of ages 24 to 60): NOT MET on all four. NOT FORECAST.
  On night 3 the skin is 0.1 mm UNDER the felt at age 28.
- 3 (tests/scene.sal.keys-part.test.ts whole): 22 red, 6 green of 28; the same 22 names red and the same 6 green as before the
  trial: MET BY NAMES. `npx vitest run tests/scene.sal.keys-part.test.ts --project unit --reporter=verbose`, exit 1, 393 s.
  BUT B6135 (3) asked "the rows red by name unchanged or better", and inside the red rows the prints are WORSE on these:
  - (j), points of the drawn hand inside a piece of a pile, film / rough: night 3, 48 / 26 before, 552 / 305 in the trial;
    night 7, 110 / 48 to 714 / 364; night 12, 197 / 82 to 596 / 319. Night 11 is better: 72 / 16 to 44 / 12. NOT FORECAST.
  - (h) on night 7: over 60 mm on 11 ticks, 10 before (age 52 is added); the largest step the same, 218.5 mm. Night 3 the same
    (178.7 mm, 13 ticks). NOT FORECAST.
  - The no-hand rows now stop at a later line: line 278 "(c) no tick shows the keys moving with no hand at them" holds on nights
    3 and 7 in the trial (3 ticks before). Night 3 then stops at line 280: the hold 32.6 mm from the keys at the touch (42.7
    before; 30 allowed). Night 7 holds line 280 (19.9 mm; 38.6 before) and stops at line 281 (d): the hold's largest step
    84.8 mm at tick 72560 (86.5 before, printed but behind line 278). Night 3's largest step is 108.8 mm in both. At the let go
    the hold is 18.7 mm from the keys' place on both nights (38.8 and 38.5 before).
  - (f)/(g) film / rough: night 7 the same (4 / 4 points); night 12, 56 / 8 before, 32 / 4 in the trial; night 11 stopped at (f)
    before (4 bone-ticks, ages 64 to 67) and stops at (g) in the trial (44 / 12 points); whether (f) holds there in the trial
    is read from the order of the lines alone, not from a print of its own.
- 4: tests/men.test.ts 27 of 27 green (`npx vitest run tests/men.test.ts --project unit`, exit 0);
  tests/scene.sal.body-wholestep.test.ts 25 green, 2 RED of 27 (`npx vitest run
  tests/scene.sal.body-wholestep.test.ts --project unit`, exit 1, 399 s). NOT FORECAST. Both on night 3, both at tick 101188 (age 24
  of "take the keys"): "no point of his right forearm, cuff or hand stands deeper than 2 mm inside the box of a stack of his
  standing on the table": 2.87 mm in stack.Sal.8, on 5 ticks; and the same of "a stack he has won": 2.60 mm in stack.You.12
  (ticks 101188 and 101189 the first). MY SLIP in the bar: the 27 of 27 I wrote as the before was read on the MENDED join
  (section 18.1); the trial was read on the UNMENDED join, where this file was not read (B6117 (3)). So whether the trial made
  these two reds or the unmended join has them without it is UNKNOWN BY MEASURE. [CORRECTED in 23.1, B6144 (1): MEASURED, the unmended join reads 27 of 27 without the trial; the two reds are the trial's.] RECKONED only: night 3's take is 72 ticks on
  both joins and the mend's one line changes night 11's run alone (section 20), and in the trial the hold stands 18 mm lower
  at the touch; so I take them as the trial's until a read says otherwise; tests/world.sal.bodymask.whole.test.ts 2 of 2 green (`npx vitest run tests/world.sal.bodymask.whole.test.ts --project unit`, exit 0).
- 5: `npx tsc --noEmit` exit 0.
Bars 1, 2 and 4 do not hold and the red rows are worse on (j) and (h): the trial is CLOSED NOT MET by name (B6139 (1)). The other 100 or so
scene.sal.* and world.sal.* files were not read on it.

### 22.3 B6139 (3). WHAT THE 8 mm BAR MEASURES, point by point. BY FILES (6a6963ec) and the four readings; no run
- THE KEYS' PLACE: the one point the table keeps for the keys, (0, 744.0, -70.0) on all four nights as they lie staked (the table's
  keysend.ts `keysStaked`, his lines 75 to 87, STATED by its owner); the felt is at 740.0, so the point is 4.0 mm over the felt.
  What of the keys' drawn shape that point is (its middle, its underside, its ring) is UNKNOWN to me: not my file, not read.
- THE HOLD: the node `sal_hold_R` of the body's own file. It hangs under the bone `hand_R`, 0.07 m from the wrist along the
  fingers and 0.03 m out of the palm (pipeline/blender/sal/README.md 80; HANDOVER.md 1903; STATED there, not measured by me in
  this step). It is the place where a held thing sits: a point in the AIR under the palm, not a point of his skin. MEASURED on
  the trial, night 3, age 28: the wrist stands at 794.4, the hold at 763.0: the hold is 31.4 mm under the wrist's joint.
- THE 8 mm: keys.ts 38 `KEYS_HOLD_OVER_M`, added to the height of the keys' place at keys.ts 66 and 67. The plan asks that the HOLD
  stand 8 mm over the KEYS' PLACE at the touch and at the let go: at 752.0, 12.0 mm over the felt. My bar 1 read the same two
  points: the hold's height less the place's height at age 28.
- THE TABLE'S 30 mm (src/scenes/table/handsteps.ts 95 `touchMostM`; row (c), tests/scene.sal.keys-part.test.ts 224 and 280): the
  straight distance from the same hold to the same place at the touch, all three ways together. Neither number reads his skin.
- WHY IT CANNOT COME UNDER ABOUT 20 mm WITH THE SKIN 2 mm CLEAR, as his hand is shaped in the trial. MEASURED at age 28: the lowest
  drawn skin of his right hand hangs under the hold by 23.1, 22.3, 27.4, 21.3 mm (the hold over the felt less the skin over the
  felt: 23.0 + 0.1, 23.5 - 1.2, 33.2 - 5.8, 22.1 - 0.8). Before the trial it hung 33.6, 32.3, 36.9, 31.5 mm under it (41.2 - 7.6,
  41.3 - 9.0, 50.0 - 13.1, 40.2 - 8.7): the trial took about 10 mm off. RECKONED: for the skin to stand 2.0 mm over the felt the
  hold must stand 23.3 to 29.4 mm over the felt, which is 19.3 to 25.4 mm over the keys' place. For 8 mm the skin could hang no
  more than 10.0 mm under the hold (12.0 - 2.0).
- THE LIMIT OF THAT RECKONING, in my words: it holds for the hand as the trial shapes it and for no other shape. WHICH skin is
  the lowest is UNKNOWN (my places read prints its height, not its name; the lowest BONE in the keys-part print is `little_3_R`,
  20.4 and 20.8 mm over the felt on nights 3 and 7, so the lowest skin is about 20 mm under the lowest joint, and what skin
  that is I have not read). If it is the ends of fingers still bent down, a flatter hand lowers it; if it is the ring or the
  heel of the hand it does not. One print (the name of the bone that carries the lowest skin point, at ages 24 to 60) would say.
  It is not made without the lead's word.

### 22.4 B6139 (3). A BAR THE SEAT'S EYE CAN CHECK, proposed; the lead rules. No limit here is set after a read: none is read yet
What the seat sees is skin and keys, not the hold. Proposed, in my words, as row (k) of tests/scene.sal.keys-part.test.ts, on nights
3, 7, 11, 12, film and rough, read in the unit project with no page, on the points rows (g) and (j) already read (the right hand's
drawn points: 1088 film, 437 rough) and the keys' drawn points as the table draws them on the tick (`drawnOnMove`):
- (k1) AT THE TOUCH and on every tick the keys ride: the least distance between a drawn point of his FINGERS (the points carried
  by the bones thumb, index, middle, ring, little of his right hand) and a drawn point of the keys is 5.0 mm or less.
- (k2) on every tick of the part no drawn point of his right hand is under the felt, and from the touch to the let go no drawn
  point of his hand is inside the keys' drawn shape.
- (k3) at the touch the keys' place lies, seen from above, inside the outline of his hand's drawn points (the hand is over the
  keys and not beside them).
The 5.0 mm is a number I name before any read, by this alone: it is under the 8 mm the plan asks of the hold. If the lead wants
it from the seat's eye in pixels instead, the same three can be read on a page at the seat's camera; that is a browser row and
costs a page each night.
WHAT IT READS TODAY: UNKNOWN on all four nights, before the trial and on it. My kept prints hold the lowest skin's height over the
felt and the hold's distances; they do not hold the distance from the fingers' skin to the keys' drawn points, nor the keys'
drawn points at all. What they do give: before the trial the lowest skin stood 7.6, 9.0, 13.1, 8.7 mm over the felt at the touch,
3.6 to 9.1 mm over the height of the keys' place; where that skin stood from the keys flat is UNKNOWN.
With (k) ruled, the 8 mm of keys.ts 38 would be a number of the plan and no longer a bar. Until the lead rules the 8 mm bar
stands as it is and THE REACH STAYS NOT MET BY NAME.

### 22.5 B6135 (4), B6139 (4). NIGHT 3's YAW, on paper. BY FILES (6a6963ec) and the print; no build
THE CAUSE, by the print: the lean (25.00 deg) and the rest shoulder are the same on nights 3 and 7; the take-off's yaw is 0 on
both. What differs is the look's shoulders' yaw: -17.45 deg on night 3, 0.00 on night 7, and the flat line of his shoulders
differs by the same 17.45 deg. It carries his right shoulder 101 mm back and 50 mm out (616.0 mm from the keys, flat, against
505.1). So of my three, THE POSE HE BEGINS FROM AND THE LEAN ARE NOT THE CAUSE; the trunk's turn is. Whom he looks at then: UNKNOWN.
WHERE THE YAW IS LAID: man.ts 2342 and 2353, `yawOnTop(chest, face.shoulders.yaw + takeYaw)`. `face.shoulders.yaw` comes from the
face's sum (not mine) and is weighted in man.ts at 2291 by `shoulderLook`, which `shoulderLookOf` (2252) gives: under 1 only
through a sip (B798, B1129). `takeYaw` (1950) is set at 1986 for a take-off's plan alone (built/takeoff.ts 51, 4 deg at the most).
The same two are summed again for his head as summed in built/headdrawn.ts (445, 642 to 651, 1007; 377 for the take-off's turn),
"so his head as drawn and as summed are one" (takeoff.ts 44 to 46).
| way | lines | what it does | by how much, RECKONED from the print (111 mm for 17.45 deg, 6.4 mm a degree, taken as even) | what it costs |
|---|---|---|---|---|
| Y1: the look's shoulders' yaw eased out for the keys' part | man.ts 2252 to 2262 and 2291; headdrawn.ts 445 and 642 to 651 | `shoulderLook` goes from 1 to 0 toward the touch and back after the let go, as it does through a sip | all 17.45 deg gives night 7's shoulder: 111 mm nearer, flat. 3.3 deg at the least for the 20.8 mm (the trial's 26.5 mm: 4.2 deg) | his chest turns away from whom he looks at by up to 17.45 deg while his head's own yaw stays; the elbow's path changes on every whole step of the part, so rows (h) and (i) and body-wholestep must be read again; two files |
| Y2: a turn of the keys' own, as the take-off has | man.ts 1986; headdrawn.ts 377; a number in keys.ts | `takeYaw` set for the keys' plan, his right shoulder forward, rising with the lean | the take-off's 4 deg gives about 25 mm: over the 20.8 mm by 4 mm, UNDER the trial's 26.5 mm | it turns him on every night, also where he stands square (nights 7, 11, 12: +10.0 to +13.5 mm along already); two files |
| Y3: both: the look's yaw eased only as far as the reach needs | as Y1, the weight a sum of the aim's distance | no turn where the keys are inside his reach | UNKNOWN before a build | the most lines; the same reads as Y1 |
Whose file headdrawn.ts is, is UNKNOWN to me by my notes: it lies in src/scenes/sal/built/ beside mine. I take it as NOT mine
until the lead says, and build none of the three. The whole-step rule: whether the chest's yaw in the keys' part moves on
whole steps or on every tick I have not read to the end (man.ts 2223 to 2229 hold it at the body's last step in one case; 2336
and 2348 call it "the live one" in another): UNKNOWN. Whether the elbow then stays under 60 mm a step is UNKNOWN before a build.

### 22.6 The keys' place, the table owner's answer (STATED, his, 3:03 AM MT, by files on his 7ed25e2f) and the road kept on paper (B6139 (2))
- The staked keys' place is set in src/scenes/table/keysend.ts `keysStaked`, lines 75 to 87: 70 mm from the pot's middle toward the
  dealer's seat (line 78; line 50 `STAKE_NEARER_DEALER_M = 0.07`, the lead's B5503); `freePlaceNear` 3 mm clear (line 85). Called
  from src/scenes/table/index.ts 178. `liesAsStaked` (71 to 72, within 45 mm) gates the ways on keys_won, keys_lost and the take.
- THE ROAD, NOT BUILT: 96.0 mm in place of 70 (26.0 more along the seat's line) would bring the place 21 mm nearer his shoulder on
  night 3. It would move the lead's 70 mm and turn two rows red: tests/table.keysend.test.ts lines 123 and 241. Whether the new
  place is free and whether the way home rests in its 42 ticks: NOT READ (his words).
- RULED B6139 (2): his 70 mm stays; no place and no number of his moves now.

## 23. ADDED Dec 11, 2026 (B6144): body-wholestep on the unmended join, row (k) as a PRINT, the yaw's owner and Y2 written again
### 23.1 B6144 (1). MEASURED: body-wholestep on the unmended join, no trial in it: 27 of 27
`npx vitest run tests/scene.sal.body-wholestep.test.ts --project unit` on 6a6963ec with keysend.ts of 7ed25e2f laid over: exit 0,
27 green of 27, 410 s; by row name in prints/b6144/wholestep.unmended.rows.txt. So the two reds of night 3 read with the trial
5cad8157 in the tree (22.2, bar 4) are the trial's. THE LINE OF 22.2 "UNKNOWN BY MEASURE" IS CORRECTED HERE: it is MEASURED.
Bar 4 stays NOT MET; the trial stays closed.

### 23.2 B6144 (3). ROW (k) AS A PRINT. MEASURED, eight runs, the join as it stands; no row written, no bar set
Command: `PL_SEED=<n> PL_TIER=<rough|film> npx vitest run tests/zz.b6144.k.test.ts --project unit` (scratch; on
agent/sal2-scratch-b6135-print; in tests/ for the run alone). Every one of the eight exit 0. MY SLIP: the first run of all (night
3, rough) stopped with exit 1 on my own line (the kind asked with the thing and not with its name); mended on scratch, pushed,
run again. Whole prints: prints/b6144/k.<tier>.seed<n>.txt.

| night | tier | his action at the touch | (k1) fingers' skin to the solid at the touch, mm | any skin of the hand at the touch, mm | (k1) riding, fingers' least a tick, mm | (k2) points inside the solid, touch to let go | (k2) points under the felt, ages 0 to 84 | (k3) the place from above, mm from the outline's edge | lowest drawn point at the touch, mm over the felt |
|---|---|---|---|---|---|---|---|---|---|
| 3 | rough | "take the keys" | 30.0 (ring_1_R) | 23.2 (hand_R) | 10.7 (age 44) to 42.1 (age 56); over 5.0 on 29 of 29 | 8 on 8 ticks (ages 40 to 47), deepest 3.8 (hand_R, age 40) | 0; lowest 5.2 (age 44, little_3_R) | INSIDE, 66.6 | 7.6 (little_3_R) |
| 7 | rough | "take the keys" | 37.7 (ring_1_R) | 23.4 (hand_R) | 12.6 (age 44) to 41.5 (age 56); over 5.0 on 29 of 29 | 4 on 4 ticks (ages 44 to 47), deepest 2.1 (hand_R, age 44) | 0; lowest 5.9 (age 44, little_3_R) | INSIDE, 35.7 | 9.0 (little_3_R) |
| 11 | rough | "idle" | 46.3 (ring_1_R) | 32.3 (hand_R) | 43.0 (age 56) to 235.3 (age 39); over 5.0 on 29 of 29 | 0 on 0 ticks | 0; lowest 6.7 (age 60, little_3_R) | INSIDE, 33.1 | 13.1 (little_3_R) |
| 12 | rough | "take the keys" | 37.4 (ring_1_R) | 22.4 (hand_R) | 12.0 (age 44) to 42.0 (age 56); over 5.0 on 29 of 29 | 4 on 4 ticks (ages 44 to 47), deepest 3.0 (hand_R, age 44) | 0; lowest 5.7 (age 44, little_3_R) | INSIDE, 35.6 | 8.7 (little_3_R) |
| 3 | film | "take the keys" | 28.9 (ring_1_R) | 22.1 (hand_R) | 9.9 (age 44) to 41.0 (age 56); over 5.0 on 29 of 29 | 48 on 8 ticks (ages 40 to 47), deepest 4.0 (hand_R, age 44) | 0; lowest 5.2 (age 44, little_3_R) | INSIDE, 66.6 | 7.6 (little_3_R) |
| 7 | film | "take the keys" | 37.5 (ring_1_R) | 21.0 (hand_R) | 11.4 (age 44) to 40.5 (age 56); over 5.0 on 29 of 29 | 20 on 4 ticks (ages 44 to 47), deepest 2.4 (hand_R, age 44) | 0; lowest 6.0 (age 44, little_3_R) | INSIDE, 35.8 | 9.0 (little_3_R) |
| 11 | film | "idle" | 46.3 (ring_1_R) | 29.8 (hand_R) | 42.0 (age 56) to 217.7 (age 39); over 5.0 on 29 of 29 | 0 on 0 ticks | 0; lowest 6.7 (age 60, little_3_R) | INSIDE, 33.1 | 13.2 (little_3_R) |
| 12 | film | "take the keys" | 37.2 (ring_1_R) | 20.0 (hand_R) | 11.0 (age 44) to 40.9 (age 56); over 5.0 on 29 of 29 | 28 on 8 ticks (ages 40 to 47), deepest 3.0 (hand_R, age 44) | 0; lowest 5.7 (age 44, little_3_R) | INSIDE, 35.7 | 8.7 (little_3_R) |

MY FORECAST AGAINST IT (WORDS.b6144-3-k-print.md, pushed before the run):
- HELD: (k2) no drawn point under the felt on any tick, all eight. (k3) the place INSIDE the outline, all eight.
- MISSED: (k1) at the touch. I wrote 5.0 mm or less on nights 3, 7 and 12 and 5 to 8 mm on night 11. Read: OVER 5.0 mm on all
  four nights in both tiers: the fingers' skin 28.9 to 46.3 mm from the solid, any skin of the hand 20.0 to 32.3 mm.
- MISSED: the nearest skin. I wrote the little finger's. Read: of the fingers ring_1_R, of the whole hand the palm (hand_R).
- MISSED: (k1) riding. I wrote 0.0 mm on every riding tick. Read: the fingers' skin over 5.0 mm on 29 of 29 ticks on all four
  nights in both tiers; at the least 9.9 to 12.6 mm on nights 3, 7, 12 (age 44) and 42.0 to 43.0 mm on night 11.
- MISSED: points inside the solid "on most riding ticks, all four". Read: on 4 or 8 of 29 ticks (ages 40 or 44 to 47) on nights
  3, 7, 12, all of them the palm's (hand_R), the deepest 2.1 to 4.0 mm; none on night 11.
- MISSED: "night 3 the nearest to the edge". Read: night 3 the farthest (66.6 mm); nights 7, 11, 12 at 33.1 to 35.8 mm.
- MISSED: "rough and film alike to 2 mm". The fingers at the touch differ by 0.0 to 1.1 mm; any skin of the hand by 1.1, 2.4,
  2.5, 2.4 mm (nights 3, 7, 11, 12); night 11's riding most by 17.6 mm (235.3 against 217.7).
- Disk: 1,632 MB before every run and after (read before each of the nine runs and at each end; not read inside a run).
WHY MY FORECAST MISSED (by the print; my reading of it): I reckoned from heights alone. The lowest skin, 7.6, 9.0, 13.1, 8.7 mm
over the felt (the same four numbers as section 19, now read a second way), is the little finger's last joint (little_3_R), and
it does not stand over the solid: it stands beyond the disc's rim. Over the solid stands the palm, 20.0 to 32.3 mm above its top.
WHAT THE PRINT SAYS OF THE TAKE AS IT STANDS (numbers; nothing here says how it looks):
- At the touch the keys' place lies under his hand seen from above (33 to 67 mm inside the outline) and no skin is nearer the
  solid than 20.0 mm.
- While the keys ride, on nights 3, 7, 12 the solid rises to 772.3 (28 mm over its place's height) at ages 40 to 44, while his
  lowest skin stays 5.2 to 6.0 mm over the felt at its least; the palm meets the solid at ages 40 or 44 to 47 (inside by 2.1 to 4.0 mm) and
  the fingers' skin never comes nearer than 9.9 mm.
- Night 11: at the touch his action is "idle" and the keys ride with his hand 42 to 235 mm away: the short action, red by name
  (sections 7, 16), seen here in mm.
RECKONED only, not read (the trial 5cad8157 is closed and no print was run on it): with the hold 18.2, 17.8, 16.8, 18.1 mm lower
(22.2), any skin of the hand at the touch would stand about 5.0, 5.6, 15.5, 4.3 mm from the solid (rough). UNKNOWN by measure.
THE LIMIT OF THE PRINT (as said before it): "the solid" is the kind's disc of src/scenes/table/kinds.ts 51, 90 by 8 by 90 mm, its
middle at the keys' place and its underside on the felt, at the place and turn `drawnOnMove` gives on the tick. The made part
table.thing.car-keys (a ring with three keys) is not loaded in the unit project and its drawn points are NOT read: how far the
skin stands from the metal as drawn is UNKNOWN. The outline of (k3) is the convex outline of the hand's drawn points seen from
above. "Riding" is the touch to the let go as `stepsOnMove` gives them (ages 28 to 56). Four nights; other nights UNKNOWN.
"What of the keys' drawn shape the keys' place is" (UNKNOWN in section 22) is answered by files so far: the middle of the kind's
disc; where the made part's points lie about that middle stays UNKNOWN.
THE 5.0 mm stays named as I named it before any read (22.4). It is no bar. Today's reading against it: (k1) OVER on all four
nights in both tiers, by 15.0 mm at the least (any skin, night 12, film) and by 41.3 mm at the most (the fingers, night 11).

### 23.3 B6144 (4). THE YAW: whose built/headdrawn.ts is, and Y2 written again to touch man.ts alone. BY FILES; none built
headdrawn.ts is NOT MINE by any of the three reads: parts/PARTS.json names it on no line; its own head says "WHERE SAL'S HEAD IS
DRAWN, for his own system (world.men.Sal.headDrawn; the lead's B2923 (3), Dec 7, 2026)" and names no builder; by `git log` it has
14 commits of Dec 7 and 8, subjects "Sal:" or "Sal's", four of which also change built/man.ts (c8de2fda, 6544c3bb, 2fb91c22,
ac4c4bf1), all before my first commit (Dec 9). Which live builder holds it now is UNKNOWN to me. So, by B6144 (4): Y1 and Y3 as
written in 22.5 are CLOSED TO ME (both need headdrawn.ts 445 and 642 to 651).
Y2 WRITTEN AGAIN, man.ts alone (on paper; not built):
- What: in src/scenes/sal/built/man.ts, where `takeYaw` (line 1950) is set for a take-off's plan (line 1986), it is also set for
  the keys' plan: a turn of his chest with his right shoulder forward, rising with the keys' lean and falling with it, laid where
  it is laid now (2342, 2353: `yawOnTop(chest, face.shoulders.yaw + takeYaw)`). The number is a constant in man.ts beside line
  1950, so that keys.ts and every other file stay as they are.
- How much, RECKONED: night 3 lacks 20.8 mm along (section 19) and the print gave 111 mm flat for 17.45 degrees, 6.4 mm a
  degree: 3.3 degrees at the least; the take-off's 4 degrees would give about 25 mm.
- ITS COST, the reason it was written with headdrawn.ts before: headdrawn.ts sums the same turn on its own lines (377: the
  take-off's yaw; 1007: `face.shoulders.yaw * shoulderLook + laid.takeYaw`). With man.ts changed alone that sum does not have
  the keys' turn, so world.men.Sal.headDrawn stands off the drawn head through the keys' part by the turn's carry at the head
  and by the turn itself (3.3 to 4 degrees). How many mm is UNKNOWN: RECKONED about 8 to 9 mm if his head's middle stands
  130 mm before the chest's joint when he leans (the 130 mm is a guess, not read).
- Which row would see it: tests/scene.sal.head-slice.test.ts holds headDrawn within 30 mm of the drawn head's middle and within
  the turn that moves the crown 20 mm (lines 92, 136, 207, 257), on night.later seed 1987 ticks 1 to 400 and on four nights for
  3,000 ticks (lines 317 to 322). The keys are lost at ticks 39,781 to 101,161 on nights 3, 7, 11, 12, so RECKONED no row of
  that file reads the keys' part: the difference would stand unread by any row I know. Whether another row or a reader of
  headDrawn (the other men's eyes) would be moved by it is UNKNOWN.
- It turns him on every night he takes the keys, also on nights 7, 11, 12 where the along is +10.0, +13.5, +10.4 mm already,
  unless the number is a sum of the aim's distance; that sum would be Y3's weight in man.ts, UNKNOWN before a build.
- The whole-step rule: the chest's yaw in the keys' part moving on whole steps or on every tick is UNKNOWN (22.5); the elbow
  under 60 mm a step is UNKNOWN before a build.
- Y2 does not touch the height: the 8 mm bar's reading and (k1) stay as they are with it. The reach stays NOT MET by name.
My default: none of it built; no second trial; no row (k) written; no print beyond (k) without the lead's word.

## 24. ADDED Dec 11, 2026 (B6159): the hand against the keys' DRAWN MESH at the touch (2), and what sets the hand that far off (3)
### 24.1 B6159 (2). MEASURED, the same eight runs, no draw, nothing made, no source changed
Command: `PL_SEED=<n> PL_TIER=<rough|film> npx vitest run tests/zz.b6159.m.test.ts --project unit` (scratch; on
agent/sal2-scratch-b6135-print; in tests/ for the run alone), on 6a6963ec with keysend.ts of 7ed25e2f laid over. Eight runs, every
one exit 0. Whole prints: prints/b6159/m.<tier>.seed<n>.txt. Words and forecast pushed before: WORDS.b6159-2-mesh-print.md.
The mesh: public/models/table/table_props.<tier>.glb, node table.thing.car-keys (no move, turn or scale of its own), 668 triangles
rough and 852 film; its own box x -30.3 to +50.4, y -3.8 (rough) or -4.0 (film) to +1.4, z -28.9 to +31.1 mm; drawn at the thing's
place and turn (draw.ts 1981). At the touch the keys stand at (0, 744, -70), turned (0, 0.673, 0, 0.739): the metal lies 0.0 or
0.2 to 5.4 mm over the felt; the kind's disc reaches 8.0. The distance is from each drawn point of his right hand to the nearest
place on any triangle.

| run | his action | fingers' skin to the MESH | any skin to the MESH | under 5.0 | fingers to the disc | any skin to the disc | mesh less disc (fingers; any) |
|---|---|---|---|---|---|---|---|
| rough 3 | "take the keys" | 37.3 (ring_1_R) | 28.6 (hand_R) | no | 30.0 | 23.2 | +7.3; +5.4 |
| rough 7 | "take the keys" | 51.8 (ring_1_R) | 28.5 (hand_R) | no | 37.7 | 23.4 | +14.1; +5.1 |
| rough 11 | "idle" | 59.5 (ring_1_R) | 37.3 (hand_R) | no | 46.3 | 32.3 | +13.2; +5.0 |
| rough 12 | "take the keys" | 51.7 (ring_1_R) | 27.5 (hand_R) | no | 37.4 | 22.4 | +14.3; +5.1 |
| film 3 | "take the keys" | 37.3 (ring_1_R) | 28.6 (hand_R) | no | 28.9 | 22.1 | +8.4; +6.5 |
| film 7 | "take the keys" | 50.5 (ring_1_R) | 28.1 (hand_R) | no | 37.5 | 21.0 | +13.0; +7.1 |
| film 11 | "idle" | 59.0 (ring_1_R) | 36.3 (hand_R) | no | 46.3 | 29.8 | +12.7; +6.5 |
| film 12 | "take the keys" | 50.4 (ring_1_R) | 26.9 (hand_R) | no | 37.2 | 20.0 | +13.2; +6.9 |

FORECAST AGAINST IT: HELD in all eight for any skin and for the fingers; HELD: no run under 5.0 mm; HELD: the disc's numbers the
same as the (k) print's to 0.1 mm; HELD: the hold over its aim in height 29.2, 29.3, 38.0, 28.2; HELD: points under the felt in
the shift read on all four, the lowest 19 to 25 mm under. MISSED: the lowest tip over the felt (I wrote 2.0 within 0.3; read 5.3,
7.0, 8.5, 6.8). MISSED: the hold to the nearest drawn point "the same on all eight to 3 mm" (read 28.9 rough, 7.3 film). MISSED:
the shift read's any skin "0.0 mm" (read 5.6 to 6.9 rough, 1.1 to 1.3 film). Disk 1,632 MB before each run and after.

### 24.2 B6159 (3). THE PAGE: what sets the hand that far off. Each candidate with its one number. No mend made or proposed
For the page, the same runs printed, at the touch (age 28):

| run | hold less aim: height; flat; in all | lowest probe; lowest tip, over the felt | hold to nearest skin; to nearest finger skin | hold over the lowest drawn point | lowest drawn point over the felt | skin over the metal's box: points; lowest over its top | SHIFT (whole): fingers; any skin to the mesh; under the felt; lowest | SHIFT (height alone): fingers; any; under the felt; lowest |
|---|---|---|---|---|---|---|---|---|
| rough 3 | 29.2; 20.9; 35.9 | 28.8 (little_3_R); 5.3 (little_3_R) | 28.9 (hand_R); 53.4 (ring_1_R) | 33.6 | 7.6 (little_3_R) | 52; 42.7 | 26.2; 6.9; 68 of 437; -21.6 | 14.7; 7.0; 68; -21.6 |
| rough 7 | 29.3; 10.1; 30.9 | 30.2 (little_3_R); 7.0 (little_3_R) | 28.9 (hand_R); 53.4 (ring_1_R) | 32.2 | 9.0 (little_3_R) | 22; 26.0 | 26.6; 6.3; 64 of 437; -20.2 | 35.1; 4.0; 64; -20.2 |
| rough 11 | 38.0; 13.6; 40.4 | 36.0 (little_3_R); 8.5 (little_3_R) | 28.9 (hand_R); 51.9 (ring_1_R) | 37.0 | 13.1 (little_3_R) | 22; 34.9 | 25.7; 5.6; 82 of 437; -25.0 | 36.9; 3.5; 82; -25.0 |
| rough 12 | 28.2; 10.5; 30.1 | 29.8 (little_3_R); 6.8 (little_3_R) | 28.9 (hand_R); 53.4 (ring_1_R) | 31.5 | 8.7 (little_3_R) | 22; 25.0 | 26.9; 5.7; 59 of 437; -19.5 | 35.7; 3.9; 59; -19.5 |
| film 3 | 29.2; 20.9; 35.9 | 28.8 (little_3_R); 5.3 (little_3_R) | 7.3 (hand_R); 51.2 (thumb_1_R) | 33.6 | 7.6 (little_3_R) | 121; 28.3 | 25.5; 1.2; 141 of 1088; -21.6 | 13.5; 6.4; 141; -21.6 |
| film 7 | 29.3; 10.1; 30.9 | 30.2 (little_3_R); 7.0 (little_3_R) | 7.3 (hand_R); 51.2 (thumb_1_R) | 32.2 | 9.0 (little_3_R) | 51; 26.0 | 25.8; 1.2; 133 of 1088; -20.2 | 34.4; 1.1; 133; -20.2 |
| film 11 | 38.0; 13.6; 40.4 | 36.0 (little_3_R); 8.5 (little_3_R) | 7.3 (hand_R); 50.4 (ring_1_R) | 36.8 | 13.2 (little_3_R) | 54; 34.4 | 24.4; 1.1; 174 of 1088; -24.8 | 36.2; 0.2; 174; -24.8 |
| film 12 | 28.2; 10.5; 30.1 | 29.8 (little_3_R); 6.8 (little_3_R) | 7.3 (hand_R); 51.2 (thumb_1_R) | 31.5 | 8.7 (little_3_R) | 52; 25.0 | 25.9; 1.3; 126 of 1088; -19.5 | 35.1; 1.3; 126; -19.5 |

- rough 3: heights over the felt: hand_R 70.5, the hold 41.2, middle_1_R 74.5, middle_3_R 47.2, little_1_R 52.5, little_3_R 28.8; the keys' turn (0.000, 0.673, 0.000, 0.739)
- rough 7: heights over the felt: hand_R 69.7, the hold 41.3, middle_1_R 75.0, middle_3_R 48.6, little_1_R 53.2, little_3_R 30.2; the keys' turn (0.000, 0.673, 0.000, 0.739)
- rough 11: heights over the felt: hand_R 76.6, the hold 50.0, middle_1_R 84.9, middle_3_R 53.3, little_1_R 62.9, little_3_R 36.0; the keys' turn (0.000, 0.673, 0.000, 0.739)
- rough 12: heights over the felt: hand_R 68.1, the hold 40.2, middle_1_R 74.3, middle_3_R 48.5, little_1_R 52.4, little_3_R 29.8; the keys' turn (0.000, 0.673, 0.000, 0.739)
- film 3: heights over the felt: hand_R 70.5, the hold 41.2, middle_1_R 74.5, middle_3_R 47.2, little_1_R 52.5, little_3_R 28.8; the keys' turn (0.000, 0.673, 0.000, 0.739)
- film 7: heights over the felt: hand_R 69.7, the hold 41.3, middle_1_R 75.0, middle_3_R 48.6, little_1_R 53.2, little_3_R 30.2; the keys' turn (0.000, 0.673, 0.000, 0.739)
- film 11: heights over the felt: hand_R 76.6, the hold 50.0, middle_1_R 84.9, middle_3_R 53.3, little_1_R 62.9, little_3_R 36.0; the keys' turn (0.000, 0.673, 0.000, 0.739)
- film 12: heights over the felt: hand_R 68.1, the hold 40.2, middle_1_R 74.3, middle_3_R 48.5, little_1_R 52.4, little_3_R 29.8; the keys' turn (0.000, 0.673, 0.000, 0.739)

THE SUM FIRST: on every run the palm's distance from the metal is the hold's height over its aim, to 0.6 to 1.7 mm (28.6 and
29.2; 28.5 or 28.1 and 29.3; 37.3 or 36.3 and 38.0; 27.5 or 26.9 and 28.2).
| candidate | file and lines, whose | the one number | read (nights 3, 7, 11, 12) | what the number says |
|---|---|---|---|---|
| 1. WHERE THE REACH AIMS: the keys' place + 8 mm | keys.ts 38, 66, mine; the place is the middle of the kind's disc, the table's | any skin to the metal with the hold AT its aim, the pose kept (the shift read) | film 1.2, 1.2, 1.1, 1.3; rough 6.9, 6.3, 5.6, 5.7 | NOT the cause: at the aim the palm would stand 1.1 to 1.3 mm from the metal (film) |
| 2. THE HOLD DOES NOT STAND ON ITS AIM | the order of man.ts 2359 to 2388, mine | the hold less the aim, in height | 29.2, 29.3, 38.0, 28.2 (both tiers) | THIS IS THE DISTANCE, to 1.7 mm |
| 3. THE LIFT that raises the arm till the lowest probe or tip is 2 mm over the felt | man.ts 2387 and 570 to 634, mine; it serves both hands in all his actions | the lowest tip (35 mm along a last finger bone) over the felt | 5.3, 7.0, 8.5, 6.8 (the little finger's) | with the hold at its aim that tip would stand 23.9, 22.3, 29.5, 21.4 mm UNDER the felt; so the lift is asked for 25.9, 24.3, 31.5, 23.4 mm and the hold stands 29.2, 29.3, 38.0, 28.2 up: 3.3, 5.0, 6.5, 4.8 more than the margin asks. BY FILE line 628 turns the arm by 1.15 times the angle the dip asks; that this is the "more" is RECKONED |
| 4. WHICH POINT OF THE HAND IS BROUGHT TO THE AIM, and what hangs under it | the hold is the node sal_hold_R of the body's file (not mine); the fingers' curl under "take the keys": which file writes it is UNKNOWN (section 21) | the hold over the hand's lowest drawn point, against the aim's 12.0 mm over the felt | 33.6, 32.2, 37.0 (36.8 film), 31.5 | the fingers hang 31.5 to 37.0 mm under the point that is aimed 12.0 mm over the felt: at the aim 126 to 174 of 1,088 points (film) lie under the felt, the lowest 19.5 to 24.8 mm under. THIS IS WHAT THE LIFT ANSWERS. The hold itself lies 7.3 mm from the palm's skin (film) |
| 5. THE HEIGHT THE SOLID IS GIVEN | kinds.ts 51 (the disc, 8 mm), the table's; the made part | the metal's top under the disc's top | 2.6 mm; and mesh less disc, any skin: +5.0 to +7.1; the fingers: +7.3 to +14.3 | adds 5 to 7 mm to what the (k) print read; sets none of the 27 to 37 |
| 6. THE FLAT MISS | night 3: the arm at full stretch (section 21) | any skin to the metal with the height alone closed, against the whole shift (film) | 6.4 against 1.2; 1.1 against 1.2; 0.2 against 1.1; 1.3 against 1.3 | costs night 3 5.2 mm; nothing on nights 7, 11, 12 (flat 20.9, 10.1, 13.6, 10.5) |
| 7. NIGHT 11's SHORT ACTION | red by name (sections 7, 16) | his action at the touch; the hold over its aim | "idle"; 38.0 | 8.7 to 9.8 mm more than the other three nights |
THE HAND'S SHAPE AT THE TOUCH, in heights over the felt (night 3; the others within 4 mm but night 11): the knuckle middle_1_R
74.5, the wrist's bone 70.5, the hold 41.2, the little finger's last joint 28.8, its 35 mm tip 5.3, the lowest drawn point 7.6:
the little finger's last joint hangs 45.7 mm under the knuckle. RECKONED: were the fingers level with the palm, nothing would hang
under the hold, the lift would have nothing to answer, and the palm would stand about 1 mm from the metal (candidate 1's number).
BY SIZE (film, nights 3, 7, 12; any skin 26.9 to 28.6 mm from the metal): the hold's height over its aim 28.2 to 29.3, of which
23.4 to 25.9 is asked by the fingers hanging under the hold (4, through 3) and 3.3 to 5.0 is the lift's more (3); the flat miss
up to 5.2 on night 3 (6); the solid's height does not enter the metal's number (5).
LIMITS, mine: (a) the points are the skin's drawn POINTS, not its surface: rough has 437 of the hand, film 1,088, and the hold's
nearest point is 28.9 mm off on rough and 7.3 on film; a point read on rough may overstate by about 5 mm (the shift read: 5.6
to 6.9 against 1.1 to 1.3). (b) That the lift makes the whole 28 to 38 mm is RECKONED from the file's order and the tip's number;
the hold's place before and after the lift at the touch is NOT read (it needs a line in man.ts on scratch): UNKNOWN by measure.
(c) The shift reads move measured points and are no pose the build can make. (d) The lift reads the felt alone under these
points (man.ts 579 to 582; the keys' solid is not in it). (e) Four nights; the touch alone, not the carry.
NO MEND is made or proposed before the lead has read this page. Where each candidate lies, for his ruling: 3 is man.ts 614 (the
35 mm), 600 (the 2 mm) and 628 (the 1.15), mine, each serving both hands in all his actions (B6135 (4): touched, every action is
read); 4's curl is in a file UNKNOWN to me and the hold's node is the body's; 1 is keys.ts 38, mine; 5 is the table's.

### 24.3 ADDED after the 4:25 AM mail: WHICH FILE WRITES THE FINGERS' CURL AT THE TOUCH. BY FILES alone (6a6963ec); no run
- "take the keys" has no performance of its own: parts.ts names no part for it, so `playedFor` gives NONE with no name
  (built/played.ts 108 to 110; built/PLAYED.md 40 "action take the keys #0 | NONE"; built/handsteps.ts 189 "no clip; the part is
  ./keys.ts"). With no name the body is posed from the HOME pose, `sal.action.idle-at-the-table.1` held at its first step
  (played.ts 87; man.ts 344, 985), or from a mix with what he did before.
- The keys' plan carries NO GRIP: keys.ts 117 returns `{ phase: "sliding", side: "R", target, armWeight, leanRad, carrying:
  false, underTable: false }`. The arm's rig poses fingers only for a plan with a grip (serve.ts 247 to 252 "the fingers go
  between the clip's curl and that hold by the grip's"; 1116 the curl by grip family). keys.ts itself turns the hand and the
  arm's two bones and no finger bone (no finger's name stands in it but the knuckle's, line 46).
- SO, by files: the fingers at the touch are the HOME POSE's fingers (his hand at rest at the table), carried on the arm to the
  keys with the hand levelled. That clip lies in the body's file (made by pipeline/blender/sal; not mine). No file of mine
  writes a finger there. Beside the print: on night 11 he is "idle" at the touch and the hold stands 37.0 mm over the lowest drawn
  point, against 31.5 to 33.6 on the other nights: 3.4 to 5.5 mm more, not the same. [The word "the same shape" stood here
  first; corrected, my slip, said in the 4:27 AM mail.]
- By the same lines the lift IS run on his right arm in the keys' part: man.ts 2385 to 2387 run it when the plan is no take-off,
  not under the table and not carrying; the keys' plan is none of the three. (Candidate 3, by file; the size stays RECKONED.)
- UNKNOWN by measure: whether at the touch the home pose stands alone or in a mix (drawAt's `mix` would say; not printed).
- WHERE A CHANGE WOULD LIE, named for the ruling and not proposed: a grip on the keys' plan (keys.ts 117, mine; the rig then
  poses the fingers by serve.ts as it stands, which I do not change); or the home pose's fingers (the body's file, not mine;
  it is his hand at rest in every idle). What a grip would read at the touch is UNKNOWN before a build.

## 25. ADDED Dec 11, 2026 (B6166): the hold before and after the lift (3), and ONE trial of a grip on the keys' plan (4). The trial does NOT meet the bars
### 25.1 B6166 (3). MEASURED: the lift's size, eight runs, exit 0 each; no pose changed
Read on 6a6963ec + keysend.ts of 7ed25e2f + one printing line of man.ts (line 2387 made hook-before; lift; hook-after), all in the
working tree alone and put back; the line is in no commit of record and is offered to no one. `PL_SEED=<n> PL_TIER=<tier> npx vitest
run tests/zz.b6166.l.test.ts --project unit`. That the line changes no pose: (m1) and (p1) read the same as B6159's to 0.1 mm on all eight.
- The lift in height, nights 3, 7, 11, 12: 20.7, 29.3, 38.0, 28.2 mm, rough = film. 20 or more on all eight.
- Before the lift the hold stands on its aim to 0.0 mm on nights 7, 11, 12. On night 3 it stands 8.5 mm over and 27.3 mm flat off it
  with no lift at all: the arm does not bring the hold to the place there. No grip answers that part.
- The home pose at the touch: alone on nights 3 and 12 (mix null); in a mix on night 7 (base sal.action.push-the-pot.1 step 33, the
  home pose laid over at 0.910) and on night 11 (base sal.action.pull-in-the-pot.3 step 9, the home pose at 0.022).
- Forecast (WORDS.b6166-3-lift-print.md): the four sizes held (night 11 at the top edge of 30-38); the hold before the lift held;
  the lowest tip before held; disk held. MISSED: "mix null on night 7".

### 25.2 B6166 (4). MEASURED: the one trial, e78d7369 on agent/sal2-keys-grip-trial (base 6a6963ec, keys.ts alone, +16 -2)
The plan gets a grip from the touch to the let go, in and out over KEYS_BLEND_TICKS: family "flat", thingKind "keys", the kind's shape
and size, weight 1 at the touch; `carrying` stays false, so the rig lays the family's base curls (serve.ts 2449-2451) and the lift is
still run (man.ts 2386). Forecast pushed first (836ca16e). Read by the same eight runs with the same printing line and one more
print, (g1). The bars are the lead's (B6166 (4)), not the trial's.
- BAR (a), any skin to the drawn mesh under 5.0 mm on all eight: NOT MET on all eight. Rough 15.0, 12.4, 12.3, 12.4; film 14.2, 11.4,
  11.4, 11.4. Forecast (9 to 30, none under 5.0): held.
- BAR (b), no skin point under the felt: NOT MET on night 3 (1 point rough, 2 film, the lowest -0.5 mm, little_3_R); 0 on the other
  six. Forecast (0 on all eight): MISSED on night 3.
- BAR (c), my green unit rows stay green: UNKNOWN as a whole; A PART read, see 25.3.
- Count, no bar: skin points inside the metal's own box: 0 on all eight (its box, not its solid).
- The lift with the grip: 4.7, 12.4, 12.4, 12.4 mm. The hold after it: 13.2, 12.4, 12.4, 12.4 mm over its aim.
No draw (B6166 (5)). The trial is offered to no one. The reach stays NOT MET by name on all four nights.

### 25.3 Bar (c), A PART, MEASURED on the trial e78d7369 + keysend.ts of 7ed25e2f (working tree alone), one process at a time
`npx tsc --noEmit`: exit 0. Each file `npx vitest run tests/scene.sal.<name>.test.ts --project unit --reporter=verbose`:
| file | on the trial | on the unmended join |
|---|---|---|
| scene.sal.plainchange | 4 of 4, exit 0 | 4 of 4 on c2ad106d (B6075); the unmended join not read |
| scene.sal.handsteps | 10 of 10, exit 0 | not read on the unmended join |
| scene.sal.body-wholestep | 27 of 27, exit 0, 397 s | 27 of 27 (23.1) |
| scene.sal.idle-start | 7 of 7, exit 0 | 7 of 7 on c2ad106d (B6075); the unmended join not read |
| scene.sal.idle-sipcut | 2 green, 4 red, exit 1 | 2 green, 4 red, the same six row names (B6075) |
No row of these five turned. The other 80 unit files named tests/scene.sal.* and tests/world.sal.* were NOT run on the trial
(STATED at 2,873 s for all 85 by B6075's times): bar (c) as a whole is UNKNOWN. No browser file was run. The trial is not named.

### 25.4 The eight runs of (3) and of (4) side by side (mm; from the prints kit/notes/sal2/prints/b6166/l.* and g.*)
| run | tier | night | hold before the lift: over aim / flat off | lowest tip before | LIFT in height | hold after: over aim / flat off | lowest tip after | any skin to the mesh | fingers to the mesh | lowest drawn point over the felt | points under the felt | points in the metal's box |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| (3) as it stands | rough | 3 | 8.5 / 27.3 | -19.3 | 20.7 | 29.2 / 20.9 | 5.3 | 28.6 | 37.3 | 7.6 | 0 | not read |
| (3) as it stands | rough | 7 | 0.0 / 0.0 | -28.8 | 29.3 | 29.3 / 10.1 | 7.0 | 28.5 | 51.8 | 9.0 | 0 | not read |
| (3) as it stands | rough | 11 | 0.0 / 0.0 | -37.5 | 38.0 | 38.0 / 13.6 | 8.5 | 37.3 | 59.5 | 13.1 | 0 | not read |
| (3) as it stands | rough | 12 | 0.0 / 0.0 | -27.8 | 28.2 | 28.2 / 10.5 | 6.8 | 27.5 | 51.7 | 8.7 | 0 | not read |
| (3) as it stands | film | 3 | 8.5 / 27.3 | -19.3 | 20.7 | 29.2 / 20.9 | 5.3 | 28.6 | 37.3 | 7.6 | 0 | not read |
| (3) as it stands | film | 7 | 0.0 / 0.0 | -28.8 | 29.3 | 29.3 / 10.1 | 7.0 | 28.1 | 50.5 | 9.0 | 0 | not read |
| (3) as it stands | film | 11 | 0.0 / 0.0 | -37.5 | 38.0 | 38.0 / 13.6 | 8.5 | 36.3 | 59.0 | 13.2 | 0 | not read |
| (3) as it stands | film | 12 | 0.0 / 0.0 | -27.8 | 28.2 | 28.2 / 10.5 | 6.8 | 26.9 | 50.4 | 8.7 | 0 | not read |
| (4) grip trial | rough | 3 | 8.5 / 27.3 | -2.9 | 4.7 | 13.2 / 25.8 | 2.7 | 15.0 | 23.1 | -0.5 | 1 | 0 |
| (4) grip trial | rough | 7 | -0.0 / 0.0 | -11.4 | 12.4 | 12.4 / 4.5 | 4.1 | 12.4 | 39.1 | 0.5 | 0 | 0 |
| (4) grip trial | rough | 11 | -0.0 / 0.0 | -11.4 | 12.4 | 12.4 / 4.8 | 4.1 | 12.3 | 39.4 | 0.5 | 0 | 0 |
| (4) grip trial | rough | 12 | -0.0 / 0.0 | -11.4 | 12.4 | 12.4 / 4.9 | 4.1 | 12.4 | 39.4 | 0.5 | 0 | 0 |
| (4) grip trial | film | 3 | 8.5 / 27.3 | -2.9 | 4.7 | 13.2 / 25.8 | 2.7 | 14.2 | 23.1 | -0.5 | 2 | 0 |
| (4) grip trial | film | 7 | -0.0 / 0.0 | -11.4 | 12.4 | 12.4 / 4.5 | 4.1 | 11.4 | 37.9 | 0.5 | 0 | 0 |
| (4) grip trial | film | 11 | -0.0 / 0.0 | -11.4 | 12.4 | 12.4 / 4.8 | 4.1 | 11.4 | 38.1 | 0.5 | 0 | 0 |
| (4) grip trial | film | 12 | -0.0 / 0.0 | -11.4 | 12.4 | 12.4 / 4.9 | 4.1 | 11.4 | 38.2 | 0.5 | 0 | 0 |

### 25.5 What the numbers leave. RECKONED, not measured, and no mend made or built
- With the flat grip the fingers' lowest tip still stands 11.4 mm under the felt before the lift on nights 7, 11, 12 (2.9 on night 3),
  and the lift answers it by 12.4 mm (4.7). The hold ends 12.4 to 13.2 mm over its aim, the palm 11.4 to 15.0 mm from the mesh.
- Night 3 is short of its place by 27.3 mm flat and 8.5 mm in height before any lift, with or without the grip.
- With the hold AT its aim and the home pose kept (24.2's shift read) rough reads 5.6 to 6.9 mm, film 1.1 to 1.3 mm: the rough tier's
  437 points stand over 5.0 even there.
- Not tried, not built: family "pinch" (serve.ts's own for keys), `carrying: true` (the rig's contact solve, no lift), any change of
  the 8 mm, of the rig, of the lift or of the home pose's fingers. Limits: skin POINTS not the surface; four nights; the touch alone.

## 26. ADDED Dec 11, 2026 (B6173): the trial e78d7369 CLOSED NOT MET; why two forecasts missed; three scratch reads (carrying true; pinch). No trial built
### 26.1 B6173 (2). The grip trial e78d7369 is CLOSED NOT MET by name (the lead's word). It stays on agent/sal2-keys-grip-trial, named and offered to no one
### 26.2 B6173 (5). Why the two forecasts missed, by parts: kit/notes/sal2/WORDS.b6173-5-misses-and-next-read.md, sections 1 and 2 (pushed 1b7e6f01 before the reads)
In short. Miss one (mix null on night 7): I wrote null for nights 7 and 12 with no read of what he did before the keys; a start eases in
over 9 steps (man.ts 46, 1470-1512) and the touch is 28 ticks in. Miss two (no point under the felt): the lift reads bone points at
the felt + 2 mm (man.ts 488-492, 600, 613-615); with a flat finger the skin stands 3.2 to 3.6 mm under the lift's tip point; the
lift's 1.15 (man.ts 624) leaves the tip 2 mm + 0.15 of the dip over the felt: 2.7 on night 3, 4.1 on the others, as printed.

### 26.3 B6173 (6). MEASURED: three scratch reads, 24 runs exit 0, and one control. No row turned, nothing named, no trial built
Tree: e78d7369 + keysend.ts of 7ed25e2f + the printing line of man.ts + a scratch keys.ts (family and `carrying` from the run's
environment; carrying true from the touch to the let go), working tree alone, put back. `PL_GRIP_FAMILY=<f> PL_GRIP_CARRY=<0|1>
PL_SEED=<n> PL_TIER=<tier> npx vitest run tests/zz.b6166.g.test.ts --project unit`. CONTROL (flat, carrying 0, night 7 rough): lift
12.4, any skin 12.4, as the trial's print: held. Disk 1,631 MB before each run, each run's low 1,617. mm:
| read | tier | night | the lift's line run | the lift in height | the hold as drawn: over its aim / flat off | any skin to the mesh (bone) | fingers to the mesh | points under the felt | the lowest drawn point over the felt (bone) | points in the metal's box, the deepest |
|---|---|---|---|---|---|---|---|---|---|---|
| read 1 pinch, carrying 1 | rough | 3 | 0 | none | 8.5 / 27.3 | 0.6 (index_3_R) | 0.6 | 149 | -49.9 (little_3_R) | 10, 3.8 |
| read 1 pinch, carrying 1 | rough | 7 | 0 | none | -0.0 / 0.0 | 0.7 (index_3_R) | 0.7 | 123 | -52.1 (middle_3_R) | 2, 3.5 |
| read 1 pinch, carrying 1 | rough | 11 | 0 | none | -0.0 / 0.0 | 5.8 (hand_R) | 9.7 | 99 | -54.7 (middle_3_R) | 1, 3.5 |
| read 1 pinch, carrying 1 | rough | 12 | 0 | none | -0.0 / 0.0 | 5.9 (hand_R) | 12.0 | 115 | -56.7 (middle_3_R) | 1, 3.5 |
| read 1 pinch, carrying 1 | film | 3 | 0 | none | 8.5 / 27.3 | 0.3 (index_3_R) | 0.3 | 386 | -56.3 (ring_3_R) | 9, 5.3 |
| read 1 pinch, carrying 1 | film | 7 | 0 | none | -0.0 / 0.0 | 0.8 (hand_R) | 16.9 | 262 | -37.4 (little_3_R) | 3, 3.5 |
| read 1 pinch, carrying 1 | film | 11 | 0 | none | -0.0 / 0.0 | 0.8 (hand_R) | 16.4 | 273 | -35.1 (middle_3_R) | 3, 3.5 |
| read 1 pinch, carrying 1 | film | 12 | 0 | none | -0.0 / 0.0 | 0.8 (hand_R) | 15.4 | 235 | -37.9 (middle_3_R) | 3, 3.5 |
| read 2 flat, carrying 1 | rough | 3 | 0 | none | 8.5 / 27.3 | 0.6 (index_3_R) | 0.6 | 149 | -49.9 (little_3_R) | 10, 3.8 |
| read 2 flat, carrying 1 | rough | 7 | 0 | none | -0.0 / 0.0 | 0.7 (index_3_R) | 0.7 | 100 | -52.1 (middle_3_R) | 2, 3.5 |
| read 2 flat, carrying 1 | rough | 11 | 0 | none | -0.0 / 0.0 | 5.8 (hand_R) | 9.7 | 64 | -54.7 (middle_3_R) | 1, 3.5 |
| read 2 flat, carrying 1 | rough | 12 | 0 | none | -0.0 / 0.0 | 5.9 (hand_R) | 16.4 | 103 | -56.7 (middle_3_R) | 1, 3.5 |
| read 2 flat, carrying 1 | film | 3 | 0 | none | 8.5 / 27.3 | 0.3 (index_3_R) | 0.3 | 386 | -56.3 (ring_3_R) | 9, 5.3 |
| read 2 flat, carrying 1 | film | 7 | 0 | none | -0.0 / 0.0 | 0.8 (hand_R) | 16.9 | 191 | -37.4 (little_3_R) | 3, 3.5 |
| read 2 flat, carrying 1 | film | 11 | 0 | none | -0.0 / 0.0 | 0.8 (hand_R) | 16.4 | 202 | -30.5 (little_3_R) | 3, 3.5 |
| read 2 flat, carrying 1 | film | 12 | 0 | none | -0.0 / 0.0 | 0.8 (hand_R) | 15.4 | 162 | -29.6 (little_3_R) | 3, 3.5 |
| read 3 pinch, carrying 0 | rough | 3 | 1 | 32.7 | 41.2 / 17.5 | 6.9 (middle_3_R) | 6.9 | 0 | 2.6 (middle_3_R) | 0, 0.0 |
| read 3 pinch, carrying 0 | rough | 7 | 1 | 41.7 | 41.7 / 13.7 | 10.6 (ring_3_R) | 10.6 | 0 | 4.6 (middle_3_R) | 0, 0.0 |
| read 3 pinch, carrying 0 | rough | 11 | 1 | 41.7 | 41.7 / 14.6 | 10.8 (ring_3_R) | 10.8 | 0 | 4.7 (middle_3_R) | 0, 0.0 |
| read 3 pinch, carrying 0 | rough | 12 | 1 | 41.8 | 41.8 / 14.9 | 10.8 (ring_3_R) | 10.8 | 0 | 4.7 (middle_3_R) | 0, 0.0 |
| read 3 pinch, carrying 0 | film | 3 | 1 | 32.7 | 41.2 / 17.5 | 6.9 (middle_3_R) | 6.9 | 0 | 2.4 (middle_3_R) | 0, 0.0 |
| read 3 pinch, carrying 0 | film | 7 | 1 | 41.7 | 41.7 / 13.7 | 10.5 (ring_3_R) | 10.5 | 0 | 4.5 (middle_3_R) | 0, 0.0 |
| read 3 pinch, carrying 0 | film | 11 | 1 | 41.7 | 41.7 / 14.6 | 10.7 (ring_3_R) | 10.7 | 0 | 4.5 (middle_3_R) | 0, 0.0 |
| read 3 pinch, carrying 0 | film | 12 | 1 | 41.8 | 41.8 / 14.9 | 10.8 (ring_3_R) | 10.8 | 0 | 4.5 (middle_3_R) | 0, 0.0 |

Forecast (WORDS section 6). HELD: every cell of read 1 and read 2; read 3's lift (32.7, 41.7, 41.7, 41.8 in 18-36 and 25-45), 0 under the felt,
the lowest point, 0 in the box, none under 5.0. MISSED: read 3's any skin "25 to 55": it reads 6.9, 10.6, 10.8, 10.8 (the curled
fingers' last bones stand over the mesh; I had reckoned the palm as the nearest).
Against what the read would have to show (WORDS section 4):
- (w1) the lift not run and the hold on its aim on nights 7, 11, 12: SHOWN by read 1 and read 2 (0.0 mm).
- (w2) no skin point under the felt: NOT SHOWN. read 1 99 to 149 points rough, 235 to 386 film; read 2 64 to 149 and 162 to 386; the lowest
  29.6 to 56.7 mm under the felt. By my words pushed before: carrying true is closed ON PAPER as a road through the plan alone.
- (w3) under 5.0 mm on rough and film on nights 7, 11, 12: film SHOWN (0.8, the palm); rough NOT SHOWN on nights 11 and 12 (5.8, 5.9,
  the palm); rough night 7 reads 0.7 by a finger that is among the points under the felt or in the box.
- (w4) night 3 under 5.0: reads 0.6 and 0.3, by index_3_R, with 9 to 10 points inside the metal's box (the deepest 3.8 and 5.3 mm) and
  149 and 386 under the felt. Not a touch a bar would take.
- read 3 (pinch, carrying 0): none of the four; the hold ends 41.2 to 41.8 mm over its aim.
No read shows all four. No bars in words for a second trial are written from these reads.

### 26.4 What stands between the hand and the lead's bars (a) and (b), each with its number. RECKONED from the MEASURED numbers; nothing built
1. The lift reads bone points at 2 mm; a finger's skin stands 3.2 to 3.6 mm under its bone line when flat. With carrying false the hold
   ends 12.4 (flat) to 41.8 (pinch) mm over its aim; with carrying true there is no lift and the solve's fingers go 29.6 to 56.7 mm under the felt.
2. The levelled hand stands rolled: the little finger's knuckle 21.7 mm under the middle finger's (WORDS section 3). The
   lowest tip is little_3_R in every run with a lift. Why it stands so: UNKNOWN, the next read.
3. Rough at the aim reads 5.6 to 6.9 mm (home pose's hand, 24.2) and 5.8, 5.9 (read 1, read 2, nights 11, 12) by the palm, film 0.8 to 1.3:
   on rough the palm's points do not come under 5.0 at the aim.
4. Night 3: the hold stops 8.5 mm over and 27.3 mm flat short of its aim before any lift, in all five forms read. Not a grip's.

## 27. ADDED Dec 11, 2026 (B6173 (6)): THE ROLL of the levelled hand at the touch. A scratch read; no pose changed, no row turned, nothing named. No trial built
Written 5:46 AM MT. Words and forecast pushed before any run: kit/notes/sal2/WORDS.b6173-6-roll-read.md (95ed6f52; the addendum dda5bd97).
MEASURED by `PL_SEED=<n> PL_TIER=<tier> npx vitest run tests/zz.b6173.h.test.ts --project unit` on two forms, each + keysend.ts of
7ed25e2f + the printing line of man.ts in the working tree alone, put back: AS IT STANDS (6a6963ec) and the closed FLAT GRIP trial
(e78d7369). Nights 3, 7, 11, 12; rough and film; 16 runs 5:35 to 5:41 AM MT, then 4 by-part runs 5:43 to 5:44 AM MT (flat, nights 3,
7); one control before (flat, rough, night 7). All 21 exit 0, 1 of 1 each; one process at a time; disk 1,630 MB before each, every
run's low 1,616; tree at rest ff16c96a after. THE CHECK THAT NO POSE CHANGED: (m1), (l1), (l3) read as sections 25 and 26 on all
sixteen (the three right-hand columns of the third table); the four by-part runs read (h1) to (h6) the same as the sixteen.
Prints: kit/notes/sal2/prints/b6173/h/. Paper turns are of points after the pose is made; no bone is turned.

### 27.1 What stands rolled, and why (was UNKNOWN in 26.4)
| form | tier | night | knuckles' line, deg | wrist-knuckle line, deg | hold off line, mm | hold from straight under, deg | hold off the palm's straight-out, deg | heights: wrist / index_1 / middle_1 / little_1 / hold |
|---|---|---|---|---|---|---|---|---|
| stands | rough | 3 | -19.1 | 0.0 | 31.7 | -0.0 | 19.1 | 52.3 / 63.0 / 52.3 / 30.7 / 20.5 |
| stands | rough | 7 | -18.9 | -0.6 | 31.7 | 0.2 | 19.1 | 44.5 / 53.9 / 43.3 / 22.0 / 12.0 |
| stands | rough | 11 | -18.9 | -0.1 | 31.7 | 0.1 | 19.1 | 43.8 / 54.4 / 43.7 / 22.3 / 12.0 |
| stands | rough | 12 | -19.0 | -0.0 | 31.7 | 0.1 | 19.1 | 43.8 / 54.5 / 43.7 / 22.2 / 12.0 |
| stands | film | 3 | -19.1 | 0.0 | 31.7 | -0.0 | 19.1 | 52.3 / 63.0 / 52.3 / 30.7 / 20.5 |
| stands | film | 7 | -18.9 | -0.6 | 31.7 | 0.2 | 19.1 | 44.5 / 53.9 / 43.3 / 22.0 / 12.0 |
| stands | film | 11 | -18.9 | -0.1 | 31.7 | 0.1 | 19.1 | 43.8 / 54.4 / 43.7 / 22.3 / 12.0 |
| stands | film | 12 | -19.0 | -0.0 | 31.7 | 0.1 | 19.1 | 43.8 / 54.5 / 43.7 / 22.2 / 12.0 |
| flat | rough | 3 | -19.1 | -0.0 | 31.7 | -0.0 | 19.1 | 52.3 / 63.0 / 52.3 / 30.7 / 20.5 |
| flat | rough | 7 | -19.1 | 0.0 | 31.7 | 0.0 | 19.1 | 43.7 / 54.5 / 43.7 / 22.2 / 12.0 |
| flat | rough | 11 | -19.1 | 0.0 | 31.7 | 0.0 | 19.1 | 43.7 / 54.5 / 43.7 / 22.2 / 12.0 |
| flat | rough | 12 | -19.1 | 0.0 | 31.7 | 0.0 | 19.1 | 43.7 / 54.5 / 43.7 / 22.2 / 12.0 |
| flat | film | 3 | -19.1 | -0.0 | 31.7 | -0.0 | 19.1 | 52.3 / 63.0 / 52.3 / 30.7 / 20.5 |
| flat | film | 7 | -19.1 | 0.0 | 31.7 | 0.0 | 19.1 | 43.7 / 54.5 / 43.7 / 22.2 / 12.0 |
| flat | film | 11 | -19.1 | 0.0 | 31.7 | 0.0 | 19.1 | 43.7 / 54.5 / 43.7 / 22.2 / 12.0 |
| flat | film | 12 | -19.1 | 0.0 | 31.7 | 0.0 | 19.1 | 43.7 / 54.5 / 43.7 / 22.2 / 12.0 |

| form | tier | night | (h3) lowest tip, roll out | was | lowest probe, roll out | was | against 2.0 mm | as drawn: knuckles / line, deg |
|---|---|---|---|---|---|---|---|---|
| stands | rough | 3 | -1.6 (middle_3_R) | -19.3 (little_3_R) | 20.5 (the hold) | 5.1 (little_3_R) | a dip of 3.6 mm | -19.1 / 2.0 |
| stands | rough | 7 | -11.6 (middle_3_R) | -28.8 (little_3_R) | 12.0 (the hold) | -4.2 (little_3_R) | a dip of 13.6 mm | -18.9 / 2.7 |
| stands | rough | 11 | -23.1 (middle_3_R) | -37.5 (little_3_R) | 5.7 (middle_3_R) | -8.5 (little_3_R) | a dip of 25.1 mm | -18.9 / 4.2 |
| stands | rough | 12 | -10.2 (middle_3_R) | -27.8 (little_3_R) | 12.0 (the hold) | -3.4 (little_3_R) | a dip of 12.2 mm | -18.9 / 3.1 |
| stands | film | 3 | -1.6 (middle_3_R) | -19.3 (little_3_R) | 20.5 (the hold) | 5.1 (little_3_R) | a dip of 3.6 mm | -19.1 / 2.0 |
| stands | film | 7 | -11.6 (middle_3_R) | -28.8 (little_3_R) | 12.0 (the hold) | -4.2 (little_3_R) | a dip of 13.6 mm | -18.9 / 2.7 |
| stands | film | 11 | -23.1 (middle_3_R) | -37.5 (little_3_R) | 5.7 (middle_3_R) | -8.5 (little_3_R) | a dip of 25.1 mm | -18.9 / 4.2 |
| stands | film | 12 | -10.2 (middle_3_R) | -27.8 (little_3_R) | 12.0 (the hold) | -3.4 (little_3_R) | a dip of 12.2 mm | -18.9 / 3.1 |
| flat | rough | 3 | 9.8 (thumb_3_R) | -2.9 (little_3_R) | 20.5 (the hold) | 13.4 (little_3_R) | NO LIFT ASKED | -19.1 / 0.5 |
| flat | rough | 7 | 1.3 (thumb_3_R) | -11.4 (little_3_R) | 12.0 (the hold) | 4.9 (little_3_R) | a dip of 0.7 mm | -19.0 / 1.4 |
| flat | rough | 11 | 1.3 (thumb_3_R) | -11.4 (little_3_R) | 12.0 (the hold) | 4.9 (little_3_R) | a dip of 0.7 mm | -19.0 / 1.4 |
| flat | rough | 12 | 1.3 (thumb_3_R) | -11.4 (little_3_R) | 12.0 (the hold) | 4.9 (little_3_R) | a dip of 0.7 mm | -19.0 / 1.4 |
| flat | film | 3 | 9.8 (thumb_3_R) | -2.9 (little_3_R) | 20.5 (the hold) | 13.4 (little_3_R) | NO LIFT ASKED | -19.1 / 0.5 |
| flat | film | 7 | 1.3 (thumb_3_R) | -11.4 (little_3_R) | 12.0 (the hold) | 4.9 (little_3_R) | a dip of 0.7 mm | -19.0 / 1.4 |
| flat | film | 11 | 1.3 (thumb_3_R) | -11.4 (little_3_R) | 12.0 (the hold) | 4.9 (little_3_R) | a dip of 0.7 mm | -19.0 / 1.4 |
| flat | film | 12 | 1.3 (thumb_3_R) | -11.4 (little_3_R) | 12.0 (the hold) | 4.9 (little_3_R) | a dip of 0.7 mm | -19.0 / 1.4 |

| form | tier | night | (h5) roll out: any skin, mm | fingers | under the felt | lowest | in the box, deepest | (h6) roll in: any skin | under the felt | lowest | in the box, deepest | (m1) as drawn any skin | (l1) hold over aim / flat / tip | (l3) lift |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| stands | rough | 3 | 7.1 (hand_R) | 30.0 (ring_1_R) | 37 of 437 | -5.6 (middle_3_R) | 0, 0.0 | 6.9 (hand_R) | 68 | -21.6 (little_3_R) | 1, 3.4 | 28.6 (hand_R) | 8.5 / 27.3 / -19.3 | 20.7 |
| stands | rough | 7 | 8.6 (hand_R) | 30.4 (ring_1_R) | 26 of 437 | -4.5 (thumb_3_R) | 0, 0.0 | 6.3 (hand_R) | 64 | -20.2 (little_3_R) | 1, 3.2 | 28.5 (hand_R) | 0.0 / 0.0 / -28.8 | 29.3 |
| stands | rough | 11 | 7.7 (hand_R) | 29.5 (ring_1_R) | 79 of 437 | -11.9 (middle_3_R) | 0, 0.0 | 5.6 (hand_R) | 82 | -25.0 (little_3_R) | 1, 3.1 | 37.3 (hand_R) | 0.0 / 0.0 / -37.5 | 38.0 |
| stands | rough | 12 | 8.1 (hand_R) | 30.6 (ring_1_R) | 18 of 437 | -4.2 (thumb_3_R) | 0, 0.0 | 5.7 (hand_R) | 59 | -19.5 (little_3_R) | 1, 3.2 | 27.5 (hand_R) | 0.0 / 0.0 / -27.8 | 28.2 |
| stands | film | 3 | 4.2 (hand_R) | 28.8 (ring_1_R) | 76 of 1088 | -6.9 (middle_3_R) | 0, 0.0 | 1.2 (hand_R) | 141 | -21.6 (little_3_R) | 3, 3.4 | 28.6 (hand_R) | 8.5 / 27.3 / -19.3 | 20.7 |
| stands | film | 7 | 4.1 (hand_R) | 29.1 (ring_1_R) | 51 of 1088 | -5.6 (thumb_3_R) | 0, 0.0 | 1.2 (hand_R) | 133 | -20.2 (little_3_R) | 3, 3.2 | 28.1 (hand_R) | 0.0 / 0.0 / -28.8 | 29.3 |
| stands | film | 11 | 3.9 (hand_R) | 27.9 (ring_1_R) | 156 of 1088 | -12.3 (middle_3_R) | 0, 0.0 | 1.1 (hand_R) | 174 | -24.8 (little_3_R) | 2, 3.4 | 36.3 (hand_R) | 0.0 / 0.0 / -37.5 | 38.0 |
| stands | film | 12 | 4.0 (hand_R) | 29.3 (ring_1_R) | 38 of 1088 | -5.2 (thumb_3_R) | 0, 0.0 | 1.3 (hand_R) | 126 | -19.5 (little_3_R) | 3, 3.2 | 26.9 (hand_R) | 0.0 / 0.0 / -27.8 | 28.2 |
| flat | rough | 3 | 8.1 (hand_R) | 32.1 (ring_1_R) | 8 of 437 | -7.8 (thumb_3_R) | 0, 0.0 | 6.7 (hand_R) | 22 | -13.7 (little_3_R) | 1, 3.4 | 15.0 (hand_R) | 8.5 / 27.3 / -2.9 | 4.7 |
| flat | rough | 7 | 8.5 (hand_R) | 32.7 (ring_1_R) | 8 of 437 | -7.1 (thumb_3_R) | 0, 0.0 | 5.8 (hand_R) | 22 | -11.9 (little_3_R) | 1, 3.4 | 12.4 (hand_R) | -0.0 / 0.0 / -11.4 | 12.4 |
| flat | rough | 11 | 8.5 (hand_R) | 32.7 (ring_1_R) | 8 of 437 | -7.1 (thumb_3_R) | 0, 0.0 | 5.7 (hand_R) | 22 | -11.9 (little_3_R) | 1, 3.4 | 12.3 (hand_R) | -0.0 / 0.0 / -11.4 | 12.4 |
| flat | rough | 12 | 8.5 (hand_R) | 32.7 (ring_1_R) | 8 of 437 | -7.1 (thumb_3_R) | 0, 0.0 | 5.8 (hand_R) | 22 | -11.9 (little_3_R) | 1, 3.4 | 12.4 (hand_R) | -0.0 / 0.0 / -11.4 | 12.4 |
| flat | film | 3 | 4.4 (hand_R) | 31.3 (ring_1_R) | 24 of 1088 | -8.9 (thumb_3_R) | 0, 0.0 | 0.8 (hand_R) | 54 | -13.7 (little_3_R) | 3, 3.4 | 14.2 (hand_R) | 8.5 / 27.3 / -2.9 | 4.7 |
| flat | film | 7 | 4.2 (hand_R) | 31.2 (thumb_1_R) | 20 of 1088 | -8.2 (thumb_3_R) | 0, 0.0 | 1.0 (hand_R) | 42 | -12.0 (little_3_R) | 3, 3.4 | 11.4 (hand_R) | -0.0 / 0.0 / -11.4 | 12.4 |
| flat | film | 11 | 4.2 (hand_R) | 31.1 (thumb_1_R) | 20 of 1088 | -8.2 (thumb_3_R) | 0, 0.0 | 1.0 (hand_R) | 42 | -11.9 (little_3_R) | 3, 3.4 | 11.4 (hand_R) | -0.0 / 0.0 / -11.4 | 12.4 |
| flat | film | 12 | 4.2 (hand_R) | 31.2 (thumb_1_R) | 20 of 1088 | -8.2 (thumb_3_R) | 0, 0.0 | 1.0 (hand_R) | 42 | -12.0 (little_3_R) | 3, 3.4 | 11.4 (hand_R) | -0.0 / 0.0 / -11.4 | 12.4 |

- THE KNUCKLES' LINE (index_1_R to little_1_R, 99.1 mm) stands 18.9 to 19.1 degrees from level, the little finger's side lower, in
  all sixteen. The wrist-to-middle-knuckle line stands 0.0 to 0.6 degrees from level before the lift.
- THE HOLD stands 31.7 mm off that line and 0.0 to 0.2 degrees from straight under it: levelHand's aim (keys.ts) is kept whole,
  the wrist's guard takes none of it.
- The hold stands 19.1 degrees off the palm's own straight-out by the bones (square to that line and to the knuckles' line), about
  that line, in all sixteen. So the roll IS that angle: levelHand turns the hand until the body's hold is straight under, and the
  body's hold is not under the middle of the palm. RECKONED from the two numbers: 31.7 mm x sin 19.1 = 10.4 mm toward the little
  finger's side. The hold's place is the body's (man.body.holds.R), not mine and not touched (B6166 (4)).

### 27.2 The roll taken out ON PAPER (the hand's points turned about a line through the hold, the hold kept)
- Before the lift, the lift's own lowest tip (35 mm along the last bone): flat form, nights 7, 11, 12: 1.3 mm over the felt
  (thumb_3_R) where it was -11.4 (little_3_R), a dip of 0.7 mm against its 2.0; night 3: 9.8 where it was -2.9, no lift asked. As
  it stands (now middle_3_R, was little_3_R): night 7 -11.6 where it was -28.8; night 11 -23.1 (-37.5); night 12 -10.2 (-27.8);
  night 3 -1.6 (-19.3).
- The drawn hand, the roll out, the hold on its aim, the pose kept, flat form, nights 7, 11, 12: any skin to the mesh 8.5 mm rough
  (5.8 with the roll in), 4.2 film (1.0); points under the felt 8 of 437 rough (22), 20 of 1,088 film (42), the lowest -7.1 and
  -8.2 mm, thumb_3_R (was little_3_R, -11.9); in the metal's box 0 (1 and 3).
- BY PART (flat, nights 3 and 7):
- flat, rough, night 3: hand 0 of 176 under, lowest 11.3, nearest 8.1; index 0 of 38 under, lowest 14.0, nearest 67.4; little 0 of 39 under, lowest 12.9, nearest 61.0; middle 0 of 40 under, lowest 12.4, nearest 60.1; ring 0 of 101 under, lowest 11.4, nearest 32.1; thumb 8 of 43 under, lowest -7.8, nearest 39.4
  the roll in: hand 0 of 176 under, lowest 0.9, nearest 6.7; index 0 of 38 under, lowest 24.4, nearest 69.4; little 21 of 39 under, lowest -13.7, nearest 56.6; middle 0 of 40 under, lowest 9.8, nearest 58.0; ring 1 of 101 under, lowest -3.5, nearest 28.5; thumb 0 of 43 under, lowest 25.1, nearest 47.7
  lowered on paper by 0 mm: any skin 8.1 (hand_R), under the felt 8 (0 not the thumb's; their lowest 11.3), in the box 0; 1 mm: any skin 7.1 (hand_R), under the felt 9 (0 not the thumb's; their lowest 10.3), in the box 0; 2 mm: any skin 6.1 (hand_R), under the felt 10 (0 not the thumb's; their lowest 9.3), in the box 0; 3 mm: any skin 5.2 (hand_R), under the felt 10 (0 not the thumb's; their lowest 8.3), in the box 0; 4 mm: any skin 4.2 (hand_R), under the felt 14 (0 not the thumb's; their lowest 7.3), in the box 0; 5 mm: any skin 3.2 (hand_R), under the felt 20 (0 not the thumb's; their lowest 6.3), in the box 0; 6 mm: any skin 2.2 (hand_R), under the felt 22 (0 not the thumb's; their lowest 5.3), in the box 2
- flat, rough, night 7: hand 0 of 176 under, lowest 11.4, nearest 8.5; index 0 of 38 under, lowest 16.2, nearest 66.7; little 0 of 39 under, lowest 14.5, nearest 61.2; middle 0 of 40 under, lowest 14.7, nearest 61.0; ring 0 of 101 under, lowest 13.4, nearest 32.7; thumb 8 of 43 under, lowest -7.1, nearest 40.1
  the roll in: hand 0 of 176 under, lowest 1.0, nearest 5.8; index 0 of 38 under, lowest 26.6, nearest 70.4; little 21 of 39 under, lowest -11.9, nearest 56.5; middle 0 of 40 under, lowest 12.1, nearest 58.7; ring 1 of 101 under, lowest -1.4, nearest 29.1; thumb 0 of 43 under, lowest 25.8, nearest 48.2
  lowered on paper by 0 mm: any skin 8.5 (hand_R), under the felt 8 (0 not the thumb's; their lowest 11.4), in the box 0; 1 mm: any skin 7.5 (hand_R), under the felt 9 (0 not the thumb's; their lowest 10.4), in the box 0; 2 mm: any skin 6.6 (hand_R), under the felt 10 (0 not the thumb's; their lowest 9.4), in the box 0; 3 mm: any skin 5.6 (hand_R), under the felt 10 (0 not the thumb's; their lowest 8.4), in the box 0; 4 mm: any skin 4.7 (hand_R), under the felt 10 (0 not the thumb's; their lowest 7.4), in the box 0; 5 mm: any skin 3.8 (hand_R), under the felt 14 (0 not the thumb's; their lowest 6.4), in the box 0; 6 mm: any skin 2.9 (hand_R), under the felt 20 (0 not the thumb's; their lowest 5.4), in the box 1
- flat, film, night 3: hand 0 of 390 under, lowest 9.2, nearest 4.4; index 0 of 109 under, lowest 12.9, nearest 45.2; little 0 of 109 under, lowest 11.9, nearest 45.6; middle 0 of 109 under, lowest 11.3, nearest 35.2; ring 0 of 262 under, lowest 10.3, nearest 31.3; thumb 24 of 109 under, lowest -8.9, nearest 31.8
  the roll in: hand 1 of 390 under, lowest -0.5, nearest 0.8; index 0 of 109 under, lowest 24.3, nearest 50.3; little 47 of 109 under, lowest -13.7, nearest 40.3; middle 0 of 109 under, lowest 9.7, nearest 34.8; ring 6 of 262 under, lowest -3.5, nearest 28.3; thumb 0 of 109 under, lowest 24.5, nearest 39.0
  lowered on paper by 0 mm: any skin 4.4 (hand_R), under the felt 24 (0 not the thumb's; their lowest 9.2), in the box 0; 1 mm: any skin 3.4 (hand_R), under the felt 25 (0 not the thumb's; their lowest 8.2), in the box 0; 2 mm: any skin 2.4 (hand_R), under the felt 25 (0 not the thumb's; their lowest 7.2), in the box 0; 3 mm: any skin 1.4 (hand_R), under the felt 26 (0 not the thumb's; their lowest 6.2), in the box 0; 4 mm: any skin 0.4 (hand_R), under the felt 30 (0 not the thumb's; their lowest 5.2), in the box 1; 5 mm: any skin 0.5 (hand_R), under the felt 39 (0 not the thumb's; their lowest 4.2), in the box 3; 6 mm: any skin 0.0 (hand_R), under the felt 41 (0 not the thumb's; their lowest 3.2), in the box 8
- flat, film, night 7: hand 0 of 390 under, lowest 8.8, nearest 4.2; index 0 of 109 under, lowest 15.1, nearest 45.0; little 0 of 109 under, lowest 13.6, nearest 45.7; middle 0 of 109 under, lowest 13.5, nearest 36.2; ring 0 of 262 under, lowest 12.3, nearest 31.8; thumb 20 of 109 under, lowest -8.2, nearest 31.2
  the roll in: hand 1 of 390 under, lowest -0.4, nearest 1.0; index 0 of 109 under, lowest 26.5, nearest 50.1; little 39 of 109 under, lowest -12.0, nearest 40.2; middle 0 of 109 under, lowest 12.0, nearest 35.6; ring 2 of 262 under, lowest -1.5, nearest 28.6; thumb 0 of 109 under, lowest 25.2, nearest 38.5
  lowered on paper by 0 mm: any skin 4.2 (hand_R), under the felt 20 (0 not the thumb's; their lowest 8.8), in the box 0; 1 mm: any skin 3.2 (hand_R), under the felt 24 (0 not the thumb's; their lowest 7.8), in the box 0; 2 mm: any skin 2.2 (hand_R), under the felt 25 (0 not the thumb's; their lowest 6.8), in the box 0; 3 mm: any skin 1.2 (hand_R), under the felt 25 (0 not the thumb's; their lowest 5.8), in the box 0; 4 mm: any skin 0.2 (hand_R), under the felt 26 (0 not the thumb's; their lowest 4.8), in the box 1; 5 mm: any skin 0.4 (hand_R), under the felt 32 (0 not the thumb's; their lowest 3.8), in the box 4; 6 mm: any skin 0.2 (hand_R), under the felt 39 (0 not the thumb's; their lowest 2.8), in the box 7
  So with the roll out every point under the felt is the thumb's (8 of 8 rough, 20 and 24 of the film's); the four fingers stand
  10.3 to 16.2 mm over the felt and the palm 8.8 to 11.4. With the roll in they are the little finger's (21 of 22 rough; 39 of 42
  and 47 of 54 film), the ring's and one palm point on film; the thumb's none.
- LOWERED ON PAPER: rough any skin goes under 5.0 mm at 4 mm (4.7 night 7, 4.2 night 3; 5.6 and 5.2 at 3 mm); film is under
  at 0 mm. Points under the felt that are not the thumb's: 0 at every step to 6 mm. In the metal's box (a count, no bar): rough 0
  to 5 mm; film 0 to 3 mm, 1 at 4 mm.

### 27.3 Against the words pushed before the run
- (x1) the knuckles' line 15 degrees or more on all sixteen and the hold within 3 degrees of straight under: SHOWN.
- (x2) the roll out, the flat form's lift not asked or a dip under 3 mm on nights 7, 11, 12: SHOWN (0.7 mm).
- (x3) flat, nights 7, 11, 12, the hold on its aim: 0 points under the felt and any skin under 5.0 mm on rough and film: NOT SHOWN.
  8 rough and 20 film points under the felt (the thumb's); rough 8.5 mm.
- The addendum's ask (some drop of 0 to 6 mm with any skin under 5.0 mm on both tiers, 0 points under the felt that are not the
  thumb's, 0 in the box): NOT SHOWN at the whole-mm steps read: rough is under 5.0 first at 4 mm, and at 4 mm film has 1 point
  in the box. Between 3 and 4 mm: UNKNOWN (not read).
FORECAST MISSES, mine: the knuckles' line "20 to 40 degrees": it reads 18.9 to 19.1. As it stands, points under the felt at (h5),
nights 7 and 12, "rough 30 to 90, film 70 to 190": 26 and 18 rough, 51 and 38 film. Film any skin at (h5) "0.5 to 4": 4.1 to 4.4
in six of the eight film runs. By part: the fingers' lowest "0 to 8 mm over": 10.3 to 16.2; the palm's lowest "over 10": 8.8 and 9.2 on film;
"in the box 0 through 6 mm": 1 at 6 mm rough, 1 at 4 mm film; (h8) "the palm's little side": 0 palm points on rough, 1 on film.
HELD: every other line of the two forecasts.

### 27.4 What this leaves, in my words (RECKONED; nothing built)
1. Why the level hand stands rolled is no longer UNKNOWN: 19.1 degrees, levelHand's own aim at the body's hold (27.1).
2. A hand level across the knuckles, under the flat grip, does not carry bars (a) and (b) by itself: the thumb stands 7.1 to 8.9
   mm under the felt at the aim, and the rough palm stands 8.1 to 8.5 mm off the mesh until the hand is 4 mm lower, where the
   thumb's points are 10 to 14 rough and 26 to 30 film. The thumb's curl under a grip with carrying false is serve.ts's
   (GRIP_BASE_CURLS, 1117; 2449 to 2451): not mine, named here, it waits for the lead's word (B6130 (5)).
3. NIGHT 3 stays apart: its hold stands 8.5 mm over and 27.3 mm flat off its aim in every form (the reach, not a grip's). Every
   paper read above moves the hand to the aim; no grip in keys.ts alone does that on night 3. So under B6166 (4)'s bar (a) "on all
   eight" I forecast a miss on night 3 for ANY second trial in keys.ts alone, and I write no bars for one.
4. UNKNOWN: what the real solve does with a level-across aim (the arm, the wrist's guard, the lift); the points between whole-mm
   steps; skin to the surface (points only); other nights.

## 28. ADDED Dec 11, 2026 (B6194 (4), (5)): THE PAGE. Whether any road has a forecast inside every bar on all four nights, and its cost. No run
Written 5:53 AM MT. Every number is from sections 2, 14, 16, 19, 21 to 27 (MEASURED there by the commands named there, or RECKONED there);
nothing new is run for this page. THE ANSWER: NO. No road, and no sum of roads, has a forecast inside every bar on all four nights.

THE BARS, as they stand (none moved): S = the hold's, the elbow's and the shoulder's step, 60 mm a whole step at the most (rows
(d), (h); B6013); A = row (a), the touch within 4 ticks of the grab mark, the marks as they stand (B6017); T = row (c), the hold
30 mm from the keys at the most at the touch; H = the hold 8 mm over the keys' place (keys.ts 38; B5544); K = any skin under 5.0
mm from the keys' drawn mesh at the touch, rough and film; F = no skin point under the felt; G = my green unit rows stay green
(K, F, G: B6166 (4)).

AS IT STANDS, night by night (MEASURED; the join 6a6963ec + keysend.ts of 7ed25e2f, unmended):
| bar | night 3 | night 7 | night 11 | night 12 |
|---|---|---|---|---|
| S, the reach: hold / elbow / shoulder, mm (60) | 108.8 / 178.7 / 121.6 | 74.6 / 218.6 / 119.0 | 178.3 / 466.1 / 160.6 | 103.6 / 208.3 / 116.6 |
| A (4 ticks) | held | held | BROKEN, 17 after (the short action; held on c2ad106d, not laid) | held |
| T, hold to keys (30) | 42.6 | 38.6 | 48.0 | 37.7 |
| H, hold over the place (8) | 37.2 | 37.3 | 46.0 | 36.2 |
| K, any skin to the mesh, rough / film (5.0) | 28.6 / 28.6 | 28.5 / 28.1 | 37.3 / 36.3 | 27.5 / 26.9 |
| F, points under the felt (0) | 0 | 0 | 0 | 0 |
| what is night's own | the arm at full stretch, 544.9 of 545.0; before the lift the hold is 8.5 mm over and 27.3 mm flat short | - | the take plays 28 ticks of 72 | - |

EACH ROAD: its forecast, the first bar and night it misses, its cost (M = MEASURED, R = RECKONED, U = UNKNOWN):
| road | forecast | misses | cost: files, owners, standing words |
|---|---|---|---|
| R1, R2: the hold's steps even, 7 or 8 | hold 73.5, 45.7, 76.8, 69.8 or 64.3, 40.0, 67.2, 61.1 (R, floors) | S on nights 3, 11, 12; elbow, shoulder, T, H, K as they stand | keys.ts, mine; no word moved |
| R3, R4, H (14.3): the reach in 9 or 10 steps, touch at age 36 or 40 | hold 57.2, 35.6, 59.8, 54.3 or 51.5, 32.0, 53.8, 48.9 (R, floors; night 11 along its drawn way 66.0 in 9) | A on all four (7 or 11 ticks after the mark); S's elbow and shoulder; T, H, K as they stand | keys.ts mine; the marks are the puppet's actions.ts (B6017, B6068 (2)); or row (a) moved: no bar moves |
| the lean spread even over the reach | shoulder 43.5 to 50.2 (R); elbow U | S's elbow: no forecast; T, H, K as they stand | keys.ts, man.ts, mine; B5845 (2) keeps it unbuilt |
| the keys nearer him: R5, the 96.0 mm road | night 3's flat miss closed (R) | S, H, K on all four as they stand | the table's keysend.ts; B6139 (2): the 70 mm stays; two of his rows turn red |
| Y2: a turn of the keys' own, 4 deg | night 3's shoulder about 25 mm nearer (R): the 27.3 mm before the lift is 2 short of closed | S's elbow U on all four; H, K as they stand; turns him on nights 7, 11, 12 too | man.ts, mine; headDrawn then stands off the drawn head by U mm; Y1, Y3 closed to me (headdrawn.ts) |
| the fingers' trial 5cad8157 | took about 10 mm off the hang (M) | CLOSED NOT MET: H, K, and body-wholestep's two reds on night 3 | - |
| the flat grip on the plan, e78d7369 | K 15.0, 12.4, 12.3, 12.4 rough; 14.2, 11.4, 11.4, 11.4 film (M) | CLOSED NOT MET: K on all eight; F on night 3 (1 and 2 points, -0.5 mm); H (12.4 over on 7, 11, 12) | keys.ts alone |
| carrying true, pinch or flat | hold on its aim on 7, 11, 12 (M): H in; K 0.7, 5.8, 5.9 rough, 0.8 film | F on all sixteen: 64 to 386 points, the lowest -29.6 to -56.7; rough K on nights 11, 12; night 3 T (31.9, R) | keys.ts; the contact solve is serve.ts's (not mine) |
| pinch, carrying false | hold 41.2 to 41.8 over its aim (M) | H, T, K (6.9 to 10.8) on all four | keys.ts |
| the hand level across the knuckles under the flat grip (paper only, 27.2) | F: 8 rough, 20 film points, the thumb's, -7.1, -8.2; K 8.5 rough, 4.2 film; 4 mm lower: K 4.7, 0.2, the thumb 10 and 26 points | F on all eight; K rough at the aim; night 3 the reach | keys.ts for the aim; the thumb's curl is serve.ts 1117 (not mine); the hold 4 mm lower moves keys.ts 38 (B5544: not changed) |
| the lift's tip 35 mm, margin 2 mm, the 1.15 | 5.6 to 11.1 mm less lift (R) | K on all four (20.8 to 26.2 left on rough, R); H | man.ts 614, 600, 624, mine; serves both hands in all his actions (B6135 (4)) |
| ALL OF MINE AND THE OTHERS' TOGETHER (H's steps, the lean spread, Y2, the level-across flat hand, the thumb, 4 mm lower) | hold's step inside on chords, night 11 by 0.2 mm (66.0 along its drawn way); K, F inside on paper on nights 7, 11, 12 only with the thumb lifted | S's elbow U on all four; A on all four as the marks stand; night 3 K (2 mm short of the reach, R) | keys.ts, man.ts mine; actions.ts (the marks), serve.ts (the thumb), not mine; B6017, B5845, B5544, B6021 would each have to move |

NIGHT BY NIGHT, the fewest bars any one road leaves outside (R):
- Night 3: never fewer than two. The arm is at full stretch, so every grip road misses T or K there, and every reach road leaves H and K.
- Night 7: one, F, under carrying true (the hand's skin 37 to 52 mm under the felt); every other road leaves two or more.
- Night 11: two or more on every road (under carrying true F and rough K 5.8); on the unmended join A is broken before any road begins.
- Night 12: two under carrying true (F; rough K 5.9); every other road leaves two or more.
SO BY B6194 (4): THE REACH RESTS NOT MET BY NAME on all four nights. No further trial opens on it without the lead's word.

B6194 (5), NIGHT 3's HOLD, 8.5 mm over and 27.3 mm flat short of its aim, whose it is, by file:
- The stop is mine: keys.ts 213, `Math.min(a + b - 1e-4, ...)`: the aim is beyond the arm (545.0 mm) and the hold stops on the line to it.
- The cause is the look's shoulders' yaw, -17.45 deg, laid on his chest at man.ts 2342 and 2353 (mine); its size comes from the
  face's sum, `face.shoulders.yaw`, which is not mine (built/headdrawn.ts 445, 642 to 651 sums the same, not mine; B6144 (4)).

B6199 (3). THE TWO THINGS NOT MINE: what a change would have to be, as a forecast ON PAPER, and which rows of its owner it would
touch. Neither is passed to any builder (the lead's word); nothing here is asked for. BOTH FORECASTS END THE SAME: no change of
either, nor of both, brings the reach inside every bar on all four nights: S (the hold's, elbow's and shoulder's steps) and A
are neither's, and night 3's flat miss is the yaw's.
- THE THUMB'S CURL under a grip with carrying false: serve.ts 1117 `GRIP_BASE_CURLS`, the family "flat", `thumb: [0.18, 0.08,
  0.05]` (rad, the thumb's own +X at its three joints), applied at 1674 and 2449 to 2451. WHAT IT WOULD HAVE TO BE (R, from 27.2):
  with the hand level across the knuckles and 4 mm lower, the thumb's lowest skin 11.8 mm (rough) to 12.9 mm (film, night 3)
  higher against the palm at the touch, and its 35 mm tip 3.2 mm higher for the lift not to be asked. In degrees: UNKNOWN (the
  thumb's joints are not in my prints), and WHETHER ANY THREE NUMBERS OF THAT LINE DO IT IS UNKNOWN: they bend the thumb about +X
  alone, and the thumb hangs under by where it stands out from the palm. THEN, ON PAPER, nights 7, 11, 12: K 4.7 rough, 0.2 film;
  F 0; night 3: K and T stay out (the reach). It needs with it, in keys.ts (mine): the aim level across the knuckles and the
  hold 4 mm lower (keys.ts 38, held by B5544). ROWS OF ITS OWNER IT WOULD TOUCH: "flat" is the family of eight kinds
  (firecrackers, card, stack, bill, ranking_card, house_card, print, matchbook; serve.ts 28 to 38), so every serve of those in
  either hand; by name tests/scene.sal.serve.test.ts (it and tests/sound.secondnow.test.ts are the two test files that name a
  grip's family; MEASURED by `rg -l` on ff16c96a). Which rows read the thumb's drawn skin in a flat serve: UNKNOWN, not read. A
  family of the keys' own would touch none of those and adds a line to serve.ts 25.
- THE HOLD'S PLACE on the body: the node `sal_hold_R` under `hand_R`, 0.07 m along the fingers and 0.03 m out of the palm
  (pipeline/blender/sal/README.md 80, STATED there); MEASURED 31.7 mm off the wrist-to-middle-knuckle line and 19.1 deg off the
  palm's straight-out by the knuckles (27.1). WHAT IT WOULD HAVE TO BE (R): 10.4 mm toward the index finger's side takes the roll
  out with no line of keys.ts changed (ON PAPER that is 27.2's read: F 8 rough and 20 film points, the thumb's; K 8.5 and 4.2);
  4 mm nearer the palm brings rough K to 4.7 (the thumb's points 10 and 26, so the thumb's change as well); and for night 3,
  28.6 mm further along the fingers (the root of 8.5 and 27.3 squared), the arm being at full stretch. ROWS OF ITS OWNER IT WOULD
  TOUCH: every thing he holds in his right hand sits on that node (his cards, the cigar taken out, README 83 and 91). 30 test
  files read `holds.R` or `holds[` (MEASURED by `rg -l` on ff16c96a), among them tests/blender.sal.test.ts, faces.body, scene.sal.joined
  (which name the node), scene.sal.serve, scene.sal.body-wholestep, men.sip, men.reachjoins, table.dealfrom; and the kept places
  built/places.json and record.seated.film.json. Which of their rows would turn: UNKNOWN, none read for this.

THE NEXT PIECE, from my NOT MET list, the one most seen from the seat: ROW (h), THE ELBOW'S STEP. By size alone (RECKONED; no page
is drawn from the seat for this choice): the joint steps 178.7 to 466.1 mm where 60 is the bar, in the open over the table, on 9
to 14 whole steps of 23 on each night (section 29). The others: (f), (g), (j) are skin 2.9 to 7.6 mm inside a pile for 4 to 12
ticks; the no-hand rows are the reach's own height and rest with it; the short action is night 11 alone and c2ad106d stays as it
stands. Its paper begins in section 29, without waiting.

## 29. ADDED Dec 11, 2026 (B6194 (4)): ROW (h), THE ELBOW'S STEP. The paper's beginning: FROM KEPT PRINTS ALONE, no run, nothing built
Read: /tmp/k/b6042/places.join.seed{3,7,11,12}.txt (MEASURED Dec 10 by `PL_SEED=N npx vitest run tests/zz.b6042.places.test.ts
--project unit` on the unmended join, rough; on this branch kit/notes/sal2/prints/b6042/). Each holds the hold, the wrist, the elbow
and the shoulder on 24 whole steps, ages 0 to 92. Reckoned from them now by a sum (kit/notes/sal2/prints/b6194/elbow.py; the whole
table elbow.table.md beside it): each step's size; THE ELBOW'S TURN about the line from shoulder to wrist (0 = straight under that
line); and the elbow's step WITH THAT TURN KEPT as it was a step before (the shoulder, the wrist and the arm's bend as measured).
The last is RECKONED and is no pose the build makes.

STEPS OVER 60 mm, every one:
- NIGHT 3: over 60 mm: 13 steps: ages 0 to 4: 172.4 (shoulder 11.2, turn -43 deg, with the turn kept 34.2); ages 4 to 8: 167.9 (shoulder 106.5, turn +35 deg, with the turn kept 137.3); ages 8 to 12: 178.7 (shoulder 121.6, turn +45 deg, with the turn kept 142.3); ages 12 to 16: 91.6 (shoulder 68.1, turn +27 deg, with the turn kept 77.9); ages 16 to 20: 83.2 (shoulder 4.7, turn -11 deg, with the turn kept 74.1); ages 20 to 24: 127.6 (shoulder 3.0, turn -9 deg, with the turn kept 127.5); ages 32 to 36: 134.0 (shoulder 10.4, turn +15 deg, with the turn kept 132.6); ages 36 to 40: 95.6 (shoulder 14.2, turn +16 deg, with the turn kept 86.2); ages 40 to 44: 94.4 (shoulder 7.7, turn -13 deg, with the turn kept 80.8); ages 44 to 48: 73.0 (shoulder 66.7, turn -8 deg, with the turn kept 76.5); ages 72 to 76: 85.3 (shoulder 13.2, turn -19 deg, with the turn kept 13.6); ages 76 to 80: 80.4 (shoulder 4.6, turn -19 deg, with the turn kept 17.4); ages 80 to 84: 113.5 (shoulder 3.5, turn +28 deg, with the turn kept 9.3)
- NIGHT 7: over 60 mm: 10 steps: ages 0 to 4: 218.6 (shoulder 97.4, turn +86 deg, with the turn kept 89.5); ages 4 to 8: 117.7 (shoulder 119.0, turn +33 deg, with the turn kept 93.7); ages 8 to 12: 97.3 (shoulder 55.5, turn +22 deg, with the turn kept 54.2); ages 12 to 16: 73.7 (shoulder 72.0, turn -9 deg, with the turn kept 55.3); ages 36 to 40: 77.8 (shoulder 8.3, turn +4 deg, with the turn kept 77.5); ages 40 to 44: 113.1 (shoulder 74.2, turn -20 deg, with the turn kept 81.2); ages 44 to 48: 78.2 (shoulder 70.2, turn -8 deg, with the turn kept 79.7); ages 72 to 76: 82.1 (shoulder 12.8, turn -18 deg, with the turn kept 14.2); ages 76 to 80: 76.4 (shoulder 4.4, turn -18 deg, with the turn kept 18.1); ages 80 to 84: 105.0 (shoulder 3.6, turn +26 deg, with the turn kept 8.2)
- NIGHT 11: over 60 mm: 9 steps: ages 0 to 4: 151.2 (shoulder 123.2, turn +14 deg, with the turn kept 137.7); ages 4 to 8: 205.2 (shoulder 160.6, turn -12 deg, with the turn kept 199.7); ages 8 to 12: 466.1 (shoulder 24.3, turn +149 deg, with the turn kept 111.2); ages 36 to 40: 78.6 (shoulder 8.7, turn +4 deg, with the turn kept 78.1); ages 40 to 44: 109.6 (shoulder 73.4, turn -19 deg, with the turn kept 81.8); ages 44 to 48: 78.6 (shoulder 70.0, turn -7 deg, with the turn kept 80.6); ages 72 to 76: 89.5 (shoulder 13.0, turn -20 deg, with the turn kept 14.2); ages 76 to 80: 84.4 (shoulder 4.4, turn -20 deg, with the turn kept 17.0); ages 80 to 84: 121.8 (shoulder 3.5, turn +30 deg, with the turn kept 9.7)
- NIGHT 12: over 60 mm: 14 steps: ages 0 to 4: 208.3 (shoulder 5.5, turn -53 deg, with the turn kept 22.7); ages 4 to 8: 156.5 (shoulder 69.5, turn +37 deg, with the turn kept 83.0); ages 8 to 12: 202.0 (shoulder 110.7, turn +50 deg, with the turn kept 126.4); ages 12 to 16: 114.3 (shoulder 116.6, turn +32 deg, with the turn kept 94.3); ages 16 to 20: 68.6 (shoulder 55.0, turn +16 deg, with the turn kept 59.3); ages 20 to 24: 67.7 (shoulder 0.4, turn -8 deg, with the turn kept 60.1); ages 32 to 36: 60.3 (shoulder 0.6, turn +2 deg, with the turn kept 60.2); ages 36 to 40: 78.1 (shoulder 6.1, turn +4 deg, with the turn kept 77.7); ages 40 to 44: 108.7 (shoulder 71.7, turn -18 deg, with the turn kept 81.5); ages 44 to 48: 77.5 (shoulder 69.5, turn -7 deg, with the turn kept 79.6); ages 68 to 72: 72.9 (shoulder 25.2, turn -18 deg, with the turn kept 23.9); ages 72 to 76: 134.4 (shoulder 11.6, turn -30 deg, with the turn kept 21.7); ages 76 to 80: 134.5 (shoulder 3.8, turn -33 deg, with the turn kept 12.1); ages 80 to 84: 216.5 (shoulder 3.5, turn +54 deg, with the turn kept 14.5)

WHAT THE TABLE SAYS, in my words (RECKONED from measured places):
1. THE END, ages 72 to 84 (night 12 from age 68), all four nights: 72.9 to 216.5 mm a step with the shoulder at 3.5 to 25.2 mm.
   The elbow turns about the arm's own line -18 to -33 deg a step and back +26 to +54 deg on the last step. With the turn kept:
   8.2 to 23.9 mm. So these 13 reds (three on nights 3, 7, 11; four on night 12) are the elbow's SIDE alone, on the way home's end.
2. THE START, ages 0 to 4: 172.4 and 208.3 mm on nights 3 and 12 with the shoulder at 11.2 and 5.5 mm: a turn of -43 and -53 deg
   (34.2 and 22.7 with the turn kept). Night 7: 218.6, a turn of +86 deg and the shoulder 97.4 (89.5 kept). Night 11: 151.2, the
   shoulder's own 123.2 (137.7 kept).
3. NIGHT 11, ages 8 to 12: 466.1 mm, a turn of +149 deg with the shoulder at 24.3 (111.2 kept): the elbow goes over to the other
   side of the arm in one step.
4. THE LEAN, ages 4 to 20 (11 steps) and 40 to 48 coming back (8 steps): the shoulder itself steps up to 160.6 mm and the elbow
   hangs from it. With the turn kept 16 of the 19 stay over 60 (74.1 to 199.7); three fall to 54.2, 55.3, 59.3 (night 7 ages 8 to
   16, night 12 ages 16 to 20). The turn is not their main cause. This part is the lean's change (B5845 (2), unbuilt).
5. NIGHT 3, ages 16 to 24 and 32 to 40 (4 steps): 83.2, 127.6, 134.0, 95.6 with the shoulder at 3.0 to 14.2 and the turn kept 74.1,
   127.5, 132.6, 86.2: the arm going into and out of full stretch (the elbow 128 mm off the arm's line, then 5). The reach's; it
   rests with it. Night 12, ages 20 to 24 and 32 to 36 (2 steps): 67.7 and 60.3, the shoulder under 1 mm: the arm's bend.
6. THE CARRY'S START, ages 36 to 40, nights 7, 11, 12: 77.8 to 78.6 with the shoulder at 6.1 to 8.7 and the turn +4: the arm's bend.
COUNT, by cause as I read it (R): of 46 red steps on the four nights (13, 10, 9, 14), 13 are the end's turn (1), 4 the start (2),
1 the flip (3), and 28 lie in the lean (19), the stretch and the bend (6) and the carry's start (3) (4 to 6).
UNKNOWN: which lines set the elbow's side on each tick (the arm's solve in keys.ts keysHandOver and in serve.ts; the way home's
mix in man.ts): not yet read for this page. Whether row (h) reads the same on film: the kept prints are rough. What the mended
join reads on night 11. NEXT ON THIS PAPER, by files alone and then one scratch read with its forecast pushed first: where the
elbow's side is chosen at ages 72 to 84 and 0 to 4, and what a kept side would read there.

## 30. Row (h), the elbow's step: THE ELBOW'S SIDE READ (B6194 (4); written 6:04 AM MT Dec 11)

Forecast pushed first (c7caf99d, kit/notes/sal2/WORDS.b6194-4-elbow-side-read.md), then the run. MEASURED by
`PL_SEED=<n> PL_TIER=<tier> npx vitest run tests/zz.b6194.e.test.ts --project unit` on the join as it stands (6a6963ec + keysend.ts of
7ed25e2f) with three printing hooks in man.ts, working tree alone, put back: one control (rough night 7, 5:58 AM) and 5 runs
(rough nights 3, 7, 11, 12; film night 7; 5:59 to 6:00 AM), all exit 0, one process at a time; disk 1,629 MB before each, low 1,615.
The control's print and the run's print of night 7 are the same file by cmp. No pose changed: the drawn elbow against the kept
prints of Dec 10 differs by 0.0 mm on every coordinate of every whole step, 5 of 5 runs. Prints: kit/notes/sal2/prints/b6194/e/.

### 30.1 Forecast misses, first
1. PAPER 1 (the turn set between the clip's and the drawn by the plan's weight), ages 0 to 4, nights 3 and 12: I said under 60
   (25 to 55). Read: 71.0 and 83.5. OVER.
2. PAPER 2 (the clip's turn whole), ages 0 to 4, nights 3 and 12: I said "as PAPER 1 to 15 mm". Read: 34.3 and 22.8 against 71.0
   and 83.5: 36.7 and 60.7 apart.
3. PAPER 1, ages 68 to 84, night 12: I reckoned "about 110 and 70". Read: 72.8, 126.3, 86.5 (night 7 "about 70": read 79.0).
4. (e0) I wrote 218.6 and 216.5 for nights 7 and 12; read 218.5 and 216.4 (my figures came from places kept to 0.1 mm).
Held: the check; the largest step in one tick is the largest whole step on 5 of 5 (the elbow moves on whole steps alone); the
rig's turn within 8 deg of the drawn (largest 5, at age 56, 5 of 5); the clip's turn within 12 deg (nights 3, 12: -12 to -3,
-13 to -5; nights 7, 11 from age 36: -12 to -3, -20 to -11); the clip's elbow at ages 68 to 84, 0.4 to 22.2 mm over the felt;
PAPER 1 still over 60 at the end on each night; PAPER 2 under 60 at the end on every step (8.9 to 22.6); nights 7 and 11 over at
the start by both; no low under 1,600. What I called UNKNOWN: the clip's elbow at ages 68 to 84 stands 743.4 to 782.2 mm from
the table's middle, OUTSIDE its edge (600.0); PAPER 2 is under the felt inside the edge on 4, 8, 5, 7 whole steps.

### 30.2 What stands, MEASURED
| | night 3 | night 7 | night 11 | night 12 | film night 7 |
|---|---|---|---|---|---|
| the clip's turn, age 0 / age 84, deg | -12 / -12 | -76 / -12 | -85 / -12 | -13 / -13 | -76 / -12 |
| the drawn turn, ages 64, 68, 72, 76, 80, 84 | 23, 13, -2, -21, -40, -12 | 23, 13, -2, -20, -38, -12 | 23, 13, -2, -22, -42, -12 | 23, 14, -4, -34, -67, -13 | as rough |
| DRAWN: steps over 60, ages 68 to 84 | 85.3, 80.4, 113.5 | 82.0, 76.4, 104.9 | 89.5, 84.4, 121.8 | 72.8, 134.5, 134.4, 216.4 | as rough |
| DRAWN: over 60, all (ages 0 to 4; 4 to 68; 68 to 84) | 13 (1; 9; 3) | 10 (1; 6; 3) | 9 (1; 5; 3) | 14 (1; 9; 4) | 10 |
| DRAWN: the elbow over the felt at age 80, then 84 | 52.0, 2.5 | 46.2, 3.5 | 59.0, 3.5 | 158.7, 19.1 | as rough |
| PAPER 1: over 60, all; ages 68 to 84; under the felt inside the edge | 11; 81.9; 0 | 8; 79.0; 1 | 7; 85.7; 0 | 13; 72.8, 126.3, 86.5; 0 | 8; 79.0; 1 |
| PAPER 2: over 60, all; ages 68 to 84; under the felt inside the edge; lowest | 8; none; 4; -62.5 | 5; none; 8; -72.8 | 8; none; 5; -60.9 | 5; none; 7; -65.7 | 5; none; 8; -72.8 |
So, MEASURED, not reckoned any more: (1) the rig sets the elbow's side at every weight over 0 (keysHandOver follows it to 5 deg);
(2) from age 64 the rig's turn runs from +23 past the clip's -12 to -38 (-67 on night 12) while the plan's weight falls, and the
last whole step snaps back to the clip's: 104.9 to 216.4 mm in one step with the shoulder nearly still; (3) the clip's turn whole
through the part (PAPER 2) is NO road: it puts the elbow 60.9 to 72.8 mm under the felt inside the table at age 44; the rig's turn
in the reach's middle is what keeps the elbow over the table; (4) the plan's own weight (PAPER 1) is NO road: 1 to 3 steps over
at the end on every night. The ask of the forecast (a paper elbow with every step of ages 0 to 4 and 68 to 84 under 60 on all
four nights and never under the felt inside the edge) is NOT SHOWN by PAPER 1 or PAPER 2, as forecast.
The START (ages 0 to 4): nights 7 and 11 over by every paper elbow (90.0 to 142.3): the clip itself is mid-mix there (its turn
-76 and -85) and the shoulder's own step is 97.4 and 123.2; nights 3 and 12 under 60 by PAPER 2 alone (34.3, 22.8), which then
is over on the next two steps (108.9, 129.4; 65.5, 112.5): the arm's own stretch. No paper elbow closes the start.

### 30.3 Two more elbows ON PAPER, for the END alone (RECKONED from the kept prints by python, no run; the drawn shoulder, wrist and bend kept)
| paper elbow | rule | largest step in its ages, nights 3, 7, 11, 12 | under the felt inside 600 mm | the elbow's lowest over the felt, and where |
|---|---|---|---|---|
| PAPER 3 | the turn led by a line from the DRAWN turn at age 68 to the clip's at 84 (keeps one number from age 68) | 35.7, 35.3, 36.7, 46.1 | 0, 0, 0, 0 | -4.4 (night 7, age 68, as drawn), 748.8 from the middle |
| PAPER 4, from 52 | at each whole step, turn = the clip's + (the rig's - the clip's) x k, k a line from 1 at age 52 to 0 at age 84; keeps nothing | 36.7, 36.1, 38.2, 54.7 | 0, 0, 0, 0 | -18.1 (night 7, age 60), 732.9 or more from the middle |
| PAPER 4, from 56 | the same, from age 56 | 39.8, 39.7, 41.5, 59.3 | 0, 0, 0, 0 | -15.7 |
| PAPER 4, from 60 / 64 / 68 | the same | night 12: 65.4 / 74.1 / 87.0 OVER | 0 | |
The forearm's line where it crosses 600 mm from the middle stands 91.9 mm or more over the rail's top by PAPER 3 (the drawn: 91.9;
the rest pose itself: 143.9 to 174.1). PAPER 4's clip turn is known to whole degrees alone (about 2 mm of elbow). On paper these
close the END's 13 steps over 60 (3, 3, 3, 4) and no other: the 4 of the start, the 1 flip of night 11 and the 28 of the middle
stay. Row (h) as a whole would stand at 33 over 60 (10, 7, 6, 10), NOT MET. UNKNOWN until built: what the hand's level and the
hold's place do when the arm is turned about the shoulder-to-wrist line (the wrist's place is kept; the hand is levelled after
in keysHandOver); the arm's skin against the rail; any night but these four; film beyond night 7.

### 30.4 BARS IN WORDS for a trial of the END alone (pushed before any build; a trial on a branch of its own, offered to no one)
The rule: keys.ts and the keys' part of man.ts alone (both mine). man.ts reads the clip's elbow and wrist before the rig (two
places, no pose changed) and hands the clip's turn to keysHandOver; after the rig's side is taken and before the hand is
levelled, for an age over 52 the arm's two bones are turned together about the line from shoulder to wrist so the elbow's turn
is the clip's + (the rig's - the clip's) x (1 - (age - 52) / 32). Nothing is kept from one drawing to the next. serve.ts, the
rig, the body's files, the table's files, game.ts, respond.ts, the puppet's folder: not a line.
| bar | words | as it stands | forecast with the rule |
|---|---|---|---|
| E1 | every whole step of the elbow from age 52 to 84 is 60.0 mm or less, nights 3, 7, 11, 12, rough and film | 3, 3, 3, 4 over; largest 113.5, 104.9, 121.8, 216.4 | 0 over; largest 36.7, 36.1, 38.2, 54.7, each to 4 mm |
| E2 | every drawn place of hold, wrist, elbow and shoulder at ages 0 to 52 is as kept, to 0.1 mm | | 0.0 |
| E3 | the hold's and the wrist's places at ages 56 to 92 within 0.5 mm of as kept; the shoulder's to 0.1 | | hold: UNKNOWN, I say within 0.5; if it is not, the trial is NOT MET |
| E4 | the elbow on no whole step under the felt inside 600 mm; no drawn point of the arm's skin lower than it stands today over the rail inside 600 mm | 0; 91.9 by the line | 0; UNKNOWN for skin, I say no lower |
| E5 | the knuckles' line at ages 56 to 84 within 1.0 deg of as it stands | 18.9 to 19.1 at the touch | UNKNOWN, I say within 1.0 |
| E6 | every test of tests/scene.sal.* and tests/world.sal.* green as today, each file's count written; npx tsc --noEmit exit 0; no limit lengthened; no row of body-wholestep or bodymask changed | | green |
| E7 | row (h) whole: steps over 60 on the four nights | 46 | 33; the row stays NOT MET by name |
A row first, seen failing (E1 as a test of ages 52 to 84), then the mend. If any of E1 to E6 is missed the trial closes NOT MET by
name and is not mended in place.

## 31. Row (h), the END'S RULE READ ON SCRATCH (written 6:17 AM MT Dec 11). No trial opened; no commit of the rule on any branch

Forecast pushed first (8962d46a, kit/notes/sal2/WORDS.b6194-4-end-rule-read.md). MEASURED by
`PL_RULE=<0|1> PL_SEED=<n> PL_TIER=<tier> npx vitest run tests/zz.b6194.r.test.ts --project unit` on the join as it stands with the
printing hooks of man.hooks.py in man.ts (working tree alone, put back); keys.ts not touched: the rule is laid by the test's own
hook after the rig and before keysHandOver (turn = the clip's + (the rig's - the clip's) x (1 - (age - 52) / 32) for a whole-step
age over 52 and under 84). A first pair (rough night 7, 6:10 AM) then 10 runs (rule 0 and rule 1; rough nights 3, 7, 11, 12, film
night 7; 6:12 to 6:15 AM), all exit 0, one process at a time; disk 1,629 MB before each, low 1,615. Rule 0 against the kept prints
of Dec 10: 0.05 mm at the most on any coordinate (the kept prints are to 0.1), 5 of 5. Prints and tables:
kit/notes/sal2/prints/b6194/r/ (tabler.md). B6210 of 6:12 AM (yes to a trial, bars E1 to E7 as pushed) crossed my 6:07 AM mail
that withdrew the trial; this read shows three of those bars missed as pushed, so no trial is built (31.4).

### 31.1 A RED OF TODAY I DID NOT FORECAST (rule 0; none of it is the rule's)
I wrote "the skin's lowest over the rail's top I say 30 mm or more". Read, TODAY: the drawn skin of his right arm (points weighted
over half to upper_arm_R and forearm_R) stands UNDER THE FELT'S TOP INSIDE 600 mm from the table's middle at ages 44 to 60 on 4 of
4 nights.
| run, today | lowest over the rail's top, ages 36 to 68 by fours, mm | points under the felt's top inside 600 mm, same ages | where the lowest stands, age 44; age 56 |
|---|---|---|---|
| rough night 3 | -11.2, -8.1, -43.1, -47.1, -24.4, -25.4, -22.5, -2.7, 32.1 | 0, 0, 26, 53, 60, 78, 51, 0, 0 | 523.7 mm out in sal_jacket; 582.8 in sal_body |
| rough night 7 | -5.0, -1.9, -58.2, -52.0, -26.2, -27.1, -24.0, -4.5, 29.8 | 0, 0, 23, 54, 72, 78, 53, 0, 0 | 599.8 in sal_jacket; 581.6 in sal_body |
| rough night 11 | -4.3, -2.7, -54.9, -47.6, -23.3, -24.9, -22.4, -2.0, 33.8 | 0, 0, 12, 42, 51, 70, 51, 0, 0 | 596.6 in sal_jacket; 582.1 in sal_body |
| rough night 12 | -10.5, -5.8, -46.9, -48.7, -24.6, -25.7, -22.0, 5.3, 49.6 | 0, 0, 26, 54, 60, 78, 50, 0, 0 | 517.3 in sal_jacket; 582.6 in sal_body |
| film night 7 | -12.3, -8.7, -66.4, -53.2, -36.9, -30.6, -24.0, -4.6, 29.4 | 2, 0, 203, 168, 168, 181, 116, 0, 0 | 590.4 in sal_jacket; 599.1 in sal_jacket |
The rail's top is the felt + 12.0 mm (layout.ts railRise), so the lowest is 31.1 to 46.2 mm under the felt's top on rough and 54.4 on
film, at 517 to 600 mm out: by layout.ts's numbers (felt 517, outer edge 600; STATED by the file) that is inside the rail's ring.
The table's drawn mesh was not read: whether the skin is inside its drawn body is UNKNOWN. No row reads it: row (i) (mine) reads
the elbow's JOINT, which at age 44 stands 605.2 mm out (night 7), outside the edge, with its sleeve inside. Ages 44 to 52 are
before the rule begins; the cause by file is not read yet: UNKNOWN.

### 31.2 Forecast misses of this read, 7
1. The skin over the rail, today: said 30 mm or more over; read 24.9 to 36.9 mm UNDER the rail's top in ages 52 to 84 (31.1).
2. E3, the wrist at ages 56 to 72: said within 0.5 mm; read 2.1, 2.3, 2.9, 5.4 mm at age 72 (the wrist stands at the guard's limit
   toward the little finger, 32.5 deg, today and with the rule).
3. E3, the wrist at age 76: said 0.2 to 1.5 mm; read 4.8 to 9.2.
4. E5 at age 80, night 12: said 5 to 20 deg; read 22.8 (nights 3, 7, 11: 11.9, 11.0, 12.8, inside the band).
5. E4's skin on film night 7: said missed by its letter; read 0.0 by its letter (the lowest of ages 52 to 84 is at age 52, before
   the rule), though lower age by age (-3.3 to -14.5 mm at six of seven ages).
6. E1, night 12: said 54.7 to 6 mm; read 47.4.
7. The last step's wrist: said smaller than today's on each night; read LARGER on nights 3 and 7 (13.3 against 12.6; 11.4 against 10.1).

### 31.3 The bars as pushed, read with the rule on scratch (nights 3, 7, 11, 12 rough; night 7 film as rough unless said)
| bar | read | |
|---|---|---|
| E1 elbow steps, ages 52 to 84 | largest 34.5, 34.7, 35.9, 47.4 (today 113.5, 104.9, 121.8, 216.4); over 60: 0 (today 3, 3, 3, 4) | INSIDE |
| E2 ages 0 to 52 as today | 0.00 mm | INSIDE |
| E3 the hold, ages 56 to 92 | 0.18, 0.16, 0.18, 0.23 mm at the most (age 80) | INSIDE |
| E3 the wrist, ages 56 to 92 | 0.0 at ages 56 to 68; age 72: 2.3, 2.1, 2.9, 5.4; age 76: 5.2, 4.8, 5.6, 9.2; age 80: 11.5, 10.6, 12.1, 18.0 | MISSED |
| E3 the shoulder | 0.00 | INSIDE |
| E4 the elbow under the felt inside 600 mm | 0 whole steps (today 0); the joint stands 719.2 to 782.2 mm out, as low as 19.4 mm under the felt's height there (today 5.9) | INSIDE |
| E4 the arm's skin over the rail inside 600 mm | lowest of ages 52 to 84: -28.0, -29.8, -27.7, -28.4 against today's -25.4, -27.1, -24.9, -25.7: 2.6 to 2.8 mm lower; film night 7 -36.9 both. Points under the felt inside 600 at ages 56, 60: 78 to 80 and 53 to 56 (today 70 to 78 and 50 to 53); film 191, 134 (today 181, 116) | MISSED (rough) |
| E5 the knuckles' line, ages 56 to 84 | within 0.1 deg at ages 56 to 72; age 76: +0.2, +0.2, +0.2, +0.8; age 80: +11.9, +11.0, +12.8, +22.8 | MISSED |
| row (e) the wrist inside the guard's limits | 0 whole steps over by more than 0.01 deg, today and with the rule; most 35.5 to 40.2, 8.9 to 9.5, 32.5 deg | holds |
| row (h) whole, steps over 60 | 10, 7, 6, 10 = 33 (today 46) | NOT MET still, as said |
What stands behind E5's miss, MEASURED: today the knuckles' line runs 18.9, 18.7, 9.0, 25.4 deg at ages 72, 76, 80, 84 on night 7
(night 12: 18.9, 17.8, -7.3, 24.0): a dip at age 80 and a last step of +16.3 to +31.3 deg. With the rule: 18.8, 18.8, 20.0, 25.4
(night 12: 18.8, 18.6, 15.5, 24.0), a last step of +5.4 to +8.5. The bar as I wrote it holds the hand to today's dip.
The last step 80 to 84, today against the rule: elbow 113.5, 104.9, 121.8, 216.4 against 13.9, 12.4, 14.8, 26.6; wrist 12.6, 10.1,
13.7, 24.5 against 13.3, 11.4, 13.5, 15.4; hold 2.6, 2.9, 2.6, 2.4 against 2.8, 3.0, 2.8, 2.5. The wrist's and the hold's largest
steps of ages 52 to 84 are today's own (49.0 to 58.7 and 50.9 to 60.3, at age 68), untouched.
The rule's aim against the drawn turn: 5.4 to 5.5 deg at the most (age 56); keysHandOver keeps the side it is given.

### 31.3b Beside E5, as B6211 (3) asks: the knuckles' line at ages 56 to 72 and at ages 76 to 84 apart, and its change in one whole step (MEASURED, the same runs)
| run | the knuckles' line from level, deg, ages 52, 56, 60, 64, 68, 72: today | with the rule | ages 76, 80, 84: today | with the rule | change in one whole step, 72 to 76, 76 to 80, 80 to 84: today | with the rule | today's largest change in one whole step, ages 52 to 72 |
|---|---|---|---|---|---|---|---|
| rough night 3 | 19.2, 19.2, 19.0, 18.9, 18.9, 18.9 | 19.2, 19.2, 19.0, 18.9, 18.9, 18.8 | 18.6, 7.8, 25.2 | 18.8, 19.7, 25.2 | -0.2, -10.8, +17.4 | +0.0, +0.9, +5.5 | 0.2 |
| rough night 7 | 19.1, 19.2, 19.0, 18.9, 18.9, 18.9 | 19.1, 19.2, 19.0, 18.9, 18.9, 18.8 | 18.7, 9.0, 25.4 | 18.8, 20.0, 25.4 | -0.2, -9.7, +16.3 | +0.0, +1.2, +5.4 | 0.2 |
| rough night 11 | 19.2, 19.2, 19.0, 18.9, 18.9, 18.9 | 19.2, 19.2, 19.0, 18.9, 18.9, 18.8 | 18.6, 6.6, 25.1 | 18.8, 19.4, 25.1 | -0.3, -11.9, +18.5 | +0.0, +0.6, +5.7 | 0.2 |
| rough night 12 | 19.1, 19.2, 19.0, 18.9, 18.9, 18.9 | 19.1, 19.2, 19.0, 18.9, 18.9, 18.8 | 17.8, -7.3, 24.0 | 18.6, 15.5, 24.0 | -1.0, -25.1, +31.3 | -0.3, -3.0, +8.5 | 0.2 |
| film night 7 | 19.1, 19.2, 19.0, 18.9, 18.9, 18.9 | 19.1, 19.2, 19.0, 18.9, 18.9, 18.8 | 18.7, 9.0, 25.4 | 18.8, 20.0, 25.4 | -0.2, -9.7, +16.3 | +0.0, +1.2, +5.4 | 0.2 |
Today's largest change in one whole step at ages 76 to 84: 17.4, 16.3, 18.5, 31.3 deg (the last step); with the rule 5.5, 5.4, 5.7, 8.5.

### 31.4 Where it rests
By the bars as pushed the END rests NOT MET by name: E3's wrist, E4's skin and E5 are read missed on scratch. No trial branch is
opened; agent/sal2-elbow-end-trial does not exist. I restate no bar of my own. ON PAPER ONLY, for the lead's word:
- E5 and E3's wrist as I wrote them hold the hand to today's place at ages 76 and 80, where today's hand dips and snaps. A bar by
  steps would read: the knuckles' line's change and the wrist's step in any whole step of ages 52 to 84 no larger than today's
  largest in those ages. Read against that: knuckles +5.4 to +8.5 against today's +16.3 to +31.3; wrist as today's largest.
- E4's skin: the rule from age 52 lowers the elbow 9 to 15 mm at ages 56 to 64, where the arm's skin is already under the felt's
  top (31.1), and adds 2 to 5 points there on rough, 10 to 18 on film. A rule that begins at age 68 (PAPER 3 of section 30.3:
  35.7, 35.3, 36.7, 46.1 on paper) touches no age where the skin is under; it keeps one number from age 68, which keys.ts today
  does not. Not built, not read.
- The red of 31.1 is today's and is in no row. Its paper is my next piece unless the lead says otherwise: whose it is by file
  (the plan's way home over the rail, the rig, or the lean), read from kept prints first.

## 32. B6211 (4): THE OTHER FORM of the end's rule, read on scratch (written 6:21 AM MT Dec 11). No trial opened; no commit of it on any branch

Forecast pushed first (fbc3686a, kit/notes/sal2/WORDS.b6211-4-other-form-read.md). MEASURED by
`PL_RULE=2 PL_SEED=<n> PL_TIER=<tier> npx vitest run tests/zz.b6194.r.test.ts --project unit`, 5 runs (rough nights 3, 7, 11, 12; film
night 7; 6:19 to 6:20 AM), all exit 0, one process at a time; disk 1,628 MB before each, low 1,614; against the rule-off prints
of 6:12 to 6:13 AM. The form: the same aim, laid by the test's own hook AFTER keysHandOver; the hand is set back to the turn it
had to the room; the guard is not run again. It could be laid with no risk to the tree: keys.ts untouched, the tree at rest after.

### 32.1 Forecast misses, 3
1. The wrist over a limit: said 2 to 7 whole steps a night; read 1 on every night (age 72).
2. The most over: said 3 to 30 deg; read 2.1, 1.9, 2.7, 5.2 (nights 3, 7, 11, 12), under 3 on three nights.
3. E4's skin on rough: said lower than today's lowest by 1 to 6 mm; read 0.9, 0.9, 1.1, 1.0.
Held: E1 0 over 60, largest 37.5, 37.7, 38.9, 54.9 (within 8 mm of the first form's); E2 0.00; E3 hold, wrist, shoulder 0.00 mm;
E5 0.0 deg at every age; the elbow's joint under the felt inside 600: 0; the wrist outside the guard's limits on every night.

### 32.2 The wrist's joint against the guard's limits (45 bent or stretched, 15 to the thumb, 32.5 to the little finger), ages 52 to 84
| run | bent or stretched, ages 52 to 84 by fours | about Z (+ the little finger's side) | whole steps over by more than 0.01 deg | the most over |
|---|---|---|---|---|
| rough night 3 | 18.0, 16.2, 19.3, 25.5, 32.8, 35.6, 34.9, 32.9, 18.5 | -8.9, -5.8, 2.2, 14.3, 24.5, 34.6, 27.7, 13.6, 26.1 | 1 | 2.1 (little finger, age 72) |
| rough night 7 | 20.0, 17.9, 20.7, 26.4, 33.0, 35.5, 34.4, 32.1, 18.5 | -9.5, -6.2, 2.0, 14.2, 24.5, 34.4, 28.0, 14.9, 26.1 | 1 | 1.9 (little finger, age 72) |
| rough night 11 | 18.1, 16.3, 19.5, 25.9, 33.3, 36.2, 35.4, 33.7, 18.5 | -8.9, -5.7, 2.3, 14.4, 24.7, 35.2, 27.2, 12.3, 26.1 | 1 | 2.7 (little finger, age 72) |
| rough night 12 | 18.2, 16.5, 20.2, 27.9, 36.9, 40.4, 38.8, 40.9, 18.5 | -9.0, -5.8, 2.5, 15.1, 26.1, 37.7, 23.3, -2.9, 26.1 | 1 | 5.2 (little finger, age 72) |
| film night 7 | as rough night 7 | as rough night 7 | 1 | 1.9 |
Today (rule off) about Z at ages 72, 76, 80: 28.2 to 32.5, 32.5, 32.5: the wrist stands ON the limit at ages 76 and 80 on all four
nights (and at 72 on night 12), put there by the guard. So row (e) of tests/scene.sal.keys-part.test.ts (0.01 deg of room) would
be red by this form on all four nights, at one whole step. The other form's forecast is no longer UNKNOWN: OUTSIDE row (e).

### 32.3 The two forms beside each other (nights 3, 7, 11, 12 rough)
| bar | first form (arm turned before keysHandOver) | other form (after it, hand held to the room) |
|---|---|---|
| E1 largest elbow step, ages 52 to 84 | 34.5, 34.7, 35.9, 47.4 INSIDE | 37.5, 37.7, 38.9, 54.9 INSIDE |
| E2 | 0.00 INSIDE | 0.00 INSIDE |
| E3 hold / wrist | 0.23 / 18.0 at the most: wrist MISSED | 0.00 / 0.00 INSIDE |
| E4 joint / skin's lowest against today's | 0 / 2.6 to 2.8 mm lower: MISSED | 0 / 0.9 to 1.1 mm lower: MISSED |
| E5 | 11.0 to 22.8 deg at age 80: MISSED | 0.0 INSIDE (today's dip and last step of 16.3 to 31.3 deg stay) |
| row (e), the wrist inside the guard's limits | holds | RED: 1.9 to 5.2 deg over at age 72 |
| the last step 80 to 84, elbow | 13.9, 12.4, 14.8, 26.6 | 21.1, 19.0, 22.7, 41.0 |
Neither form is inside every bar. The END rests NOT MET by name on these readings. E4's skin is missed by both, by its letter,
because both lower the elbow at ages 56 to 64 where the arm's skin already stands under the felt's top (31.1).

## 33. THE RED OF 31.1 (the arm's skin under the felt's top): WHOSE IT IS BY FILE. From kept prints and files alone (written 6:27 AM MT Dec 11). No run, nothing built

No run was made for this section: every number is from the rule-off prints of 6:12 to 6:13 AM (kit/notes/sal2/prints/b6194/r/
r.rule0.*), made into tables by `python3 skinred.py`, `python3 guard.py`, `python3 skinroad.py` (kit/notes/sal2/prints/b6194/s/).
The files are read at 6a6963ec. Nothing is built, no row is written or turned, nothing is named or offered.

### 33.0 MY SLIP, first
Section 31.1 and my 6:17 AM mail said "at ages 44 to 60". The table there began at age 36. The same prints, read whole, show
points under the felt's top inside 600 mm on the WAY IN too. MEASURED (the same 5 runs):
| run, today | ages with points under the felt's top inside 600 mm: age: points (lowest over the rail's top @ mm out) |
|---|---|
| rough night 3 | 12: 4 (-40.5 @ 583.0); 44: 26; 48: 53; 52: 60; 56: 78; 60: 51 |
| rough night 7 | 4: 4 (-26.5 @ 560.0); 8: 4 (-34.1 @ 553.3); 44: 23; 48: 54; 52: 72; 56: 78; 60: 53 |
| rough night 11 | 44: 12; 48: 42; 52: 51; 56: 70; 60: 51 |
| rough night 12 | 12: 5 (-33.5 @ 555.4); 44: 26; 48: 54; 52: 60; 56: 78; 60: 50 |
| film night 7 | 4: 48 (-43.6 @ 590.1); 8: 102 (-39.4 @ 550.5); 16: 10 (-14.3 @ 454.9); 36: 2 (-12.3 @ 425.7); 44: 203; 48: 168; 52: 168; 56: 181; 60: 116 |
So: ages 44 to 60 on 4 of 4 nights (as said), AND ages 4 to 12 on 3 of 4 rough nights (4 or 5 points) and ages 4, 8, 16, 36 on
film night 7 (48, 102, 10, 2 points). The way in was left out of my mail; it is said here.

### 33.1 What stands where, TODAY, MEASURED (skinred.md; rough nights 3, 7, 11, 12; mm over the felt's top, mm out from the middle)
| ages | the hold | the wrist | the elbow's joint | the forearm's line at 600 mm out, over the RAIL'S top | the skin's lowest over the RAIL'S top | points under the felt's top |
|---|---|---|---|---|---|---|
| 44 | 41.7 to 48.4 over at 307.2 to 309.8 out | 73.2 to 80.0 over at 368.1 to 371.5 out | -4.6 to 5.0 over at 603.8 to 611.7 out | -14.8 to -3.6 | -58.2 to -43.1 | 12 to 26 |
| 48 to 60 | 37.9 to 43.4 over at 381.0 to 461.5 out | 64.0 to 72.4 over at 440.9 to 524.6 out | -9.4 to 2.4 over at 679.2 to 764.1 out | 5.3 to 35.8 | -52.0 to -22.0 | 42 to 78 |
At ages 48 to 60 the skin's lowest stands 48.3 to 58.1 mm under the forearm's line at 600 mm out.
In words: he draws the keys to a place 450 to 461 mm out on his own side (the hold at the let go, age 56: 449.7 to 450.9 mm out,
37.9 to 38.8 mm over the felt). His wrist then stands at the felt's edge (511.7 to 524.6 mm out at ages 56, 60; the edge is 517)
at 64.0 to 69.8 mm over the felt, which is 52.0 to 57.8 mm over the rail's top. His elbow's joint stands OUTSIDE the table at the
felt's own height (9.6 to 21.4 mm under the rail's top). So the forearm lies across the rail's ring nearly level and low, and its
sleeve, 48 to 58 mm under the line, stands in the ring's body.

### 33.2 Whose, by file (files read, not changed)
(a) THE RIG'S POLE, src/scenes/sal/built/serve.ts 1333 to 1355 (not mine; B6021). The pole is (-0.45, 0.04, -0.85) for the right
arm: the elbow back and a little out, level. Its one guard for the rail (1348 to 1355) reads THE ELBOW'S JOINT ALONE, and only
when the joint is within TABLE.radius + 0.02 = 620 mm of the middle and under the felt + 12 + 16 = 28 mm; then it raises the
pole's height once by at most 0.22 and solves once more, with no check after. By file, then:
  - at ages 48 to 60 the joint stands 679.2 to 764.1 mm out (MEASURED), over 620: the guard's test is false. These are the ages
    with the most points (42 to 78).
  - at age 44 the joint stands 603.8 to 611.7 mm out at -4.6 to 5.0 mm over the felt (MEASURED, drawn): inside 620 and 23 to 33 mm
    under the guard's own height. Whether the guard raised it on that step is UNKNOWN: the rig's turn as printed (50.8 to 52.4)
    stands with my reckoning WITHOUT the guard (49.7 to 52.1) and not with it (65.1 to 73.8), but my reckoning from the drawn
    shoulder and wrist is off the printed turn by up to 21.7 deg at ages 36 to 40 and by 0.9 to 3.7 at ages 48 to 68 (guard.md),
    so it settles nothing at age 44. RECKONED, not measured.
  - nothing in serve.ts 1296 to 1360 reads the FOREARM'S LINE or the arm's skin against the rail. MEASURED by reading the lines.
(b) MY FILES, src/scenes/sal/built/keys.ts and the keys' part of man.ts. `rg -i rail` on keys.ts and `rg 'railRise|railClear|
TABLE\.radius'` on man.ts print nothing: neither reads the rail. keys.ts gives the plan the hold's place alone (keysHoldAt: 8 mm
over the keys' place at the touch and the let go by KEYS_HOLD_OVER_M, 30 mm more at the middle of the carry, 40 mm at the middle
of the ways in and home), `underTable: false`, and a lean. It sets no elbow and no height over the rail. KEYS_HOLD_OVER_M is not
to be changed (B5544).
(c) WHERE THE KEYS LAND, the table's (keysend.ts and onmove.ts; not mine, not read past what keys.ts takes from the stamp). The
hold at the let go is 449.7 to 450.9 mm out: 66 to 67 mm inside the felt's edge. The wrist stands 62 mm further out than the hold
there, which puts it at the edge.
(d) THE TABLE'S BODY. STATED by file: layout.ts TABLE.radius 0.600, feltRadius 0.517, railRise 0.012; src/hands/system.ts 58 to 60
calls the table "a round slab under the felt, plus the raised leather rail ring (feltRadius < r <= tableRadius)". The DRAWN mesh
of the table is not read: whether the points stand inside a drawn body is UNKNOWN by name.
So the red has no one owner by file: the pole and its guard (serve.ts) leave the elbow at the felt's height outside the table; the
landing place (the table's) puts the wrist at the rail; my keys.ts asks for a hold 38 to 43 mm over the felt there and reads no rail.

### 33.3 Roads ON PAPER (RECKONED from the prints; none built, none read on scratch, none offered)
A turn of the elbow about the shoulder-to-wrist line, the drawn shoulder, wrist and bend kept (skinroad.md):
| aim | the turn needed over today's, by age (nights 3, 7, 11, 12) | the elbow's joint then | what it would leave |
|---|---|---|---|
| both of the arm's lines 45 mm or more over the rail's top through the ring (517 to 600) | 44: +18, +21, +20, +21; 48: +21, +23, +21, +22; 52: +21, +23, +20, +21; 56: +21, +23, +20, +21; 60: +16, +19, +16, +15; 0 or +1 at 36, 40, 64, 68 | 28 to 58 mm over the felt at 611 to 770 out | by the 48.3 to 58.1 mm of 33.1 the skin's lowest would stand about 3 to 13 mm UNDER the rail's top still (about 9 over to 1 under the felt's top); and the step from age 60 to 64 would be 68.8, 80.6, 68.5, 61.4 mm (over 60 on all four nights) unless eased |
| both lines 62 mm or more over the rail's top | 44: +24 to +27; 48: +31 to +34; 52: +49 to +55; 56: +97 to +106; 60: NO TURN reaches it on any night | at age 56: 255 to 273 mm over the felt | not a road: the wrist itself stands 52.0 to 57.8 mm over the rail's top at the ring's inner edge at ages 56, 60 |
So, RECKONED: by the elbow's turn alone the skin can be brought to about the felt's top and no further at ages 56 to 60; over the
rail's top it cannot be brought by the turn alone, because the wrist is the low end there. The rest would have to come from the
hold's height near the let go (KEYS_HOLD_OVER_M, closed by B5544), from the landing place (the table's), or from the hand's pitch
(wrist higher over the same hold; the hand's level is the hand-over's, and the knuckles' line of row E5 would move with it).
Beside it, MEASURED today: the wrist's joint stands ON its limit toward the thumb (-15.00) at ages 40 to 48 on nights 7, 11, 12
(age 40 alone on night 3), with the bend 12.6 to 28.8 of 45. A raised elbow at ages 44 to 48 would be laid on a wrist already
held by the guard; which way it would push the joint is UNKNOWN, as the other form's was before section 32.

### 33.4 What I do not know, by name
The drawn mesh of the table; whether the guard of serve.ts fired at age 44; the cause by file of the points on the way in (ages 4
to 12: the arm is coming in over the clip's pose at weight 0.35, 0.90, 1.00 at ages 4, 8, 12; not reckoned here); the same reading in his other
actions (the serve, the slide, the take-off: not read; the pole and its guard are theirs too, B6135 (4)); other nights; film beyond
night 7; which meshes a seated eye sees there (no picture made).

### 33.5 Where it stands
The red is MEASURED on 4 of 4 nights and RESTS UNMENDED, named here; no row reads it; I write no row and build no mend without the
lead's word. Nothing in serve.ts, keysend.ts or any table file is touched or proposed past these lines on paper.

## 34. ROW (h), THE OTHER 33 STEPS: floors on paper, from kept prints alone (written 6:30 AM MT Dec 11; the first push said 6:31, a minute ahead of the clock: my slip). No run, nothing built

No run: the rule-off prints of 6:12 to 6:13 AM (rough nights 3, 7, 11, 12), by `python3 floor.py` (kit/notes/sal2/prints/b6194/s/
floor.py, floor.md). Section 29 counted the 46 by cause; this section asks of the 33 that are not the end's what the LEAST largest
step could be. Every "floor" is RECKONED from MEASURED places and is no pose the build makes.

### 34.1 The 46 by span, MEASURED (the elbow's whole steps over 60 mm; 7 whole steps a span)
| night | way in, ages 0 to 28 | carry, 28 to 56 | way home, 56 to 84 | all |
|---|---|---|---|---|
| 3 | 6 | 4 | 3 | 13 |
| 7 | 4 | 3 | 3 | 10 |
| 11 | 3 | 3 | 3 | 9 |
| 12 | 6 | 4 | 4 | 14 |
| sum | 19 | 14 | 13 | 46 |
The 13 of the way home are the end's (sections 30 to 32). The other 33 are 19 on the way in and 14 on the carry.

### 34.2 Floors (floor.md)
"Straight / 7" = the straight distance between the joint's two drawn ends of the span, over its 7 steps: the least the largest
step can be by ANY way between today's two ends in 7 steps. "Length / 7" = today's way's own length over 7: the least by any
timing along today's way.
| | night 3 | night 7 | night 11 | night 12 |
|---|---|---|---|---|
| ELBOW, way in: largest step today | 178.7 | 218.6 | 466.1 | 208.3 |
| ELBOW, way in: length / 7 | 118.1 OVER | 92.6 OVER | 136.3 OVER | 121.1 OVER |
| ELBOW, way in: straight / 7 | 66.1 OVER | 53.9 | 77.6 OVER | 57.0 |
| ELBOW, carry: largest step today | 134.0 | 113.1 | 109.6 | 108.7 |
| ELBOW, carry: length / 7 | 68.1 OVER | 61.4 OVER | 61.0 OVER | 60.5 OVER |
| ELBOW, carry: straight / 7 | 57.3 | 55.7 | 55.6 | 55.2 |
| WRIST, way in: steps over 60 today; straight / 7 | 5; 73.1 OVER | 4; 45.8 | 4; 71.3 OVER | 5; 69.0 OVER |
| WRIST, carry: steps over 60 today; straight / 7 | 3; 51.1 | 3; 55.2 | 3; 55.6 | 3; 55.3 |
| SHOULDER, way in: steps over 60 today; largest; straight / 7 | 3; 121.6; 43.5 | 3; 118.9; 50.2 | 2; 160.7; 46.5 | 3; 116.6; 50.2 |
| SHOULDER, carry: steps over 60 today; largest | 1; 66.7 | 2; 74.2 | 2; 73.4 | 2; 71.6 |
In words:
1. THE WAY IN, nights 3 and 11: the elbow's two ends stand 462.9 and 543.4 mm apart, and 7 steps of 60 reach 420. NO way of the
   elbow between today's ends, at any pace, has every step at 60 or under. To be met there the row would need an end moved (where
   the elbow stands at the touch would have to be 42.9 and 123.4 mm nearer its place at age 0) or more steps before the touch (the
   touch is at tick 28 with the table's grab mark, which stays). Nights 7 and 12: the floor is 53.9 and 57.0, so only a way within
   11 and 5 per cent of straight, at an even pace, would be inside; today's way is 1.72 and 2.12 times the straight.
2. THE WAY IN, the wrist: on nights 3, 11, 12 the wrist's own ends are 483 to 511 mm apart (69.0 to 73.1 a step at an even pace).
   The hand cannot get from home to the keys in 7 steps of 60 on those nights. Row (h) reads the elbow, not the wrist; I say it
   beside, because the elbow hangs between the wrist and the shoulder.
3. THE CARRY, all four nights: by today's way no pace is inside (60.5 to 68.1); by a straight way at an even pace 55.2 to 57.3,
   that is 2.7 to 4.8 mm of room. Today's way is 1.10 to 1.19 times the straight.
4. THE SHOULDER steps over 60 itself on 2 or 3 steps of the way in (116.6 to 160.7 the largest) and 1 or 2 of the carry (66.7 to
   74.2): the lean going on and coming off. Its ends are near (43.5 to 50.2 a step if even).

### 34.3 PAPER 5, the carry at an even pace (RECKONED by straight lines between today's drawn steps; coarse)
On the carry the plan's weight is 1 and the keys ride his hold (STATED by the comment at keysend.ts line 33), so the pace is keys.ts's own (`way`,
the `smooth` of the share). With the share made even:
| night | the wrist's steps | the elbow's steps | elbow over 60 (today) |
|---|---|---|---|
| 3 | 33.8, 58.1, 57.3, 55.3, 53.1, 51.6, 50.2 | 82.4, 90.0, 61.8, 63.4, 54.5, 53.0, 51.6 | 4 (4) |
| 7 | 59.6, 58.6, 57.3, 56.2, 54.0, 52.6, 51.0 | 61.7, 57.4, 55.6, 75.9, 59.3, 56.4, 53.7 | 2 (3) |
| 11 | 60.1, 59.0, 57.6, 56.3, 54.1, 52.8, 51.7 | 61.6, 57.9, 56.0, 73.6, 59.0, 56.4, 53.6 | 2 (3) |
| 12 | 59.9, 58.9, 57.4, 56.0, 53.8, 52.5, 50.9 | 62.3, 57.9, 55.6, 73.0, 58.3, 55.6, 52.4 | 2 (4) |
PAPER 5 is NO ROAD: 10 of the carry's 14 would still stand (on nights 7, 11, 12 the first step, and the step where the lean comes off: the shoulder
goes from 17 to 50 mm a step there; on night 3 the first four steps, the arm's stretch). It would also make the hand start and stop the carry at full pace; not built, not offered.

### 34.4 Whose, by file
- The ticks (touch 28, let go 56, end 72, rest 84): KEYS_TICKS in keys.ts (mine by file), bound to the table's grab mark (B6013).
- The hold's pace and rise (`way`, `smooth`, 40 mm and 30 mm): keys.ts, mine.
- The lean and when it comes on and off (`need` x the plan's weight): keys.ts, mine by file; its change is closed (B5845 (2)).
- The elbow's side on every step: the rig's pole, serve.ts 1333 to 1355, not mine.
- The elbow's place at age 0 and after 84: the clip's (the home pose), not mine (B6166 (4)).
- Where the keys lie and where they land: the table's.

### 34.5 Where row (h) stands after this paper
RECKONED from MEASURED places: on nights 3 and 11 the row as it is written (every whole step of the elbow at 60 mm or under) has
NO road on the way in with the touch at tick 28 and today's two ends, whatever is built in my files. On nights 7 and 12 and on the
carry a road would have to be a near-straight, even way of the elbow, which neither the hold's pace (PAPER 5) nor the end's rule
gives. So: ROW (h) WHOLE RESTS NOT MET BY NAME; 46 over 60 today; the end's 13 closable on paper by a rule that is outside other
bars (31, 32); the other 33 with no road on paper inside the bar. I move no bar, restate nothing, build nothing.
UNKNOWN by name: the same on film (the floors are from rough; film night 7 read as rough night 7 on every place in sections 30 to
32); other nights; whether any row reads the wrist's or the shoulder's whole step in the keys' part (not looked for here); what the
mended join reads.

## 35. B6220 (3): THE ARM'S SKIN AGAINST THE TABLE'S DRAWN RAIL AND SLAB, AND THE SEAT'S EYE. Read on scratch in memory (written 6:45 AM MT Dec 11). Nothing drawn, no pose changed, no row written or turned, nothing named

Words and forecast pushed before the run: be9edd34 and b418f3f7 (kit/notes/sal2/WORDS.b6220-3-skin-in-drawn-table.md).
MEASURED: `PL_SEED=<n> PL_TIER=<tier> npx vitest run tests/zz.b6220.s.test.ts --project unit` on the join as it stands
(6a6963ec + keysend.ts of 7ed25e2f in the working tree alone, put back), 5 runs, one at a time, each exit 0, 1 test passed;
disk 1,627 MB before and after each, each run's low 1,613. The test, logs and prints stood in /dev/shm; the tables of this
section (about 20 KB) in /tmp. Prints: kit/notes/sal2/prints/b6220/s/.

### 35.0 MISSES FIRST (my forecast against the read)
1. THE EYE (forecast 7). I said "table first" for 60 to 100 per cent of the inside points at the second span's worst age.
   READ: 13 of 99, 14 of 98, 13 of 96, 13 of 99 on rough nights 3, 7, 11, 12 and 21 of 235 on film night 7 (9 to 14 per cent).
   The eye meets HIS OWN RIGHT HAND first on 79 to 82 of them on rough and 208 on film. On the way in I said 50 to 100 per
   cent: night 7 has 0 of 6 and film 6 of 124 (his fingers first); nights 3 and 12 have 4 of 4 and 6 of 6 (the table first).
2. THE EYE, "the point itself for none": true at every worst age; but film night 7 at age 48 has 1 inside point bare to the eye.
3. COUNTS (forecast 1). I said no fewer inside than my old count under the felt's top. READ at ages 44 and 48: 25 and 50
   (old 26, 53) on night 3; 21, 52 (23, 54) on night 7; 11, 37 (12, 42) on night 11; 25, 51 (26, 54) on night 12; film age 48:
   163 (168). The points left out stand under the felt's height but outside the slab, under the rail's lip.
4. FILM'S WORST AGE (forecast 2). I said age 44 with 220 to 500. READ: age 56 with 235; age 44 has 210.
5. THE WAY IN (forecast 4): night 3 has 1 point inside at age 16 (5.5 mm), an age I did not name.
INSIDE THEIR WORDS: the old counts reproduce on every age of every run; ages 44 to 60 have points inside on all five runs, the
rough worst age 56 with 96 to 99; ages 36 and 40: 0 to 2 rough, 2 and 9 film; ages 20 to 32, 64, 68: 0 on every run; night 11's
way in: 0; the deepest points (35.2); 5 exits 0; lows 1,613.

### 35.1 What was read as "the table's rail and slab as the scene holds them"
In a browser the table is the file public/models/table/table.<tier>.glb, added to the room with no turn or shift (draw.ts
1018 to 1022 and 1186 at 6a6963ec: STATED by those lines; the tape alone is lifted, and the tape is not one of the three).
MEASURED from the file as parsed: "tablerail" 599.3 to 600.0 mm out, 700.0 to 752.0 high (rough 1,536 faces, film 6,144);
"tabletable" (the slab) to 593.0 out, 0 to 732.0 high; "tablefelt" to 520.0 out, 738.8 to 740.0 high; each drawn on both
sides. None is a closed body by itself (open edges: rail 128/256, slab 208/384, felt 64/128, rough/film), so INSIDE = a face
of the three straight above the point AND a face of the three straight outward from the table's middle.
The eye: seatEyes(config) = (0, 1200, 900) mm. The eye's first thing is read among all 8 meshes of the table's file and the
man's own meshes as posed, each with the sides its own material draws (rough: 7 meshes, front alone; film: 17, the
body's ten both sides, the head's seven front alone). NOT IN THE READ: the other men, the things on the table (the
keys in his hand among them), light.

### 35.2 Each span's worst age (the most points inside), by run
| run | span | worst age | inside | deepest mm | EYE first: table | his right hand | his right arm | other of him | the point bare | EDGE n | edge: table / hand / arm / other / bare |
|---|---|---|---|---|---|---|---|---|---|---|---|
| rough 3 | way in | 12 | 4 | 13.1 (span's deepest 13.1 at age 12) | 4 | 0 | 0 | 0 | 0 | 2 | 0 / 2 / 0 / 0 / 0 |
| rough 3 | 36 to 60 | 56 | 99 | 20.9 (span's deepest 22.4 at age 52) | 13 | 82 | 4 | 0 | 0 | 19 | 0 / 15 / 4 / 0 / 0 |
| rough 7 | way in | 8 | 6 | 16.3 (span's deepest 22.1 at age 4) | 0 | 6 | 0 | 0 | 0 | 0 | 0 / 0 / 0 / 0 / 0 |
| rough 7 | 36 to 60 | 56 | 98 | 22.5 (span's deepest 22.5 at age 56) | 14 | 81 | 3 | 0 | 0 | 21 | 0 / 17 / 4 / 0 / 0 |
| rough 11 | way in | none | 0 | - | - | - | - | - | - | - | - |
| rough 11 | 36 to 60 | 56 | 96 | 20.7 (span's deepest 22.8 at age 52) | 13 | 79 | 4 | 0 | 0 | 19 | 0 / 15 / 4 / 0 / 0 |
| rough 12 | way in | 12 | 6 | 21.4 (span's deepest 21.4 at age 12) | 6 | 0 | 0 | 0 | 0 | 0 | 0 / 0 / 0 / 0 / 0 |
| rough 12 | 36 to 60 | 56 | 99 | 21.1 (span's deepest 22.1 at age 52) | 13 | 82 | 4 | 0 | 0 | 19 | 0 / 15 / 4 / 0 / 0 |
| film 7 | way in | 8 | 124 | 22.6 (span's deepest 22.7 at age 4) | 6 | 112 | 6 | 0 | 0 | 23 | 0 / 21 / 1 / 0 / 1 |
| film 7 | 36 to 60 | 56 | 235 | 23.4 (span's deepest 25.7 at age 44) | 21 | 208 | 6 | 0 | 0 | 48 | 2 / 41 / 3 / 0 / 2 |

Whole span, every age summed (point-ages):

| run | span | inside | table first | hand first | arm first | other of him | bare | edge: table / hand / arm / other / bare |
|---|---|---|---|---|---|---|---|---|
| rough 3 | way in | 5 | 4 | 1 | 0 | 0 | 0 | 0 / 3 / 0 / 0 / 0 |
| rough 3 | 36 to 60 | 347 | 19 | 318 | 9 | 1 | 0 | 0 / 88 / 9 / 1 / 0 |
| rough 7 | way in | 10 | 0 | 10 | 0 | 0 | 0 | 0 / 2 / 0 / 0 / 0 |
| rough 7 | 36 to 60 | 342 | 17 | 312 | 13 | 0 | 0 | 2 / 100 / 4 / 0 / 0 |
| rough 11 | 36 to 60 | 311 | 20 | 281 | 9 | 1 | 0 | 1 / 85 / 8 / 0 / 0 |
| rough 12 | way in | 6 | 6 | 0 | 0 | 0 | 0 | 0 / 0 / 0 / 0 / 0 |
| rough 12 | 36 to 60 | 347 | 19 | 318 | 9 | 1 | 0 | 1 / 88 / 8 / 1 / 0 |
| film 7 | way in | 200 | 13 | 180 | 7 | 0 | 0 | 1 / 47 / 3 / 0 / 1 |
| film 7 | 36 to 60 | 1024 | 83 | 861 | 60 | 19 | 1 | 18 / 299 / 10 / 10 / 11 |

"his right hand" = a face of sal_body whose bone is hand_R or a finger of the right hand; "his right arm" = forearm_R or
upper_arm_R (the sleeve, the shirt); "other of him" = the jacket's chest or spine. EDGE = arm skin NOT inside, within 5 mm of
a face of the three (where the arm goes in): no forecast was made of it.
The deepest point by the nearest face: 22.4, 22.5, 22.8, 22.1 mm on rough (ages 52, 56, 52, 52), 25.7 on film (age 44); on the
way in 13.1, 22.1, none, 21.4 and 22.7. Under the face above it: to 36.8, 34.4, 36.6, 33.2 mm rough and 48.4 film.
The deepest points of ages 44 to 60 stand 491 to 576 mm out (the way in's: 551 to 585): the rail's ring and the slab's rim
under it. On film the sleeve's cuff buttons are among them: 127 of their 162 points inside at age 52, all 162 at ages 56 and 60.

### 35.3 The answer to B6220 (3), as read
- Count over 0: YES, on all five runs at ages 44 to 60 (rough 11 to 99 by age, film 163 to 235), and on the way in on nights 3,
  7, 12 (4 to 6 points) and film (66, 124, 10 at ages 4, 8, 16); night 11's way in has none.
- "The rail before those points or the arm before the rail": NEITHER as I had it. At ages 36 to 60 the eye's line to the points
  meets his own right HAND first (the hand reaches toward the seat and stands between): 281 to 318 of 311 to 347 point-ages on
  rough (90 to 92 per cent), 861 of 1,024 on film (84 per cent); the table first on 17 to 20 (rough) and 83 (film); his arm
  first on 9 to 13 and 60. One point-age of film (age 48) is bare.
- On the way in the eye has the table first on nights 3 and 12 (age 12: every point) and his fingers first on night 7 and film.
- THE EDGE (where the arm goes into the table): 11 to 28 points by age on rough at ages 44 to 60, 47 to 69 on film; the hand is
  first before all but 0 to 4 of them on rough; on film 11 point-ages of the edge are bare to the eye (ages 44 to 60: 1, 2, 4,
  2, 2) and 18 have the table first.
UNKNOWN: what the eye SEES (this read draws nothing; a line that meets the hand first says the POINT is behind the hand, not
that the place where the arm goes in is hidden at every pixel); the keys and the other men on the eye's lines; other nights.

### 35.4 Per age, every run

### rough night 3

| age | inside | old count | deepest mm (from) | out mm | most under face above | by mesh | EYE first, inside points | EDGE n | EYE first, edge points |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | - | - | - | - | - | 0 | - |
| 4 | 0 | 0 | - | - | - | - | - | 0 | - |
| 8 | 0 | 0 | - | - | - | - | - | 0 | - |
| 12 | 4 | 4 | 13.1 (tablerail) | 585.4 | 36.8 | sal_jacket 4 | TABLE tablerail 2; TABLE tablefelt 2 [48.1-87.9 mm before] | 2 | sal_body/ring_3_R 1; sal_body/little_3_R 1 [361.6-419.1 mm before] |
| 16 | 1 | 0 | 5.5 (tablerail) | 554.8 | 5.5 | sal_jacket 1 | sal_body/ring_1_R 1 [403.8-403.8 mm before] | 1 | sal_body/ring_1_R 1 [372.3-372.3 mm before] |
| 20 | 0 | 0 | - | - | - | - | - | 0 | - |
| 24 | 0 | 0 | - | - | - | - | - | 0 | - |
| 28 | 0 | 0 | - | - | - | - | - | 0 | - |
| 32 | 0 | 0 | - | - | - | - | - | 0 | - |
| 36 | 0 | 0 | - | - | 0.0 | none | none | 1 | sal_jacket/forearm_R 1 [140.6-140.6 mm before] |
| 40 | 2 | 0 | 0.2 (tablerail) | 530.1 | 0.2 | sal_jacket 2 | sal_body/hand_R 2 [253.0-286.0 mm before] | 1 | sal_body/hand_R 1 [274.7-274.7 mm before] |
| 44 | 25 | 26 | 13.2 (tabletable) | 523.7 | 31.0 | sal_jacket 7 sal_body 18 | sal_body/hand_R 24; sal_jacket/chest 1 [86.3-313.4 mm before] | 19 | sal_body/hand_R 18; sal_jacket/chest 1 [87.6-215.3 mm before] |
| 48 | 50 | 53 | 17.6 (tabletable) | 558.6 | 31.1 | sal_jacket 3 sal_body 47 | sal_body/hand_R 50 [170.8-261.7 mm before] | 25 | sal_body/hand_R 25 [153.9-292.5 mm before] |
| 52 | 80 | 60 | 22.4 (tabletable) | 563.2 | 24.0 | sal_jacket 2 sal_body 78 | sal_body/hand_R 71; TABLE tablerail 6; sal_jacket/forearm_R 3 [41.4-210.4 mm before] | 19 | sal_body/hand_R 16; sal_body/forearm_R 3 [49.8-193.8 mm before] |
| 56 | 99 | 78 | 20.9 (tablerail) | 573.0 | 21.7 | sal_jacket 4 sal_body 95 | sal_body/hand_R 82; TABLE tablerail 13; sal_jacket/forearm_R 4 [36.6-210.4 mm before] | 19 | sal_body/hand_R 15; sal_jacket/forearm_R 4 [7.2-195.7 mm before] |
| 60 | 91 | 51 | 14.9 (tablerail) | 571.2 | 16.1 | sal_jacket 2 sal_body 89 | sal_body/hand_R 89; sal_jacket/forearm_R 2 [46.4-210.8 mm before] | 14 | sal_body/hand_R 13; sal_jacket/forearm_R 1 [51.3-199.9 mm before] |
| 64 | 0 | 0 | - | - | - | - | - | 0 | - |
| 68 | 0 | 0 | - | - | - | - | - | 0 | - |

### rough night 7

| age | inside | old count | deepest mm (from) | out mm | most under face above | by mesh | EYE first, inside points | EDGE n | EYE first, edge points |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | - | - | - | - | - | 0 | - |
| 4 | 4 | 4 | 22.1 (tablerail) | 561.1 | 26.1 | sal_jacket 4 | sal_body/ring_3_R 3; sal_body/little_2_R 1 [303.5-364.3 mm before] | 0 | none |
| 8 | 6 | 4 | 16.3 (tabletable) | 550.6 | 33.9 | sal_jacket 6 | sal_body/ring_3_R 3; sal_body/ring_2_R 1; sal_body/middle_2_R 1; sal_body/middle_3_R 1 [374.5-418.6 mm before] | 0 | none |
| 12 | 0 | 0 | - | - | - | - | - | 0 | - |
| 16 | 0 | 0 | - | - | 0.0 | none | none | 2 | sal_body/ring_1_R 2 [353.3-377.1 mm before] |
| 20 | 0 | 0 | - | - | - | - | - | 0 | - |
| 24 | 0 | 0 | - | - | - | - | - | 0 | - |
| 28 | 0 | 0 | - | - | - | - | - | 0 | - |
| 32 | 0 | 0 | - | - | - | - | - | 0 | - |
| 36 | 0 | 0 | - | - | - | - | - | 0 | - |
| 40 | 0 | 0 | - | - | 0.0 | none | none | 2 | sal_body/hand_R 2 [296.3-312.7 mm before] |
| 44 | 21 | 23 | 21.1 (tabletable) | 515.7 | 27.3 | sal_jacket 7 sal_body 14 | sal_body/hand_R 20; sal_jacket/forearm_R 1 [201.6-312.5 mm before] | 17 | sal_body/hand_R 16; TABLE tablefelt 1 [110.1-213.0 mm before] |
| 48 | 52 | 54 | 13.0 (tabletable) | 554.5 | 34.4 | sal_jacket 3 sal_body 49 | sal_body/hand_R 52 [169.3-260.8 mm before] | 26 | sal_body/hand_R 25; TABLE tablefelt 1 [124.7-295.2 mm before] |
| 52 | 79 | 72 | 22.0 (tablerail) | 563.5 | 25.8 | sal_jacket 2 sal_body 77 | sal_body/hand_R 70; sal_jacket/forearm_R 6; TABLE tablerail 3 [41.7-210.1 mm before] | 23 | sal_body/hand_R 23 [142.0-196.3 mm before] |
| 56 | 98 | 78 | 22.5 (tablerail) | 571.9 | 23.7 | sal_jacket 3 sal_body 95 | sal_body/hand_R 81; TABLE tablerail 14; sal_jacket/forearm_R 3 [36.6-210.2 mm before] | 21 | sal_body/hand_R 17; sal_jacket/forearm_R 4 [6.5-198.2 mm before] |
| 60 | 92 | 53 | 16.2 (tablerail) | 569.9 | 18.0 | sal_jacket 2 sal_body 90 | sal_body/hand_R 89; sal_jacket/forearm_R 3 [43.5-209.6 mm before] | 17 | sal_body/hand_R 17 [108.8-200.1 mm before] |
| 64 | 0 | 0 | - | - | 0.0 | none | none | 6 | sal_body/little_2_R 3; sal_body/little_1_R 3 [195.1-202.9 mm before] |
| 68 | 0 | 0 | - | - | - | - | - | 0 | - |

### rough night 11

| age | inside | old count | deepest mm (from) | out mm | most under face above | by mesh | EYE first, inside points | EDGE n | EYE first, edge points |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | - | - | - | - | - | 0 | - |
| 4 | 0 | 0 | - | - | - | - | - | 0 | - |
| 8 | 0 | 0 | - | - | - | - | - | 0 | - |
| 12 | 0 | 0 | - | - | - | - | - | 0 | - |
| 16 | 0 | 0 | - | - | - | - | - | 0 | - |
| 20 | 0 | 0 | - | - | - | - | - | 0 | - |
| 24 | 0 | 0 | - | - | - | - | - | 0 | - |
| 28 | 0 | 0 | - | - | - | - | - | 0 | - |
| 32 | 0 | 0 | - | - | - | - | - | 0 | - |
| 36 | 0 | 0 | - | - | - | - | - | 0 | - |
| 40 | 0 | 0 | - | - | 0.0 | none | none | 1 | sal_body/hand_R 1 [318.6-318.6 mm before] |
| 44 | 11 | 12 | 19.4 (tabletable) | 514.0 | 36.6 | sal_jacket 8 sal_body 3 | sal_body/hand_R 9; TABLE tablefelt 1; sal_jacket/chest 1 [98.8-314.6 mm before] | 20 | sal_body/hand_R 20 [203.2-214.3 mm before] |
| 48 | 37 | 42 | 17.0 (tabletable) | 555.1 | 30.1 | sal_jacket 2 sal_body 35 | sal_body/hand_R 37 [168.8-261.0 mm before] | 21 | sal_body/hand_R 20; TABLE tablefelt 1 [110.6-291.2 mm before] |
| 52 | 76 | 51 | 22.8 (tabletable) | 561.8 | 22.9 | sal_jacket 2 sal_body 74 | sal_body/hand_R 67; TABLE tablerail 6; sal_jacket/forearm_R 3 [39.5-210.8 mm before] | 22 | sal_body/hand_R 19; sal_body/forearm_R 3 [49.1-195.3 mm before] |
| 56 | 96 | 70 | 20.7 (tablerail) | 575.9 | 21.5 | sal_jacket 2 sal_body 94 | sal_body/hand_R 79; TABLE tablerail 13; sal_jacket/forearm_R 4 [35.6-210.6 mm before] | 19 | sal_body/hand_R 15; sal_jacket/forearm_R 4 [7.1-196.6 mm before] |
| 60 | 91 | 51 | 14.8 (tablerail) | 571.0 | 16.1 | sal_jacket 2 sal_body 89 | sal_body/hand_R 89; sal_jacket/forearm_R 2 [46.0-210.7 mm before] | 11 | sal_body/hand_R 10; sal_jacket/forearm_R 1 [51.3-199.9 mm before] |
| 64 | 0 | 0 | - | - | - | - | - | 0 | - |
| 68 | 0 | 0 | - | - | - | - | - | 0 | - |

### rough night 12

| age | inside | old count | deepest mm (from) | out mm | most under face above | by mesh | EYE first, inside points | EDGE n | EYE first, edge points |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | - | - | - | - | - | 0 | - |
| 4 | 0 | 0 | - | - | - | - | - | 0 | - |
| 8 | 0 | 0 | - | - | - | - | - | 0 | - |
| 12 | 6 | 5 | 21.4 (tablerail) | 561.7 | 33.2 | sal_jacket 6 | TABLE tablerail 4; TABLE tablefelt 2 [25.0-71.7 mm before] | 0 | none |
| 16 | 0 | 0 | - | - | - | - | - | 0 | - |
| 20 | 0 | 0 | - | - | - | - | - | 0 | - |
| 24 | 0 | 0 | - | - | - | - | - | 0 | - |
| 28 | 0 | 0 | - | - | - | - | - | 0 | - |
| 32 | 0 | 0 | - | - | 0.0 | none | none | 1 | sal_body/hand_R 1 [243.3-243.3 mm before] |
| 36 | 0 | 0 | - | - | 0.0 | none | none | 1 | sal_body/hand_R 1 [276.1-276.1 mm before] |
| 40 | 1 | 0 | 0.8 (tablerail) | 548.2 | 0.8 | sal_jacket 1 | sal_body/hand_R 1 [289.8-289.8 mm before] | 1 | sal_body/hand_R 1 [307.8-307.8 mm before] |
| 44 | 25 | 26 | 19.6 (tabletable) | 517.3 | 23.3 | sal_jacket 7 sal_body 18 | sal_body/hand_R 24; sal_jacket/chest 1 [102.0-313.5 mm before] | 19 | sal_body/hand_R 18; sal_jacket/chest 1 [101.2-213.1 mm before] |
| 48 | 51 | 54 | 15.4 (tabletable) | 556.6 | 32.5 | sal_jacket 3 sal_body 48 | sal_body/hand_R 51 [166.5-260.4 mm before] | 28 | sal_body/hand_R 27; TABLE tablefelt 1 [114.2-289.6 mm before] |
| 52 | 80 | 60 | 22.1 (tabletable) | 563.1 | 24.2 | sal_jacket 2 sal_body 78 | sal_body/hand_R 71; TABLE tablerail 6; sal_jacket/forearm_R 3 [41.5-210.4 mm before] | 19 | sal_body/hand_R 16; sal_body/forearm_R 3 [49.6-194.2 mm before] |
| 56 | 99 | 78 | 21.1 (tablerail) | 572.8 | 22.1 | sal_jacket 4 sal_body 95 | sal_body/hand_R 82; TABLE tablerail 13; sal_jacket/forearm_R 4 [36.6-210.3 mm before] | 19 | sal_body/hand_R 15; sal_jacket/forearm_R 4 [7.0-196.2 mm before] |
| 60 | 91 | 50 | 14.2 (tablerail) | 571.7 | 15.5 | sal_jacket 2 sal_body 89 | sal_body/hand_R 89; sal_jacket/forearm_R 2 [45.7-210.2 mm before] | 11 | sal_body/hand_R 10; sal_jacket/forearm_R 1 [51.2-199.4 mm before] |
| 64 | 0 | 0 | - | - | - | - | - | 0 | - |
| 68 | 0 | 0 | - | - | - | - | - | 0 | - |

### film night 7

| age | inside | old count | deepest mm (from) | out mm | most under face above | by mesh | EYE first, inside points | EDGE n | EYE first, edge points |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | - | - | - | - | - | 0 | - |
| 4 | 66 | 48 | 22.7 (tablerail) | 563.1 | 36.6 | sal_jacket 66 | sal_body/ring_3_R 29; sal_body/little_2_R 15; sal_body/middle_3_R 8; TABLE tablerail 5; sal_body/little_3_R 3; sal_body/little_1_R 3; TABLE tablefelt 2; sal_body/hand_R 1 [6.0-405.4 mm before] | 6 | sal_body/middle_3_R 3; TABLE tablerail 1; sal_body/hand_R 1; sal_body/little_2_R 1 [38.0-414.0 mm before] |
| 8 | 124 | 102 | 22.6 (tabletable) | 563.4 | 39.2 | sal_jacket 124 | sal_body/ring_3_R 71; sal_body/middle_3_R 21; sal_body/ring_2_R 17; sal_jacket/forearm_R 6; TABLE tablefelt 6; sal_body/hand_R 1; sal_ring/ring_1_R 1; sal_body/middle_2_R 1 [15.8-429.3 mm before] | 23 | sal_body/ring_2_R 9; sal_body/middle_3_R 5; sal_body/middle_2_R 3; sal_body/little_2_R 2; sal_body/ring_3_R 2; sal_jacket/forearm_R 1; the point itself 1 [103.9-428.4 mm before] |
| 12 | 0 | 0 | - | - | - | - | - | 0 | - |
| 16 | 10 | 10 | 2.3 (tablefelt) | 454.9 | 2.3 | sal_jacket 10 | sal_body/middle_2_R 8; sal_body/hand_R 1; sal_jacket/forearm_R 1 [57.6-382.9 mm before] | 23 | sal_body/ring_2_R 10; sal_body/middle_2_R 8; sal_jacket/forearm_R 2; sal_body/ring_1_R 1; sal_body/middle_1_R 1; sal_ring/ring_1_R 1 [27.5-388.3 mm before] |
| 20 | 0 | 0 | - | - | - | - | - | 0 | - |
| 24 | 0 | 0 | - | - | - | - | - | 0 | - |
| 28 | 0 | 0 | - | - | - | - | - | 0 | - |
| 32 | 0 | 0 | - | - | - | - | - | 0 | - |
| 36 | 2 | 2 | 0.3 (tablefelt) | 425.7 | 0.3 | sal_jacket 2 | sal_body/hand_R 2 [308.3-313.9 mm before] | 29 | sal_body/hand_R 29 [273.8-319.5 mm before] |
| 40 | 9 | 0 | 3.8 (tablerail) | 534.9 | 3.8 | sal_jacket 9 | sal_body/hand_R 9 [323.4-336.8 mm before] | 19 | sal_body/hand_R 19 [298.0-334.8 mm before] |
| 44 | 210 | 203 | 25.7 (tabletable) | 491.4 | 48.4 | sal_buttons 26 sal_jacket 184 | sal_body/hand_R 123; sal_jacket/forearm_R 40; TABLE tablefelt 24; sal_jacket/chest 18; sal_shirt/forearm_R 5 [7.3-364.4 mm before] | 69 | sal_body/hand_R 52; sal_jacket/chest 9; TABLE tablefelt 3; sal_shirt/forearm_R 2; sal_jacket/forearm_R 2; the point itself 1 [1.6-372.3 mm before] |
| 48 | 163 | 168 | 23.3 (tabletable) | 571.9 | 43.2 | sal_buttons 99 sal_jacket 64 | sal_body/hand_R 141; TABLE tablefelt 11; TABLE tablerail 9; sal_jacket/spine_2 1; the point itself 1 [10.7-302.8 mm before] | 67 | sal_body/hand_R 58; TABLE tablefelt 4; TABLE tablerail 2; the point itself 2; sal_jacket/spine_2 1 [1.8-302.6 mm before] |
| 52 | 198 | 168 | 22.3 (tablerail) | 560.2 | 27.8 | sal_body 12 sal_buttons 127 sal_jacket 41 sal_shirt 18 | sal_body/hand_R 178; TABLE tablerail 13; sal_jacket/forearm_R 6; sal_body/little_1_R 1 [9.6-239.2 mm before] | 69 | sal_body/hand_R 55; TABLE tablerail 6; sal_body/little_1_R 4; the point itself 4 [58.1-256.0 mm before] |
| 56 | 235 | 181 | 23.4 (tablerail) | 572.9 | 24.3 | sal_body 9 sal_buttons 162 sal_jacket 39 sal_shirt 25 | sal_body/hand_R 202; TABLE tablerail 21; sal_body/little_1_R 6; sal_jacket/forearm_R 6 [6.3-227.5 mm before] | 48 | sal_body/hand_R 36; sal_body/little_1_R 5; sal_shirt/forearm_R 3; TABLE tablerail 2; the point itself 2 [55.7-237.0 mm before] |
| 60 | 207 | 116 | 16.6 (tablerail) | 570.2 | 18.1 | sal_buttons 162 sal_jacket 27 sal_shirt 18 | sal_body/hand_R 167; sal_body/little_1_R 32; TABLE tablerail 5; sal_jacket/forearm_R 3 [16.9-216.0 mm before] | 47 | sal_body/hand_R 35; sal_body/little_1_R 6; sal_jacket/forearm_R 3; the point itself 2; TABLE tablerail 1 [15.5-217.0 mm before] |
| 64 | 0 | 0 | - | - | 0.0 | none | none | 12 | sal_body/little_2_R 6; sal_body/little_1_R 6 [199.8-211.6 mm before] |
| 68 | 0 | 0 | - | - | - | - | - | 0 | - |

## 36. B6220 (4): ONE DRAW FROM THE SEAT, THE INSIDE POINTS PAINTED (written 6:53 AM MT Dec 11). One page, one tick, no pose changed, nothing named

Words and forecast pushed before the draw: 64895647 (kit/notes/sal2/WORDS.b6220-4-seat-draw.md).
MEASURED: `SEED=7 AGE=56 node draw.mjs /dev/shm/b6220/d film` on the join as it stands (6a6963ec + keysend.ts of 7ed25e2f in
the working tree alone, put back), one Chromium page, exit 0, 265.6 s; disk 1,627 MB before and after, low 1,621.
THE PRINT: kit/notes/sal2/prints/b6220/d/print.b6220-4.film.n7.age56.png (1280 x 1322: three crops of 424 x 318 at drawn size,
A as drawn, B paint under the depth test, C paint over all; under them the whole frame C). Numbers: draw.json, draw.log beside.

### 36.0 Misses first
None against the five lines of the forecast. One thing I had as UNKNOWN is read: the page's still keeps the paint's colour
(275 pixels of C read red over 180, blue over 180, green under 90; none in A).

### 36.1 The read
| what | read | forecast |
|---|---|---|
| the tick | 72572 = "take the keys" since 72516, age 56; keys_lost shown at 72515 | - |
| points inside, reckoned in the page | 235 (sal_buttons 162, sal_jacket 39, sal_shirt 25, sal_body 9): the unit read's 235, mesh for mesh | 225 to 245 |
| C, paint over all: pixels changed from A | 371 (275 by the colour rule), in a box of 42 x 17 px at x 554 to 595, y 562 to 578 of 1280 x 960; the points' own pixels span 37 x 13 | over 0, all in frame (0 off) |
| B, paint under the depth test: pixels changed from A | 4 (1 by the colour rule), at x 554 to 556, y 565 to 567 | 0 to 10 per cent of C's |
| the part drawn at each point's pixel | sal_body 208, tablerail 21, sal_jacket 6; the keys 0, another man 0, a thing of the table 0 | his own 70 per cent or more; table 5 to 25; keys or another 0 to 20 |
The part by pixel is the unit read's line by line (his hand 208, the rail 21, his arm 6). The eye of the page: (0, 1200, 900) mm,
field 70 degrees.

### 36.2 What this says and does not say
SAYS (MEASURED): at film night 7, age 56, from the seat, of 235 arm skin points inside the table's drawn bodies the frame shows
paint for 4 pixels when the paint is under the depth test; 208 of the points lie behind his own right hand in the picture, 21
behind the rail, 6 behind his sleeve. The place the points take in the frame is 42 x 17 px of 1280 x 960.
DOES NOT SAY: how the arm's going into the rail reads to an eye (I say no word of the look; the print is A, as drawn); any
other age or night (age 56 alone was drawn; the way in, where the table and not the hand is first on nights 3 and 12, was NOT
drawn); a headset's eye, which moves (the seat's eye here is the capture's fixed one); the rough tier.

## 37. B6236 (2): ONE MORE DRAW FROM THE SEAT, THE WAY IN (written 7:09 AM MT Dec 11). Two pages one after the other, one tick each, no pose changed, nothing named

Words and forecast pushed before the draw: 3eeb4321 (kit/notes/sal2/WORDS.b6236-2-way-in-draw.md).
MEASURED: `SEED=7 AGE=4 node draw.mjs /dev/shm/b6220/w.film film`, then (root at 1,614 MB, over 1,500) `SEED=12 AGE=12 node
draw.mjs /dev/shm/b6220/w.rough rough`, by the runner scratch/b6220/b6236.d.sh, on the join as it stands (6a6963ec + keysend.ts
of 7ed25e2f in the working tree alone, put back), one Chromium page at a time; exits 0 and 0; 275.4 s and 40.8 s; disk 1,614 MB
before and after, lows 1,608 (film) and 1,612 (rough). Pixels counted by kit/notes/sal2/prints/b6236/px.py.
THE PRINTS (each 1280 x 1322: three crops of 424 x 318 at drawn size, A as drawn for the lead's eye, B paint under the depth
test, C paint over all; under them the whole frame C): kit/notes/sal2/prints/b6236/w.film/print.b6236-2.film.n7.age04.png and
kit/notes/sal2/prints/b6236/w.rough/print.b6236-2.rough.n12.age12.png; draw.json and draw.log beside each.

### 37.0 Misses first
1. ROUGH, forecast line 6 ("table 4 to 6, anything else 0 to 2"): MISSED. At the six points' pixels the eye has the rail 1,
   "the game/table/every stack" 3, "the game/table/every roll" 2. The unit read of section 35 asked the table's three bodies
   alone, so it could not see the money standing on the felt before the point; I forecast from it as if nothing else stood
   there. Said at once by mail at 7:06 AM.
2. ROUGH, forecast line 7 ("C 10 to 54 px"): MISSED. C changes 76 px (45 by the colour rule). Six points that do not overlap
   paint about 12.7 px each; I had reckoned 9 px a point at the most.
3. The mail of 7:06 AM called the stacks and rolls "things standing on the table": their drawn names are all I read; whose
   file draws them is UNKNOWN to me (the names stand under "the game/table").
No other line of the eight missed.

### 37.1 The read
| what | film night 7 age 4 | forecast | rough night 12 age 12 | forecast |
|---|---|---|---|---|
| the tick | 72520, "take the keys" since 72516 | - | 64900, since 64888 | - |
| points inside, reckoned in the page | 66, all sal_jacket | 61 to 71 (held) | 6, all sal_jacket | 5 to 7 (held) |
| at the points' pixels the eye has | sal_body (his own hand) 58, the rail 4, every stack 4 | own 50 to 62, table 4 to 12, thing 0 to 8 (held) | the rail 1, every stack 3, every roll 2 | table 4 to 6, else 0 to 2 (MISSED) |
| C, paint over all: pixels changed from A | 405 (277 by the colour rule), box x 513 to 564, y 565 to 586 of 1280 x 960; 0 off the frame | 80 to 450, all in frame (held) | 76 (45), box x 533 to 571, y 572 to 583; 0 off | 10 to 54 (MISSED) |
| B, paint under the depth test: pixels changed from A | 0 (0) | 0 to 10 per cent of C (held) | 0 (0) | 0 to 15 per cent of C (held) |
| exit, lowest disk | 0, 1,608 MB | 0, over 1,560 (held) | 0, 1,612 MB | 0, over 1,560 (held) |

### 37.2 What the two draws say, and what they do not
MEASURED: on both ticks no painted point changes one pixel of the frame under the depth test (B = A, 0 of 1,228,800 pixels).
On film the eye has his own right hand at 58 of 66 points, the rail at 4 and a stack of money at 4. On rough night 12, the
night and age of my list where the table is first by the unit read (6 of 6), the eye has the rail at 1 point and money on the
felt at 5.
Against section 35: the unit read's "table first" asked the rail, slab and felt alone; the page's read asks every drawn thing.
So the two differ where a thing stands before the table.
NOT DRAWN: any other age of the way in (film age 8 has 124 points by the unit read, the most of any way-in age; I took age 4
by the words' rule "the most points with the table first", 7 of 66); nights 3 and 11; a moving headset eye; any other seat.
UNKNOWN: what a head moved from (0, 1200, 900) mm sees. The fault rests found and unmended by name (B6220 (2), B6236 (1)).

## 38. B6236 (3): WHAT SETS THE HAND'S WAY AT THE RAIL ON THE REACH FOR THE KEYS, BY FILE, AND TWO ROADS (written 7:09 AM MT Dec 11). Paper alone: files read by `git show 6a6963ec:<path>`, numbers from kept prints. No run, nothing built

Tables beside this paper: kit/notes/sal2/prints/b6236/wayin.md (wayin.py; ages 0 to 32 of the five runs, from the kept prints
/dev/shm/b6194/r/r.rule0.<tier>.seed<n>.txt and section 35's prints) and roadb.md (roadb.py; RECKONED turns and steps).

### 38.0 Misses and unknowns first
1. Whether the rig's rail guard (serve.ts 1348 to 1355) fired on the fault's ticks is UNKNOWN: I measured the drawn joints,
   not the rig's first answer before the guard.
2. Whose serve.ts is by name is UNKNOWN to me beyond "Sal's serve, not mine" (B6021, B6210 (6)); `git log` gives the one
   commit author for every file.
3. Both roads are RECKONED from prints of every fourth tick; neither is run. The ticks between are UNKNOWN.
4. Neither road touches ages 44 to 60 (the hand at the keys: 99 points rough, 235 film). Those lie with the hold's height
   over the keys (KEYS_HOLD_OVER_M, closed by B5544) and the levelled hand, not with the way at the rail.

### 38.1 By file, in the order of one whole step (all at 6a6963ec)
| # | what it sets | file and lines | whose | reads the rail? |
|---|---|---|---|---|
| 1 | the pose the arm starts from on each tick (the clip) | the body's clip and rig | the body's; not mine (B6166 (4)) | no |
| 2 | the HOLD'S place alone: a straight way from the rest hold to 8 mm over the keys, risen 40 mm at mid-way (KEYS_WAY_RISE_M), smoothed, touch at tick 28; the arm's weight smooth(age / 10); the lean; `underTable: false` | src/scenes/sal/built/keys.ts 38 to 49, 65 (keysHoldAt), 107 to 117 (keysPlanAt) | mine by file | no; sets no elbow |
| 3 | the ELBOW: `serveRig.applyArm` (2188) calls `solveTwoBone` (1302 to 1355, called at 2315); the elbow lies by the pole (0.45 to the side, 0.04 up, 0.85 back; 1338). The one rail guard (1348 to 1355) reads the elbow's JOINT alone: if it is within TABLE.radius + 20 mm (620 out) and under the rail's top + 16 mm (felt + 28), the pole is raised once by 0.22 x smoothstep((28 - y) / 30) and solved once more; no check after | src/scenes/sal/built/serve.ts | Sal's serve; not mine (B6021, B6210 (6)) | the joint's point only; not the forearm's line, not the sleeve |
| 4 | the hand levelled and the arm's two bones turned so the hold stands on its place (KEYS_ARM_ALONE_TURNS 2), the wrist guard between | keys.ts 187 (keysHandOver), called from man.ts 2360 to 2388 | mine by file (keys.ts); man.ts is the built man's | no |
| 5 | `liftBlendClearance(side)`: lifts the whole arm about the shoulder if the hold, the hand, finger bones 2 and 3 or the tips are under the felt or rail's top + 2 mm | src/scenes/sal/built/man.ts 571 to 633 | the built man's file | the hand's points only; no elbow, no forearm, no sleeve |
| 6 | the rail, slab and felt as drawn (rail's top 752 at 599 to 600 out; felt 740) | public/models/table/table.<tier>.glb, layout.ts | the table's; not mine | - |

So nothing in any file reads the forearm's line or the sleeve's skin against the rail. The hand's points are kept over the
rail by (5); the elbow's joint is asked once by (3); between them nothing is asked.

### 38.2 What the prints say of the way in (MEASURED, wayin.md; mm out from the table's middle / over the felt)
| run, age | elbow's joint | wrist | forearm's line over the rail's top (752) | turn: clip / rig / drawn (deg) | skin's lowest over rail's top | inside points (section 35) |
|---|---|---|---|---|---|---|
| rough 3, 12 | 592 / 9.4 (2.6 UNDER the rail's top) | 408 / 172.1 | 63.0 at 517 out; at 600 the joint is inside | -6.6 / 25.4 / 24.5 | -40.5 | 4 |
| rough 7 and film 7, 4 | 639 / 10.0 (outside 620: the guard's test is false) | 414 / 115.8 | 16.4 at 600 out | -67.1 / 12.5 / 9.9 | -26.5 (film -43.6) | 4 (film 66) |
| rough 7 and film 7, 8 | 577 / 18.5 (inside 620 and under 28: the test is true on the drawn joint) | 382 / 142.3 | 43.3 at 517 out | -51.3 / 46.1 / 42.7 | -34.1 (film -39.4) | 6 (film 124) |
| rough 12, 12 | 567 / 14.9 | 403 / 196.1 | 58.0 at 517 out | -7.6 / 22.7 / 21.9 | -33.5 | 6 |
| rough 11, 4 and 8 (no fault) | 690 / 142.7, 538 / 156.4 | 446 / 155.3, 305 / 163.3 | 135.3, 145.0 | -82.3 / -71.2 / -70.9, -77.9 / -83.7 / -83.2 | 89.3, 84.5 | 0 |

READ: on the three nights with points on the way in, the elbow's JOINT stands at or by the rail's ring (567 to 639 out; the ring is 517 to 620) at 9.4 to 18.5
mm over the felt, that is from 2.6 mm under to 6.5 over the rail's top, while the wrist is 116 to 196 mm over the felt. The
sleeve's half thickness is 48.3 to 58.1 mm (section 33), so the skin about the elbow goes 26.5 to 43.6 mm under the rail's
top. On night 11 the joint crosses at 143 to 156 over the felt and no point is inside.
The drawn turn follows the rig's answer (3), not the clip (1), from age 4 on (drawn within 3.4 degrees of the rig on every
row above). So the elbow's place on the way in is set in serve.ts by the pole; keys.ts sets where the hold goes and nothing
of the elbow.
NOT A ROAD (RECKONED): a higher way of the hold (KEYS_WAY_RISE_M). On nights 3 and 12 the wrist is already 172 and 196 mm
over the felt at the fault's tick and the joint is at 9.4 and 14.9.
RECKONED: one raise of the pole by 0.22 against 0.85 back turns the elbow about 13 degrees; the turn needed is 14 to 39 (38.4).

### 38.3 ROAD A: the rig's rail guard made to hold (serve.ts 1348 to 1355; NOT MINE, no line changed, no change ordered: B6210 (6))
In words: the guard reads the forearm's line through the ring (not the joint's point alone) and raises the pole until the line
stands a set height over the rail's top, with a check after.
Rows it would touch: every action that goes through `solveTwoBone` with `underTable` false, so the serve, the take-off and
the keys (B6135 (4) in kind: every action of his read, not the take alone); row (h); the wrist's limit rows; the rows of the
serve's and the take-off's own tests (their names and counts: UNKNOWN to me, not read for this paper).
FORECAST (RECKONED, not run): way-in points inside 0 at ages 4 to 16 on all five runs if the line is held 60 mm over the
rail's top; row (h) stays NOT MET on the way in (as Road B's numbers, the same turn by another hand); ticks of the serve and
the take-off that change: UNKNOWN, more than 0.

### 38.4 ROAD B: a turn of the elbow about the shoulder-to-wrist line in the keys' part, after keysHandOver (keys.ts and its call in man.ts 2360 to 2388; keys.ts mine by file, man.ts the built man's)
In words: after (4), while the forearm's line through the ring is lower than the aim, the upper arm and forearm turn together
about the line from shoulder to wrist until it is not; the wrist and the hold stay where they stand; the hand is turned back
so it stands to the room as before. This is the "other form" of section 32 used on the way in. The keys' part alone.
RECKONED (roadb.md), the turn needed and the elbow's move at the fault's ticks:
| run, age | aim 45 mm over the rail's top: turn / elbow moved | aim 60: turn / elbow moved |
|---|---|---|
| rough 3, 12 | 23 deg / 85.7 mm | 28 / 104.0 |
| rough 7 and film 7, 4 | 30 / 94.2 | 39 / 121.5 |
| rough 7 and film 7, 8 | 14 / 53.1 | 19 / 71.8 |
| rough 12, 12 | 22 / 83.4 | 27 / 102.0 |
| other ages 16 to 32 | 2 to 5 deg at 3 ages (rough; film 7 as rough 7) | 1 to 11 deg at 12 ages (rough; film 7 as rough 7) |
The elbow's whole steps over 60 mm on the way in (ages 4 to 28; nights 3, 7, 11, 12, film 7): today 6, 4, 3, 6, 4; aim 45:
6, 3, 3, 6, 3; aim 60: 6, 2, 3, 6, 2. The largest step grows: night 3 179 to 239 (aim 45) or 252 (aim 60); night 7 219 to
268 or 279; night 12 202 to 261 or 274.
Rows it would touch: row (h) (stays NOT MET on the way in either way; 46 over 60 as it rests); the wrist's limit (the E bars
of 30.4); the knuckles' line E5; the hold on its place (rows (g), (j)); the grab mark (stays, B6013). No row of
body-wholestep or bodymask is changed by me in either road.
FORECAST (RECKONED, not run): at aim 60 the way-in points inside go to 0 at ages 4 to 16 on all five runs, by a margin of 2
to 12 mm against the sleeve's half thickness; at aim 45 some stay (the skin 3 to 13 mm under the rail's top where the sleeve
is thickest). The wrist: UNKNOWN; my forecast is at least one age outside the wrist's limit at aim 60 (the other form went
outside it at age 72, section 32). Ages 44 to 60 unchanged (99 rough, 235 film).

### 38.5 The two roads side by side
| | Road A (serve.ts) | Road B (keys.ts, man.ts' keys' part) |
|---|---|---|
| whose file | Sal's serve; not mine | keys.ts mine by file; man.ts the built man's |
| actions touched | serve, take-off, keys | the keys alone |
| mends at the cause (the pole's answer) | yes | no: turns the arm after the rig has answered |
| way-in points, forecast | 0 at 60 mm | 0 at aim 60; some at aim 45 |
| row (h) on the way in | NOT MET stays | NOT MET stays; largest step grows by 49 to 73 mm |
| unknown | every other action's rows | the wrist's limit |
Neither is built. Whose the mend is, the lead rules (B6236 (3)).

## 39. B6245 (2), (3), (5): TWO PLAIN FILM STILLS OF THE WAY IN, THE SLEEVE'S PIXELS THE RAIL HIDES, AND TWO FILES' OWNERS BY GIT LOG (written 7:36 AM MT Dec 11). One page, one tick, no pose changed, nothing built, nothing named

Words and forecast pushed before the draw: 1b138cb4 (kit/notes/sal2/WORDS.b6245-2-plain-stills.md).
MEASURED: `SEED=7 AGE=8 node draw2.mjs /dev/shm/b6220/p.film film` by the runner scratch/b6220/b6245.d.sh, on the join as it
stands (6a6963ec + keysend.ts of 7ed25e2f in the working tree alone, put back); one Chromium page; exit 0; 330.6 s; disk 1,611
MB before and after, low 1,604. Tick 72524, "take the keys" since 72516.
THE STILLS, as the game draws, no paint (kit/notes/sal2/prints/b6245/p.film/):
- E1.png: the seat's eye (0, 1200, 900 mm; fov 70). cut1.x2.png: 320 x 240 px at x 423, y 440, about the elbow joint's pixel
  (583, 560), every pixel doubled. Both on one sheet: print.b6245-2.film.n7.age08.still1.png.
- E2.png: the free camera at 0, 1350, 700 mm (200 mm toward Sal, 150 up), the same direction of look and fov. cut2.x2.png:
  at x 416, y 543, about the elbow's pixel (576, 663). Sheet: print.b6245-2.film.n7.age08.still2.png.
- For the count's proof, not stills: C1.png, C2.png (the sleeve painted flat over all), draw2.json, draw.log; print2.py.

### 39.0 Misses first
1. Still 2, R (the rail first on the sleeve's pixels): 0. Forecast 100 to 900. MISSED.
2. Still 2, Ri: 0. Forecast 50 to 700, and "more than still 1" (14). MISSED twice.
3. Hd (his own skin, sal_body, first): 3,563 and 4,183. Forecast 300 to 2,500 and 100 to 2,000. MISSED twice.
4. MY TOOL'S MISS: the sleeve's copy laid 0.5 mm nearer the eye is first on only 338 and 577 px; the jacket's own mesh
   (sal_jacket) is first on 3,122 and 5,100. So V (the sleeve seen) is not split from "another part of the jacket first".
   Cause UNKNOWN (not looked for). The rail's, felt's and skin's counts are of other meshes and do not hang on it.
5. Said before the draw as my default: age 8 (the most points of the way in), not age 56 (235, drawn at 13c62987).
Mailed at once at 7:35 AM.

### 39.1 The counts
| what | still 1, the seat | forecast | still 2, 200 toward and 150 up | forecast |
|---|---|---|---|---|
| M, the sleeve's pixels painted alone over all (2,994 triangles: jacket 2,556, shirt 288, buttons 150) | 7,222 | 5,000 to 14,000 (held) | 10,120 | 6,000 to 17,000 (held) |
| C still against the plain still, pixels changed (by the colour rule) | 7,380 (7,203) | - | 10,322 (10,113) | - |
| R, the rail first | 0 | 0 to 400 (held) | 0 | 100 to 900 (MISSED) |
| T, slab or felt first | 14 (felt; box x 587 to 592, y 579 to 582) | 0 to 150 (held) | 0 | 0 to 300 (held) |
| Hd, his own skin first (sal_body); his ring beside | 3,563; ring 172 | 300 to 2,500 (MISSED) | 4,183; ring 106 | 100 to 2,000 (MISSED) |
| sal_jacket or the sleeve's copy first (not split, 39.0 (4)) | 3,122 + 338 | - | 5,100 + 577 | - |
| other of his (shirt, waistcoat) first | 9 + 4 | - | 88 + 66 | - |
| the sleeve's triangles in the table's body (253 of 2,994, by the middle point): pixels | 592 | - | 1,012 | - |
| of those: skin first / ring / sleeve's copy / felt / rail | 518 / 3 / 57 / 14 / 0 | - | 933 / 79 / 0 / 0 / 0 | - |
| Ri, in the table's body and a table body first | 14 | 0 to 150 (held) | 0 | 50 to 700 (MISSED) |
| points inside by the page (section 35's test) | 124, all sal_jacket | 119 to 129 (held) | the same pose | - |

### 39.2 What the counts say, and what they do not
MEASURED: in neither still is the rail the first thing on any pixel the sleeve covers. The felt is first on 14 px of the
seat's still and on none of the other. On the pixels of the sleeve's triangles that lie in the table's body, his own right
hand (and its ring) is first on 521 of 592 from the seat and on 1,012 of 1,012 from the eye moved 200 toward and 150 up.
NOT SAID: how either still looks; that is the lead's (B6245 (4)).
NOT DRAWN: any other eye (to a side, lower, or nearer than 200 mm), any other age or night, the rough tier at this age.
UNKNOWN: an eye from which the hand does not stand before the elbow at this tick; what a headset's two eyes see.

### 39.3 B6245 (5): whose two files are, by git log (MEASURED at 6a6963ec)
| file | what git log says | what it does not say |
|---|---|---|
| src/scenes/sal/built/serve.ts | `git log 6a6963ec -- <file>`: 17 commits, every one authored Brandon Church (the one author of every commit by the rules); added by f53e69ba, Dec 05, "Sal: WIP serve (taking_payment, reaching_under, sliding) + 5 B368 tests"; last 2b803ae4, Dec 08, "Sal: he leans up to 27 degrees to reach the thing at a take-off's touch (B3765 (i), B3795 (1))". Subjects: "Sal" 5, "Sal's take-off" 4, "Sal's serve" 3, "sal serve" 2, "sal" 2, "sal(serve)" 1. So by subject it is Sal's scene's file, the serve's and the take-off's | which builder's hand wrote which commit: UNKNOWN from git (one author). STATED by rulings: not mine to change (B6021, B6210 (6)) |
| src/scenes/table/draw.ts, line 1439: `kindShape = (kindName) => "every " + kindName`, "the one shape that draws every thing of a kind"; the root "the game" is named at src/capture/gamescene.ts 55 | `git grep` finds the drawn names "every stack" and "every roll" made here alone; `git log 6a6963ec -- src/scenes/table/draw.ts`: 83 commits; added by 7a928df2, Dec 02, "Table unit: money, what the hands and the game ask of the table, setting the table, the system"; subjects begin "Table" or "table" on 49 of 83. So the stacks and rolls are drawn by the table's file, under src/scenes/table/ | which builder by name: UNKNOWN from git. STATED: I touch no table file (B6013/B6017) |

## 40. B6245 (5): THE ROLL'S READ, TAKEN UP: the hand against his own money on the way home, today and with W1-A (written 7:45 AM MT Dec 11). Scratch; no row written or turned, nothing named, no trial opened

Words and forecast pushed before the first run: 838a3ee2 (kit/notes/sal2/WORDS.b6245-5-roll-way-home-read.md).
MEASURED: twelve runs of `PL_W=<0|1> PL_SEED=<n> PL_TIER=<tier> npx vitest run tests/zz.b6194.w.test.ts --project unit` by the
runner scratch/b6194/b6194.w.sh, one process at a time, 7:39:01 to 7:43:21 AM, on the join as it stands (6a6963ec + keysend.ts
of 7ed25e2f) with one hook laid in man.ts in the working tree alone (man.hooks.w.py), all put back; twelve exits 0, 1 test
passed each; disk 1,599 MB before, 1,600 after, low 1,585 on every run. Prints: kit/notes/sal2/prints/b6245/w/w.w<0|1>.<tier>.seed<n>.txt;
table rollsum.md (rollsum.py).
w 0 = today. w 1 = W1-A of section 6.3: after the let go (ages 57 to 83) the hold's flat share of its way home begins two
whole steps later; its height by age is today's; the lean summed again on the new place. In the test's own function alone.

### 40.0 Misses first
1. Line 10 ("the hand's points inside another man's money: 0"): MISSED, and by my own slip: section 6.1 has them since Dec 10
   and I forecast as if it did not. Read again, the same numbers: night 12 stack.Vince.7 62 point-ticks (ages 24 to 32, deepest
   2.9 mm) and stack.You.19 12 (24 to 26); night 3 stack.Donnie.3 26 (24 to 25, 3.0); night 7 stack.Sal.20 40 and stack.You.3 4
   (24 to 27, 2.1 and 1.0). Film 12: 114 and 27. They are the pot at the touch, not the way home; w 1 does not change them.
2. Line 6 (film, w 1: "after 56 still inside to an age of 58 to 66"): MISSED. After age 56 no point is inside on film 11 or 12.
   I had the hand standing in the roll from age 48 to 67; it is inside at ages 48 to 51 and again at 64 to 67 (8 ticks), not
   between.
3. Line 4 (bone-ticks under the top of his own money, w 0, more than 0 on rough 11 and 12): MISSED on night 12 (0; night 11: 4).
4. Line 11 (time): MISSED. Film runs took 17 to 23 s (forecast 60 to 240), rough 15 to 31 s (forecast 25 to 70).
5. Line 3 held only by the letter: night 7's own stack.You.5 (4 point-ticks, ages 4 to 7, 0.3 mm) is on the way in; on the
   way home nights 3 and 7 have no point in his own money in either form.
Lines 1, 2, 5, 7, 8, 9 held.

### 40.1 The read
| run | form | his own money: point-ticks, ages, deepest | bone-ticks under its top | hold's largest whole step 56 to 84 | elbow's whole steps over 60, 56 to 84 (largest) | least room to his own money at the printed ages 60 to 72 |
|---|---|---|---|---|---|---|
| rough 11 | w 0 | roll.Sal.0 16, ages 64 to 67, 7.6 mm | 4 | 52.6 | 3 (121.8) | inside 7.6 at 64 |
| rough 11 | w 1 | none | 0 | 50.2 | 3 (130.9) | 7.8 mm at 60 |
| rough 12 | w 0 | roll.Sal.0 8, ages 64 to 67, 6.2 | 0 | 60.3 | 4 (216.4) | inside 6.2 at 64 |
| rough 12 | w 1 | none | 0 | 55.7 | 3 (213.1) | 9.4 at 60 |
| film 11 | w 0 | roll.Sal.0 72, ages 48 to 51 and 64 to 67, 10.7 | 4 | 52.6 | 3 (121.8) | inside 10.7 at 64 |
| film 11 | w 1 | roll.Sal.0 12, ages 48 to 51, 3.1 | 0 | 50.2 | 3 (130.9) | 7.1 at 60 |
| film 12 | w 0 | roll.Sal.0 56, ages 48 to 51 and 64 to 67, 6.6 | 0 | 60.3 | 4 (216.4) | inside 6.6 at 64 |
| film 12 | w 1 | roll.Sal.0 12, ages 48 to 51, 5.5 | 0 | 55.7 | 3 (213.1) | 7.8 at 60 |
| rough 3 | w 0 / w 1 | none / none (way home) | 0 / 0 | 51.8 / 49.9 | 3 (113.5) / 3 (125.5) | 21.6 at 68 / 33.9 at 72 |
| rough 7 | w 0 / w 1 | stack.You.5 4, ages 4 to 7, 0.3 (way in), both forms | 0 / 0 | 50.9 / 49.7 | 3 (104.9) / 3 (120.2) | 22.8 at 68 / 36.2 at 72 |
The steps are read from H and E at every fourth age. Ages 0 to 56 are the same in both forms on all six runs (H, E and the
money at every fourth age, to the print's last figure). The arm's skin under the felt at age 60: 51, 50, 110, 106, 51, 53
today; 49, 48, 104, 100, 49, 51 under w 1; none from age 64 on in either form.

### 40.2 What it says, and what it does not
MEASURED, on scratch: with the flat share of the way home begun two whole steps later, no drawn point of his hand is inside
his own money after the let go on nights 11 and 12, rough and film (today 16 and 8 point-ticks rough, 60 and 44 film, at ages
64 to 67), and no bone is under its top. The hold's largest whole step falls on every run (night 12: 60.3 today, over the 60
mm rule's figure, to 55.7). The elbow's steps over 60 are 3 on every run (today 3, 4, 3, 4, 3, 3); its largest step grows on
nights 3, 7 and 11 by 9.1 to 15.3 mm and falls 3.3 on night 12. Row (h) stays NOT MET either way.
NOT TOUCHED by w 1: the film's points inside the roll on the carry (ages 48 to 51: 12 point-ticks on film 11 and 12, 3.1 and
5.5 mm), as section 6.3 said; the other men's piles at the touch (6.1); night 7's own stack on the way in.
UNKNOWN: row (i) under w 1; rows (f), (g), (j) as the tests would read them (this read prints, it runs no row); the ticks'
sound and the keys' drop; other nights. NOT BUILT: W1-A in keys.ts, on any branch. No trial opened (B6194, B6211).

## 41. B6262 (3), (4): W1-A AS A SCRATCH TRIAL IN keys.ts ALONE: the rows by their own tests, today beside the trial (written Dec 11, 2026)

Nothing named, offered or laid; nothing to the joiner or the clerk; no bar moved or reworded. Row (h) is NOT MET by name whatever
this prints. The other men's money at the touch and the film's points on the carry are listed, not mended. The arm's skin under
the felt's top stays found and unmended by name.

### 41.1 What stands where
- Words and forecast first: debd1394 (kit/notes/sal2/WORDS.b6262-3-way-home-trial.md), pushed 7:58 AM MT, before any run.
- MEASURED (`git log --format='%h %s' 6a6963ec -- src/scenes/sal/built/keys.ts`): keys.ts is mine by git log (added 6d94b5d7; then
  8c675a58, d04e2bfe, 65ae1d7d, f1974b82, a484f8f5, each a sal2 commit by its subject).
- DEFAULT TAKEN: my branch of record (agent/sal2-wrist-trial, ff16c96a) holds no keys.ts and none of rows (f) to (j) (MEASURED:
  `git ls-tree ff16c96a src/scenes/sal/built/`), so the trial stands on 6a6963ec, where they stand, as the grip trial did.
- Trial commit aa4aa584d973faf96d8478899c2ad6abeda3b64c, branch agent/sal2-way-home-trial (its own, read back SAME). One file:
  src/scenes/sal/built/keys.ts, 11 lines added, 1 taken out, in `keysPlanAt` alone. `keysHoldAt` and every constant of today stand.
- MEASURED: `npx tsc --noEmit` on aa4aa584 with keysend.ts of 7ed25e2f laid: exit 0 (7:59 AM MT).
- Runner and scratch prints: 6017d295 (scratch/b6262/) on agent/sal2-scratch-b6135-print. The rows' own tests were read from a copy
  of tests/scene.sal.keys-part.test.ts of 6a6963ec in the working tree alone, its two lists of nights set to 3, 7, 11, 12 and no
  other line changed (rows (h), (i) stand on nights 3 and 7 alone), by
  `npx vitest run tests/zz.b6262.rows.test.ts --project unit -t "<tier>: night.first, seed <n>: \((f|j|h|i)\)"`.

### 41.2 MEASURED, twelve runs, one at a time, 7:58 to 8:13 AM MT; disk 1,599 MB before, low 1,585, 1,599 after; tree status 0 after each
Every run's rows process exit 1 (row (h) is red on every run in both forms). The scratch sums' process exit 0 on every run.
| run | form | (f) bone-ticks | (g) own money point-ticks (ages; deepest mm) | (j) every pile point-ticks (ages; deepest mm) | (f)+(g) | (j) | (h) by the row: ticks read; largest step mm (age); ticks over 60 | (h) | (i) by the row | (i) | scratch sums, ages 1 to 96: ticks over 60; largest step after 56 mm (age) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| rough 11 | today | 4 | 16 (ages 64 to 67 (4 ticks); 7.6) | 16 (ages 64 to 67 (4 ticks); 7.6) | RED | RED | 41; 466.1 (12); 4: 4, 8, 12, 40 | RED | no tick | green | 9; 121.8 (84) |
| rough 11 | trial | 0 | 0 (no age; 0.0) | 0 (no age; 0.0) | green | green | 41; 466.1 (12); 4: 4, 8, 12, 40 | RED | no tick | green | 9; 130.9 (80) |
| rough 12 | today | 0 | 8 (ages 64 to 67 (4 ticks); 6.2) | 82 (ages 24 to 67 (9 ticks); 6.2) | RED | RED | 85; 216.4 (84); 14: 4, 8, 12, 16, 20, 24, 36, 40, 44, 48, 72, 76, 80, 84 | RED | no tick | green | 14; 216.4 (84) |
| rough 12 | trial | 0 | 0 (no age; 0.0) | 74 (ages 24 to 32 (5 ticks); 2.9) | green | RED | 85; 213.1 (84); 13: 4, 8, 12, 16, 20, 24, 36, 40, 44, 48, 76, 80, 84 | RED | no tick | green | 13; 213.1 (84) |
| rough 3 | today | 0 | 0 (no age; 0.0) | 26 (ages 24 to 25 (2 ticks); 3.0) | green | RED | 85; 178.7 (12); 13: 4, 8, 12, 16, 20, 24, 36, 40, 44, 48, 76, 80, 84 | RED | no tick | green | 13; 113.5 (84) |
| rough 3 | trial | 0 | 0 (no age; 0.0) | 26 (ages 24 to 25 (2 ticks); 3.0) | green | RED | 85; 178.7 (12); 13: 4, 8, 12, 16, 20, 24, 36, 40, 44, 48, 76, 80, 84 | RED | no tick | green | 13; 125.5 (80) |
| rough 7 | today | 0 | 4 (ages 4 to 7 (4 ticks); 0.3) | 48 (ages 4 to 27 (8 ticks); 2.1) | RED | RED | 85; 218.5 (4); 10: 4, 8, 12, 16, 40, 44, 48, 76, 80, 84 | RED | no tick | green | 10; 104.9 (84) |
| rough 7 | trial | 0 | 4 (ages 4 to 7 (4 ticks); 0.3) | 48 (ages 4 to 27 (8 ticks); 2.1) | RED | RED | 85; 218.5 (4); 10: 4, 8, 12, 16, 40, 44, 48, 76, 80, 84 | RED | no tick | green | 10; 120.2 (80) |
| film 11 | today | 4 | 72 (ages 48 to 67 (8 ticks); 10.7) | 72 (ages 48 to 67 (8 ticks); 10.7) | RED | RED | 41; 466.1 (12); 4: 4, 8, 12, 40 | RED | no tick | green | 9; 121.8 (84) |
| film 11 | trial | 0 | 12 (ages 48 to 51 (4 ticks); 3.1) | 12 (ages 48 to 51 (4 ticks); 3.1) | RED | RED | 41; 466.1 (12); 4: 4, 8, 12, 40 | RED | no tick | green | 9; 130.9 (80) |
| film 12 | today | 0 | 56 (ages 48 to 67 (8 ticks); 6.6) | 197 (ages 24 to 67 (13 ticks); 6.6) | RED | RED | 85; 216.4 (84); 14: 4, 8, 12, 16, 20, 24, 36, 40, 44, 48, 72, 76, 80, 84 | RED | no tick | green | 14; 216.4 (84) |
| film 12 | trial | 0 | 12 (ages 48 to 51 (4 ticks); 5.5) | 153 (ages 24 to 51 (9 ticks); 5.5) | RED | RED | 85; 213.1 (84); 13: 4, 8, 12, 16, 20, 24, 36, 40, 44, 48, 76, 80, 84 | RED | no tick | green | 13; 213.1 (84) |

By the pieces (the rows' own print, no bar): rough 11 today roll.Sal.0 16; trial none. Rough 12 today stack.You.19 (Vince's) 12,
stack.Vince.7 62, roll.Sal.0 8; trial the first two alone, 74. Rough 3 both forms stack.Donnie.3 26. Rough 7 both forms
stack.You.5 (Sal's) 4 on ages 4 to 7, stack.You.3 (Donnie's) 4, stack.Sal.20 (Donnie's) 40. Film 11 today roll.Sal.0 72 (ages 48
to 67); trial 12 (ages 48 to 51). Film 12 today stack.You.19 27, stack.Vince.7 114, roll.Sal.0 56; trial 27, 114, 12.

What turned, by the tests' own marks:
- (f)+(g): rough 11 and rough 12 RED today, green on the trial. Rough 3 green in both. Rough 7 RED in both (4 points, the way in,
  0.3 mm). Film 11 and film 12 RED in both: 72 to 12 and 56 to 12 (the carry, ages 48 to 51, 3.1 and 5.5 mm).
- (j): rough 11 RED today, green on the trial. The other five RED in both forms.
- (h): RED on all twelve. NOT MET by name. On no run does the row's largest step change but night 12 (216.4 to 213.1, age 84).
- (i): green on all twelve; no tick under the felt inside the table's edge.
- No row turned from green to red.
- The elbow's largest step after age 56 (scratch sums, by tick): night 11 121.8 to 130.9 (+9.1); night 12 216.4 to 213.1 (-3.3);
  night 3 113.5 to 125.5 (+12.0); night 7 104.9 to 120.2 (+15.3). As B6262 (2) says and no further. Its ticks over 60 after age 56:
  3 on every trial run; today 3, 4, 3, 3 (nights 11, 12, 3, 7).

### 41.3 Misses against the forecast of debd1394
1. Row (h) on night 11, both forms, rough and film: I forecast 9 ticks over 60; the row prints 4 (ages 4, 8, 12, 40) and "41 ticks
   read". MEASURED: on night 11 the world names "take the keys" 39824 to 39852, 28 ticks, and rows (h) and (i) read to the world's
   last tick + 12, so on that night they read ages 0 to 40 and NOT the way home. Rows (f), (g), (j) read 85 ticks by the written
   length (B6042 (6)). So on night 11 rows (h), (i) cannot see this trial at all; on nights 12, 3, 7 they read 85 ticks.
2. The four rough nights' ticks over 60 by the row: I forecast 46 and 45; the row prints 41 and 40 (the same cause). By the scratch
   sums on ages 1 to 96 they are 46 and 45.
3. Rough 7, the row's largest step: forecast 218.6, printed 218.5.
4. My own slip: the scratch sums' first form stopped at the world's last tick + 12 too, so three runs (rough 11 both forms, rough 12
   today) printed nothing after age 40 or 84; mended in the scratch file at 8:01 AM and those three read again at 8:13 AM (sums alone).
5. Run times: rough 3 took 104 and 106 s; my forecast summed to 106 at the most.

### 41.4 MEASURED: the scan for unread nights (engine alone, 6a6963ec + keysend.ts laid), 8:14:07 to 8:19:00 AM MT, exit 0, low 1,587
`npx vitest run tests/zz.b6262.n.test.ts --project unit`: seeds 13 to 28 read; keys_lost with "take the keys" begun within 40 ticks
on 13, 21, 26, 28 (keys_lost at ticks 50592, 37095, 23971, 33092). Seeds 14, 16, 27 show keys_lost (27940, 127781, 27738) and no
"take the keys" within the 40 ticks my scan reads after it: whether he takes them later on those nights is UNKNOWN. Seeds 15, 17 to
20, 22 to 25 end with no keys_lost. MISS: I forecast under 3 minutes; it took 4 minutes 53 s.

### 41.5 MEASURED: four nights not read before (13, 21, 26, 28), rough, both forms, eight runs, 8:19 to 8:25 AM MT; disk 1,599 before, low 1,585, 1,599 after; tree status 0 after each
The rows' own code with its two lists of nights set to 13, 21, 26, 28. Every rows process exit 1; every sums process exit 0.
| run | form | (f) bone-ticks | (g) own money point-ticks (ages; deepest mm) | (j) every pile point-ticks (ages; deepest mm) | (f)+(g) | (j) | (h) by the row: ticks read; largest step mm (age); ticks over 60 | (h) | (i) by the row | (i) | scratch sums, ages 1 to 96: ticks over 60; largest step after 56 mm (age) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| rough 13 | today | 0 | 0 (no age; 0.0) | 70 (ages 20 to 27 (8 ticks); 2.0) | green | RED | 85; 210.1 (16); 8: 8, 12, 16, 20, 24, 40, 44, 48 | RED | no tick | green | 8; 53.9 (76) |
| rough 13 | trial | 0 | 0 (no age; 0.0) | 70 (ages 20 to 27 (8 ticks); 2.0) | green | RED | 85; 210.1 (16); 10: 8, 12, 16, 20, 24, 40, 44, 48, 76, 80 | RED | no tick | green | 10; 81.7 (80) |
| rough 21 | today | 0 | 0 (no age; 0.0) | 48 (ages 24 to 27 (4 ticks); 2.6) | green | RED | 85; 211.7 (16); 11: 12, 16, 20, 24, 36, 40, 44, 48, 76, 80, 84 | RED | 24 ticks (ages 12, 13, 14, 15, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39), the lowest 42.6 mm under at age 24 | RED | 11; 78.2 (84) |
| rough 21 | trial | 0 | 0 (no age; 0.0) | 48 (ages 24 to 27 (4 ticks); 2.6) | green | RED | 85; 211.7 (16); 11: 12, 16, 20, 24, 36, 40, 44, 48, 76, 80, 84 | RED | 24 ticks (ages 12, 13, 14, 15, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39), the lowest 42.6 mm under at age 24 | RED | 11; 102.3 (80) |
| rough 26 | today | 4 | 16 (ages 64 to 67 (4 ticks); 9.4) | 82 (ages 24 to 67 (9 ticks); 9.4) | RED | RED | 85; 154.6 (16); 12: 4, 8, 12, 16, 20, 24, 40, 44, 48, 76, 80, 84 | RED | 4 ticks (ages 12, 13, 14, 15), the lowest 12.5 mm under at age 12 | RED | 12; 91.2 (84) |
| rough 26 | trial | 0 | 0 (no age; 0.0) | 66 (ages 24 to 32 (5 ticks); 2.6) | green | RED | 85; 154.6 (16); 12: 4, 8, 12, 16, 20, 24, 40, 44, 48, 76, 80, 84 | RED | 4 ticks (ages 12, 13, 14, 15), the lowest 12.5 mm under at age 12 | RED | 12; 108.6 (80) |
| rough 28 | today | 0 | 0 (no age; 0.0) | 92 (ages 24 to 31 (8 ticks); 2.6) | green | RED | 85; 177.3 (12); 13: 4, 8, 12, 16, 20, 24, 36, 40, 44, 48, 76, 80, 84 | RED | 4 ticks (ages 12, 13, 14, 15), the lowest 4.0 mm under at age 12 | RED | 13; 84.3 (84) |
| rough 28 | trial | 0 | 0 (no age; 0.0) | 92 (ages 24 to 31 (8 ticks); 2.6) | green | RED | 85; 177.3 (12); 13: 4, 8, 12, 16, 20, 24, 36, 40, 44, 48, 76, 80, 84 | RED | 4 ticks (ages 12, 13, 14, 15), the lowest 4.0 mm under at age 12 | RED | 13; 107.0 (80) |

By the pieces: night 13 both forms stack.Donnie.42 12, stack.Donnie.41 52, stack.You.18 6 (all Vince's, ages 20 to 27). Night 21 both
forms stack.You.1 (Vince's) 48. Night 26 today stack.Vince.9 12, stack.You.15 54 (Donnie's), roll.Sal.0 16; trial the first two
alone. Night 28 both forms stack.You.17 (Donnie's) 92.

MISSES against the forecast of debd1394, first:
1. Row (i) is RED on nights 21, 26 and 28 in BOTH forms with the same numbers (I forecast 0 on all four): the joint of his right
   elbow under the felt inside the table's edge on 24 ticks (ages 12 to 15, 20 to 39; lowest 42.6 mm under, age 24), on 4 ticks
   (ages 12 to 15; 12.5 mm under) and on 4 ticks (ages 12 to 15; 4.0 mm under). All on the reach and the carry, ages under 56,
   where the two forms are one sum: today's join has it; the trial neither makes nor mends it. Mailed at once, 8:24 AM. Row (i)
   stands on nights 3 and 7 alone, where it is green. A found fault by name, unmended.
2. The elbow's largest step after age 56 grows on all four (I forecast three up, one down, none past 15.3 mm): night 13 53.9 to
   81.7 (+27.8); night 21 78.2 to 102.3 (+24.1); night 26 91.2 to 108.6 (+17.4); night 28 84.3 to 107.0 (+22.7). On night 13 the
   row's ticks over 60 grow from 8 to 10 (ages 76, 80: today's way home has no step over 60 there; the trial makes two). Mailed
   at once, 8:21 AM. On nights 21, 26, 28 the row's ticks over 60 are the same in both forms (11, 12, 13).
3. (g): I forecast today over 0 on two nights and the trial over 0 on one; it is one (night 26) and none.
4. (j): I forecast over 0 on three nights in each form; it is all four in both (other men's piles at the touch).
As forecast: (f) today over 0 on one night (26: 4 bone-ticks), trial 0 on four; (g) and (j) on the trial never over today; night
26 (f)+(g) RED today, green on the trial; (h) RED on all eight, NOT MET by name.

### 41.6 B6262 (6), on paper alone: what read would split the sleeve from the jacket (no run for it before the lead's word)
The 7:35 AM tool's miss was that "the sleeve's copy first" (338 and 577 px) fell far under the jacket's own mesh (3,122 and 5,100 px),
cause UNKNOWN. The read that would split them: one more film page on the same tick (night 7, age 8, tick 72524), the same two eyes
and the same tool, drawn three times in the one page: (a) as it is; (b) with the jacket's, shirt's and buttons' triangles of the
right arm (by the arm bones' weights, the same list the arm-skin read uses) not drawn; (c) with those alone drawn. Per pixel of the
cut: which of (a)'s first-seen pixels are the body's skin in (b) and cloth in (c). That says, for each of the 592 and 1,012 in-body
pixels, whether the eye meets cloth or skin first, with no copy pulled and no depth target changed. Cost, by the last page's
measure: one film page of about 5.5 minutes (330.6 s MEASURED for two stills; three draws of two stills, about 8 minutes at the
most), a dip of about 7 MB of disk while it runs (1,611 to 1,604 MEASURED), and about 12 MB more if the pictures are pushed.
One process, no other run beside it. It turns no row and mends nothing.

### 41.7 What this trial is, in one place
- For it, MEASURED: on the three nights where his hand's points stand in his own roll after the let go (11, 12, 26; rough), the trial
  takes them to 0 and (f)+(g) turns green; on film 11 and 12 it leaves the carry's 12 point-ticks.
- Against it, MEASURED: the elbow's largest step on the way home grows on seven of eight nights, by 9.1 to 27.8 mm, and falls on one
  (night 12, 3.3 mm); on night 13 it makes two steps over 60 mm where today has none. Row (h) is RED on every run in both forms.
- Not touched by it, MEASURED: (j) stays RED on seven of eight nights on the trial (today on all eight) by other men's piles at the
  touch; (g) on night 7's way in; the film's points on the carry; row (i) on nights 21, 26, 28.
- UNKNOWN: any other night; seeds 14, 16, 27; the film on nights 3, 7, 13, 21, 26, 28; the browser files; every scene.sal.* and
  world.sal.* file on the trial (none was run: the trial is named to no one).

## 42. B6275 (4): THE WIDTH OF ROW (i)'S FAULT ON TODAY'S JOIN, a read-only print, no mend (written Dec 11, 2026)

Nothing built, named, offered or laid. Words and forecast first: baf422fd (kit/notes/sal2/WORDS.b6275-4-elbow-under-felt-width.md),
pushed 8:29 AM MT before any run. Runner and scan: 1b81504e (scratch/b6262/b6275.i.sh, zz.b6262.n.test.ts).

### 42.1 MEASURED: which of seeds 1 to 30 can be read
Row (i) reads a night only where keys_lost is shown and he takes the keys. Scans, engine alone (`npx vitest run
tests/zz.b6262.n.test.ts --project unit`; 8:14 to 8:19 AM seeds 13 to 28; 8:29:41 to 8:33:23 AM seeds 1, 2, 4, 5, 6, 8, 9, 10, 29,
30, exit 0, 222 s, low 1,586): keys_lost is shown on 12 of the 30: 3, 7, 11, 12, 13, 14, 16, 21, 26, 27, 28, 29 (3, 7, 11, 12 by
the keys-part file's own comment, MEASURED Dec 10). The other 18 end with no keys_lost and were not run through the row: 1, 2, 4,
5, 6, 8, 9, 10, 15, 17, 18, 19, 20, 22, 23, 24, 25, 30.

### 42.2 MEASURED: row (i) by its own code on the twelve, rough then film, 24 runs, 8:33:36 to 8:41:21 AM MT; disk 1,598 before, low 1,584, 1,598 after; tree status 0 after each
`npx vitest run tests/zz.b6262.rows.test.ts --project unit -t "<tier>: night.first, seed <n>: \(i\)"` on 6a6963ec with keysend.ts
of 7ed25e2f laid: a working-tree copy of the keys-part test with its two lists of nights set to the twelve, no other line changed.
| night | tier | take, ticks read | ticks under the felt inside 600 mm | ages | lowest, mm under (age) | row (i) | exit | s |
|---|---|---|---|---|---|---|---|---|
| 3 | rough | 101164 to 101236, 85 | 0 | none | none | green | 0 | 28 |
| 7 | rough | 72516 to 72588, 85 | 0 | none | none | green | 0 | 22 |
| 11 | rough | 39824 to 39852, 41 | 0 | none | none | green | 0 | 15 |
| 12 | rough | 64888 to 64960, 85 | 0 | none | none | green | 0 | 21 |
| 13 | rough | 52752 to 52824, 85 | 0 | none | none | green | 0 | 18 |
| 14 | rough | 29472 to 29500, 41 | 0 | none | none | green | 0 | 12 |
| 16 | rough | 133896 to 133924, 41 | 0 | none | none | green | 0 | 38 |
| 21 | rough | 41012 to 41084, 85 | 24 | 12 to 15, 20 to 39 | 42.6 (24) | RED | 1 | 16 |
| 26 | rough | 26124 to 26196, 85 | 4 | 12 to 15 | 12.5 (12) | RED | 1 | 11 |
| 27 | rough | 29700 to 29728, 41 | 0 | none | none | green | 0 | 13 |
| 28 | rough | 35644 to 35716, 85 | 4 | 12 to 15 | 4.0 (12) | RED | 1 | 14 |
| 29 | rough | 45664 to 45736, 85 | 0 | none | none | green | 0 | 15 |
| 3 | film | 101164 to 101236, 85 | 0 | none | none | green | 0 | 29 |
| 7 | film | 72516 to 72588, 85 | 0 | none | none | green | 0 | 21 |
| 11 | film | 39824 to 39852, 41 | 0 | none | none | green | 0 | 14 |
| 12 | film | 64888 to 64960, 85 | 0 | none | none | green | 0 | 21 |
| 13 | film | 52752 to 52824, 85 | 0 | none | none | green | 0 | 18 |
| 14 | film | 29472 to 29500, 41 | 0 | none | none | green | 0 | 13 |
| 16 | film | 133896 to 133924, 41 | 0 | none | none | green | 0 | 39 |
| 21 | film | 41012 to 41084, 85 | 24 | 12 to 15, 20 to 39 | 42.6 (24) | RED | 1 | 15 |
| 26 | film | 26124 to 26196, 85 | 4 | 12 to 15 | 12.5 (12) | RED | 1 | 12 |
| 27 | film | 29700 to 29728, 41 | 0 | none | none | green | 0 | 13 |
| 28 | film | 35644 to 35716, 85 | 4 | 12 to 15 | 4.0 (12) | RED | 1 | 15 |
| 29 | film | 45664 to 45736, 85 | 0 | none | none | green | 0 | 17 |

- RED on 3 nights of 12, rough and film alike, the same ticks and the same mm: night 21 (24 ticks, ages 12 to 15 and 20 to 39,
  42.6 mm under at age 24), night 26 (4 ticks, ages 12 to 15, 12.5 mm), night 28 (4 ticks, ages 12 to 15, 4.0 mm). Green on 9.
- Every tick under the felt is on the reach or the carry (ages 12 to 39); none after the let go.
- On nights 11, 14, 16 and 27 the world names the take 28 ticks long and the row reads 41 ticks (ages 0 to 40): on those four
  nights row (i), and row (h), do not read ages 41 to 84. Their green is a green on ages 0 to 40.
- Row (i) as it stands in the file is written on nights 3 and 7 alone, where it is green.
- The scan's ticks (engine alone) are not the rows' ticks (the rows register his hand's steps): night 13 the scan names the take
  at 50592, the row at 52752. Cause not read: UNKNOWN.

### 42.3 Misses against the forecast of baf422fd
1. I forecast RED on 4 nights (one of 14, 16, 27); it is 3. Nights 14, 16, 27 are green, each on 41 ticks read.
2. My slip: the words file is stamped 8:30 AM and was pushed at 8:29 AM; I wrote the time without reading the clock.
3. Run times: I forecast 15 to 45 s a run and 12 minutes; eight runs took 11 to 14 s, the whole 7 minutes 45 s.
As forecast: the scan (seed 29 alone of the ten); rough nights 3, 7, 11, 12, 13, 21, 26, 28 the same numbers again; night 29
green; film the same as rough on every night; low 1,584 against 1,580 or more.

### 42.4 B6275 (4)(a) and (c), by git log
(a) MEASURED (`git blame -s -L 1336,1339 6a6963ec -- src/scenes/sal/built/serve.ts`; `git log 6a6963ec -- <the file>`): on the reach
and the carry the hold's place is keys.ts's (mine); where the elbow stands for that place is set by the arm's rig in
src/scenes/sal/built/serve.ts, its pole at lines 1331 to 1339 (line 1338 last changed by 16476d16b0, Dec 5, "sal(serve): B474 #4");
serve.ts has 17 commits, added by f53e69ba, none a sal2 commit by its subject. It is not mine (B6210 (6)); keys.ts line 178 says of
my own turns of the arm "the elbow keeps the side the rig gave it".
(c) MEASURED (`git show 6a6963ec:tests/scene.sal.keys-part.test.ts`, its loops): all 28 tests of my keys-part file are written on
chosen nights alone: 12 on nights 3 and 7 (rows (a) to (e) as one test, (h), (i); two forms each), 16 on nights 3, 7, 11, 12
((f)+(g), (j)). It is the one file of the 24 scene.sal.* files that start a night first added by a sal2 commit; my branch of
record ff16c96a changes no test file (`git diff --name-only 47016648 ff16c96a -- tests` prints nothing).

## 43. B6290 (3) to (6): AGES 41 TO 84 ON NIGHTS 11, 14, 16, 27; TWO WAYS TO KEEP THE ELBOW'S JOINT OVER THE FELT, ON PAPER; WAY (A) AS ONE SCRATCH TRIAL (written Dec 11, 2026)
Scratch throughout. Nothing named, offered or laid; no bar moved or reworded; no row skipped or pinned; no line of serve.ts, of a
table file, of a test on a branch of record changed. Row (h) is NOT MET by name whatever this section prints. Row (i) is green on
nights 3 and 7 alone as the file stands; the other ten nights below are read by a working-tree copy of the file.

### 43.1 B6290 (3): rows (h) and (i) on nights 11, 14, 16, 27 over ages 41 to 84. MEASURED, read-only, no mend
Words and forecast first: cb94c3c4 (WORDS.b6290-3-ages-41-84.md). The way that cost least: the scratch sums
(kit/notes/sal2/scratch/b6262/zz.b6262.t.test.ts, the rows' own sums over ages 1 to 96, each fourth age a whole step) on
today's join (6a6963ec + keysend.ts of 7ed25e2f laid in the working tree alone); runner b6290.t.sh; command per run
`PL_FORM=today PL_SEED=<n> PL_TIER=<tier> npx vitest run tests/zz.b6262.t.test.ts --project unit`. Seven runs 8:50:56 to 8:53:30 AM
MT, each exit 0, 13 to 37 s, disk 1,598 MB before, lowest 1,583; the tree's status 0 after each. Night 11 was read at 8:13 AM
(section 41). Prints: kit/notes/sal2/prints/b6290/h.<tier>.seed<n>.txt.
| night | tier | (h) ages over 60 mm on 41 to 84 | (h) largest step after age 56, mm | (i) ticks under the felt inside the edge, ages 1 to 96 | the joint's lowest inside the edge, mm over the felt |
|---|---|---|---|---|---|
| 11 | rough = film | 44, 48, 76, 80, 84 | 121.8 (age 84) | 0 | 54.9 (age 36) |
| 14 | rough = film | 44, 48 | 58.9 (age 76) | 0 | 51.7 (age 8) |
| 16 | rough = film | 44, 48, 72, 76, 80, 84 | 267.1 (age 84) | 0 | 61.1 (age 36) |
| 27 | rough = film | 44, 48, 72, 76, 80, 84 | 130.2 (age 84) | 0 | 59.9 (age 36) |
| 29 (rough alone, for the sum of 43.2) | rough | 44, 48, 72, 76, 80, 84 | 133.5 (age 84) | 0 | 13.6 (age 12) |
- Row (i) on ages 41 to 84 of nights 11, 14, 16, 27: 0 ticks, rough and film. THE UNKNOWN ON THOSE AGES IS CLOSED: row (i) is not
  red there. Row (h) is over 60 mm there on every one of the four nights (2 to 6 whole steps): the fault of rows (h), (i) reading
  41 ticks on these nights hides (h)'s steps of ages 44 to 84, and hides nothing of (i).
- MISSES AGAINST THE FORECAST: night 14 has 2 steps over 60 mm on ages 41 to 84 where 5 or 6 were forecast, and its largest after
  age 56 is 58.9 mm where 78 to 220 was forecast; night 16's largest after age 56 is 267.1 mm, over the 220 forecast. The words
  file was stamped 8:51 AM and pushed at 8:50: the time was again written without the clock being read in the same command.
- As forecast: (i) 0 ticks; film the same ticks and mm as rough; nights 16 and 27 six steps over 60; runs 13 to 37 s; lowest disk
  1,583.

### 43.2 B6290 (4): TWO WAYS TO KEEP THE JOINT OVER THE FELT ON NIGHTS 21, 26, 28. On paper, by file and by sum; (B) not built
WHAT IS UNDER, MEASURED (today's join, the scratch sums' printed shoulder S, elbow E, wrist W at each fourth age; the felt's top
at 740 mm, the table's edge 600 mm from its centre):
- Nights 26 and 28, age 12 alone (4 ticks: the pose stands four ticks): on the way in the joint crosses inside the edge while it
  is still low: 590 and 595 mm from the centre, 12.5 and 4.0 mm under.
- Night 21, ages 12 to 15 and 20 to 39: the keys lie near the table's centre (the hold at the touch at (5.8, 778.7, -58.9)) and
  his shoulder comes far forward (z -389 at age 24; -471 on night 26, -577 on night 28). Shoulder to wrist is 335 mm of an arm of
  545 mm, so the arm is bent deep and the joint hangs under the felt, AT THE TOUCH TOO: 34.1 under at age 12, 4.8 at 20, 42.6 at
  24, 30.9 at 28 (the touch), 27.2 at 32, 10.4 at 36.
(A) IN keys.ts ALONE (mine by git log): the hold's place on the reach and the carry moved. BY SUM (kit/notes/sal2/scratch/b6262/
ik3.py and /tmp/k/b6220/ik.py, ik2.py: a two-bone sum that keeps the arm's bones' lengths and the elbow's side, the shoulder held
where today's print has it, so a change of the lean is not in it):
- A higher way in alone (KEYS_WAY_RISE_M 40 to 60, 80, 100 mm): nights 26 / 28 go to -5.1 / +4.2, +3.5 / +13.5, +13.3 / +24.1;
  night 21 stays -41.8, -41.0, -40.1; and NIGHT 13 TURNS UNDER (-20.3 to -4.2) because its joint, today low just outside the edge
  (609 mm), comes inside. Not taken.
- The hold moved back toward him: worse on every night. Not taken.
- The hold's flat way done sooner, the height by age as today (the form built in 43.3: the flat way in 20 of the reach's 28
  ticks). Forecast for the joint's lowest inside the edge: night 21 -36.9 (age 24; age 12 from -34.1 to -0.8); night 26 +42.5;
  night 28 +52.5; night 13 +28.9 (today +52.3); nights 3, 7, 11, 12, 14, 16, 27, 29: +54.4, +32.3, +54.9, +51.8, +55.4, +61.1,
  +59.9, +51.1. Rows forecast to change state: row (i) to green on nights 26 and 28; none other. Row (d) (the hold's step) is
  forecast to grow 1.3 to 1.45 times on the way in, where it is over its 60 mm today.
- WHAT (A) CANNOT DO: on night 21 the joint is under AT THE TOUCH AND ON THE CARRY (ages 24 to 39). There the hold stands 8 mm
  over the keys and on the keys' own way (KEYS_HOLD_OVER_M and the table's steps: not changed, B5544, B6220 (6)); a hold moved
  off that place breaks rows (b), (c). So (A) is forecast to leave row (i) RED on night 21.
(B) THE POLE IN serve.ts (lines 1331 to 1339; not mine; B6210 (6): no change of it is ordered; NOT BUILT, by sum only): the ask
would be a floor under the joint and not a new constant of the pole, because the pole's constants serve both arms in all his
actions. In words: when the arm's plan is the keys' part and the solved joint is inside the table's edge and lower than a set
height over the felt, turn the joint about the line from shoulder to wrist, outward and up, until it stands at that height; the
hold's place is not changed by it. BY SUM (/tmp/k/b6220/ikB.py on today's printed S, E, W), the turn that lifts the joint to
10 mm over the felt:
| night | age | under today, mm | from the centre, mm | turn about shoulder to wrist, degrees | the joint's own way by it, mm |
|---|---|---|---|---|---|
| 21 | 12 | 34.1 | 582 | 25.4 | 103 |
| 21 | 20 | 4.8 | 443 | 5.6 | 22 |
| 21 | 24 | 42.6 | 375 | 23.8 | 88 |
| 21 | 28 (the touch) | 30.9 | 353 | 19.7 | 68 |
| 21 | 32 | 27.2 | 377 | 16.7 | 60 |
| 21 | 36 | 10.4 | 439 | 7.9 | 30 |
| 26 | 12 | 12.5 | 590 | 15.4 | 58 |
| 28 | 12 | 4.0 | 595 | 8.1 | 30 |
  On every one of the eight under poses the circle the joint can stand on has room (its top is 308 to 402 mm over the felt), so
  by sum (B) reaches all three nights, the touch of night 21 with them. Its forecast costs: the joint's step (row (h)) grows by up
  to the way in the last column on the whole step where the floor first bites unless the turn is eased in; the forearm's line
  turns with the joint, so the wrist's angles (row (e)) change by an amount this sum does not give: UNKNOWN. Rows (a) to (d), (f),
  (g), (j) are forecast unchanged, the hold not moving.
WHICH FIRST, AND WHY. Before the run: (A), because it is in my own file, can be read today on scratch and asks nothing of another
builder's file. After the run of 43.3: see its last paragraph.

### 43.3 B6290 (5): WAY (A) AS ONE SCRATCH TRIAL, in keys.ts alone. MEASURED by the rows' own code; today beside the trial
THE TRIAL: 48f5bd8d6de697920b34dd6dd085216f80ab138a, branch agent/sal2-elbow-over-felt-trial, parent 6a6963ec; one file,
src/scenes/sal/built/keys.ts, 13 lines added (`git diff --stat 6a6963ec 48f5bd8d`); keysPlanAt alone: on ages 1 to 27 the hold's
place seen from above goes to over the keys in 20 of the 28 ticks (KEYS_REACH_FLAT_SHARE 5/7), its height by age as today;
keysHoldAt and all else unchanged. A new trial, not a second form of aa4aa584. `npx tsc --noEmit` on it: exit 0 (11 s, 8:57 AM).
No file named tests/scene.sal.* or tests/world.sal.* was run on it as written (the rows below are a working-tree copy of
tests/scene.sal.keys-part.test.ts of 6a6963ec with its two lists of nights set to the 12 nights, no other line changed); no
browser file was run on it. IT IS SCRATCH: not named, not offered, not laid.
Words and forecast before any run: 30b8dd01 (WORDS.b6290-5-way-A-trial.md); runner and sum 80b48479 (b6290.a.sh, ik3.py). Command
per run: `npx vitest run tests/zz.b6262.rows.test.ts --project unit -t "<tier>: night.first, seed <n>:"` (five tests), on the trial
+ keysend.ts of 7ed25e2f laid in the working tree alone, and on today's join the same way; one process at a time; the tree put
back and its status 0 after each. Prints: kit/notes/sal2/prints/b6290/.

ROUGH. Each cell: today -> trial. Tests: G green, R red, - not read.
| night | (a)-(e) test, first stop | hold from keys at touch, mm | (d) hold's largest step, mm (age) | (f)+(g) test: (f), (g) | (j) test: points | (h) test: largest step, mm (age); ticks over 60 | (i) test: ticks under, lowest mm under | ticks read by (h), (i) |
|---|---|---|---|---|---|---|---|---|
| 21 | R (c) -> R (c) | 36.9 -> 36.9 | 102.1 (16) -> 140.2 (12) | G -> G: 0 -> 0, 0 -> 0 | R -> G: 48 -> 0 | R -> R: 211.7 (16) -> 220.3 (12); 11 -> 11 | R -> R: 24, 42.6 -> 20, 30.9 | 85 |
| 26 | R (c) -> R (c) | 37.6 -> 37.6 | 101.9 (16) -> 147.2 (12) | R -> R: 4 -> 4, 16 -> 16 | R -> R: 82 -> 33 | R -> R: 154.6 (16) -> 213.5 (12); 12 -> 10 | R -> G: 4, 12.5 -> -, 0 | 85 |
| 28 | R (c) -> R (c) | 41.1 -> 41.1 | 109.0 (8) -> 167.1 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 92 -> 98 | R -> R: 177.3 (12) -> 249.1 (8); 13 -> 12 | R -> G: 4, 4.0 -> -, 0 | 85 |
| 13 | R (c) -> R (c) | 37.6 -> 37.6 | 103.3 (16) -> 153.4 (12) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 70 -> 4 | R -> R: 210.1 (16) -> 223.1 (12); 8 -> 7 | G -> G: -, 0 -> -, 0 | 85 |
| 3 | R (c) -> R (c) | 42.7 -> 42.7 | 108.8 (8) -> 166.6 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 26 -> 22 | R -> R: 178.7 (12) -> 262.6 (8); 13 -> 12 | G -> G: -, 0 -> -, 0 | 85 |
| 7 | R (c) -> R (c) | 38.6 -> 38.6 | 86.5 (44) -> 91.5 (12) | R -> R: 0 -> 0, 4 -> 8 | R -> R: 48 -> 13 | R -> R: 218.5 (4) -> 219.9 (4); 10 -> 11 | G -> G: -, 0 -> -, 0 | 85 |
| 11 | R (a) -> R (a) | 48.0 -> 48.0 | 356.2 (0) -> 356.2 (0) | R -> R: 4 -> 4, 16 -> 16 | R -> R: 16 -> 16 | R -> R: 466.1 (12) -> 448.2 (12); 4 -> 4 | G -> G: -, 0 -> -, 0 | 41 |
| 12 | R (c) -> R (c) | 37.7 -> 37.7 | 103.6 (16) -> 141.2 (12) | R -> R: 0 -> 0, 8 -> 8 | R -> R: 82 -> 25 | R -> R: 216.4 (84) -> 279.7 (8); 14 -> 12 | G -> G: -, 0 -> -, 0 | 85 |
| 14 | R (a) -> R (a) | 48.0 -> 48.0 | 385.1 (0) -> 385.1 (0) | G -> G: 0 -> 0, 0 -> 0 | G -> G: 0 -> 0 | R -> R: 410.4 (12) -> 454.0 (12); 4 -> 5 | G -> G: -, 0 -> -, 0 | 41 |
| 16 | R (a) -> R (a) | 50.2 -> 50.2 | 261.4 (0) -> 261.4 (0) | R -> R: 0 -> 0, 4 -> 4 | R -> R: 4 -> 4 | R -> R: 375.9 (8) -> 388.1 (8); 5 -> 5 | G -> G: -, 0 -> -, 0 | 41 |
| 27 | R (a) -> R (a) | 50.0 -> 50.0 | 297.1 (0) -> 297.1 (0) | R -> R: 4 -> 4, 16 -> 16 | R -> R: 16 -> 16 | R -> R: 410.1 (8) -> 410.8 (8); 4 -> 3 | G -> G: -, 0 -> -, 0 | 41 |
| 29 | R (c) -> R (c) | 41.6 -> 41.6 | 108.5 (8) -> 166.1 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 114 -> 89 | R -> R: 195.0 (12) -> 276.4 (8); 14 -> 13 | G -> G: -, 0 -> -, 0 | 85 |

FILM. Each cell: today -> trial. Tests: G green, R red, - not read.
| night | (a)-(e) test, first stop | hold from keys at touch, mm | (d) hold's largest step, mm (age) | (f)+(g) test: (f), (g) | (j) test: points | (h) test: largest step, mm (age); ticks over 60 | (i) test: ticks under, lowest mm under | ticks read by (h), (i) |
|---|---|---|---|---|---|---|---|---|
| 21 | R (c) -> R (c) | 36.9 -> 36.9 | 102.1 (16) -> 140.2 (12) | G -> G: 0 -> 0, 0 -> 0 | R -> G: 92 -> 0 | R -> R: 211.7 (16) -> 220.3 (12); 11 -> 11 | R -> R: 24, 42.6 -> 20, 30.9 | 85 |
| 26 | R (c) -> R (c) | 37.6 -> 37.6 | 101.9 (16) -> 147.2 (12) | R -> R: 4 -> 4, 80 -> 80 | R -> R: 213 -> 109 | R -> R: 154.6 (16) -> 213.5 (12); 12 -> 10 | R -> G: 4, 12.5 -> -, 0 | 85 |
| 28 | R (c) -> R (c) | 41.1 -> 41.1 | 109.0 (8) -> 167.1 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 182 -> 188 | R -> R: 177.3 (12) -> 249.1 (8); 13 -> 12 | R -> G: 4, 4.0 -> -, 0 | 85 |
| 13 | R (c) -> R (c) | 37.6 -> 37.6 | 103.3 (16) -> 153.4 (12) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 138 -> 10 | R -> R: 210.1 (16) -> 223.1 (12); 8 -> 7 | G -> G: -, 0 -> -, 0 | 85 |
| 3 | R (c) -> R (c) | 42.7 -> 42.7 | 108.8 (8) -> 166.6 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 48 -> 50 | R -> R: 178.7 (12) -> 262.6 (8); 13 -> 12 | G -> G: -, 0 -> -, 0 | 85 |
| 7 | R (c) -> R (c) | 38.6 -> 38.6 | 86.5 (44) -> 91.5 (12) | R -> R: 0 -> 0, 4 -> 32 | R -> R: 110 -> 48 | R -> R: 218.5 (4) -> 219.9 (4); 10 -> 11 | G -> G: -, 0 -> -, 0 | 85 |
| 11 | -  -> R (a) | - -> 48.0 | - (-) -> 356.2 (0) | R -> R: 4 -> 4, 72 -> 72 | R -> R: 72 -> 72 | R -> R: 466.1 (12) -> 448.2 (12); 4 -> 4 | G -> G: -, 0 -> -, 0 | 41 |
| 12 | -  -> R (c) | - -> 37.7 | - (-) -> 141.2 (12) | R -> R: 0 -> 0, 56 -> 56 | R -> R: 197 -> 88 | R -> R: 216.4 (84) -> 279.7 (8); 14 -> 12 | G -> G: -, 0 -> -, 0 | 85 |
| 14 | R (a) -> R (a) | 48.0 -> 48.0 | 385.1 (0) -> 385.1 (0) | G -> G: 0 -> 0, 0 -> 0 | G -> G: 0 -> 0 | R -> R: 410.4 (12) -> 454.0 (12); 4 -> 5 | G -> G: -, 0 -> -, 0 | 41 |
| 16 | R (a) -> R (a) | 50.2 -> 50.2 | 261.4 (0) -> 261.4 (0) | R -> R: 0 -> 0, 44 -> 44 | R -> R: 44 -> 44 | R -> R: 375.9 (8) -> 388.1 (8); 5 -> 5 | G -> G: -, 0 -> -, 0 | 41 |
| 27 | R (a) -> R (a) | 50.0 -> 50.0 | 297.1 (0) -> 297.1 (0) | R -> R: 4 -> 4, 68 -> 68 | R -> R: 68 -> 68 | R -> R: 410.1 (8) -> 410.8 (8); 4 -> 3 | G -> G: -, 0 -> -, 0 | 41 |
| 29 | R (c) -> R (c) | 41.6 -> 41.6 | 108.5 (8) -> 166.1 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 201 -> 192 | R -> R: 195.0 (12) -> 276.4 (8); 14 -> 13 | G -> G: -, 0 -> -, 0 | 85 |

READING, misses first:
- THE AIM IS NOT MET. Row (i) stays RED on night 21: 20 ticks (ages 20 to 39), the lowest 30.9 mm under at age 28, the touch
  (today 24 ticks, 42.6 mm). Ages 12 to 15 of night 21 are over the felt in the trial (+47.7 at age 12). At and after the touch
  the joint is where it is today (28: -30.9, 32: -27.2, 36: -10.4): this file does not reach it. Forecast so.
- ROW (i) TURNS GREEN ON NIGHTS 26 AND 28 BY THE EDGE'S LINE AND NOT BY HEIGHT. PRINTED by the scratch sums (rough, each fourth
  age): in the trial the joint's low pass comes one whole step sooner, at age 8, where it is still lower than the felt's top
  but outside the 600 mm edge: night 26 10.2 mm lower at 623 mm from the centre, night 28 14.3 at 631, night 21 21.5 at 612,
  night 13 26.5 at 649 (today, at age 12: 12.5 at 590, 4.0 at 595, 34.1 at 582, 26.5 at 609). Inside the edge the trial's lowest
  on nights 26 and 28 is +45.2 and +52.5 mm. THE ROW'S GREEN ON NIGHTS 26 AND 28 HOLDS ONLY BY THE
  EDGE'S LINE: the joint 10.2 and 14.3 mm lower than the felt's top, 23 and 31 mm outside the edge; skin against the rail UNKNOWN
  (no skin read here; the arm's skin under the felt's top stays a found fault, unmended). The same on night 13 in the trial (26.5
  mm lower, 49 mm outside) and ON TODAY'S JOIN on night 13 at age 12 (26.5 mm lower, 9 mm outside): green only by the edge's
  line, skin against the rail UNKNOWN.
- ROW (d) IS WORSE, as forecast and by more on night 3 than forecast: the hold's largest step in the trial is 140.2 to 167.1 mm on
  seven of the eight nights with a whole take (ages 8 or 12), 91.5 on night 7; today's is in the same table. The 60 mm whole-step rule stands;
  the trial breaks it by more than today does.
- ROW (h) stays RED on all 12 nights, NOT MET by name. Its largest step is larger in the trial on 7 of the 8 nights read today
  (the most: night 3, 178.7 to 262.6 mm; night 12, 216.4 to 279.7; night 28, 177.3 to 249.1; night 26, 154.6 to 213.5).
- NOT FORECAST, and not a red: row (j) turns GREEN on night 21 rough (48 points to 0) and falls on nights 13 (70 to 4), 12 (82
  to 25), 26 (82 to 33), 7 (48 to 13); I forecast it within 20 of today's. It rises on night 28 (92 to 98). The hand comes down
  on the keys from over them and no longer goes in low through the other men's money.
- Night 7's (g) is 8 points where today has 4 (red in both).
- Forecast held: row (i) green on the nine nights green today (lowest inside the edge by the sums: 13: +42.2, 3: +54.4, 7: +42.1,
  11: +43.2, 12: +18.2 at age 8, 14: +43.4, 16: +55.6, 27: +39.9, 29: +51.1). MISS: night 12's lowest was forecast +51.8 and is
  +18.2; nights 11, 14, 16, 27 were forecast unchanged and are 11.7, 12.0, 5.5, 20.0 mm lower (at age 20), all over the felt; night
  27's 20.0 is outside the 15 mm I gave.
- PRINTED BESIDE IT, today's join, not a row: on the way home at age 44 the joint is lower than the felt's top and 1 to 6 mm
  OUTSIDE the edge on nights 21, 26, 13, 7, 11, 12, 14, 16, 27 (1.4 to 9.7 mm lower, 601 to 606 mm from the centre). Row (i) is
  green there ONLY BY THE EDGE'S LINE, by those 1 to 6 mm; skin against the rail UNKNOWN. By night, mm lower than the felt's top
  / mm from the centre: 21: 9.7 / 601; 26: 4.1 / 606; 13: 2.7 / 606; 7: 4.6 / 605; 11: 1.6 / 604; 12: 2.7 / 606; 14: 1.4 / 604;
  16: 4.0 / 602; 27: 4.0 / 602. The trial is the same there (ages after 28 are unchanged).
- FILM (the trial's 12 runs 9:13 to 9:24 AM; today's film beside, words e964b819, 10 runs 9:35 to 9:45 AM, nights 11 and 12 from
  section 41): rows (h), (i) and the hold's numbers are the same ticks and mm as rough on every night, today and trial. Row (i)
  on film: red on night 21 (20 ticks, 30.9 mm), green on 26 and 28 BY THE EDGE'S LINE as above, green on the other nine. Row (j)
  on film: green on night 21 (92 points to 0); 213 to 109 on night 26, 138 to 10 on 13, 110 to 48 on 7, 197 to 88 on 12; 182 to
  188 on 28, 48 to 50 on 3. MISS: night 7's (g) on film is 32 points where today has 4 (I gave "within 8"); red in both.
- NO TEST THAT IS GREEN ON TODAY'S JOIN IS RED ON THE TRIAL, rough or film, on the 12 nights (the tables above, every row read on
  both; the "-" cells of nights 11 and 12 on film are the (a) to (e) test, not read on today's film: UNKNOWN).
- TODAY'S JOIN, rows (a) to (e) on the ten nights not read before: the test is RED on all 12, rough (stopping at (c) on the eight
  nights with a whole take and at (a) on nights 11, 14, 16, 27); the hold's largest step today is 101.9 to 109.0 mm (86.5 on night
  7), on nights 11, 14, 16, 27 it is 261.4 to 385.1 mm at age 0 in both.
- Runs: the trial 24 (8:57 to 9:24 AM), today's rough 12 (9:24 to 9:35 AM), today's film 10 (9:35 to 9:45
  AM); one process at a time; lowest disk 1,580 MB; the tree's status 0 after each (state lines "B6290-a").
- CLOSED BY B6314 (2): the trial 48f5bd8d is NOT MET IN SUBSTANCE: not placed, not named, not offered; it stays on scratch as a
  read.
WHICH WAY FIRST, AFTER THE RUN. (A) was tried first because it is my file. By this print (A) cannot meet the aim: it does not
reach night 21's touch, it makes rows (d) and (h) worse, and its green on nights 26 and 28 is the edge's line. (B), a floor under
the joint in the arm's rig, is the one way of the two that by sum reaches all three nights; it is in serve.ts, not mine, not
ordered, not built. THE TRIAL 48f5bd8d IS NOT MET IN SUBSTANCE and stays scratch on its own branch.

### 43.4 B6290 (6): the 18 nights of seeds 1 to 30 with no keys_lost
On those nights the keys are never staked and lost, so he never does "take the keys": there is no reach, no carry and no way home
to read, and rows (a) to (j) have nothing to be red or green about. No row is needed for them. If a row is wanted that reads the
reach on EVERY night, it would need the part started by the test and not by the night's play (the keys laid as staked and
"keys_lost" given on a set tick of each seed); that is a new row on a made scene, not built, and it would read places of the keys
the game may never make.

## 44. B6314: WAY (A) CLOSED NOT MET IN SUBSTANCE; WAY (B), THE FLOOR UNDER THE JOINT IN THE RIG, AS ONE SCRATCH TRIAL (written Dec 11, 2026)

Scratch. Nothing here is named, offered or laid; no bar is moved or reworded; no row is skipped or pinned; no word went to the file's owner.

### 44.1 B6314 (1), (2): way (A), trial 48f5bd8d, is CLOSED NOT MET IN SUBSTANCE (STATED, the lead's ruling)

It stays on scratch as a read (section 43.3). Row (i) stays red on night 21 (20 ticks, 30.9 mm under at the touch; today 24 ticks, 42.6 mm).
Row (i) turns green on nights 26 and 28 ONLY BY THE EDGE'S LINE: the joint's low pass is 10.2 and 14.3 mm lower than the felt's top, 23 and 31 mm
outside the 600 mm edge; skin against the rail UNKNOWN. Rows (d) and (h) are worse on it; row (h) is NOT MET by name.

By the same ruling every green of row (i) that holds only by the edge's line is written so. On TODAY'S JOIN that is: at age 44 on 9 of 12 nights
(21, 26, 13, 7, 11, 12, 14, 16, 27) the joint is 1.4 to 9.7 mm lower than the felt's top, 1 to 6 mm outside the edge; on night 13 at age 12 it is
26.5 mm lower, 9 mm outside. Skin against the rail UNKNOWN on each (MEASURED in section 43; the rows read no place outside 600 mm).

### 44.2 B6314 (3): way (B) as built. Trial 5c91bd85 on agent/sal2-elbow-floor-rig-trial, parent 6a6963ec, serve.ts alone, 19 lines added

In solveTwoBone, after the rail lift and no other line of the file: where the arm is not under the table and the joint as solved stands inside the
table's edge (600 mm) and lower than 10 mm over the felt's top, the bend is turned about the line from shoulder to wrist, the shorter way round,
until the joint stands at that height (or at the top of its circle where that is lower). The wrist's place asked of that solve is not changed by it.
solveTwoBone serves both arms in all of his actions; which actions other than "take the keys" the floor bites is UNKNOWN (not read).
MEASURED: npx tsc --noEmit exit 0 on the trial (5 s). Words and forecasts before the first run: WORDS.b6314-3-way-B-trial.md (3e5809f3, stamped 9:34 AM).

### 44.3 The rough rows on the twelve nights, today's join -> trial (B). MEASURED

Command: RUNS="tsc trial.rough.<n> ..." bash b6314.b.sh (the rows are the code of tests/scene.sal.keys-part.test.ts of 6a6963ec in a scratch copy with
the lists of nights set to the twelve; keysend.ts of 7ed25e2f laid in the working tree alone and put back after each run). Twelve runs, 45 to 175 s,
9:45 to 10:01 AM; disk 1,596 MB before and after each, low 1,581. Tables by cmpB.py, wh.py, edge.py (pushed under scratch/b6314/).

MISSES FIRST.

1. ROW (i) IS RED ON THREE NIGHTS ON THE TRIAL; the forecast was green on all twelve. Night 21: 4 ticks, 34.1 mm under (today 24 ticks, 42.6).
   Night 26: 4 ticks, 12.5 mm (today the same). Night 28: 4 ticks, 4.0 mm (today the same). All three at age 12, the joint 582, 590, 596 mm from
   the middle. The floor did not bite on that pose.
2. THE HOLD MOVES on night 21: 8.7 mm at age 24, 7.1 at the touch, 7.4 at age 32, 4.4 at age 36; the hold stands 44.0 mm from the keys at the
   touch where today it stands 36.9. The forecast was 1.0 mm at most. On the other eleven nights the hold moves 0.0 to 0.6 mm
   per fourth age; the hold's distance from the keys at the touch reads 38.6 -> 38.1 mm on night 7, 48.0 -> 47.9 on 14, 50.2 -> 49.6 on 16,
   50.0 -> 49.6 on 27, and the same to 0.1 mm on the other seven.
3. THE WRIST MOVES on nine nights (a red by the lead's word in B6314 (3)): night 21 by 20.5 mm (age 24; 15.9 at the touch), night 7 by 9.3 mm
   (age 20), nights 12 and 16 by 1.3, 27 by 1.0, 26 by 0.8, 11 by 0.6, 14 by 0.5, 13 by 0.4. Nights 3, 28, 29: 0.0.
4. NIGHT 7, AGE 20: THE TRIAL LOWERS THE JOINT, from 83.7 to 35.4 mm over the felt (449 and 444 mm from the middle), and 2 points of the arm's
   skin go under the felt's top (lowest 8.6 mm under) where today has none at that age. Not forecast. On nights 26, 13, 11, 16, 27 the joint is
   lowered by 1.0 to 3.7 mm on ages 20 to 36 (night 26: 66.5 -> 65.5, 61.0 -> 57.7, 67.5 -> 63.8, 60.8 -> 57.7, 53.8 -> 52.7 mm over the felt).
5. What the floor did as meant, on night 21 alone: on ages 20, 24, 28, 32, 36 the joint is lifted from -4.8, -42.6, -30.9, -27.2, -10.4 to
   +22.8, +27.2, +28.7, +27.7, +20.0 mm over the felt (the joint's way 38.8 to 110.3 mm). On night 21 the arm's skin is under the felt's top on
   the same twelve ages as today, lowest 67.3 mm under where today reads 82.8.
6. Row (j): night 21 48 -> 44 points, red; the other eleven the same. Row (h): red on all twelve, the largest step the same to 0.1 mm; ticks over
   60 mm: night 26 12 -> 13, night 7 10 -> 11. Row (d): the same to 0.1 mm on all twelve. Rows (f)+(g): the same on all twelve. Rows (a) to (e):
   red on all twelve as today, stopping at (c) on the eight whole-take nights and at (a) on nights 11, 14, 16, 27. No test that is green today is
   red on the trial.
7. Row (i) is green on the trial on nine nights (13, 3, 7, 11, 12, 14, 16, 27, 29), as today. On night 13 it is green ONLY BY THE EDGE'S LINE:
   at age 12 the joint is 26.5 mm lower than the felt's top, 9 mm outside the 600 mm edge; skin against the rail UNKNOWN. The trial changes
   nothing outside the edge (third table).

Forecasts that fell (words 3e5809f3): row (i) green on all twelve; night 21's lowest +12 mm (band -8 to +35); the hold within 1.0 mm; runs
40 to 90 s (nights 3, 7, 16 took 123, 94, 175 s). No forecast was made of a lowered joint or of new skin under the felt on night 7.
Forecasts that held: the wrist within 30 mm; (d) within 3 mm; (h) red on all, within range; (j) within 12; (f)+(g) the same state; tsc exit 0.

VERDICT, my read: way (B) as built is NOT MET IN SUBSTANCE (row (i) red on nights 21, 26, 28; the hold and the wrist move; one night made worse).
It stays scratch: not named, not offered, not laid; no second form is built. Row (i) is green on nights 3 and 7 alone as the row is written on
the branch of record.

Rough, each cell today -> trial (B). Tests: G green, R red.

| night | (a)-(e) test, first stop | hold from keys at touch, mm | (d) hold's largest step, mm (age) | (f)+(g) test: (f), (g) | (j) test: points | (h) test: largest step, mm (age); ticks over 60 | (i) test: ticks under, lowest mm under | ticks read by (h), (i) |
|---|---|---|---|---|---|---|---|---|
| 21 | R (c) -> R (c) | 36.9 -> 44.0 | 102.1 (16) -> 102.1 (16) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 48 -> 44 | R -> R: 211.7 (16) -> 211.6 (16); 11 -> 11 | R -> R: 24, 42.6 -> 4, 34.1 | 85 |
| 26 | R (c) -> R (c) | 37.6 -> 37.6 | 101.9 (16) -> 101.9 (16) | R -> R: 4 -> 4, 16 -> 16 | R -> R: 82 -> 82 | R -> R: 154.6 (16) -> 154.6 (16); 12 -> 13 | R -> R: 4, 12.5 -> 4, 12.5 | 85 |
| 28 | R (c) -> R (c) | 41.1 -> 41.1 | 109.0 (8) -> 109.0 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 92 -> 92 | R -> R: 177.3 (12) -> 177.3 (12); 13 -> 13 | R -> R: 4, 4.0 -> 4, 4.0 | 85 |
| 13 | R (c) -> R (c) | 37.6 -> 37.6 | 103.3 (16) -> 103.3 (16) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 70 -> 70 | R -> R: 210.1 (16) -> 210.1 (16); 8 -> 8 | G -> G: -, 0 -> -, 0 | 85 |
| 3 | R (c) -> R (c) | 42.7 -> 42.7 | 108.8 (8) -> 108.8 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 26 -> 26 | R -> R: 178.7 (12) -> 178.7 (12); 13 -> 13 | G -> G: -, 0 -> -, 0 | 85 |
| 7 | R (c) -> R (c) | 38.6 -> 38.1 | 86.5 (44) -> 86.5 (44) | R -> R: 0 -> 0, 4 -> 4 | R -> R: 48 -> 48 | R -> R: 218.5 (4) -> 218.5 (4); 10 -> 11 | G -> G: -, 0 -> -, 0 | 85 |
| 11 | R (a) -> R (a) | 48.0 -> 48.0 | 356.2 (0) -> 356.2 (0) | R -> R: 4 -> 4, 16 -> 16 | R -> R: 16 -> 16 | R -> R: 466.1 (12) -> 466.1 (12); 4 -> 4 | G -> G: -, 0 -> -, 0 | 41 |
| 12 | R (c) -> R (c) | 37.7 -> 37.7 | 103.6 (16) -> 103.6 (16) | R -> R: 0 -> 0, 8 -> 8 | R -> R: 82 -> 82 | R -> R: 216.4 (84) -> 216.4 (84); 14 -> 14 | G -> G: -, 0 -> -, 0 | 85 |
| 14 | R (a) -> R (a) | 48.0 -> 47.9 | 385.1 (0) -> 385.1 (0) | G -> G: 0 -> 0, 0 -> 0 | G -> G: 0 -> 0 | R -> R: 410.4 (12) -> 410.4 (12); 4 -> 4 | G -> G: -, 0 -> -, 0 | 41 |
| 16 | R (a) -> R (a) | 50.2 -> 49.6 | 261.4 (0) -> 261.4 (0) | R -> R: 0 -> 0, 4 -> 4 | R -> R: 4 -> 4 | R -> R: 375.9 (8) -> 375.9 (8); 5 -> 5 | G -> G: -, 0 -> -, 0 | 41 |
| 27 | R (a) -> R (a) | 50.0 -> 49.6 | 297.1 (0) -> 297.1 (0) | R -> R: 4 -> 4, 16 -> 16 | R -> R: 16 -> 16 | R -> R: 410.1 (8) -> 410.1 (8); 4 -> 4 | G -> G: -, 0 -> -, 0 | 41 |
| 29 | R (c) -> R (c) | 41.6 -> 41.6 | 108.5 (8) -> 108.5 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 114 -> 114 | R -> R: 195.0 (12) -> 195.0 (12); 14 -> 14 | G -> G: -, 0 -> -, 0 | 85 |

The hold's, the wrist's and the joint's largest move between the two forms, per fourth age (rough), and the joint's lowest inside the edge:

| night | hold: largest move, mm (age) | wrist: largest move, mm (age) | shoulder: largest move | joint: largest move, mm (age) | ages where the joint moved over 0.05 mm | joint lowest inside edge today -> trial |
|---|---|---|---|---|---|---|
| 21 | 8.7 (24) | 20.5 (24) | 0.0 | 110.3 (24) | 16, 20, 24, 28, 32, 36, 40 | -42.6 (24) -> -34.1 (12) |
| 26 | 0.4 (32) | 0.8 (24) | 0.0 | 4.5 (28) | 20, 24, 28, 32, 36, 40 | -12.5 (12) -> -12.5 (12) |
| 28 | 0.0 (84) | 0.0 (84) | 0.0 | 0.0 (84) | none | -4.0 (12) -> -4.0 (12) |
| 13 | 0.2 (24) | 0.4 (24) | 0.0 | 2.1 (28) | 20, 24, 28, 32, 36 | 52.3 (36) -> 52.1 (36) |
| 3 | 0.0 (84) | 0.0 (84) | 0.0 | 0.0 (84) | none | 9.4 (12) -> 9.4 (12) |
| 7 | 0.4 (28) | 9.3 (20) | 0.0 | 56.2 (20) | 8, 20, 24, 28, 32, 36, 40 | 18.5 (8) -> 19.9 (8) |
| 11 | 0.3 (32) | 0.6 (24) | 0.0 | 3.2 (28) | 16, 24, 28, 32, 36, 40 | 54.9 (36) -> 53.9 (36) |
| 12 | 0.6 (24) | 1.3 (24) | 0.0 | 6.7 (28) | 20, 24, 28, 32, 36, 40 | 14.9 (12) -> 14.9 (12) |
| 14 | 0.2 (24) | 0.5 (24) | 0.0 | 2.8 (28) | 24, 28, 32, 36 | 51.7 (8) -> 51.7 (8) |
| 16 | 0.5 (28) | 1.3 (24) | 0.0 | 7.2 (24) | 24, 28, 32, 36, 40 | 61.1 (36) -> 58.0 (36) |
| 27 | 0.4 (28) | 1.0 (28) | 0.0 | 5.0 (28) | 24, 28, 32, 36, 40 | 59.9 (36) -> 58.3 (36) |
| 29 | 0.0 (84) | 0.0 (84) | 0.0 | 0.0 (84) | none | 13.6 (12) -> 13.6 (12) |

The joint lower than the felt's top OUTSIDE the edge and INSIDE it, and the arm's skin under the felt's top, per fourth age (rough). The sums read
18 ages (0 to 68) on the eight whole-take nights and 7 ages (0 to 24) on nights 11, 14, 16, 27; those four nights on the trial after age 24: UNKNOWN.
Skin against the rail on every line of the "outside" columns: UNKNOWN.

| night | today: joint lower than the felt's top OUTSIDE the edge, age: mm lower at mm from the middle | trial (B): the same | today: joint lower INSIDE the edge | trial (B): the same | today: arm's skin under the felt's top, ages (lowest, mm) | trial (B): the same | ages read |
|---|---|---|---|---|---|---|---|
| 21 | 0: 4.5 at 739; 4: 5.2 at 742; 44: 9.7 at 601; 48: 4.1 at 680; 68: 0.5 at 767 | 0: 4.5 at 739; 4: 5.2 at 742; 44: 9.7 at 601; 48: 4.1 at 680; 68: 0.5 at 767 | 12: 34.1 at 582; 20: 4.8 at 443; 24: 42.6 at 375; 28: 30.9 at 353; 32: 27.2 at 377; 36: 10.4 at 439 | 12: 34.1 at 582 | 12, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60 (-82.8) | 12, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60 (-67.3) | 18, 18 |
| 26 | 44: 4.1 at 606; 48: 8.6 at 680; 52: 5.3 at 733; 56: 4.6 at 752; 60: 6.2 at 762; 64: 9.0 at 769; 68: 9.2 at 758 | 44: 4.1 at 606; 48: 8.6 at 680; 52: 5.3 at 733; 56: 4.6 at 752; 60: 6.2 at 762; 64: 9.0 at 769; 68: 9.2 at 758 | 12: 12.5 at 590 | 12: 12.5 at 590 | 12, 44, 48, 52, 56, 60 (-50.2) | 12, 44, 48, 52, 56, 60 (-50.2) | 18, 18 |
| 28 | 48: 5.9 at 682; 52: 3.3 at 733; 56: 1.4 at 753; 60: 2.0 at 763; 64: 4.1 at 771; 68: 4.0 at 762 | 48: 5.9 at 682; 52: 3.3 at 733; 56: 1.4 at 753; 60: 2.0 at 763; 64: 4.1 at 771; 68: 4.0 at 762 | 12: 4.0 at 596 | 12: 4.0 at 596 | 12, 36, 44, 48, 52, 56, 60 (-41.9) | 12, 36, 44, 48, 52, 56, 60 (-41.9) | 16, 16 |
| 13 | 0: 16.6 at 822; 8: 7.2 at 726; 12: 26.5 at 609; 44: 2.7 at 606; 48: 4.6 at 681; 64: 1.4 at 778; 68: 4.1 at 777 | 0: 16.6 at 822; 8: 7.2 at 726; 12: 26.5 at 609; 44: 2.7 at 606; 48: 4.6 at 681; 64: 1.4 at 778; 68: 4.1 at 777 | none | none | 12, 44, 48, 52, 56, 60 (-36.8) | 12, 44, 48, 52, 56, 60 (-36.8) | 18, 18 |
| 3 | 48: 1.6 at 683; 64: 1.9 at 769; 68: 1.4 at 756 | 48: 1.6 at 683; 64: 1.9 at 769; 68: 1.4 at 756 | none | none | 12, 44, 48, 52, 56, 60 (-35.1) | 12, 44, 48, 52, 56, 60 (-35.1) | 17, 17 |
| 7 | 44: 4.6 at 605; 48: 9.4 at 680; 52: 5.5 at 733; 56: 3.8 at 752; 60: 4.4 at 762; 64: 5.9 at 768; 68: 4.4 at 756 | 44: 4.6 at 605; 48: 9.4 at 680; 52: 5.5 at 733; 56: 3.8 at 752; 60: 4.4 at 762; 64: 5.9 at 768; 68: 4.4 at 756 | none | none | 4, 8, 44, 48, 52, 56, 60 (-46.2) | 4, 8, 20, 44, 48, 52, 56, 60 (-46.2) | 18, 18 |
| 11 | none | none | none | none | none | none | 7, 7 |
| 12 | 44: 2.7 at 606; 48: 4.2 at 681; 60: 0.1 at 764; 64: 0.7 at 763 | 44: 2.7 at 606; 48: 4.2 at 681; 60: 0.1 at 764; 64: 0.7 at 763 | none | none | 12, 44, 48, 52, 56, 60 (-36.7) | 12, 44, 48, 52, 56, 60 (-36.7) | 18, 18 |
| 14 | none | none | none | none | none | none | 7, 7 |
| 16 | none | none | none | none | none | none | 7, 7 |
| 27 | none | none | none | none | none | none | 7, 7 |
| 29 | 48: 7.2 at 681; 52: 5.9 at 733; 56: 5.1 at 752; 60: 6.4 at 762; 64: 8.0 at 765; 68: 5.5 at 749 | 48: 7.2 at 681; 52: 5.9 at 733; 56: 5.1 at 752; 60: 6.4 at 762; 64: 8.0 at 765; 68: 5.5 at 749 | none | none | 12, 36, 44, 48, 52, 56, 60 (-38.9) | 12, 36, 44, 48, 52, 56, 60 (-38.9) | 17, 17 |

### 44.4 Why the floor in the rig does not hold the drawn joint. MEASURED by reading the code at 6a6963ec; the rig's own joint not printed

The joint that is drawn is not the joint the rig solves. After the rig (solveTwoBone, with the finger's cup, middle_1_R, on the place asked),
keysHandOver in keys.ts (called from man.ts about line 2377) levels the hand, lets the wrist's guard clamp, and turns both arm bones again (the
forearm about the joint, the whole arm about the shoulder) so that the body's hold stands on the plan's place. A floor put under the rig's joint is
therefore turned again after it: on night 21 it ends 20.0 to 28.7 mm over the felt, not 10; on night 7 at age 20 it ends 48.3 mm lower than today.
What the rig's own joint is at age 12 on nights 21, 26, 28, where the floor did not bite: UNKNOWN. The rig already has a rail lift (serve.ts lines
1348 to 1355 at 6a6963ec: within the edge + 20 mm and under felt + rail rise + 16 mm it raises the pole by up to 0.22), which does not suffice either.

ON PAPER ONLY, not built, awaiting the lead's word: a floor could stand after the last turn, in keysHandOver in keys.ts alone (keys' part, this
builder's file). What it would do to the hold and to rows (d), (h), (j): UNKNOWN.

### 44.5 B6314 (4): who last changed the rig's lines, by the log. MEASURED: git blame -s -L 1331,1352 6a6963ec -- src/scenes/sal/built/serve.ts

src/scenes/sal/built/serve.ts: the pole and the rail lift, lines 1336 to 1355 (git blame -s -L 1336,1355: all twenty lines), last changed in 16476d16 (Dec 5, "sal(serve): B474 #4 real
opposing-pad hold across all bought items (film & rough)"); the comment lines 1331 to 1333 and 1335 in 5167874c (Dec 5), line 1334 in f53e69ba
(Dec 5); the newest lines of solveTwoBone in 28717cb1, 48368c96, a1c05b0a (Dec 7, "Sal's serve: ..."); the file last changed in 2b803ae4 (Dec 8,
"Sal: he leans up to 27 degrees..."). Every author reads Brandon Church; the log gives no builder's name. By subject they are Sal's scene's first
builder's; none is on a sal2 branch. The owner's name: UNKNOWN from the log alone.

### 44.6 B6314 (6) (STATED, the lead's ruling)

On the 18 nights of seeds 1 to 30 where he never takes the keys there is no reach to read and no row is needed; no made scene is ordered.

### 44.7 B6314 (5): one strip from the seat on film at the touch, nights 21, 26, 28; today's join above, trial (B) below. MEASURED; no word of how any still looks

Words and forecast before the first draw: WORDS.b6314-5-strip.md (28cbe1a7, stamped 10:03 AM). Pushed at 30206571 on agent/sal2-collar-wing-bars:
kit/notes/sal2/prints/b6314/strip.seat.film.age28.n21-26-28.png (1460 x 754), the six whole stills (still.<form>.film.night<n>.age28.png), their
draw3.<form>.night<n>.json, strip.json and STRIP.md. No sheet went to the readers.

Command: RUNS="today.21 trial.21 today.26 trial.26 today.28 trial.28" bash b6314.d.sh (10:03:44 to 10:15:46 AM), then python3 strip.py. Six draws
exit 0, 117 to 121 s each, one Chromium page at a time; disk 1,596 MB before and after each, low 1,589. Each still: film, 1280 x 960, the seat's
eye at 0, 1200, 900 mm, fov 70, night.first, age 28 of "take the keys", captions off.

| night | tick, both forms | joint (forearm_R), today, mm | joint, trial (B), mm | joint's move, mm; px | hand's bone (hand_R) move, mm; px | shoulder's move | pixels differing of 1,228,800 |
|---|---|---|---|---|---|---|---|
| 21 | 41040 | -71.8, 709.1, -345.5 | -2.9, 768.7, -365.2 | 93.1; 48.8 | 15.9; 10.6 | 0.0 | 26,692 (2.172 %) |
| 26 | 26152 | -68.1, 807.5, -369.0 | -70.5, 803.8, -368.6 | 4.5; 2.2 | 0.1; 0.0 | 0.0 | 13,636 (1.110 %) |
| 28 | 35672 | -185.7, 866.6, -344.1 | -185.7, 866.6, -344.1 | 0.0; 0.0 | 0.0; 0.0 | 0.0 | 0 (0.000 %) |

The felt's top is at 740.0 mm: on night 21 the joint stands 30.9 mm lower than it today and 28.7 mm over it on the trial; on night 26, 67.5 and
63.8 mm over; on night 28, 126.6 mm over in both: the rough sums' figures to 0.1 mm. Each cell of the strip is a 420 x 340 window of the still at
drawn size, one pixel for one pixel, the same window above and below, centred on the joint's pixel in today's still; words in the margins alone.

Against the forecast: FELL: each draw 280 to 420 s (117 to 121); night 21's joint 60 to 80 mm apart (93.1). HELD: exit 0; disk; age 28 on all six;
night 21's pixel move 20 to 90 px; the hand's bone 16 mm or less; night 26 3 to 6 mm, 8 px or less; night 28 0.0 mm, 0 pixels; the film's bones on
the rough's to 0.5 mm. Not forecast: 1.110 % of pixels differ on night 26.

What the strip cannot say: one tick, one eye, one tier, three nights. The trial's red of row (i) is at age 12, which is not drawn.

### 44.8 B6314 (3): the film rows of trial (B) on the twelve nights, today's film -> trial (B). MEASURED

Forecast before the first film run: WORDS.b6314-3b-way-B-film.md (30206571, stamped 10:16 AM). Command: RUNS="trial.film.<n> ..." bash b6314.b.sh,
twelve runs, 33 to 140 s, 10:17:23 to 10:29:23 AM; disk 1,572 MB before the first (low 1,558), 1,584 before and after each of the other eleven
(low 1,569). Today's film beside is of section 43.3 (rows (a) to (e) on nights 11 and 12 were not read on today's film: "-" in the table).

MISSES FIRST.

1. Row (i), film, is the rough's to 0.1 mm: RED on night 21 (4 ticks, 34.1 mm under; today 24 ticks, 42.6), night 26 (4 ticks, 12.5; today the
   same), night 28 (4 ticks, 4.0; today the same). Green on the other nine as today; on night 13 ONLY BY THE EDGE'S LINE (26.5 mm lower than the
   felt's top, 9 mm outside the 600 mm edge, by the rough sums; skin against the rail UNKNOWN).
2. The hold at the touch on night 21 stands 44.0 mm from the keys (today 36.9), as rough.
3. Row (j), film: night 21 92 -> 76 points (forecast 78 to 92: fell by 2); night 7 110 -> 98 (forecast within 6: fell); night 26 213 -> 216;
   the other nine the same. Red where red today; green on night 14.
4. Row (h): red on all twelve, the largest step the same to 0.1 mm; ticks over 60 mm: night 26 12 -> 13, night 7 10 -> 11, as rough.
5. Rows (f)+(g): the same as today's film on all twelve. Row (d): the same to 0.1 mm on the ten nights where today's film read it (not read
   on nights 11 and 12), and the rough's on all twelve. Rows (a) to (e): red on all twelve, the first stop as rough.
6. No test that is green on today's film is red on the trial (rows (a) to (e) on nights 11 and 12 not read on today's film).

Forecasts that fell: (j) on nights 21 and 7; runs 60 to 240 s (eight of twelve took 33 to 55 s); disk low 1,575 MB or more (1,558 on the first
run, after the prints' commit). Forecasts that held: rows (i), (d), (h), (f)+(g), (a) to (e); no green turned red.

Film, each cell today -> trial (B). Tests: G green, R red, - not read.

| night | (a)-(e) test, first stop | hold from keys at touch, mm | (d) hold's largest step, mm (age) | (f)+(g) test: (f), (g) | (j) test: points | (h) test: largest step, mm (age); ticks over 60 | (i) test: ticks under, lowest mm under | ticks read by (h), (i) |
|---|---|---|---|---|---|---|---|---|
| 21 | R (c) -> R (c) | 36.9 -> 44.0 | 102.1 (16) -> 102.1 (16) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 92 -> 76 | R -> R: 211.7 (16) -> 211.6 (16); 11 -> 11 | R -> R: 24, 42.6 -> 4, 34.1 | 85 |
| 26 | R (c) -> R (c) | 37.6 -> 37.6 | 101.9 (16) -> 101.9 (16) | R -> R: 4 -> 4, 80 -> 80 | R -> R: 213 -> 216 | R -> R: 154.6 (16) -> 154.6 (16); 12 -> 13 | R -> R: 4, 12.5 -> 4, 12.5 | 85 |
| 28 | R (c) -> R (c) | 41.1 -> 41.1 | 109.0 (8) -> 109.0 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 182 -> 182 | R -> R: 177.3 (12) -> 177.3 (12); 13 -> 13 | R -> R: 4, 4.0 -> 4, 4.0 | 85 |
| 13 | R (c) -> R (c) | 37.6 -> 37.6 | 103.3 (16) -> 103.3 (16) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 138 -> 138 | R -> R: 210.1 (16) -> 210.1 (16); 8 -> 8 | G -> G: -, 0 -> -, 0 | 85 |
| 3 | R (c) -> R (c) | 42.7 -> 42.7 | 108.8 (8) -> 108.8 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 48 -> 48 | R -> R: 178.7 (12) -> 178.7 (12); 13 -> 13 | G -> G: -, 0 -> -, 0 | 85 |
| 7 | R (c) -> R (c) | 38.6 -> 38.1 | 86.5 (44) -> 86.5 (44) | R -> R: 0 -> 0, 4 -> 4 | R -> R: 110 -> 98 | R -> R: 218.5 (4) -> 218.5 (4); 10 -> 11 | G -> G: -, 0 -> -, 0 | 85 |
| 11 | -  -> R (a) | - -> 48.0 | - (-) -> 356.2 (0) | R -> R: 4 -> 4, 72 -> 72 | R -> R: 72 -> 72 | R -> R: 466.1 (12) -> 466.1 (12); 4 -> 4 | G -> G: -, 0 -> -, 0 | 41 |
| 12 | -  -> R (c) | - -> 37.7 | - (-) -> 103.6 (16) | R -> R: 0 -> 0, 56 -> 56 | R -> R: 197 -> 197 | R -> R: 216.4 (84) -> 216.4 (84); 14 -> 14 | G -> G: -, 0 -> -, 0 | 85 |
| 14 | R (a) -> R (a) | 48.0 -> 47.9 | 385.1 (0) -> 385.1 (0) | G -> G: 0 -> 0, 0 -> 0 | G -> G: 0 -> 0 | R -> R: 410.4 (12) -> 410.4 (12); 4 -> 4 | G -> G: -, 0 -> -, 0 | 41 |
| 16 | R (a) -> R (a) | 50.2 -> 49.6 | 261.4 (0) -> 261.4 (0) | R -> R: 0 -> 0, 44 -> 44 | R -> R: 44 -> 44 | R -> R: 375.9 (8) -> 375.9 (8); 5 -> 5 | G -> G: -, 0 -> -, 0 | 41 |
| 27 | R (a) -> R (a) | 50.0 -> 49.6 | 297.1 (0) -> 297.1 (0) | R -> R: 4 -> 4, 68 -> 68 | R -> R: 68 -> 68 | R -> R: 410.1 (8) -> 410.1 (8); 4 -> 4 | G -> G: -, 0 -> -, 0 | 41 |
| 29 | R (c) -> R (c) | 41.6 -> 41.6 | 108.5 (8) -> 108.5 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 201 -> 201 | R -> R: 195.0 (12) -> 195.0 (12); 14 -> 14 | G -> G: -, 0 -> -, 0 | 85 |

## 45. B6324 (4), B6335: THE FLOOR UNDER THE ELBOW'S JOINT AFTER THE LAST TURN, IN keysHandOver IN keys.ts ALONE, AS ONE SCRATCH TRIAL; THE RAIL'S READ ON NIGHT 13 (written Dec 11, 2026)

Scratch. Nothing here is named, offered or laid; no bar is moved or reworded; no row is skipped or pinned. Way (B), trial 5c91bd85, is CLOSED NOT MET
(STATED, the lead's B6324 (2): the elbow row red on 3 of 12 nights).

### 45.1 What is built. Trial 3e8aa419 on agent/sal2-elbow-floor-keys-trial, parent 6a6963ec, keys.ts alone, 49 lines added, none taken out

After the last turn of keysHandOver (with the wrist's guard): where the elbow's joint stands lower than the floor, the whole arm is turned about the
line from shoulder to wrist, the shorter way round, until the joint stands on the floor (or at the top of its circle where that is lower); then the
hand is levelled, the guard clamps and the arm's two bones bring the hold onto the plan's place again (three turns); up to three passes. The floor:
inside the table's edge (600 mm) 55 mm over the felt's top; outside it falls in a straight line over 120 mm to 30 mm under the felt's top and ends
at 720 mm (it crosses the felt's top at 678 mm). The lift is taken by the part's weight. One import (TABLE, from the table's layout: read, not
changed). KEYS_HOLD_OVER_M, the plan, the ticks, man.ts, the rig: not changed. MEASURED: npx tsc --noEmit exit 0 (8 s).
Words and forecast before the first run: WORDS.b6324-4-floor-in-keys.md (7653f9f1, stamped 10:35 AM).

### 45.2 The rough rows on the twelve nights, today's join -> trial. MEASURED

Command: RUNS="tsc trial.rough.<n> ... today.rough.13" SUMS=1 bash b6324.c.sh, 10:35 to 10:52 AM, twelve trial runs of 42 to 174 s; disk 1,583 MB before
and after each, low 1,569. Tables by cmpC.py, every.py, whC.py (pushed under scratch/b6324/). The scratch sums here read EVERY age 0 to 84 (the
body is drawn in steps of four ticks, so each figure stands for four ages).

THE LEAD'S BAR (B6324 (4)): green on 12 with 0 skin points under the felt. RESULT: RED. The elbow row is green on 12; the skin is 0 on no night.

MISSES FIRST.

1. THE ARM'S SKIN UNDER THE FELT'S TOP INSIDE THE EDGE IS NOT 0 ON ANY OF THE TWELVE NIGHTS: on 16 ticks a night (ages 48 to 63, the way home),
   840 to 1,028 point-ticks a night, the lowest 34.4 to 37.7 mm under. On ages 0 to 47: 0 points on all twelve.
   Why, MEASURED: on ages 48 to 63 the joint stands 677 to 764 mm from the middle (today's fourth-age sums), at or beyond where this floor
   crosses the felt's top, 10 mm under to 5 mm over the felt's top; the trial's figures there are today's (night 13, ages 48 to 51: 54 points, lowest 36.8 mm under, in both). What the floor took away
   is the skin on ages 12 to 15 and 44 to 47 (night 13 today: 4 and 26 points).
2. THE HOLD MOVES ON ALL TWELVE NIGHTS (over 1.0 mm is a red): night 21 by 16.6 mm at age 24 (14.9 at age 28), and at the touch it stands 51.8 mm
   from the keys where today reads 36.9; the other eleven nights by 6.1 to 8.6 mm at age 44, the touch unchanged to 0.1 mm.
   Why: UNKNOWN. Not the reach: the arm is not at its length there (MEASURED: shoulder to wrist 320 to 373 mm of 545 mm on night 21 ages 20 to 32,
   335 mm at age 44 on nights 26 and 13). Three turns of the arm after the floor may not close.
3. ROW (h) IS WORSE ON EIGHT NIGHTS: the joint's largest step in a tick rises by 23 to 89 mm (night 26 154.6 -> 243.1, 21 211.7 -> 269.0,
   12 216.4 -> 259.3, 28 177.3 -> 248.4, 3 178.7 -> 235.0, 29 195.0 -> 244.3, 13 210.1 -> 243.1, at age 12; night 7 218.5 -> 241.7, at age 4);
   night 14 410.4 -> 412.4; nights 11, 16, 27 the same. Ticks over 60 mm: night 26 12 -> 13, 13 8 -> 9, 11 4 -> 5, 7 10 -> 9. Red on all twelve
   as today. The floor lifts the joint in one step of the body where it comes in over the edge.
4. The wrist's place moves by 12.3 to 18.1 mm (age 44) on eleven nights and by 32.8 mm on night 21 (age 24). The wrist's angles stand at the
   guard's limit (dev -15.00) as today.
5. ROW (i): GREEN ON ALL TWELVE, 0 ticks (today red on nights 21, 26, 28: 24, 4, 4 ticks). On no night only by the edge's line: no age with the
   joint lower than the felt's top within 678 mm of the middle. The joint's lowest inside the edge: 55.0 to 63.7 mm over the felt. Beyond 678 mm
   the joint stands lower than the felt's top on the home side as today (third table, last column).
6. Row (j): night 21 48 -> 28, 26 82 -> 79, 7 48 -> 44; the other nine the same; night 14 stays 0 (green). Row (d): night 21 102.1 -> 101.8,
   night 7 86.5 -> 83.6, the others the same. Rows (f)+(g): night 7 turns GREEN ((g) 4 -> 0); the other eleven the same. Rows (a) to (e): red on
   all twelve, the same first stop. No test that is green today is red on the trial.

Forecasts that fell: skin 0 on nights 11, 14, 16, 27 (840 to 860 point-ticks; today's sums show skin there on ages 44 to 60 too, under the action
"idle", which had not been read); the hold 1.0 mm or less on at least six nights and 12 mm at most; the touch within 10 mm on night 21 (14.9 off);
row (h)'s largest step +80 mm at most (night 26 +88.5). Forecasts that held: row (i) green on twelve, not by the edge's line; the skin red on the
way home; the wrist within 40 mm; (d) within 10 mm; (j) within 25; (f)+(g) no worse; (a) to (e) as today; no green turned red; runs; disk.

VERDICT, my read: NOT MET by the lead's bar. No film stills and no strip were made (the bar's condition for them is not met). The trial stays
scratch; no second form is built. Row (i) is green on nights 3 and 7 alone as the row is written on the branch of record.

Rough, each cell today -> trial. Tests: G green, R red.

| night | (a)-(e) test, first stop | hold from keys at touch, mm | (d) hold's largest step, mm (age) | (f)+(g) test: (f), (g) | (j) test: points | (h) test: largest step, mm (age); ticks over 60 | (i) test: ticks under, lowest mm under | ticks read by (h), (i) |
|---|---|---|---|---|---|---|---|---|
| 21 | R (c) -> R (c) | 36.9 -> 51.8 | 102.1 (16) -> 101.8 (16) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 48 -> 28 | R -> R: 211.7 (16) -> 269.0 (12); 11 -> 11 | R -> G: 24, 42.6 -> -, 0 | 85 |
| 26 | R (c) -> R (c) | 37.6 -> 37.6 | 101.9 (16) -> 101.9 (16) | R -> R: 4 -> 4, 16 -> 16 | R -> R: 82 -> 79 | R -> R: 154.6 (16) -> 243.1 (12); 12 -> 13 | R -> G: 4, 12.5 -> -, 0 | 85 |
| 28 | R (c) -> R (c) | 41.1 -> 41.1 | 109.0 (8) -> 109.0 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 92 -> 92 | R -> R: 177.3 (12) -> 248.4 (12); 13 -> 13 | R -> G: 4, 4.0 -> -, 0 | 85 |
| 13 | R (c) -> R (c) | 37.6 -> 37.6 | 103.3 (16) -> 103.3 (16) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 70 -> 70 | R -> R: 210.1 (16) -> 243.1 (12); 8 -> 9 | G -> G: -, 0 -> -, 0 | 85 |
| 3 | R (c) -> R (c) | 42.7 -> 42.7 | 108.8 (8) -> 108.8 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 26 -> 26 | R -> R: 178.7 (12) -> 235.0 (12); 13 -> 13 | G -> G: -, 0 -> -, 0 | 85 |
| 7 | R (c) -> R (c) | 38.6 -> 38.6 | 86.5 (44) -> 83.6 (44) | R -> G: 0 -> 0, 4 -> 0 | R -> R: 48 -> 44 | R -> R: 218.5 (4) -> 241.7 (4); 10 -> 9 | G -> G: -, 0 -> -, 0 | 85 |
| 11 | R (a) -> R (a) | 48.0 -> 48.0 | 356.2 (0) -> 356.2 (0) | R -> R: 4 -> 4, 16 -> 16 | R -> R: 16 -> 16 | R -> R: 466.1 (12) -> 466.1 (12); 4 -> 5 | G -> G: -, 0 -> -, 0 | 41 |
| 12 | R (c) -> R (c) | 37.7 -> 37.7 | 103.6 (16) -> 103.6 (16) | R -> R: 0 -> 0, 8 -> 8 | R -> R: 82 -> 82 | R -> R: 216.4 (84) -> 259.3 (12); 14 -> 14 | G -> G: -, 0 -> -, 0 | 85 |
| 14 | R (a) -> R (a) | 48.0 -> 48.0 | 385.1 (0) -> 385.1 (0) | G -> G: 0 -> 0, 0 -> 0 | G -> G: 0 -> 0 | R -> R: 410.4 (12) -> 412.4 (12); 4 -> 4 | G -> G: -, 0 -> -, 0 | 41 |
| 16 | R (a) -> R (a) | 50.2 -> 50.2 | 261.4 (0) -> 261.4 (0) | R -> R: 0 -> 0, 4 -> 4 | R -> R: 4 -> 4 | R -> R: 375.9 (8) -> 375.9 (8); 5 -> 5 | G -> G: -, 0 -> -, 0 | 41 |
| 27 | R (a) -> R (a) | 50.0 -> 50.0 | 297.1 (0) -> 297.1 (0) | R -> R: 4 -> 4, 16 -> 16 | R -> R: 16 -> 16 | R -> R: 410.1 (8) -> 410.1 (8); 4 -> 4 | G -> G: -, 0 -> -, 0 | 41 |
| 29 | R (c) -> R (c) | 41.6 -> 41.6 | 108.5 (8) -> 108.5 (8) | G -> G: 0 -> 0, 0 -> 0 | R -> R: 114 -> 114 | R -> R: 195.0 (12) -> 244.3 (12); 14 -> 14 | G -> G: -, 0 -> -, 0 | 85 |

The hold's, the wrist's and the joint's largest move between the two forms, per fourth age (rough), and the joint's lowest inside the edge:

| night | hold: largest move, mm (age) | wrist: largest move, mm (age) | shoulder: largest move | joint: largest move, mm (age) | ages where the joint moved over 0.05 mm | joint lowest inside edge today -> trial |
|---|---|---|---|---|---|---|
| 21 | 16.6 (24) | 32.8 (24) | 0.0 | 181.4 (12) | 12, 20, 24, 28, 32, 36, 40, 44 | -42.6 (24) -> 59.4 (40) |
| 26 | 8.3 (44) | 17.8 (44) | 0.0 | 135.3 (12) | 12, 24, 32, 36, 44, 48 | -12.5 (12) -> 55.9 (16) |
| 28 | 7.0 (44) | 14.2 (44) | 0.0 | 101.0 (12) | 12, 20, 36, 44, 48 | -4.0 (12) -> 55.0 (20) |
| 13 | 8.4 (44) | 17.8 (44) | 0.0 | 151.9 (12) | 12, 20, 24, 28, 32, 36, 40, 44 | 52.3 (36) -> 55.1 (20) |
| 3 | 6.1 (44) | 12.3 (44) | 0.0 | 80.7 (12) | 12, 16, 36, 44 | 9.4 (12) -> 55.0 (16) |
| 7 | 8.2 (44) | 17.7 (44) | 0.0 | 79.5 (44) | 4, 8, 16, 36, 44, 48 | 18.5 (8) -> 55.8 (8) |
| 11 | 8.4 (44) | 17.9 (44) | 0.0 | 78.3 (44) | 32, 36, 40, 44 | 54.9 (36) -> 58.7 (40) |
| 12 | 8.6 (44) | 18.1 (44) | 0.0 | 80.7 (12) | 12, 32, 36, 40, 44 | 14.9 (12) -> 57.1 (40) |
| 14 | 8.4 (44) | 17.8 (44) | 0.0 | 78.1 (44) | 8, 32, 36, 40, 44 | 51.7 (8) -> 55.0 (8) |
| 16 | 7.8 (44) | 17.3 (44) | 0.0 | 79.6 (44) | 36, 44, 48 | 61.1 (36) -> 63.7 (36) |
| 27 | 7.8 (44) | 17.2 (44) | 0.0 | 79.5 (44) | 32, 36, 44, 48 | 59.9 (36) -> 62.6 (4) |
| 29 | 7.1 (44) | 14.4 (44) | 0.0 | 71.0 (12) | 12, 16, 20, 36, 44, 48 | 13.6 (12) -> 55.0 (16) |

Every age 0 to 84 (rough): the arm's skin under the felt's top inside the edge; in the rail's band (517 to 600 mm) under the rail's top (felt + 12 mm);
the joint lower than the felt's top inside the edge, outside it within 678 mm, and beyond. "today" was read on night 13 alone.

| night | form | ages read | skin under the felt's top inside the edge: ages; point-ticks; lowest mm | skin under the rail's top in the band: ages; point-ticks | joint lower than the felt's top INSIDE the edge: ages; lowest mm | joint lower, outside the edge within 678 mm: ages; lowest mm at mm | joint lower beyond 678 mm: ages |
|---|---|---|---|---|---|---|---|
| 21 | trial | 0 to 84 | 48 to 63; 948; -36.3 | 40 to 43, 48 to 67; 1236 | none; - | none; - | 0 to 7, 48 to 51, 68 to 71 |
| 26 | trial | 0 to 84 | 48 to 63; 996; -36.1 | 16 to 19, 40 to 67; 1300 | none; - | none; - | 48 to 75, 84 |
| 28 | trial | 0 to 84 | 48 to 63; 1028; -37.7 | 16 to 19, 44 to 67; 1284 | none; - | none; - | 0 to 3, 48 to 75 |
| 13 | today | 0 to 84 | 12 to 15, 44 to 63; 1092; -36.8 | 12 to 15, 40 to 67; 1332 | none; - | 12 to 15, 44 to 47; -26.5 at 609 | 0 to 3, 8 to 11, 48 to 51, 64 to 79, 84 |
| 13 | trial | 0 to 84 | 48 to 63; 972; -36.8 | 40 to 67; 1292 | none; - | none; - | 0 to 3, 8 to 11, 48 to 51, 64 to 79, 84 |
| 3 | trial | 0 to 84 | 48 to 63; 968; -35.1 | 16 to 19, 40 to 67; 1228 | none; - | none; - | 48 to 51, 64 to 71 |
| 7 | trial | 0 to 84 | 48 to 63; 976; -35.8 | 4 to 11, 40 to 67; 1292 | none; - | none; - | 48 to 71 |
| 11 | trial | 0 to 84 | 48 to 63; 856; -35.6 | 48 to 67; 1184 | none; - | none; - | 48 to 51, 64 to 71 |
| 12 | trial | 0 to 84 | 48 to 63; 968; -36.7 | 16 to 19, 40 to 63; 1168 | none; - | none; - | 48 to 51, 60 to 67 |
| 14 | trial | 0 to 84 | 48 to 63; 840; -34.9 | 8 to 11, 48 to 67; 1200 | none; - | none; - | 48 to 51 |
| 16 | trial | 0 to 84 | 48 to 63; 852; -34.4 | 48 to 63; 1156 | none; - | none; - | 48 to 67 |
| 27 | trial | 0 to 84 | 48 to 63; 860; -34.4 | 4 to 7, 48 to 67; 1212 | none; - | none; - | 48 to 71 |
| 29 | trial | 0 to 84 | 48 to 63; 1024; -37.7 | 16 to 19, 44 to 67; 1252 | none; - | none; - | 48 to 71 |

### 45.3 B6335 (3), read-only: skin against the rail on night 13, today's join, every age. MEASURED

The rail is taken as the plain ring of src/scenes/table/layout.ts (read, not changed): from the felt's edge at 517 mm to the table's edge at 600 mm,
its top 12 mm over the felt's top. Against the rail's drawn mesh: UNKNOWN. The skin: the drawn points of upper_arm_R and forearm_R as the scratch
sums pick them; whether a point is sleeve or arm: UNKNOWN.

At ages 12 to 15, where row (i) is green only by the edge's line (the joint 26.5 mm lower than the felt's top, 9 mm outside the edge): 4 skin
points stand under the felt's top inside the edge, the lowest 31.7 mm under, and 5 points stand in the rail's band under the rail's top.
On the way home: on ages 44 to 63, 26 to 78 points under the felt's top inside the edge (lowest 36.8 mm under); in the rail's band under its top,
1 point on ages 40 to 43 and 4 to 107 points on ages 44 to 67. Sums: 1,092 point-ticks under the felt's top, 1,332 in the band.
Forecast fell: "none on ages 15 to 40" (age 15 has 5, age 40 has 1), and nothing was forecast after age 40.

| age | skin points under the felt's top inside the edge | skin points in the rail's band under the rail's top | skin's lowest inside the edge, mm over the felt | joint, mm over the felt | joint, mm from the middle |
|---|---|---|---|---|---|
| 12 | 4 | 5 | -31.7 | -26.5 | 608.9 |
| 13 | 4 | 5 | -31.7 | -26.5 | 608.9 |
| 14 | 4 | 5 | -31.7 | -26.5 | 608.9 |
| 15 | 4 | 5 | -31.7 | -26.5 | 608.9 |
| 40 | 0 | 1 | 6.9 | 56.5 | 533.1 |
| 41 | 0 | 1 | 6.9 | 56.5 | 533.1 |
| 42 | 0 | 1 | 6.9 | 56.5 | 533.1 |
| 43 | 0 | 1 | 6.9 | 56.5 | 533.1 |
| 44 | 26 | 6 | -34.7 | -2.7 | 606.3 |
| 45 | 26 | 6 | -34.7 | -2.7 | 606.3 |
| 46 | 26 | 6 | -34.7 | -2.7 | 606.3 |
| 47 | 26 | 6 | -34.7 | -2.7 | 606.3 |
| 48 | 54 | 4 | -36.8 | -4.6 | 681.0 |
| 49 | 54 | 4 | -36.8 | -4.6 | 681.0 |
| 50 | 54 | 4 | -36.8 | -4.6 | 681.0 |
| 51 | 54 | 4 | -36.8 | -4.6 | 681.0 |
| 52 | 60 | 82 | -12.5 | 0.9 | 733.8 |
| 53 | 60 | 82 | -12.5 | 0.9 | 733.8 |
| 54 | 60 | 82 | -12.5 | 0.9 | 733.8 |
| 55 | 60 | 82 | -12.5 | 0.9 | 733.8 |
| 56 | 78 | 107 | -13.2 | 3.0 | 753.1 |
| 57 | 78 | 107 | -13.2 | 3.0 | 753.1 |
| 58 | 78 | 107 | -13.2 | 3.0 | 753.1 |
| 59 | 78 | 107 | -13.2 | 3.0 | 753.1 |
| 60 | 51 | 101 | -10.8 | 2.0 | 763.3 |
| 61 | 51 | 101 | -10.8 | 2.0 | 763.3 |
| 62 | 51 | 101 | -10.8 | 2.0 | 763.3 |
| 63 | 51 | 101 | -10.8 | 2.0 | 763.3 |
| 64 | 0 | 27 | 3.9 | -1.4 | 778.3 |
| 65 | 0 | 27 | 3.9 | -1.4 | 778.3 |
| 66 | 0 | 27 | 3.9 | -1.4 | 778.3 |
| 67 | 0 | 27 | 3.9 | -1.4 | 778.3 |

### 45.4 ON PAPER ONLY, not built; a second build comes only after its bars in words are pushed and the lead's word (B6173 (7))

(a) The floor carried out to about 780 mm so that it holds on ages 48 to 63; by the sums the joint would need 15 to 40 mm more height there.
    What that does to the end of the way home (the joint at home stands 0.5 to 16.6 mm lower than the felt's top at 739 to 822 mm) and to row (h): UNKNOWN.
(b) More turns of the arm after the floor, until the hold stands within 0.5 mm of its place. Whether they close: UNKNOWN.
(c) The lift spread over the ages before the edge, since row (h) rises where the lift comes in one step at age 12.
No line of serve.ts is needed for this form; none is named.

## 46. B6352: TRIAL 3e8aa419 CLOSED NOT MET; THE TURNS READ (MORE TURNS DO NOT BRING THE HOLD BACK: NO SECOND FORM BUILT); ROW (c) ON SEED 3; THE TOUCH FROM THE ACTION'S OWN MARKS, ON PAPER (written Dec 11, 2026)

Scratch. Nothing here is named, offered or laid; no bar is moved or reworded; no row is skipped or pinned; no form is built.

### 46.1 The lead's ruling on section 45 (STATED, B6352 (1))

Trial 3e8aa419 is RED by the lead's bar and is CLOSED NOT MET, scratch only. In the record: my five fallen forecasts of section 45, the correction
(677 mm) and the line I had left out; and what the trial did take away: the skin on ages 12 to 15 and 44 to 47, and row (i)'s red on three nights.
Skin under the felt's top on ages 48 to 63 on every night is today's figure there too: today's fault, found, not mended.

### 46.2 The turns read (B6352 (3)). Words and forecast first: 87f5e222, kit/notes/sal2/WORDS.b6352-3-turns-read.md, stamped 11:07 AM MT

On 6a6963ec with keysend.ts of 7ed25e2f and one variant of keys.ts laid in the working tree alone; the scratch sums alone; rough; nights 21 and 13.
MEASURED, 11:07 to 11:09 AM MT, six runs of 17 to 22 s, disk 1,582 MB before, low 1,568, 1,582 after:

| night | form | hold from today's: largest, mm (age) | at age 24 | at age 28 (the touch) | at age 44 | ages over 0.5 mm | wrist from today's: largest (age) | joint's lowest inside the edge, mm over the felt (age) |
|---|---|---|---|---|---|---|---|---|
| 21 | floor, 3 turns (trial 3e8aa419) | 16.6 (24) | 16.6 | 14.9 | 10.1 | 12, 24, 28, 32, 36, 40, 44 | 32.8 (24) | 59.4 (40) |
| 21 | floor, 6 turns | 16.5 (24) | 16.5 | 14.8 | 10.0 | 24, 28, 32, 36, 40, 44 | 32.4 (24) | 59.4 (40) |
| 21 | floor, 12 turns | 16.5 (24) | 16.5 | 14.8 | 10.0 | 24, 28, 32, 36, 40, 44 | 32.4 (24) | 59.4 (40) |
| 21 | today's keys.ts, 12 turns of the arm alone | 0.2 (12) | 0.0 | 0.0 | 0.1 | none | 0.2 (12) | -42.6 (24) |
| 13 | floor, 3 turns (trial 3e8aa419) | 8.4 (44) | 0.8 | 0.0 | 8.4 | 24, 32, 36, 44 | 17.8 (44) | 55.1 (20) |
| 13 | floor, 6 turns | 8.3 (44) | 0.8 | 0.0 | 8.3 | 24, 32, 36, 44 | 17.6 (44) | 55.1 (20) |
| 13 | floor, 12 turns | 8.3 (44) | 0.8 | 0.0 | 8.3 | 24, 32, 36, 44 | 17.6 (44) | 55.1 (20) |
| 13 | today's keys.ts, 12 turns of the arm alone | 0.1 (4) | 0.0 | 0.0 | 0.1 | none | 0.0 (4) | 52.3 (36) |

- FELL, forecast 1 (6 turns: night 21 the largest 1.5 to 7 mm; night 13 0.8 to 4 mm): 16.5 and 8.3 mm.
- FELL, forecast 2 (12 turns: within 0.5 mm on both nights): 16.5 and 8.3 mm. Nine more turns take off 0.1 mm.
- HELD, forecast 3: today's own keys.ts with 12 turns where it has 2 stands within 0.2 mm (night 21) and 0.1 mm (night 13) of today's on every
  fourth age. So today's place stands still, and "within 0.5 mm of today's" is a bar a form can be held to.
- HELD, forecast 4: the joint's lowest inside the edge on the floor's variants 59.4 and 55.1 mm over the felt.
- Forecast 5: runs 17 to 22 s against 20 to 90 forecast (two under by 2 and 3 s); disk low 1,568 (1,555 or more forecast); tree at rest after.

By the lead's rule (B6352 (3)) I stop: the hold does not come within 0.5 mm at 12 turns on either night, and NO SECOND FORM IS BUILT.

### 46.3 What else may move it: the direction, MEASURED; the cause, a candidate by files

| night | age | hold on the floor less today: x, y (up), z mm | hand lowest over felt: today -> floor 12 | wrist flex: today -> floor | wrist dev: today -> floor | hold over the keys (y): today -> floor |
|---|---|---|---|---|---|---|
| 21 | 12 | -0.0, +0.2, +0.1 | 94.7 -> 75.6 | 45.0 -> 37.5 | 10.8 -> -15.0 | 120.0 -> 120.2 |
| 21 | 20 | -0.0, +0.0, +0.0 | 19.0 -> 11.1 | 34.3 -> 23.3 | -15.0 -> -15.0 | 55.6 -> 55.6 |
| 21 | 24 | +2.1, +15.0, +6.5 | 6.8 -> 11.0 | 31.3 -> 15.3 | -7.6 -> -15.0 | 35.8 -> 50.8 |
| 21 | 28 | +1.6, +13.6, +5.6 | 8.6 -> 12.6 | 25.8 -> 11.2 | -7.9 -> -15.0 | 34.7 -> 48.4 |
| 21 | 32 | +1.9, +13.8, +5.8 | 7.9 -> 11.9 | 26.7 -> 12.6 | -11.2 -> -15.0 | 35.1 -> 48.9 |
| 21 | 36 | +2.0, +10.7, +4.7 | 7.2 -> 10.0 | 27.7 -> 15.9 | -15.0 -> -15.0 | 38.7 -> 49.3 |
| 21 | 40 | +0.5, +2.1, +0.9 | 7.2 -> 7.8 | 21.9 -> 18.3 | -15.0 -> -15.0 | 45.1 -> 47.2 |
| 21 | 44 | +2.3, +9.0, +3.6 | 6.2 -> 8.6 | 30.9 -> 19.7 | -15.0 -> -15.0 | 41.5 -> 50.5 |
| 13 | 12 | +0.0, +0.0, +0.0 | 68.1 -> 60.7 | 42.5 -> 33.3 | 12.0 -> -15.0 | 101.0 -> 101.0 |
| 13 | 20 | +0.0, +0.0, +0.0 | 11.6 -> 11.4 | 19.0 -> 18.8 | -15.0 -> -15.0 | 49.4 -> 49.4 |
| 13 | 24 | +0.1, +0.7, +0.2 | 7.6 -> 7.8 | 9.9 -> 9.3 | -15.0 -> -15.0 | 38.0 -> 38.7 |
| 13 | 28 | +0.0, -0.0, -0.0 | 8.7 -> 8.7 | 5.0 -> 5.0 | -14.3 -> -14.7 | 36.2 -> 36.2 |
| 13 | 32 | +0.1, +0.9, +0.3 | 8.2 -> 8.5 | 8.1 -> 7.3 | -15.0 -> -15.0 | 37.0 -> 37.9 |
| 13 | 36 | +0.2, +1.1, +0.4 | 7.5 -> 7.8 | 13.5 -> 12.2 | -15.0 -> -15.0 | 40.3 -> 41.4 |
| 13 | 40 | +0.0, +0.0, +0.0 | 6.9 -> 6.9 | 16.5 -> 16.4 | -15.0 -> -15.0 | 43.9 -> 43.9 |
| 13 | 44 | +2.0, +7.6, +2.8 | 5.7 -> 7.7 | 27.8 -> 18.5 | -15.0 -> -15.0 | 39.8 -> 47.4 |

- MEASURED: on the floor the hold stands HIGHER, not aside: night 21 +15.0 mm up at age 24 (+6.5 in z, +2.1 in x), +13.6 up at the touch; night 13
  +7.6 up at age 44. The hand's lowest point stands 7.7 to 12.6 mm over the felt on the ages that moved (today 5.7 to 8.6). The wrist's side bend
  stands at -15.0 deg, the guard's stop, on every age that moved (today -7.6 to -11.2 on night 21, ages 24 to 32).
- So (RECKONED from the two tables): the turns inside keysHandOver do bring the hold onto the plan's place, with 3 turns as with 12; what moves it
  comes after keysHandOver.
- BY FILES, a candidate, not measured: `liftBlendClearance(servePlan.side)`, src/scenes/sal/built/man.ts line 2387 (body 570 to 634; section 21
  of this paper), runs after keysHandOver because the keys' plan has carrying: false. It turns the whole arm about the shoulder, up to 5 rounds,
  until every probe (the hold, the hand's and fingers' bones) and every finger's tip stands 2 mm over the felt. With the elbow lifted and the wrist
  at its stop the fingers tip down; the lift answers and the hold rises with the arm. Which line lifts is UNKNOWN: a print of the hold at
  keysHandOver's end beside the hold as drawn would say; that read is not run (my default, said to the lead at 11:11 AM).
- The same candidate stands behind today's hold over the keys: 34.7 to 40.3 mm over them at ages 24 to 36 on nights 21 and 13 where keys.ts asks
  8 mm (KEYS_HOLD_OVER_M, not changed), with the hand's lowest point 6.8 to 8.7 mm over the felt. (My mail of 11:11 AM wrote "34.7 to 38.7" there: the range is 34.7 to 40.3, the top on night 13 at age 36.) Section 5 and section 21 of this paper said so
  for nights 3, 7, 11, 12.
- On paper only, not built: (i) the floor's swivel made smaller on the ages where the wrist stands at its stop, so the fingers do not tip;
  (ii) after the floor the hand levelled by its fingers' tips, not its knuckles. What either does to rows (h), (j) and the hold: UNKNOWN.
  The floor carried out to about 780 mm stays on paper (STATED, B6352 (2)).

### 46.4 B6352 (5), first: my own row (c) on seed 3. Words and forecast first: f6f75d7f, kit/notes/sal2/WORDS.b6352-5-row-c-seed3.md, stamped 11:11 AM MT

The keys' part is on no branch of record of mine (ff16c96a has no keys.ts and no tests/scene.sal.keys-part.test.ts). "My own tree" for the part is
the scratch tip 6a6963ec. MEASURED, 11:11 to 11:12 AM MT, 31 s, disk low 1,568 MB, on 6a6963ec as it stands, nothing laid:
`npx vitest run --project unit --project nights tests/scene.sal.keys-part.test.ts -t "rough: night.first, seed 3: no tick shows the keys moving with no hand at them"`
(runner b6352.f.sh): 1 failed, 27 skipped by the name. RED at (c).

| | the lay 65ae1d7d (STATED, the first table's builder, 15c24d78) | 6a6963ec as it stands (MEASURED) | today's join, 6a6963ec + keysend.ts of 7ed25e2f (MEASURED, 9:28 AM file) |
|---|---|---|---|
| the row's test, rough, seed 3 | red at (c) | red at (c) | red, first stop (c) |
| ticks the drawn keys moved | 29 | 7 | 7 |
| of them with his hold over 30 mm from them | 10 | 3 | 3 |
| the furthest | 41.8 mm, tick 101,194 | 37.8 mm, tick 101,220 | 38.8 mm, tick 101,220 |
| at the touch, hold from where the keys lie | 42.7 mm (37.2 over them) | 42.7 mm (37.2 over them) | 42.7 mm |
| the giver's touch, let go | 101,193, 101,222 | 101,192, 101,220 | 101,192, 101,220 |

- HELD, forecast 1: red at (c), 42.7 mm at the touch. FELL, forecast 2 (8 to 12 ticks over 30 mm, the furthest 40 to 44 mm): 3 ticks, 37.8 mm.
  The lay has the part before the whole-step build (touch 29, let go 58); 6a6963ec has it on whole steps (28, 56; B6013 (3)), which is why the
  counts differ (RECKONED from the two files' heads). Forecast 3 held (31 s; low 1,568).
- So row (c) is RED on my own tree on seed 3, as on the lay. It is not a red of the join's. It rests NOT MET by name, with the reach: the hold
  stands 37.2 mm over the keys at the touch where keys.ts asks 8 mm, by the candidate of 46.3.
- In the words pushed at f6f75d7f I wrote "10:4x AM" for the time of my own earlier measure; that is no time. The file's own stamp is 9:28 AM MT.

### 46.5 B6352 (5), second: the touch and the let go from the action's own marks: is it keys.ts alone? BY FILES (read-only), with a forecast; NOT BUILT

MEASURED today's join, rough (the rows' own print, b6290 files of 9:28 AM):

| night | "take the keys" | grab mark | release mark | the move's first tick | the giver's touch | let go |
|---|---|---|---|---|---|---|
| 3 | 101,164 to 101,236 (72) | 101,193 (29 in) | 101,222 (58 in) | 101,191 (27 in) | 101,192 (28 in) | 101,220 (56 in) |
| 11 | 39,824 to 39,852 (28) | 39,835 (11 in) | 39,846 (22 in) | 39,833 (9 in) | 39,852 (28 in) | 39,880 (56 in) |
| 14 | 29,472 to 29,500 (28) | 29,483 | 29,494 | 29,481 | 29,500 | 29,528 |
| 16 | 133,896 to 133,924 (28) | 133,907 | 133,918 | 133,905 | 133,924 | 133,952 |
| 27 | 29,700 to 29,728 (28) | 29,711 | 29,722 | 29,709 | 29,728 | 29,756 |

On the four short nights the touch is 17 ticks after the grab mark and the let go 34 after the release mark; the action is over on the tick the
part's touch falls. On each of them the drawn keys move 16 ticks, all 16 with his hold over 30 mm from them, the furthest 292.6 to 293.0 mm
(MEASURED, the same files). (The first table's builder names seeds 11, 14, 16; night 27 is the same form on my files.)

Where the ticks are named, BY FILES on 6a6963ec:
- src/scenes/sal/built/keys.ts line 28: `KEYS_TICKS = { touch: 28, letGo: 56, end: 72, rest: 84 }`, fixed, counted from the action's first tick;
  read by keysHoldAt (65 to 72), keysMoveOf (87, 100), keysPlanAt (109, 116).
- src/scenes/sal/built/handsteps.ts lines 191, 192 and 194 (Sal's own giver; one of the eight files of my lay, 8 lines): the touch is
  `max(move.first, move.actionSince + KEYS_TICKS.touch)`, the let go `max(touch, move.actionSince + KEYS_TICKS.letGo)`, the hold by keysHoldAt.
  The giver is handed the move alone (the table's `HandMove`: first, action, variant, actionSince, cut): no length of the action and no mark.
- src/scenes/sal/built/man.ts 1990 to 1994 (the drawer): `keysMoveOf(worldThings, s, keysTick)` then `keysPlanAt`. `s` carries actionUntil
  (man.ts 2055 reads it), and the stamp on the keys carries `mvFirst` and `mvSince` (the table's handsteps.ts 338, 351, 437: read, not changed).

So, RECKONED by files: NOT keys.ts alone. It is keys.ts and three lines of src/scenes/sal/built/handsteps.ts (191, 192, 194), both among my eight
files. No line of man.ts, of any table file or of the puppet is needed: the marks can be had in keys.ts from what it is already handed. Two ways:
(1) from the move itself: on all five nights above the move's first tick is the grab mark less 2 (the table's `LEAVES_AFTER_TICKS`, keysend.ts
52, not exported: the 2 would be copied, which ties the part to a number of the table's); the release mark is twice as far in as the grab
(0.8 against 0.4; 22 and 58 on the nights above); (2) before the stamp, from `s.actionSince`, `s.actionUntil` and the shares 0.4 and 0.8 (the
puppet's `marksOf`, api.ts 137 to 143, read by import as keysend.ts and my test do already). After the action is over only the stamp is left,
so way (1) is needed in any form.

The whole-step rule (B6013 (3), B2864) stands: the touch on the first whole step not before the move's first tick, the let go on the whole step
next under the release mark. On a 72-tick action that gives 28 and 56, today's ticks; on a 28-tick action 12 and 20.

FORECAST if built so (nothing run; every line RECKONED):
1. The eight nights with a 72-tick action (3, 7, 12, 13, 21, 26, 28, 29): no number of any row changes.
2. Nights 11, 14, 16, 27: row (a) green (touch 1 tick after the grab mark, let go 2 before the release mark) where it is the first stop today;
   the keys stand 3 ticks after their way begins and then ride; ticks they go alone 0 (16 today on my files; 15 or 16 STATED by the first table's builder).
3. The row's test stays RED on those four nights, first stop (c): the hold is 48.0 to 50.2 mm from the keys at the touch today (MEASURED) and
   the change does not lower it.
4. The cost: the hold goes from rest to the keys in 3 whole steps where it has 7, and carries in 2 where it has 7. The hold's largest step on
   those nights: 150 to 260 mm in a tick (the way's middle share, 0.48 of some 450 mm). Rows (d) and (h) are not forecast green; (h) is red
   there today (466.1, 410.4, 375.9, 410.1 mm).
5. The hold's step of 385.1 mm on the tick the action begins (STATED) stays: the part's weight is 0 on that tick, so the step is not the part's
   (RECKONED); its cause is UNKNOWN.
6. UNKNOWN: the way home when the next action begins on the action's 28th tick (the part goes home to 12 ticks after the action's end today;
   on these nights that is over another action's first ticks); film; the browser files.

Built: nothing (B6352 (5): nothing on this until the second form is read; and there is no second form).

## 47. B6365: THE HOLD AT keysHandOver's END BESIDE THE HOLD AS DRAWN (THE MOVE IS MADE AFTER keysHandOver); FORMS (i) AND (ii) ON PAPER, NEITHER BUILT (written Dec 11, 2026)

Scratch. Nothing here is named, offered or laid; no bar is moved or reworded; no row is skipped or pinned; no form is built. man.ts is not touched.
The second form by turns is CLOSED NOT MET with nothing built (STATED, the lead's B6365 (1)).

### 47.1 The read (B6365 (3)). Words and forecast first: c1fecd89, kit/notes/sal2/WORDS.b6365-3-print-read.md, stamped 11:19 AM MT

On 6a6963ec with keysend.ts of 7ed25e2f and trial 3e8aa419's keys.ts with a print (keysHandOver wrapped; 30 lines, print-in-keys.diff) laid in the
working tree alone; the scratch sums' test with 6 lines more; rough; one run a night. MEASURED, 11:19 AM MT, 17 s and 20 s, disk 1,582 MB before,
low 1,568, 1,582 after; the print taken out by the checkout, the tree at rest on ff16c96a with status 0.

| night | age | weight | passes | BASE from AIM, mm | END from AIM, mm | DRAWN less END: x, y (up), z mm | DRAWN from END, mm | DRAWN over the AIM (y), mm |
|---|---|---|---|---|---|---|---|---|
| 21 | 0 | no call of keysHandOver | | | | | | |
| 21 | 4 | 0.3520 | 0 | 0.0 | 0.0 | +0.0, +0.0, +0.0 | 0.0 | +0.0 |
| 21 | 8 | 0.8960 | 0 | 0.1 | 0.1 | +0.0, +0.0, +0.0 | 0.0 | -0.0 |
| 21 | 12 | 1.0000 | 1 | 0.2 | 0.9 | +0.0, +0.0, +0.0 | 0.0 | -0.1 |
| 21 | 16 | 1.0000 | 0 | 0.1 | 0.1 | +0.0, +0.0, +0.0 | 0.0 | -0.0 |
| 21 | 20 | 1.0000 | 1 | 0.1 | 0.4 | +0.0, +0.0, +0.0 | 0.0 | -0.1 |
| 21 | 24 | 1.0000 | 1 | 0.0 | 0.6 | +5.4, +29.2, +12.7 | 32.3 | +29.1 |
| 21 | 28 | 1.0000 | 1 | 0.0 | 0.4 | +7.5, +40.5, +16.7 | 44.4 | +40.4 |
| 21 | 32 | 1.0000 | 1 | 0.0 | 0.5 | +7.0, +35.8, +15.0 | 39.5 | +35.8 |
| 21 | 36 | 1.0000 | 1 | 0.0 | 0.5 | +5.6, +24.0, +10.4 | 26.7 | +23.9 |
| 21 | 40 | 1.0000 | 1 | 0.0 | 0.1 | +2.8, +10.9, +4.4 | 12.1 | +10.9 |
| 21 | 44 | 1.0000 | 1 | 0.1 | 0.5 | +4.0, +14.3, +5.6 | 15.9 | +14.2 |
| 21 | 48 | 1.0000 | 0 | 0.0 | 0.0 | +4.2, +10.8, +5.0 | 12.6 | +10.8 |
| 21 | 52 | 1.0000 | 0 | 0.0 | 0.0 | +9.4, +21.3, +11.9 | 26.2 | +21.3 |
| 21 | 56 | 1.0000 | 0 | 0.0 | 0.0 | +11.9, +25.8, +15.2 | 32.3 | +25.8 |
| 21 | 60 | 1.0000 | 0 | 0.0 | 0.0 | +5.9, +13.8, +8.3 | 17.2 | +13.8 |
| 21 | 64 | 1.0000 | 0 | 0.0 | 0.0 | +0.0, +0.0, +0.0 | 0.0 | +0.0 |
| 21 | 68 | 1.0000 | 0 | 0.0 | 0.0 | +0.0, +0.0, +0.0 | 0.0 | +0.0 |
| 21 | 72 | 1.0000 | 0 | 0.0 | 0.0 | +0.0, +0.0, +0.0 | 0.0 | +0.0 |
| 21 | 76 | 0.8960 | 0 | 0.1 | 0.1 | +0.0, +0.0, +0.0 | 0.0 | -0.0 |
| 21 | 80 | 0.3520 | 0 | 0.1 | 0.1 | +0.0, +0.0, +0.0 | 0.0 | -0.1 |
| 21 | 84 | no call of keysHandOver | | | | | | |
| 13 | 0 | no call of keysHandOver | | | | | | |
| 13 | 4 | 0.3520 | 0 | 0.1 | 0.1 | +0.0, +0.0, +0.0 | 0.0 | -0.0 |
| 13 | 8 | 0.8960 | 0 | 0.0 | 0.0 | +0.0, +0.0, +0.0 | 0.0 | -0.0 |
| 13 | 12 | 1.0000 | 1 | 0.0 | 0.3 | +0.0, +0.0, +0.0 | 0.0 | -0.0 |
| 13 | 16 | 1.0000 | 0 | 0.0 | 0.0 | +0.0, +0.0, +0.0 | 0.0 | +0.0 |
| 13 | 20 | 1.0000 | 1 | 0.0 | 0.0 | +0.0, +0.0, +0.0 | 0.0 | +0.0 |
| 13 | 24 | 1.0000 | 1 | 0.0 | 0.0 | +3.3, +18.7, +5.9 | 19.9 | +18.7 |
| 13 | 28 | 1.0000 | 3 | 0.0 | 0.0 | +5.0, +28.2, +8.7 | 29.9 | +28.2 |
| 13 | 32 | 1.0000 | 1 | 0.0 | 0.0 | +4.6, +24.7, +7.8 | 26.3 | +24.7 |
| 13 | 36 | 1.0000 | 1 | 0.0 | 0.0 | +3.3, +15.9, +5.3 | 17.1 | +15.9 |
| 13 | 40 | 1.0000 | 1 | 0.0 | 0.0 | +1.9, +7.6, +2.8 | 8.3 | +7.6 |
| 13 | 44 | 1.0000 | 1 | 0.0 | 0.4 | +3.0, +11.2, +4.0 | 12.3 | +11.1 |
| 13 | 48 | 1.0000 | 0 | 0.0 | 0.0 | +4.0, +10.7, +4.8 | 12.4 | +10.7 |
| 13 | 52 | 1.0000 | 0 | 0.0 | 0.0 | +9.2, +21.3, +11.7 | 26.0 | +21.3 |
| 13 | 56 | 1.0000 | 0 | 0.0 | 0.0 | +11.7, +25.8, +15.1 | 32.1 | +25.8 |
| 13 | 60 | 1.0000 | 0 | 0.0 | 0.0 | +6.5, +15.3, +9.2 | 19.0 | +15.3 |
| 13 | 64 | 1.0000 | 0 | 0.0 | 0.0 | +0.0, +0.0, +0.0 | 0.0 | +0.0 |
| 13 | 68 | 1.0000 | 0 | 0.0 | 0.0 | +0.0, +0.0, +0.0 | 0.0 | +0.0 |
| 13 | 72 | 1.0000 | 0 | 0.0 | 0.0 | +0.0, +0.0, +0.0 | 0.0 | +0.0 |
| 13 | 76 | 0.8960 | 0 | 0.0 | 0.0 | +0.0, +0.0, +0.0 | 0.0 | -0.0 |
| 13 | 80 | 0.3520 | 0 | 0.1 | 0.1 | +0.0, +0.0, +0.0 | 0.0 | -0.0 |
| 13 | 84 | no call of keysHandOver | | | | | | |

- MEASURED: when keysHandOver is done the hold stands on its aim: within 0.9 mm on every fourth age of both nights (0.9 at age 12 and 0.6 at
  age 24 on night 21; 0.5 or less on all others). Before the floor's passes it stands within 0.2 mm.
- MEASURED: the hold as drawn stands above that by up to 44.4 mm (night 21, the touch: +40.5 up, +16.7 in z, +7.5 in x) and 32.1 mm (night 13,
  age 56). On every age it is up, toward +z and +x together. On ages 4 to 20 and 64 to 80 it is 0.0.
- So THE MOVE IS MADE AFTER keysHandOver, between man.ts line 2378 and the drawing's end. That it is `liftBlendClearance(servePlan.side)` at
  line 2387 stays a reading BY FILES: it is the one call on the right arm between keysHandOver and the serve's end; calls of the same lift and of
  the wrist's guard stand further down (2482 to 2635) in branches I have not read. Which line: UNKNOWN without a print in man.ts.
- Forecast 1 (END within 0.5 mm of the AIM on ages 12 to 72) FELL on night 21 at two ages (0.9, 0.6 mm). Forecast 2 (BASE within 0.5) HELD.
  Forecast 3: the touch on night 21 +40.5 mm up (39 to 42: HELD for the height; "nearly all of it up" FELL: 16.7 mm of it is in z); age 24
  +29.2 mm (41 to 44: FELL; I took the aim at age 24 as 8 mm over the keys, and it is on the way in, higher). Forecast 4: night 13's touch +28.2
  (27 to 29.5: HELD); the gap at age 44 larger than at age 40 by 3.6 mm (6 to 9: FELL). Forecast 5 (passes 1 or more where the hold moved)
  HELD. Forecast 6 (the other case) did not come. Runs 17 and 20 s (17 to 25); low 1,568.

### 47.2 The lift after keysHandOver, today beside the floor

| night | age | today: DRAWN over the AIM, mm | floor: DRAWN over the AIM, mm | floor less today | today: joint over felt, mm (out, mm) | floor: joint over felt | today: wrist side bend, deg | floor | today: wrist flex, deg | floor |
|---|---|---|---|---|---|---|---|---|---|---|
| 21 | 12 | -0.2 | -0.1 | +0.1 | -34.1 (581.8) | 67.9 | 10.85 | -15.00 | 45.00 | 37.53 |
| 21 | 16 | -0.0 | -0.0 | +0.0 | 78.2 (524.6) | 78.2 | -15.00 | -15.00 | 29.15 | 29.15 |
| 21 | 20 | +0.0 | -0.1 | -0.1 | -4.8 (443.2) | 61.7 | -15.00 | -15.00 | 34.26 | 23.26 |
| 21 | 24 | +14.1 | +29.1 | +15.1 | -42.6 (374.9) | 73.9 | -7.63 | -15.00 | 31.29 | 15.28 |
| 21 | 28 | +26.7 | +40.4 | +13.7 | -30.9 (352.9) | 76.4 | -7.92 | -15.00 | 25.75 | 11.22 |
| 21 | 32 | +21.9 | +35.8 | +13.9 | -27.2 (376.9) | 74.8 | -11.18 | -15.00 | 26.74 | 12.58 |
| 21 | 36 | +13.2 | +23.9 | +10.7 | -10.4 (439.3) | 69.0 | -15.00 | -15.00 | 27.70 | 15.89 |
| 21 | 40 | +8.8 | +10.9 | +2.1 | 37.9 (528.3) | 59.4 | -15.00 | -15.00 | 21.88 | 18.28 |
| 21 | 44 | +5.1 | +14.2 | +9.1 | -9.7 (601.3) | 63.0 | -15.00 | -15.00 | 30.89 | 19.72 |
| 21 | 48 | +10.8 | +10.8 | +0.0 | -4.1 (680.2) | -4.1 | -15.00 | -15.00 | 24.33 | 24.33 |
| 21 | 52 | +21.3 | +21.3 | +0.0 | 3.3 (734.1) | 3.3 | -8.76 | -8.76 | 17.41 | 17.41 |
| 21 | 56 | +25.8 | +25.8 | +0.0 | 5.1 (753.2) | 5.1 | -7.35 | -7.35 | 15.18 | 15.18 |
| 21 | 60 | +13.8 | +13.8 | +0.0 | 3.9 (763.8) | 3.9 | -4.66 | -4.66 | 17.78 | 17.78 |
| 21 | 64 | +0.0 | +0.0 | +0.0 | 0.9 (774.1) | 0.9 | 3.14 | 3.14 | 24.36 | 24.36 |
| 13 | 12 | +0.0 | -0.0 | -0.0 | -26.5 (608.9) | 53.8 | 12.03 | -15.00 | 42.47 | 33.29 |
| 13 | 16 | +0.0 | +0.0 | +0.0 | 94.2 (542.7) | 94.2 | -15.00 | -15.00 | 20.30 | 20.30 |
| 13 | 20 | +0.0 | +0.0 | +0.0 | 53.8 (464.7) | 55.1 | -15.00 | -15.00 | 18.98 | 18.78 |
| 13 | 24 | +18.0 | +18.7 | +0.7 | 57.8 (402.1) | 62.5 | -15.00 | -15.00 | 9.88 | 9.27 |
| 13 | 28 | +28.2 | +28.2 | -0.0 | 66.1 (375.3) | 66.4 | -14.27 | -14.70 | 5.01 | 5.05 |
| 13 | 32 | +23.8 | +24.7 | +0.9 | 59.1 (397.8) | 64.9 | -15.00 | -15.00 | 8.08 | 7.30 |
| 13 | 36 | +14.8 | +15.9 | +1.1 | 52.3 (455.1) | 61.0 | -15.00 | -15.00 | 13.53 | 12.22 |
| 13 | 40 | +7.5 | +7.6 | +0.0 | 56.5 (533.1) | 57.0 | -15.00 | -15.00 | 16.46 | 16.35 |
| 13 | 44 | +3.5 | +11.1 | +7.6 | -2.7 (606.3) | 58.0 | -15.00 | -15.00 | 27.83 | 18.53 |
| 13 | 48 | +10.7 | +10.7 | +0.0 | -4.6 (681.0) | -4.6 | -14.44 | -14.44 | 24.17 | 24.17 |
| 13 | 52 | +21.3 | +21.3 | +0.0 | 0.9 (733.8) | 0.9 | -8.96 | -8.96 | 18.10 | 18.10 |
| 13 | 56 | +25.8 | +25.8 | +0.0 | 3.0 (753.1) | 3.0 | -7.48 | -7.48 | 15.78 | 15.78 |
| 13 | 60 | +15.3 | +15.3 | +0.0 | 2.0 (763.3) | 2.0 | -4.78 | -4.78 | 17.88 | 17.88 |
| 13 | 64 | +0.0 | +0.0 | +0.0 | -1.4 (778.3) | -1.4 | 2.95 | 2.95 | 23.38 | 23.38 |

- The lift is there TODAY: +26.7 mm at night 21's touch and +28.2 mm at night 13's, and +10.7 to +25.8 mm on the carry and the let go (ages 48
  to 60) on both nights, where the floor does not run (0 passes). The floor adds to it where it runs: +13.7 mm at night 21's touch, +15.1 at age
  24, +9.1 at age 44; +7.6 at night 13's age 44; 0.0 to +1.1 on night 13's ages 24 to 40.
- Today's joint on night 21 stands under the felt on ages 20 to 36 (-4.8, -42.6, -30.9, -27.2, -10.4 mm; 353 to 443 mm out) and at age 12
  (-34.1 at 581.8 out). The wrist's side bend is at its stop (-15.0 deg, toward the thumb: WRIST_LIMITS.radialMaxDeg 15, built/wrist.ts 25) today
  already on ages 16, 20 and 36 to 48 of night 21 and on ages 16 to 44 of night 13 (-14.3 at its touch; -14.4 at age 48).
- The hand's lowest skin today on ages 24 to 40: 6.8 to 8.6 mm over the felt (night 21), 6.9 to 8.7 (night 13). The arm's lowest skin inside the
  edge on night 13, ages 20 to 40: 2.9 to 8.0 mm OVER the felt today (0 points under); on night 21 today 48.3 to 82.8 mm under on ages 24 to 36
  (30 to 91 points), on the floor 19.7 to 25.9 mm over (0 points).

### 47.3 B6365 (4): forms (i) and (ii), ON PAPER ONLY, each with its bars in words and its forecast. NEITHER IS BUILT. Every line below is RECKONED

The bars, as the lead set them for a second form (B6352 (4)), all on the 12 nights, rough: row (i) green on 12; skin 0 on ages 0 to 47 on 12; the
hold within 0.5 mm of today's on every tick and the touch within 0.5 mm of today's on every night; row (h)'s largest step no greater than
today's on each night; no test green today red on the form; tsc exit 0. Skin on ages 48 to 63 written beside as today's fault.

FORM (i): the floor's swivel made smaller on the ages where the wrist stands at its stop. In `floorElbow` of the trial (keys.ts alone): the
swivel is cut so far that the hand, levelled again, asks no more side bend than the guard gives; where the wrist is at its stop already, no swivel.
- The hold: within 1.0 mm of today's on every fourth age on all twelve nights (0.5 mm not forecast: a part-swivel that ends on the stop may tip
  the fingers by a little). The touch within 0.5 mm of today's on every night.
- Row (i): RED on night 21. Today's wrist is at its stop on ages 20 and 36 there, so no swivel and the joint stays -4.8 and -10.4 mm under;
  on ages 24 to 32 the wrist has 3.8 to 7.4 deg of room where the floor used all of it and more, so the joint rises a share of the 100 mm and
  stays under. About 20 ticks red on night 21 (24 today). Nights 26 and 28 (red at age 12 alone today): UNKNOWN; at age 12 the wrist has room
  on nights 21 and 13 (+10.9 and +12.0 deg today), so likely green.
- The elbow's largest step (row (h)): over today's on 5 to 8 nights, by up to 89 mm. The trial's largest step is at age 12 on night 13 and at age 4 on night 7 (section 45; the
  other nights' ages are in its table), where the floor comes in between two whole steps and the wrist has room, so the cut does not touch it.
- Skin on ages 0 to 47: under the felt on night 21 on ages 24 to 36, as today (30 to 91 points, 48 to 83 mm under), because the joint stays low.
- Skin on the way home, ages 48 to 63: as today, 34.4 to 37.7 mm under; the floor does not run there.
- The hold down toward 8 mm over the keys: NO. It can take off only what the floor added.
- By its own forecast it fails three bars (row (i), row (h), skin on ages 0 to 47). I do not ask to build it.

FORM (ii): after the floor the hand is levelled by the points the lift looks at (the fingers' tips 35 mm along the last bones, the hand's and
fingers' bones) and not by the knuckles: the hand is turned about the hold, inside the guard's limits, until each of those points stands 2 mm
over the felt with the hold on its aim; then the arm's two bones bring the hold onto the aim. The lift after it then finds nothing to lift.
keys.ts alone (the points are the hand's own children).
- The hold: NOT within 0.5 mm of today's, by its purpose: where it works the hold comes DOWN by today's lift, 26.7 and 28.2 mm at the touch on
  nights 21 and 13. So the bar "within 0.5 mm of today's" cannot be laid on it; its bar would be row (c)'s own 30 mm at the touch.
- Whether it works at all is UNKNOWN: the wrist's side bend is at its stop on the ages in question, so the only turn left to the wrist is its
  flex (5.0 to 34.3 deg used of 45 today). If the lowest point lies ahead of the hold, flex can raise it (about 20 deg for 32 mm at 95 mm); if
  it lies to the side, flex cannot. Which point is lowest and where it lies from the hold: NOT READ.
- The skin: with the hold 27 mm lower the hand's lowest skin (6.8 to 8.7 mm over the felt today) and on night 13 the arm's (2.9 to 8.0 mm over)
  come to the felt or under it unless the turn carries them up: forecast 0 to 20 mm under on ages 24 to 36, on both nights. So "skin 0 on ages
  0 to 47" is not forecast MET. This is section 5's sum again: the hold stands about 32 mm over the hand's lowest skin; at the 12 mm over the
  felt keys.ts asks, skin would stand about 20 mm under.
- The hold down toward 8 mm over the keys: (ii) is the only one of the two that moves it that way, and I forecast 5 to 15 mm of the 27, not
  the whole: to 20 to 30 mm over the keys, with skin at the felt. To 8 mm: NO, not with the hand's skin over the felt.
- Row (i): green on 12, as the trial (the floor is unchanged). The elbow's largest step: as the trial, over today's on eight nights by 23 to 89
  mm: that bar NOT MET by forecast. Skin on ages 48 to 63: as today.
- By its own forecast it fails the bar of row (h), cannot be laid on the bar of the hold, and its skin is unsure. I do not ask to build it.

WHAT I WOULD READ NEXT, before any form (not run; it needs words and a forecast first): at keysHandOver's end, on nights 21 and 13, today's
keys.ts and the floor's, the lowest of the lift's own points: its name, how far under felt + 2 mm it stands, and where it lies from the hold
(ahead or aside). That says which turn of the hand could clear it and whether (ii) can work; a print in keys.ts alone, two runs a night.
And one thing no form of mine reaches: row (h)'s step at age 12, which comes with ANY floor that begins between two whole steps.

## 48. B6373: THE SHORT NIGHTS (11, 14, 16, 27): TWO WAYS SIDE BY SIDE BY MY ROWS, ON PAPER ONLY, NOTHING BUILT (written Dec 11, 2026)

Scratch. Nothing here is named, offered or laid; no bar is moved or reworded; nothing is built; no word goes from me to any file's owner.

### 48.1 What is carried (STATED)

The lead's B6373 (3), from the first table's builder, by files and by the queue's print on 7 of 7 nights of the second form (seeds 11, 14, 16, 27,
36, 82, 96 of seeds 1 to 96): where "pull in the pot" and "take the keys" fall on one puppet step, the puppet squeezes the run of two into the
seconds of the last (src/scenes/sal/puppet/system.ts lines 738 and 739, actions.ts line 82: 1.8 s and 1.2 s into 1.2 s), so "take the keys" runs
28 ticks; on the other 29 lost nights it runs 72. The short nights are a length set by the puppet, not a cut by what follows.
Read by me, read-only, on 6a6963ec: system.ts 736 to 739 (`squeeze = runMostSeconds(seconds) / totalSeconds`; each action's ticks are its seconds
times the squeeze) and actions.ts 82 (`runMostSeconds`: the seconds of the last of the run, "because the game's pace runs on from the last thing
it asked and gives no more time for the ones before"). No line of the puppet is changed or asked to be changed by me.

### 48.2 Today on the twelve nights, the rows' own print (MEASURED, today's join, rough, the b6290 files of 9:28 AM)

| nights | "take the keys" | touch, let go from the action's first tick | grab, release mark | drawn keys moved; of them hold over 30 mm; furthest | riding | hold at the touch from where the keys lie | hold's largest step (row (d), bar 60 mm) | joint's largest step (row (h), bar 60 mm) |
|---|---|---|---|---|---|---|---|---|
| 3, 7, 12, 13, 21, 26, 28, 29 | 72 ticks | 28, 56 | 29, 58 | 7; 3; 38.4 to 39.0 mm | 29 of 29 | 36.9 to 42.7 mm | 86.5 to 109.0 mm, at ages 8, 16 or 44 | 154.6 to 218.5 mm |
| 11, 14, 16, 27 | 28 ticks | 28, 56 | 11, 22 | 16; 16; 292.6 to 293.0 mm | 1 of 29 | 48.0 to 50.2 mm | 356.2, 385.1, 261.4, 297.1 mm, each on the action's FIRST tick | 466.1, 410.4, 375.9, 410.1 mm, at age 12, 12, 8, 8 |

By these numbers against the bars, rows (c), (d) and (h) are RED on all twelve today. The test of (a) to (e) stops at (a) on the four short
nights and at (c) on the eight, so its expect of (d) is not reached; row (h) has its own test, red on all twelve.

### 48.3 The two ways, side by side, for nights 11, 14, 16, 27. Every forecast is RECKONED; nothing is run

WAY 1 (section 46.5; mine by file): the part takes the touch and the let go from the action's own marks: keys.ts (line 28 and its readers) and
lines 191, 192, 194 of src/scenes/sal/built/handsteps.ts; the marks from the move's first tick. The action stays 28 ticks.
WAY 2 (the lead's B6373 (4); the puppet's file, not mine, on paper only): "take the keys" kept at its own 72 ticks on those nights, the squeeze
not applied to it. No line of mine changes; the part's fixed 28 and 56 then stand 1 and 2 ticks before the marks at 29 and 58, as on the eight.

| row, on nights 11, 14, 16, 27 | today (MEASURED) | WAY 1, forecast | WAY 2, forecast |
|---|---|---|---|
| (a) touch within 4 ticks of the grab mark, let go within 4 of the release mark | RED: 17 ticks after the grab mark, 34 after the release mark | green: touch 12 in (grab 11), let go 20 in (release 22) | green: touch 28 in (grab 29), let go 56 in (release 58), as the eight nights |
| (b) the keys stand till the touch and ride from the touch to the let go | riding 1 of 29; the keys go alone 16 ticks | ride on every tick from 12 to 20; alone 0 | riding 29 of 29, as the eight; alone 0 |
| (c) hold within 30 mm of the moving keys, and of where they lie at the touch | RED: 16 ticks over, furthest 292.6 to 293.0 mm; 48.0 to 50.2 mm at the touch | RED: 44 to 56 mm at the touch; 1 to 5 ticks over 30 mm, furthest 35 to 60 mm | RED: 36 to 44 mm at the touch; 3 ticks over 30 mm, furthest 38 to 40 mm, as the eight |
| (d) hold's largest step, 60 mm | RED: 261.4 to 385.1 mm on the action's first tick | RED: the first tick's step stays (261 to 385 mm); inside the part 150 to 260 mm (3 whole steps in where it has 7) | RED: inside the part 85 to 110 mm as the eight; the first tick's step 200 to 400 mm (it stays, see below) |
| (h) the elbow's joint's largest step, 60 mm | RED: 375.9 to 466.1 mm | RED: 380 to 520 mm (the body's row is still run in 28 ticks and the hand's way is shorter in time) | RED: 150 to 220 mm, as the eight (154.6 to 218.5): lower than today by 160 to 310 mm |
| the hold's 385.1 mm step where the action begins (night 14; 356.2, 261.4, 297.1 on 11, 16, 27) | on the action's first tick | stays | stays: forecast 200 to 400 mm |
| whose file | | mine (two of my eight files) | the puppet's |
| the other lost nights | | no number changes (72-tick action: 28 and 56 as today) | no number changes |

Why I forecast so:
- The touch's distance. On the eight nights the hold is 36.9 to 42.7 mm from the keys at the touch; on the four it is 48.0 to 50.2 mm, with the
  same keys' place (0.0, 744.0, -70.0). The part is the same; what differs at the part's age 28 is the body under it: on a short night the
  action is on its last tick there. In WAY 2 the body at age 28 is where it is on the eight nights, so I forecast their range. In WAY 1 the body
  is 12 ticks into a 28-tick action; where it leans then is UNKNOWN, so the range is wide.
- Row (h). The part's own way is the same on all twelve today, and the joint steps 154.6 to 218.5 mm on the eight against 375.9 to 466.1 on the
  four: the rest is the body's row run in 28 ticks where it has 72 (RECKONED). WAY 2 takes that away; WAY 1 does not.
- The step where the action begins. On that tick the part's weight is 0 (keysPlanAt: no plan at age 0; the blend is 10 ticks long), so the
  step is not the part's. By files, a candidate, not measured: "pull in the pot" before it runs 40 ticks of its 108, and the drawn row is left
  where it stands when the next action begins. Neither way changes what comes before the action (WAY 2 as the lead words it keeps "take the keys"
  at its length; "pull in the pot" stays squeezed), so I forecast the step stays in both. If both actions kept their lengths it might go: UNKNOWN.
  Its cause is UNKNOWN; one read would say: the hold on the last tick of "pull in the pot" and the first of "take the keys", with the drawn
  row's step on each (not run).

What neither way mends: row (c)'s 30 mm at the touch (the lift after keysHandOver, section 47), row (d)'s 60 mm (the part on whole steps of four
ticks, B6013 (3)) and row (h)'s 60 mm. Both ways turn row (a) and the keys going alone.
UNKNOWN in WAY 2: what the game does in the 44 ticks more the run then takes (actions.ts 78 to 80 says the pace gives no more time), and
whether anything cuts him before the grab mark, in which case the keys stay at the middle (keysend.ts, its head). UNKNOWN in WAY 1: the way
home when another action is drawn under it; whether three whole steps in read as a reach at all (no look is claimed). Film, the browser files
and seeds 36, 82, 96: NOT READ by me.

By my rows alone, WAY 2 is forecast the better on rows (c), (d) inside the part and (h), and equal on row (a); it is not my file and I say
nothing to its owner.

## 49. B6380: THE LINE THAT MOVES THE HOLD AFTER keysHandOver; THE LOWEST OF THE LIFT'S OWN POINTS; THE STEP WHERE THE ACTION BEGINS ON NIGHT 14 (written Dec 11, 2026, 12:09 PM MT)

Reads on scratch alone: no src line changed (the probe is a scratch test), no row turned, nothing built, named, offered or laid. Tree: 6a6963ec
with keysend.ts of 7ed25e2f laid ("today"); "floor" = trial 3e8aa419's keys.ts laid too (closed NOT MET). Rough tier. Words and forecasts were
pushed before each run (b6f551d9, e756b54b, ee9f2f61). Row (i) is green on nights 3 and 7 alone on the branch of record. No look is claimed.

### 49.1 Misses first

Of 19 forecast lines, 8 held whole, 10 fell whole or in part, 1 did not arise (the stacks give the source's lines).
- Read (2): the run took 16 s (forecast 20 to 60).
- Lowest point: the finger is the LITTLE one (forecast index or middle); it lies 112.3 mm ahead (forecast 60 to 110) and 68.3 mm ASIDE, to the
  little finger's side (forecast under 30). On the floor's form it is NOT further aside (0.6 mm nearer); it is 13.2 mm LOWER under the hold.
- Start step, first pass: on tick 29,472 the drawing poses from the HOME row (sal.action.idle-at-the-table.1 step 0, HOLD), not from a row of
  the keys; the mix is NOT "none" (the pull's pose with the home pose over it at weight 0.022); the run took 34 s (forecast 15 to 25).
- Start step, second pass: all three lines of my candidate fell. No plan carries the hand on tick 29,471 (no event names serve.ts; the order
  has no "serve"). The 353.3 mm is made on tick 29,472, in the keys' own lines of man.ts. The run took 13 s (forecast 15 to 40).
My candidate of 11:27 AM (section 48: "the pull's row left mid-reach") is WITHDRAWN: MEASURED otherwise below.

### 49.2 Read (2): the one line (MEASURED 12:01 PM, RUNS="today.21" of b6380.h.sh; table prints/b6380/TABLE.line.md)

Night 21, today, ages 16, 24, 28, 44, 56. The probe's own check (the hold summed from the bones' turns against the hold as drawn): 0.0 mm on
every age. After keysHandOver's END the hold moves 0, 1, 1, 1, 1 times: +0.0, +14.1, +26.7, +5.1, +25.8 mm up (15.6, 29.5, 5.7, 32.3 mm in all).
EVERY move lies between man.ts:628 and man.ts:631, inside liftBlendClearance (570 to 634), called from man.ts:2387. The line between the two is
man.ts 630, `arm.quaternion.copy(_parent.invert()).multiply(_want)`: the upper arm turned about a level axis by min(0.35, atan2(dip, reach) x 1.15)
(lines 624, 625). ONE round an age, not five. Nothing from line 2385 (the other arm); nothing after line 2388. The same on night 13 and on the
floor's form (20 of 20 age-rows: 16 with one move, 4 with none, every move at the same two lines).

### 49.3 First read of (3): the lowest of the lift's own points at END (MEASURED 12:01 to 12:02 PM, four runs; prints/b6380/TABLE.lowest.md)

| night, form, at the touch | hold over felt | the worst point | under the top + 2 mm | from the hold: ahead, aside, up | others under | hold moved up after END |
|---|---|---|---|---|---|---|
| 21, today | 12.0 mm | tip of little_3_R | 29.8 mm | +112.3, -68.3, -39.8 mm | ring's tip 21.4, middle's tip 11.1, little_3_R 5.4 | +26.7 mm |
| 13, today | 12.0 | tip of little_3_R | 29.8 | +112.2, -68.4, -39.8 | 21.5, 11.3, 5.4 | +28.2 |
| 21, floor | 11.9 | tip of little_3_R | 43.1 | +107.0, -67.7, -53.0 | ring's tip 36.2, middle's tip 26.8, little_3_R 16.0, index's tip 10.5, ring_3_R 9.8, middle_3_R 1.0 | +40.5 |
| 13, floor | 12.0 | tip of little_3_R | 29.8 | +112.3, -68.3, -39.8 | 21.4, 11.1, 5.4 | +28.2 |

The worst point is the little finger's tip on all 20 age-rows. At age 16 none stands under (the worst 42.7 and 33.2 mm OVER); at ages 24, 44,
56 it is under by 16.1, 5.9, 29.8 mm (night 21, today), 31.5, 15.7, 29.8 (night 21, floor), 19.2, 3.9, 29.8 (night 13, today), 20.0, 12.3, 29.8
(night 13, floor). RECKONED from these: with the hand turned as today's keysHandOver leaves it the little finger's tip hangs 39.8 mm under the
hold, so the lift is 0 only where the hold's aim stands 41.8 mm or more over the felt (37.8 mm over the keys' place at 744); the aim at the
touch stands 12.0 mm over the felt. The hold as drawn stands 34.7 to 40.3 mm over the keys (section 47): the two figures agree.

### 49.4 Second read of (3): night 14, the step where the action begins (MEASURED 12:05 and 12:07 PM, b6380.i.sh and b6380.j.sh, RUNS="today.14")

First pass, tick by tick (25 ticks): "pull in the pot" 29,432 to 29,472; "take the keys" 29,472 to 29,500.
| tick | action | posed from | mix | hold | hold's step | elbow's step |
|---|---|---|---|---|---|---|
| 29,471 | pull in the pot | sal.action.pull-in-the-pot.3 step 9, PLAYS | none | (-54.3, 876.6, -123.4) | 0.0 mm | 0.0 mm |
| 29,472 | take the keys | sal.action.idle-at-the-table.1 step 0, HOLD | base pull-in-the-pot.3 step 9; over it the home pose at 0.022 | (-418.6, 909.2, -243.8) | 385.1 | 317.7 |
| 29,476 | take the keys | the same | the same at 0.090 | (-316.4, 840.8, -177.9) | 140.9 | 149.0 |
| 29,480 | take the keys | the same | the same at 0.200 | (-165.7, 861.4, -154.8) | 152.9 | 170.4 |
| 29,484 | take the keys | the same | the same at 0.342 | (-119.4, 876.4, -161.7) | 49.2 | 410.4 |
On all 15 ticks printed of "take the keys" (ages 0 to 14) the drawing poses from the home row, HOLD: it shows no row of the keys' own.

Second pass, the probe on ticks 29,471 and 29,472 (its check 0.0 mm; DRAWN as the first pass on both):
- Tick 29,471: 8 moves over 1 mm, all of the pose and what is laid on it (wrist.ts by man.ts 913, five of 7.1 mm; liftBlendClearance by man.ts
  1922, 64.8 mm; the chest's yaw at man.ts 2342, 84.4 mm; its rise at 2344, 3.1 mm). No event names serve.ts or keys.ts.
- Tick 29,472: 15 moves. After the mix and the lift (man.ts 1911) the hold stands at (-143.2, 878.6, -138.7): 6.6 mm (RECKONED from two MEASURED
  places) from where tick 29,471 stood at the same stage, (-138.0, 879.6, -134.7). THEN ONE MOVE OF 353.3 mm, to (-465.3, 911.5, -279.9), between
  man.ts:1993 and serve.ts:1253 called from man.ts:1994. After it only the chest's yaw (59.0 mm) and rise (2.3 mm).
The lines: man.ts 1994 gives keysPlanAt the value of `serveRig.measureRestShoulders()`; that function first puts BOTH COLLARS back to their rest
turn (serve.ts 1251, 1252) and then measures (1253). On tick 29,472 no plan follows (the order has no "serve"; no event names keys.ts), so the
right collar is left at its rest turn in the drawing and the arm hangs from it: that is the 353.3 mm. The six events that name serve.ts on
that tick (676 to 681) are that one call. Lines 1988 to 1994 of man.ts are scratch lines of the keys' part (the comment names B6013 (3)).
UNKNOWN: the steps at ages 4 and 8 (140.9, 152.9 mm) and the elbow's 410.4 mm at age 12 (not probed); the same tick on nights 11, 16, 27 and on
the eight 72-tick nights (not probed); whether the collar stands at rest on later ticks where a plan follows.

### 49.5 What stands, and what is not done

- Nothing is built, named, offered or laid; forms (i), (ii) and WAYS 1, 2 stay on paper. man.ts and serve.ts are not mine and are not touched:
  the lines are named here (man.ts 630 by 2387; man.ts 1994 with serve.ts 1251 to 1253) and wait for the lead's word.
- One read under B6173 (6) would say whether the collar's line is the whole of the start's step: the probe on the action's first tick of nights
  11, 16, 27 and one 72-tick night (four runs of about 15 s). Not run: the default I take is to wait for the lead's word on it.

## 50. B6408, B6418: THE TWO FAULTS ON FIVE NIGHTS; WHERE THEY SIT; THE SMALLEST CHANGE FOR EACH, ON PAPER ONLY (written Dec 11, 2026, 12:27 PM MT)

Reads on scratch alone, no src line changed, no row turned; nothing built, named, offered or laid. Tree: 6a6963ec with keysend.ts of 7ed25e2f
("today"), rough. Forecast pushed first (d5bdc2bc). Row (i) is green on nights 3 and 7 alone on the branch of record. No look is claimed.
The lead's B6418 names "the open read of B6411"; no B6411 reached me: I take it as the open read of B6408 (1).

### 50.1 Misses first

Of 7 forecast lines 6 held; F7 fell on 3 of 15 runs (night 16's took 38, 41, 39 s against 12 to 25; the others 12 to 16 s). My table's
script found the "same stage" on the tick before on nights 27 and 14 only; for nights 11 and 16 the figure below is against the tick
before AS DRAWN. Disk: before 1,577, each run's low 1,563, after 1,577 MB.

### 50.2 MEASURED (12:19 to 12:23 PM; RUNS="11.39824 16.133896 27.29700 21.41012 14.29472" bash b6408.k.sh; prints/b6408/TABLE.five-nights.md)

The one-line table, the action's first tick:
| night | the tick before | the first tick: posed from; mix | hold's step | elbow's step | the ONE move by man.ts:1994 (serve.ts 1251 to 1253) | hold before that move, from the tick before | a plan after it |
|---|---|---|---|---|---|---|---|
| 11 | pull in the pot, pull-in-the-pot.3 step 9 | home row step 0, HOLD; the pull's pose with the home pose over it at 0.022 | 356.2 mm | 295.7 mm | 350.0 mm | 10.5 mm (as drawn) | none |
| 14 | pull in the pot, .3 step 9 | the same | 385.1 | 317.7 | 353.3 | 6.6 (same stage) | none |
| 16 | pull in the pot, pull-in-the-pot.2 step 9 | the same | 261.4 | 224.7 | 252.7 | 11.2 (as drawn) | none |
| 27 | pull in the pot, .2 step 9 | the same | 297.1 | 259.3 | 264.5 | 8.5 (same stage) | none |
| 21 (72 ticks) | idle, the home row | home row step 0, HOLD; mix none | 0.8 | 0.8 | under 1 mm (the call is made: 6 events name serve.ts) | - | none |

Ages 4, 8, 12 (a plan follows on each: the order names "serve", 248 events name keys.ts on the short nights):
| night | the move by man.ts:1994 at ages 4, 8, 12 | hold's step at ages 4, 8, 12 | elbow's step at ages 4, 8, 12 |
|---|---|---|---|
| 11 | 322.8, 276.7, 218.4 mm | 161.1, 177.0, 52.7 mm | 151.7, 203.1, 466.1 mm |
| 14 | 325.5, 279.5, 219.7 | 140.9, 152.9, 49.2 | 149.0, 170.4, 410.4 |
| 16 | 235.6, 203.1, 162.5 | 124.8, 110.5, 18.9 | 130.9, 375.9, 89.3 |
| 27 | 245.1, 211.5, 167.5 | 120.7, 118.7, 15.9 | 172.2, 410.1, 40.6 |
| 21 | under 1 mm on each | 16.9, 47.8, 93.9 | 2.8, 50.5, 144.8 |
So on the four short nights the right collar is put back to rest on EVERY tick probed of the run-in, before the arm's rig works; on night 21
it stands at rest already (the pose under is the home row).

At the touch (age 28), at keysHandOver's END:
| night | hold over the felt | the worst point | under the top + 2 mm | under the hold | no lift only with the hold over the felt by | hold lifted after END (one move, man.ts:628 to :631 by :2387) |
|---|---|---|---|---|---|---|
| 21 | 12.0 mm | tip of little_3_R | 29.8 mm | 39.8 mm | 41.8 mm | +26.7 mm |
| 11 | 12.0 | tip of little_3_R | 39.5 | 49.5 | 51.5 | +38.0 |
| 14 | 12.0 | tip of little_3_R | 39.6 | 49.6 | 51.6 | +38.2 |
| 16 | 12.0 | tip of little_3_R | 41.8 | 51.8 | 53.8 | +40.4 |
| 27 | 12.0 | tip of little_3_R | 41.7 | 51.7 | 53.7 | +40.2 |
THE RECKONED 41.8 mm HOLDS ON NIGHT 21 (and 13, section 49) AND NOT ON THE FOUR SHORT NIGHTS: there it is 51.5 to 53.8 mm (the tip hangs 49.5 to
51.8 mm under the hold; on those nights the index's tip and ring_3_R stand under too). Why the hand is turned further down there: UNKNOWN.

### 50.3 On how many of the read nights each fault shows

- The lift at the touch (man.ts 630 by 2387): 6 of 6 nights probed at the touch (21, 13, 11, 14, 16, 27): +26.7, +28.2, +38.0, +38.2, +40.4,
  +40.2 mm. The six other readable nights (3, 7, 12, 26, 28, 29) are not probed; by today's rows (9:28 AM) the hold stands 36.9 to 42.7 mm
  from the keys at the touch on all eight 72-tick nights, which the lift would give (RECKONED, not measured).
- The collars put back in one move (man.ts 1994 with serve.ts 1251 to 1253): 4 of 5 nights probed: 11, 14, 16, 27, the four where "take the
  keys" comes behind "pull in the pot" (350.0, 353.3, 252.7, 264.5 mm on the first tick); 0 of 1 of the 72-tick nights (21: under 1 mm on five
  ticks). The seven other 72-tick nights are not probed (UNKNOWN; RECKONED none where the pose under the part is the home row).

### 50.4 Where the faults sit (MEASURED by git rev-parse and grep)

- src/scenes/sal/built/man.ts. Fault 1: line 630, `arm.quaternion.copy(_parent.invert()).multiply(_want)`, in liftBlendClearance (570 to 634),
  called at line 2387, `liftBlendClearance(servePlan.side)`. Fault 2: line 1994, the call `serveRig.measureRestShoulders()` handed to keysPlanAt.
  The file is NOT one blob: joined tip 0743e0b4 f36190010dfa; scratch 6a6963ec dd6ab86d412e (47 lines more, 1 less than the joined tip: the
  keys' part); my branch of record ff16c96a e38ba7745710 (145 more, 42 less than the joined tip). Fault 1's two lines stand in all three in the
  same words (622 and 2341 on 0743e0b4; 620 and 2442 on ff16c96a). Fault 2's line 1994 is on 6a6963ec ALONE: the joined tip and my branch of
  record have no keysPlanAt and no keys.ts.
- src/scenes/sal/built/serve.ts, lines 1251 to 1253 (in measureRestShoulders, 1248 on): ONE blob, 7a1ba9f685f9, on 0743e0b4, 6a6963ec and
  ff16c96a. On the joined tip it is called by the serve alone (man.ts 1948, 1967), where the serve's rig follows it.
- Both faults are MEASURED on scratch 6a6963ec only. On the joined tip there is no keys' part in the drawing for them to show in.

### 50.5 The smallest change for each: ON PAPER ONLY, nothing changed before the lead's YES (all figures RECKONED unless marked)

FAULT 2 (the collars), the one I would try first. In words: in man.ts, in the keys' lines alone (1993, 1994), the two collars' turns are kept
before the measure and put back after it, so the measure leaves the body as it was posed. About 4 lines, man.ts alone; serve.ts not changed
(a change inside measureRestShoulders would reach the serve at man.ts 1958 and 1977 and headsteps.tool.ts 307: not asked).
- Moves: the hold's step on the first tick on nights 11, 14, 16, 27 from 356.2, 385.1, 261.4, 297.1 mm to 5 to 30 mm (6.6 to 11.2 mm stand
  before the move today). The hold's steps at ages 4 and 8 (110.5 to 177.0 mm) to 30 to 110 mm: least sure, since the arm's rig then works from
  the posed collar and not from the rest one it was written beside. Night 21: 0.0 mm on the five ticks probed.
- Rows of mine it could turn GREEN: none whole by forecast; row (d) (the hold's largest step, 261.4 to 385.1 mm at age 0 on the short nights)
  falls to 60 to 110 mm and stays red against 60; rows (a), (c) stay red there (the short action, the lift).
- Rows it could turn RED: on the four short nights alone: (i) where it is green (the arm hung from the posed collar may carry the elbow lower)
  and (f), (g), (j) where green; the hold at END could stand further than 0.9 mm from its aim (no row). On the 72-tick nights none.
FAULT 1 (the lift). The lift does what it is written for: with the hold on its aim, 12.0 mm over the felt, the little finger's tip stands
27.8 mm UNDER the felt's top (37.5 to 39.8 on the short nights). No change at line 630 or 2387 can leave the hold on its aim with the fingers
over the felt. The smallest change at the line: for the keys' call alone the lift is not over-turned by 15 % (line 624's x 1.15).
- Moves: the hold's lift at the touch from 26.7, 28.2 mm to 23 to 25 mm (nights 21, 13) and from 38.0 to 40.4 mm to 33 to 35.5 mm (short
  nights); the hand's lowest points 4.5 to 6.3 mm lower than today, at the top + 2 mm.
- Rows it could turn GREEN: none: row (c) at the touch would read about 33 mm on night 21 against 30 (36.9 today).
- Rows it could turn RED: (j) and (f), (g) where green (the hand 3.5 to 6.3 mm lower over the piles and his money); (i) where the elbow's joint
  stands within 4 mm of the felt on ages 24 to 32 and 52 to 60. By this forecast it is not worth a build alone.
- What would turn row (c) is not at that line: the hand turned about the hold in keysHandOver (form (ii) of section 47, keys.ts) so that the
  tip hangs 32 mm or less under the hold: 3.2 deg of turn on night 21, 7.5 deg on the short nights (from 39.8 and 49.5 mm at 131.4 and 120.7 mm
  flat). Whether the wrist's limits give it: UNKNOWN. On paper only.
THE OTHER TWO MEN (MEASURED by git grep on 6a6963ec): nothing under src/scenes/vince, src/scenes/donnie or the drawing files of src/scenes/men
reads Sal's man.ts or serve.ts; outside src/scenes/sal they are named by src/scenes/men/nightwrists.tool.ts (a tool) and in comments of
src/core/world.ts. So neither change can move Vince's or Donnie's body. What they could move is Sal's body in tests that are not mine and that
read it (tests/men.salholdstands, men.salglassbetween, men.lookhold, men.headturn, men.laughbuild, men.laughover, men.laughstop-headstep,
table.twonights, shop.cap, shop.drawnhead, faces.card-eye-convergence, faces.sal-laugh-pitch-ease): with both changes inside the keys' lines,
only on ticks of the keys' part. Whether any of them reads such a tick: UNKNOWN. The men's builder's trial on a man.ts: not read by me.

## 51. B6429: THE COLLARS KEPT OVER THE KEYS' MEASURE, BUILT ON SCRATCH; SIX NIGHTS, MY ROWS, THE OTHERS' FILES (written Dec 11, 2026, 1:25 PM MT)

One change, on scratch alone: d13ae142 on agent/sal2-collars-kept-keys-trial (parent 6a6963ec; src/scenes/sal/built/man.ts alone, +14 -1;
serve.ts untouched). Bars and forecast pushed before the build (7d23c086). Not offered, not laid, named to no one but the lead. "The trial" =
d13ae142 with keysend.ts of 7ed25e2f laid in the working tree; "today" = 6a6963ec with the same keysend.ts. Rough files. Row (i) is green on
nights 3 and 7 alone on the branch of record; on the short nights it is green on today's join and on the trial only. No look is claimed.

### 51.1 Misses first

- BAR B1 NOT MET (forecast MET): the hold's step on the action's first tick is 6.8 (night 11), 32.3 (14), 9.0 (16), 32.8 (27) mm against 30.
- BAR B2 NOT MET BY ITS LETTER (forecast MET): the measure still moves the hold inside its call (350.0, 353.3, 252.7, 264.5 mm on the first
  tick; 162.5 to 325.5 mm at ages 4, 8, 12) and the put-back unmakes it (the same mm back, 0.0 mm apart, 16 of 16 ticks probed on the short
  nights). I worded the bar for "no move" and built "kept and put back". The bar is not reworded.
- Forecast 4 fell by 1.6 mm: the hold's step at age 4 on night 16 is 91.6 mm (forecast 20 to 90).
- Forecast 5 fell in part: the elbow's step at age 4 is 61.8, 45.7, 40.8, 68.3 mm (forecast 100 to 300).
- Forecast 8 fell: of the 12 files, 3 read a tick of the keys' part by file and a fourth cannot be ruled out by file (forecast 0 to 2, and
  table.twonights the likeliest: it does not).
- Forecast 9 fell in part: the rows took 40, 31, 134, 32 s on nights 11, 14, 16, 27 (forecast 60 to 120).
- Of 9 forecast lines: 1, 2, 8 fell; 4, 5, 9 fell in part; 3, 6, 7 held.
- Disk: 1,576 MB at every start; each run's low 1,562, and 1,561 on five of the later runs of the others' files (my notes commits landed
  on root meanwhile); after 1,576 MB (floor 1,400).

### 51.2 The change (MEASURED: `git show --stat d13ae142`; `npx tsc --noEmit` on it exit 0, 6 s)

Beside `_kClipHold`: the two collars (`shoulder_L`, `shoulder_R`) are looked up once and two quaternions are made for them. At the keys'
lines (1993 to 1994 on 6a6963ec; 1996 to 2007 on the trial): the collars' turns are copied before `serveRig.measureRestShoulders()`, put back
after it with `updateMatrixWorld(true)`, and the measure's answer goes to `keysPlanAt` as before. No other line.

### 51.3 Six nights by the same probes (MEASURED: RUNS="p.14.29472 p.11.39824 p.27.29700 p.21.41012 p.13.52752 p.16.133896" bash /dev/shm/b6262/b6429.m.sh; tables in prints/b6429/TABLE.six-nights.trial.md)

| night | first tick: hold's step mm, trial (today) | elbow's, trial (today) | hold's step ages 4 / 8 / 12, trial | today | elbow's step ages 4 / 8 / 12, trial | today |
|---|---|---|---|---|---|---|
| 11 | 6.8 (356.2) | 6.9 (295.7) | 79.9 / 50.9 / 31.8 | 161.1 / 177.0 / 52.7 | 61.8 / 196.4 / 447.7 | 151.7 / 203.1 / 466.1 |
| 14 | 32.3 (385.1) | 28.2 (317.7) | 74.5 / 57.5 / 32.0 | 140.9 / 152.9 / 49.2 | 45.7 / 169.3 / 392.3 | 149.0 / 170.4 / 410.4 |
| 16 | 9.0 (261.4) | 9.0 (224.7) | 91.6 / 43.8 / 10.5 | 124.8 / 110.5 / 18.9 | 40.8 / 277.3 / 80.8 | 130.9 / 375.9 / 89.3 |
| 27 | 32.8 (297.1) | 29.1 (259.3) | 82.4 / 47.7 / 15.1 | 120.7 / 118.7 / 15.9 | 68.3 / 279.6 / 40.8 | 172.2 / 410.1 / 40.6 |
| 21 | 0.8 (0.8) | 0.8 (0.8) | 16.9 / 47.8 / 93.9 | 16.9 / 47.8 / 93.9 | 2.8 / 50.5 / 144.8 | 2.8 / 50.5 / 144.8 |
| 13 | 0.5 (not probed) | 0.5 (not probed) | 9.7 / 76.0 / 102.6 | not probed | 59.8 / 89.4 / 138.2 | not probed |

- B3 MET: night 21, the three prints against today's with the form's name, the stacks' line numbers and the events' counts set aside: 0 of
  24 lines differ (test a, ages 16, 24, 28, 44, 56), 0 of 82 (test c), 0 of 18 (test d). Night 13: 0 of 24 lines differ (test a); tests c and
  d were not run on night 13 today, so its start has no figure of today's to stand beside (MEASURED: `diff` of the prints after `sed`).
- What is left of the first tick's step on nights 14 and 27 (MEASURED, test c; the cause UNKNOWN, not probed): the move made by the chest's
  yaw on top (yawOnTop, called at man.ts 2355 on the trial) is 84.4 mm on the tick before and 57.9 mm on the first tick on night 14, 27.5 and
  2.4 mm on night 27; on nights 11 and 16 that line moves the hold under 1 mm on both ticks. Today the same was under the collars' 353.3
  and 264.5 mm. That line is not of the keys' part and I change none of it.
- On a tick with a plan (ages 4, 8, 12) the rig then sets the collar itself (serve.ts 2215), so the put-back changes those ticks only by what
  the plan is given before it; the steps at ages 4 and 8 are lower all the same (the table).
- The elbow at ages 8 and 12 is as it was within 20 mm on nights 11 and 14 (196.4, 447.7; 169.3, 392.3) and lower by 98.6 and 130.5 mm at
  age 8 on nights 16 and 27; row (h) stays red on all four (51.4).
- At the touch (age 28) the lift is as it was within 0.7 mm: the tip of little_3_R 40.0, 40.3, 42.3, 42.2 mm under the felt's top + 2 mm on
  nights 11, 14, 16, 27 (today 39.5, 39.6, 41.8, 41.7), 50.0, 50.3, 52.3, 52.2 mm under the hold, the hold 12.0 mm over the felt at END and
  moved up after it by +38.5, +38.8, +40.9, +40.7 mm (today +38.0, +38.2, +40.4, +40.2). Nights 21 and 13: 29.8 and 29.8 under, +26.7 and
  +28.2, as today. The collars' change does not mend the lift (forecast 7 held).

### 51.4 My rows on the short nights (MEASURED: RUNS="r.14 r.11 r.27 r.16" bash /dev/shm/b6262/b6429.m.sh: the file of 6a6963ec with its two lists of nights set to the one seed, no other line changed, in the working tree only; prints/b6429/TABLE.rows.short-nights.md)

| night | first test | (d) hold's largest step mm, trial (today) | (f), (g) | (j), point-ticks | (h), largest mm (age), trial (today) | (i) |
|---|---|---|---|---|---|---|
| 11 | red at (a), as today | 87.1 at age 44 (356.2 at age 0) | red, 4 bone-ticks, as today | red, 16, as today | red, 447.7 (12) (466.1 (12)) | green, as today |
| 14 | red at (a), as today | 87.1 at age 44 (385.1 at age 0) | green, 0, as today | green, 0, as today | red, 392.3 (12) (410.4 (12)) | green, as today |
| 16 | red at (a), as today | 91.6 at age 4 (261.4 at age 0) | red, 0 bone-ticks, as today | red, 4, as today | red, 279.5 (16) (375.9 (8)) | green, as today |
| 27 | red at (a), as today | 87.0 at age 44 (297.1 at age 0) | red, 4 bone-ticks, as today | red, 16, as today | red, 279.6 (8) (410.1 (8)) | green, as today |

- B4 MET: 0 rows green today are red on the trial; 0 rows red today are green on the trial. 5 tests a night: 2 failed, 3 passed on night 14;
  4 failed, 1 passed on nights 11, 16, 27; the same as today on each.
- Row (i) on these four nights: the row says "under the felt inside the table's edge (600 mm) on no tick" and prints no depth; whether that
  green on the trial holds only by the edge's line, and by how many mm the joint lies lower than the felt's top, was not read by this run:
  UNKNOWN; skin against the rail UNKNOWN.
- (h): ticks over 60 mm: 4, 3, 4, 4 on nights 11, 14, 16, 27 (today 4, 4, 5, 4). (a) is the touch 17 ticks from the grab mark, as today.

### 51.5 The five bars

| bar | verdict | by |
|---|---|---|
| B1 first tick's hold step 30 mm or less on 11, 14, 16, 27 | NOT MET | 6.8, 32.3, 9.0, 32.8 mm |
| B2 no move over 1 mm between the read of the hold and the measure's return | NOT MET by its letter | made and unmade: 0.0 mm apart after the put-back on 16 of 16 ticks |
| B3 nights 21 and 13 within 0.1 mm of today's | MET | 0 lines differ of 124 (night 21) and of 24 (night 13) |
| B4 no green row turns red | MET | 51.4 |
| B5 the others' files: the same passes and fails | MET (the same passes before and after on the 4 files run: 3, 3, 2 and 30 tests; 0 printed lines differ but for the runs' times) | 51.6 |

So the trial is NOT MET against its bars as pushed. It is not closed by me and not offered; the lead rules.

### 51.6 The 12 test files not mine that read Sal's body

By file (MEASURED: `git show 6a6963ec:tests/<file>` read for its nights, seeds and draws; night 3's "take the keys" begins at tick 101,164,
section 22.2's line on tick 101,188 at age 24):

| file | what it draws of Sal | reads a tick of the keys' part |
|---|---|---|
| men.salholdstands | night.first seeds 2, 1987, 3, every tick to the night's end | YES by file (night 3) |
| men.salglassbetween | night.first seeds 2, 1987, 3, every tick to the night's end | YES by file (night 3) |
| men.headturn | night.first seeds 2, 1987, 3, every puppet step to the night's end or tick 200,000 | YES by file (night 3) |
| men.laughbuild | night.first seeds 2, 1987, 3, only ticks where a laugh may be laid over | NOT TOLD BY FILE; run with the three |
| faces.sal-laugh-pitch-ease | night.first seed 3, ticks 76,532 to 76,640 | no (ends 24,524 ticks before) |
| faces.card-eye-convergence | night.first seed 2, three named ticks to 4,904 | no (night 2 is not one of the twelve nights with a keys' part read) |
| table.twonights | night.first seeds 2 and 5 through the hand-steps (`man.pose`), no `drawAt` | no |
| shop.drawnhead | night.later seed 1987, the first few hundred ticks | no |
| shop.cap | imports serve.ts alone, no man drawn by `drawAt` | no |
| men.laughover, men.laughstop-headstep, men.lookhold | worlds made by the test, no night played to its keys | no |

Whether seeds 2 and 1987 hold a keys' part at all: seed 2 is not among the twelve nights of seeds 1 to 30 read; seed 1987 UNKNOWN.

Run whole, before (6a6963ec + keysend.ts) and after (the trial + keysend.ts), one process (MEASURED: RUNS="x.before.<file> x.after.<file>" bash
/dev/shm/b6262/b6429.m.sh, then b6429.n.sh for the other three):

| file | before | after |
|---|---|---|
| men.salholdstands | 3 passed of 3, exit 0, 331 s | 3 passed of 3, exit 0, 331 s |
| men.salglassbetween | 3 passed of 3, exit 0, 400 s | 3 passed of 3, exit 0, 401 s |
| men.headturn | 2 passed of 2, exit 0, 215 s | 2 passed of 2, exit 0, 214 s |
| men.laughbuild | 30 passed of 30, exit 0, 142 s | 30 passed of 30, exit 0, 148 s |

A run of one of these files takes about 5.5 minutes, so after the first pair the queue was stopped between two runs (tree at rest, status 0),
B6442 (4)'s two reads were run (section 52), and the other six runs went on in their order; no run was cut.

## 52. B6442 (4), (5): THE YAW ON TOP ABOUT THE KEYS' START; THE BAR FOR "KEPT AND PUT BACK", ON PAPER (written Dec 11, 2026, 1:25 PM MT)

Read only, by print, on scratch; no src line changed; turns no row; nothing named, offered or laid. Tree: the trial d13ae142 with keysend.ts
of 7ed25e2f, rough. Forecast pushed first (25db0ba7). No look is claimed.

### 52.1 Misses first

- Forecast 3 FELL: I said the step comes from the world (his action's change). It does not: the world alone gives 0.00 degree on both nights.
- Forecast 4 FELL on both nights: night 14's yaw does not go on toward 0 (age 4: +0.01, age 8: +2.35 degrees, away from 0); night 27's stands
  within 0.5 degree of 0 only to age 7 (age 8: 2.69).
- Forecast 2 held in its number (the two steps 0.02 degree apart) but its reading ("a turn held to a most per step") is NOT SHOWN: the
  neighbouring steps of the same grid are -1.58 and +2.35 degrees on night 14, -1.81 and +2.45 on night 27.
- Forecasts 1, 5, 6 held. Of 6 lines: 2 fell, 1 held in part, 3 held. Runs 14 s each; root 1,576 MB at each start, each run's low 1,562.

### 52.2 The yaw on top (MEASURED: zz.b6442.e on nights 14 and 27, run by /dev/shm/b6262/b6442.s.sh; prints/b6442/e.seed14.txt, e.seed27.txt)

By file: the yaw laid on his chest on top is `face.shoulders.yaw + takeYaw` (man.ts 2355 on the trial); `takeYaw` is 0 outside the take-off
plan (1953, 1989); `face` is the answer of `faceAt` (src/faces/face.ts 84), one call a drawing on these ticks, and its `shoulders` come from
`lookAtTick(world, man, tick, config, seat, numbers, appliedLook)` (face.ts 168, 308) with `tick` laid on the face's grid (60 ticks a second,
15 steps a second: a new step on every fourth tick).

| night | shoulders' yaw as drawn, degrees: ages -8 to -5 | -4 to -1 | 0 to 3 | 4 to 7 | 8 | the step at age 0 | the hold's move by that line, tick before / first tick (section 51) |
|---|---|---|---|---|---|---|---|
| 14 | 8.41 | 6.83 | 4.70 | 4.71 | 7.06 | -2.13 | 84.4 / 57.9 mm |
| 27 | 4.17 | 2.36 | 0.21 | 0.24 | 2.69 | -2.15 | 27.5 / 2.4 mm |

- The two nights differ in where the yaw stands (4.70 against 0.21 degrees on the first tick: 57.9 against 2.4 mm at the hold), not in its
  step: -2.13 and -2.15 degrees, which is the 26.5 and 25.1 mm by which that line's move fell (RECKONED from the two figures of section 51).
- It steps on every fourth tick, before the action as well as in it: -1.58, -2.13, +0.01, +2.35 degrees at ages -4, 0, 4, 8 on night 14;
  -1.81, -2.15, +0.03, +2.45 on night 27. The action's first tick is a tick of that grid on both nights (29,472 and 29,700 are whole fours).
- FROM WHICH INPUT (the same function asked again with one input of the first tick laid into the tick before's inputs; asked again from the
  written inputs it gives the yaw as drawn to 0.01 degree on all four ticks):

| input laid in alone | night 14: the step it gives, degrees | night 27 |
|---|---|---|
| tick | -2.08 | -2.22 |
| seat (his eyes' place, the posed head's forward) | -0.05 | +0.06 |
| world (whole; and each part and each differing field of each man's slice, one at a time) | 0.00 | 0.00 |
| body (the told numbers) | 0.00 | 0.00 |
| performance, lastPerformance, stepped, head | the same on both ticks | the same on both ticks |
| all (as drawn) | -2.13 | -2.15 |

  So the yaw steps FROM THE TICK: a new step of the face's grid, with the world as it stood on the tick before. His action's change, taken
  alone, moves it 0.00 degree (15 fields of his slice differ between the two ticks, among them action, actionSince, actionUntil, lookUntil,
  queue; each alone 0.00).
- What inside `lookAtTick` turns with the tick was not read: UNKNOWN. The like shape on the two nights, 228 ticks apart, by age (-1.6/-1.8,
  -2.1/-2.2, 0.0, +2.4/+2.5): its cause UNKNOWN.
- Nights 11 and 16 were not run by this read; there that line moved the hold under 1 mm on both ticks (section 51's probe c) and the first tick's step
  is 6.8 and 9.0 mm: the yaw's step there UNKNOWN.
- So what is left of the first tick's step on nights 14 and 27 (32.3, 32.8 mm) is the shoulders' own step of the face's grid, about 2.1
  degrees at a hold about 0.7 m ahead of the chest (RECKONED: 57.9 mm over 4.70 degrees is 706 mm; 27.5 over 2.36 is 668 mm), falling on the
  same tick as the action's start. It was there today under the collars' 353.3 and 264.5 mm. src/faces/face.ts and that line of man.ts are
  not of the keys' part; found, not mended; I change no line and ask for none.

### 52.3 The bar for "kept and put back", as I would word it (on paper; the lead rules its words)

B2, worded again: "On every tick on which the keys' lines call the measure: (a) the hold's place read right after the put-back's last line
(man.ts 2005 on d13ae142) is within 0.1 mm of its place read right before the call (man.ts 1996); (b) both collars' turns after the put-back
equal their turns before the call; (c) between the measure's move (serve.ts 1251 to 1253) and the end of the put-back no line reads the place
or the world matrix of the hold, the hand, the forearm or any bone below a collar, other than the measure's own two reads of the two upper
arms (serve.ts 1254 and 1256), which are what it is called for; (d) by the probe: on each such tick exactly two moves of the hold over 1 mm
lie between those lines, the same mm out and back, or none."

Against that wording, what is known today:
- (a) MEASURED on 16 of 16 ticks probed on the short nights (ages 0, 4, 8, 12 on nights 11, 14, 16, 27): 0.0 mm apart, printed to 0.1 mm. On
  nights 21 and 13 (8 ticks probed with the action on) the probe shows no move over 1 mm at those lines either way; the places are not
  printed to 0.1 mm there: within 1 mm MEASURED, within 0.1 mm UNKNOWN.
- (b) not printed: UNKNOWN by print; by file the same two quaternions are copied out at man.ts 2000 and copied back at 2004.
- (c) BY FILE (MEASURED: `git show d13ae142:src/scenes/sal/built/serve.ts` lines 1248 to 1259, one blob with the joined tip; man.ts 1996 to
  2007): after the move, serve.ts 1254 reads the left upper arm's world place and 1256 the right's (the measure's answer, with the collars
  at rest, as the measure is written to give it); 1255, 1257, 1258 build and return the answer; man.ts 2001 takes it; 2002 to 2006 is the
  put-back (2004 the copy, 2005 `updateMatrixWorld(true)` on the collar). NO OTHER READER stands between. The hold itself is read at man.ts
  1996, before the call, and next by nothing until the plan is laid (the plan is given the place read at 1996).
- (d) MEASURED on the same 16 ticks: two moves, the same mm out and back (350.0, 353.3, 252.7, 264.5 on the first tick; 162.5 to 325.5 at
  ages 4, 8, 12); on nights 21 and 13 none.
- One thing the wording does not cover and I name: the plan is given the hold as posed (collars as posed) and the shoulders as measured
  (collars at rest), on the trial as on today's join; whether that pair should be of one state is not mine to rule and was not read.

## 53. B6474 (2) to (5): B2 AS REWORDED, READ ON EVERY TICK; THE FIRST TICK'S STEP BY PARTS ON NIGHTS 14, 27, 11, 16; THE SMALLEST CHANGE, ON PAPER (written Dec 11, 2026, 1:58 PM MT)

Read only, by print, on scratch: the trial d13ae142 with keysend.ts of 7ed25e2f laid in the working tree, rough; no src line changed; turns no
row; names nothing. Words and forecast pushed first (cf4dacd8). The trial stays the open trial by name, not closed, not offered, not laid. No
bar moves. No look is claimed anywhere below. Prints: kit/notes/sal2/prints/b6474/.

### 53.0 Misses, first

1. Forecast 4 said the chest alone carries under 2 mm on nights 11 and 16: it carries 3.4 and 2.7 mm (the chest turns 0.25 and 0.28 degrees
   there with the shoulders' yaw at 0.00: the pose's and the lifts' own).
2. Forecast said one run a night: night 14 was run twice. The first pass's column "from the top down to it" was wrong by a slip of mine in
   the scratch test (it laid one joint's turn on every joint above it); the test was mended and the four nights run; the first pass's print
   is kept beside (f.seed14.pass1.txt) and none of its figures is used.
3. Forecast 5 named "a look begun earlier is still turning" and did not name what lays four ticks' turn on one tick: the faces' step grid
   (53.3). Sections 51 and 52 wrote "from the input tick" and left it UNKNOWN; it is named here.
4. Every other line of the forecast held (53.5).

### 53.1 B2 as reworded by the lead (B6474 (2)), read on every tick of the keys' part: MEASURED

Command, once a night: `PL_FORM=trial PL_SEED=<n> PL_TIER=rough npx vitest run tests/zz.b6474.f.test.ts --project unit` (runner b6474.f.sh).

| night | ticks of the part drawn | with the measure called (man.ts:2001) | hold after the put-back from its place before the call, at the most | ticks over 0.1 mm | what stands between the move and the put-back's end (stacks' top lines) |
|---|---|---|---|---|---|
| 14 | 28 | 28 | 0.000 mm | 0 | serve.ts:1253, 1254, 1256; man.ts:2005 |
| 27 | 28 | 28 | 0.000 mm | 0 | the same four |
| 11 | 28 | 28 | 0.000 mm | 0 | the same four |
| 16 | 28 | 28 | 0.000 mm | 0 | the same four |

By file (section 52.3) and now by print: no reader of the hold stands between the move and the put-back. Named, as the lead asked: the two
lines serve.ts:1254 and 1256 read the two UPPER ARMS' places while the collars stand at rest; they are the measure's own answer and read no
hold. Before the part (keys_lost to the tick before, 42 or 43 ticks a night) the measure is called from man.ts:2001 on 0 ticks.
Standing: against B2 as PUSHED for this trial, NOT MET by its letter, unchanged. Against the words for the next pass: met by print on these
four nights, with the two reads named for the lead's ruling; nights 3, 7, 12, 13, 21, 26, 28, 29 by these words: UNKNOWN.

### 53.2 The first tick's step by joints (the chain from the top to the right hold, 13 joints; the chain's hold equals the drawn hold to 0.000 mm): MEASURED

"Alone": the tick before with that one joint as on the first tick; "without": the first tick with that one joint as on the tick before.

| | night 14 | night 27 | night 11 | night 16 |
|---|---|---|---|---|
| the step, mm | 32.3 | 32.8 | 6.8 | 9.0 |
| chest: turn, deg / alone, mm / step without it, mm | 2.14 / 26.6 / 7.7 | 2.29 / 26.6 / 6.4 | 0.25 / 3.4 / 8.3 | 0.28 / 2.7 / 6.8 |
| shoulder_R (the collar) | 0.71 / 8.1 / 24.3 | 0.58 / 6.1 / 26.8 | 0.71 / 8.0 / 4.2 | 0.58 / 5.8 / 5.4 |
| upper_arm_R | 1.32 / 6.4 / 34.0 | 1.22 / 1.8 / 33.4 | 1.37 / 7.3 / 9.0 | 1.05 / 6.7 / 7.6 |
| forearm_R | 0.73 / 2.8 / 33.4 | 0.75 / 3.0 / 33.5 | 0.74 / 2.9 / 8.1 | 1.38 / 6.3 / 13.4 |
| hand_R | 0.69 / 0.3 / 32.0 | 0.67 / 0.3 / 32.6 | 0.69 / 0.3 / 6.6 | 0.75 / 0.4 / 9.0 |
| spine_1, spine_2 alone, mm | 0.0, 0.2 | 0.3, 0.9 | 0.0, 0.2 | 0.3, 0.9 |
| from the top down to the chest, mm | 26.6 | 27.8 | 3.6 | 3.6 |
| the alone parts summed as lengths, mm | 44.5 | 39.1 | 22.2 | 23.2 |

Root, hips and the three above them: turn 0.00 degrees, carry 0.0 mm on all four nights. The arm's four joints carry 2 to 8 mm each on all
four nights alike; what sets nights 14 and 27 apart is the chest alone: 26.6 mm against 3.4 and 2.7 mm.

### 53.3 The inputs: MEASURED

By stages of the one drawing (first tick against the tick before):

| | night 14 | night 27 | night 11 | night 16 |
|---|---|---|---|---|
| hold before the yaw on top (man.ts:2355), step, mm | 6.7 | 8.5 | 6.9 | 9.4 |
| the yaw on top's change, mm | 26.6 | 25.1 | 0.0 | 0.0 |
| after it to the drawing's end, change, mm | 0.8 | 0.7 | 0.4 | 0.7 |
| shoulders' yaw of `faceAt`, tick before to first tick, deg | 6.83 to 4.70 | 2.36 to 0.21 | 0.00 to 0.00 | 0.00 to 0.00 |
| his look on both ticks | "pot", since 29,432 | "pot", since 29,660 | "pot", since 39,784 | "pot", since 133,856 |
| the look's from-point of the shoulders | 0.8555, 1.2965, -0.0018 | the same | -0.0002, 0.7553, -0.1240 | -0.0001, 0.7604, -0.0690 |
| `faceAt` asked unstepped (stepped false), tick before to first tick, deg | 5.31 to 4.70 (-0.60) | 0.73 to 0.21 (-0.53) | 0.00 to 0.00 | 0.00 to 0.00 |

What carries the chest's 26.6 mm, by file and by print:
- `yawOnTop(chest, face.shoulders.yaw + takeYaw)` (man.ts:2355) lays the look's shoulders' yaw on the chest; `faceAt` (src/faces/face.ts 87
  to 93) is asked stepped, and stepped it reads the look at `step * per`, the faces' step grid (`tickHz / faceStepHz` ticks a step). By
  print the yaw changes on every fourth tick alone (ages -8, -4, 0, 4, 8, 12, 16) and by 0.00 degrees on the ticks between, on both nights.
- The keys' first tick is a grid tick on all four nights (29,472; 29,700; 39,824; 133,896: each a whole multiple of 4). So the grid's step
  of the look falls on it: four ticks' turn of the shoulders (-2.13, -2.15 degrees) laid on one tick; asked unstepped the same turn is -0.60
  and -0.53 degrees a tick.
- The look is the look at the pot begun 40 ticks before (53.4), from a point 0.86 m to his side and 1.30 m up; its shoulders are still on
  their way on the first tick. On nights 11 and 16 the same look began from a point by the pot itself, the shoulders' yaw is 0.00 on every
  tick printed, and the chest carries 3.4 and 2.7 mm.
- The same input steps the hold before the keys' part too: on nights 14 and 27 the yaw's change carries 10.7 and 19.0 mm (14), 15.3 and 20.8
  mm (27) at ages -8 and -4, and the hold as drawn steps 11.9 and 14.7 mm, 12.7 and 15.3 mm there; on the first tick the yaw's 26.6 / 25.1 mm
  and the arm's 6.7 / 8.5 mm point nearly one way (32.3 / 32.8 mm drawn).
- Past the first tick (not asked, printed beside): the yaw on top's change carries 2.0, 21.4, 45.4, 33.1 mm at ages 4, 8, 12, 16 on night 14
  and 0.4, 25.8, 28.6, 0.0 mm on night 27, under the reach's own moves (53.8 to 221.0 mm after it). Why the yaw rises again at age 8 (+2.35,
  +2.45 degrees): UNKNOWN (the seat's input moves with his body there; not read by parts).

### 53.4 (4) Does a look start on the keys' first tick on nights 14 and 27? NO: MEASURED

On both nights his slice reads lookAt "pot" on the tick before and on the first tick, with the same lookSince (29,432 on night 14; 29,660 on
night 27: 40 ticks before the first tick), the same lookPoint and the same from-points. Only lookUntil differs (29,472 to 29,500; 29,700 to
29,728): the look that was to end on the first tick is held to the part's end; it is not begun again. So the first tick's step on my nights
is a grid step of a look already under way, not a look's start.
Beside the table's second builder's print (STATED, his commit 20867cd1, b6471.2.lookstep.print.txt, seed 2, ab14c7dc): Sal's left hold as
drawn steps 10.67 mm at his cut - 8, 13.26 mm at cut - 4 and 0.00 mm on the ticks between, while Sal looks at the pot since 31,012; on his
cut (31,056) a look at Donnie starts. His ticks 31,048, 31,052 and 31,056 are whole multiples of 4 as mine are. That his 26.53 mm is the
same grid step with a new look's first step on top: UNKNOWN to me, not run by me.

### 53.5 The forecast (cf4dacd8) against the print

| # | said | read | |
|---|---|---|---|
| 1 | B2 as worded: 28 of 28, within 0.001 mm, between only serve.ts:1253, 1254, 1256, man.ts:2005 | so on four nights | held |
| 2 | nights 14, 27: before the yaw 5 to 12; the yaw's change 24 to 28; after under 2 mm | 6.7, 8.5; 26.6, 25.1; 0.8, 0.7 | held |
| 3 | chest 2.0 to 2.3 deg and 24 to 28 mm alone; others under 10 mm; arm joints under 1.5 deg | 2.14, 2.29; 26.6, 26.6; most 8.1; most 1.32 | held |
| 4 | nights 11, 16: yaw within 0.1 of 0; chest under 2 mm; the whole step before the yaw | 0.00; 3.4, 2.7; 6.9 of 6.8, 9.4 of 9.0 | chest MISSED |
| 5 | no look starts; lookSince the same, 20 to 60 ticks before | the same, 40 | held |
| 6 | asked again within 0.01 deg; nights 11, 16 each input under 0.1 | 0.00 apart; 0.00 | held |
| 7 | 15 to 45 s (14, 27, 11), 40 to 120 s (16); starts at 1,500 or more; lows 1,555 or more | 22, 18, 24, 52 s; 1,575 at each start; low 1,561 each | held |

### 53.6 The smallest change I would word for it: ON PAPER ONLY, nothing built, nothing named, no file of another's touched

FOUND, NOT MENDED. The line is man.ts:2355 (Sal's file, not mine but for the collars' lines); the grid is src/faces (not mine).
- WAY A (one input of one line): on the ticks of "take the keys" the yaw laid on the chest at man.ts:2355 is the look's shoulders' yaw at
  the tick itself (the same `faceAt` asked with stepped false, for the chest's yaw alone), not at the grid's tick; head, eyes and all of
  src/faces as they are. RECKONED from the print: the chest's part of the first tick falls from 26.6 to about 7.5 mm on night 14
  (26.6 x 0.60 / 2.13) and to about 6.6 mm on night 27 (26.6 x 0.53 / 2.15), and the first tick's step to at most 15.2 and 13.0 mm (lengths
  summed with the 7.7 and 6.4 mm left without the chest). UNKNOWN until built. Its cost, named: on those ticks the chest, and with it both
  arms and the head, then turns on every tick where today it turns on every fourth; tests/scene.sal.body-wholestep reads the holds on
  off-step ticks (by its own header, on seed 2), and whether a row of it or of another turns: UNKNOWN. And the switch from the grid's yaw
  to the tick's yaw on the first tick is itself a step unless the tick before is asked the same way: on night 14 the tick before reads
  6.83 on the grid and 5.31 at its tick, so the first tick's turn from 6.83 to 4.70 stays -2.13 degrees unless the three ticks before the
  part are asked at their ticks too. A part's start is not known three ticks ahead by the drawing; so WAY A alone does NOT take the step
  from the first tick, it only stops the steps after it. Written so, not hidden.
- WAY B (the same line): on the keys' first tick the yaw on top is kept as on the tick before, and from then to the part's end goes to the
  look's yaw at the tick by the tick's own turn (no more than the unstepped turn a tick, 0.60 and 0.53 degrees here). RECKONED: the chest's
  part of the first tick about 0 mm of yaw, the step 7.7 and 6.4 mm on nights 14 and 27; it needs one kept number (the yaw of the tick
  before) in the man's own state, which a drawing made alone does not hold: a frame drawn alone would then differ from the frame in a run.
  That is against the faces' rule as written in live.ts ("a frame drawn alone equals the frame in a run") unless the kept yaw is written
  into his slice by the engine: not mine, and more than one line. UNKNOWN until built.
- Neither way is smaller than one line of another's file plus a rule's question; I word WAY B as the one that answers B1 on the first tick,
  WAY A as the one line. Which, if either: the lead's.
- A fact beside, no bar moved and none asked: the keys' first tick is a whole step of the puppet's grid on all four nights, and the 60 mm
  whole-step rule that stands reads 32.3 and 32.8 mm there; B1's bar of 30 mm is the trial's own and stays as pushed, NOT MET on 14 and 27.

### 53.7 (5) ab14c7dc and seed 2 past tick 21,484, by file (`git grep` and `git show` on ff16c96a; nothing run)

The rows I wrote for the keys' part read nights 3, 7, 11, 12 and the short nights by probe (STATED from my own earlier read; seed 2 is not
among them). Of the 106 files named tests/scene.sal.* and tests/world.sal.* that I run before naming a commit, others' files among them DO
read seed 2 past 21,484: tests/scene.sal.idle-start.test.ts (NIGHT_SEEDS [2, 1987, 3]; line 102 pins "seed 2 tick 22700" and later ticks)
and tests/scene.sal.body-wholestep.test.ts (seed 2 to the night's end; its header names seed 2 tick 28,701), and by their seeds' lists
scene.sal.b707-sip-look, headsum-once (40,000 ticks) and b720-hand-rule (35,000); these three by the numbers in the files, not read line by line. Whether any of them turns on ab14c7dc: UNKNOWN, not run;
ab14c7dc is not on my line.

### 53.8 Disk and runs: MEASURED

Root 1,575 MB before and after every run; each run's low 1,561 MB; five runs of one process (night 14 twice), 23, 22, 18, 24 and 52 s, each
exit 0; logs and prints under /dev/shm; nothing new on root but commits. Tree at rest on agent/sal2-wrist-trial ff16c96a, status 0.

## 54. B6490 WITHDRAWN BY B6495; B2 BY THE ROW'S WORDS ON ALL TWELVE NIGHTS; THE WHOLE STEPS ABOUT THE KEYS' FIRST TICK ON NIGHTS 14, 27; A READING BESIDE B1, IN WORDS (written Dec 11, 2026, 2:35 PM MT)

No src line (B6495 (4)). Reads by print on scratch (d13ae142 + keysend.ts of 7ed25e2f in the working tree, rough, one process); no row turned;
nothing named, offered or laid; no bar moved. No look is claimed anywhere below. Prints: prints/b6495/ (g.seed<n>.txt, the test, the runner,
the state lines); prints/b6490/ (the withdrawn trial's).

### 54.0 Misses, first

1. Forecast c3abb9be line 2: I said the serve's lean (man.ts:1961) would call the measure on some ticks of the part on the long nights.
   MEASURED: on all ten nights read the only caller is man.ts:2001, on every tick. MISS (it made no difference to the row).
2. Forecast line 3: "the hold's step 5 to 25 mm each" on the four whole steps before. MEASURED 34.8, 29.5 (night 14) and 25.2, 28.5 (night 27)
   at ages -16, -12. MISS on three of eight. I also wrote "that look's own whole steps": the four steps before are in the action "pull in the
   pot", whose own go (the step without the chest's change 37.1, 37.8, 22.4, 8.8 mm on night 14) is larger than the chest's on three of four.
3. Forecast line 4: "the rest 40 to 230 mm" after. MEASURED 22.6 mm at age 12 on night 27. MISS on one of eight.
4. Forecast line 5: "0.0 to 1.7 mm" on the ticks between. MEASURED 2.6 and 2.8 mm (night 27, ages -3, -1) and 2.3 mm (night 27, age 9). MISS.
5. B6490's forecast (a0ab2da9) line 8 said scene.sal.body-wholestep "FORECAST RED" on the trial. Made without reading the file: by file
   (tests/scene.sal.body-wholestep.test.ts line 666, "his face drawn smooth (B2864)") it draws the face smooth, where the trial's change (under
   `if (man.stepped)`) does nothing. A likely MISS; its run: see 54.5.
6. B6490's forecast said the three ticks between on the trial would step 5 to 9 mm. MEASURED on night 27: 2.4, 0.0, 0.0. MISS.
7. No mail went at 2:35 PM for B6490: B6495 (2:22 PM) took it back; what was run of it is in 54.5.
8. The second trial was built on a YES that the lead has taken back as his own miss; my part of it: I read face.ts 87 to 93 and man.ts 2355 and
   did not read B2864's hold or the rows that ask for the whole step before I worded WAY A and WAY B (section 53.6).

### 54.1 (3) Which holds the yaw to the grid on d13ae142: MEASURED by file (`git show d13ae142:src/scenes/sal/built/man.ts`, lines 2226 to 2242, 2785; `git show d13ae142:src/faces/face.ts`)

In my reads the man is built stepped (man.ts 2785 `stepped: options.stepped !== false`; my probe printed "stepped true and true"), and the
yaw is held to the grid by the STEPPED ASK of faceAt (face.ts 87 to 93, `tick = step * per`). B2864's hold (man.ts 2226 to 2242,
`if (!play && !man.stepped)` then `withShouldersHeld(face, then.shoulders.yaw ...)`) acts only where the face is drawn smooth (the page:
src/scenes/sal/built/index.ts 46 `let stepped = false`). So: in the unit reads of sections 51 to 54, the stepped ask; in the room, B2864's
hold. Both give the chest the yaw of the body's last whole step. Whether the two give the same mm at the hold in the room: UNKNOWN (no
smooth-face read of the keys' part by me).

### 54.2 First: ROW B2 by the row's words (c3abb9be), on every tick of the keys' part: MEASURED

`NIGHTS="14 27 3 7 12 13 21 26 28 29" bash b6495.s.sh` (each: `PL_FORM=d13 PL_SEED=<n> PL_TIER=rough npx vitest run tests/zz.b6495.g.test.ts
--project unit`), every run EXIT 0, 1 passed of 1, 17 to 35 s.

| night | ticks of the part | the keys' call (man.ts:2001) on | other callers | the hold after from before, at the most | over 0.1 mm | between the move and the put-back's end |
|---|---|---|---|---|---|---|
| 3 | 72 | 72 | none | 0.000 mm | 0 | serve.ts:1253, 1254, 1256, man.ts:2005 |
| 7 | 72 | 72 | none | 0.000 mm | 0 | the same |
| 12 | 72 | 72 | none | 0.000 mm | 0 | the same |
| 13 | 72 | 72 | none | 0.000 mm | 0 | the same |
| 21 | 72 | 72 | none | 0.000 mm | 0 | the same |
| 26 | 72 | 72 | none | 0.000 mm | 0 | the same |
| 28 | 72 | 72 | none | 0.000 mm | 0 | the same |
| 29 | 72 | 72 | none | 0.000 mm | 0 | the same |
| 14 | 28 | 28 | none | 0.000 mm | 0 | the same (again; section 53.1) |
| 27 | 28 | 28 | none | 0.000 mm | 0 | the same (again) |
| 11, 16 | 28 | 28 | not read by caller | 0.000 mm | 0 | the same (section 53.1, the f print) |

ROW B2 by the new words: MET on all twelve nights by print on d13ae142 (rough). The UNKNOWN of section 53 on the eight nights is closed.
B2 as first pushed (7d23c086) stays NOT MET by its letter (the lead's B6490 (3)); I move no bar. Film tier: not read, UNKNOWN.

### 54.3 Second: the right hold's step on the whole steps about the keys' first tick, nights 14 and 27: MEASURED (the same g prints)

mm; "chest alone" = the first tick posed with the chest alone as now and the rest as before; "without the chest" = the step with the chest's
change left out; "yaw" = the change of the face's shoulders' yaw laid on top. Ages -16 to -4 are in the action "pull in the pot".

| age | night 14: step | chest's turn | chest alone | without the chest | yaw | night 27: step | chest's turn | chest alone | without the chest | yaw |
|---|---|---|---|---|---|---|---|---|---|---|
| -16 | 34.8 | 1.41 | 14.4 | 37.1 | 4.7 | 25.2 | 1.35 | 15.1 | 29.6 | 5.9 |
| -12 | 29.5 | 1.65 | 18.0 | 37.8 | 4.0 | 28.5 | 1.60 | 18.1 | 36.2 | 9.6 |
| -8 | 11.9 | 1.40 | 16.3 | 22.4 | 10.7 | 12.7 | 1.41 | 16.4 | 20.4 | 15.3 |
| -4 | 14.7 | 1.61 | 19.7 | 8.8 | 19.0 | 15.3 | 1.71 | 20.0 | 6.4 | 20.8 |
| 0 (the keys' first tick) | 32.3 | 2.14 | 26.6 | 7.7 | 26.6 | 32.8 | 2.29 | 26.6 | 6.4 | 25.1 |
| 4 | 74.5 | 1.03 | 11.5 | 84.2 | 2.0 | 82.4 | 0.84 | 9.2 | 88.6 | 0.4 |
| 8 | 57.5 | 2.95 | 31.1 | 66.4 | 21.4 | 47.7 | 2.26 | 24.2 | 51.4 | 25.8 |
| 12 | 32.0 | 4.21 | 41.8 | 55.1 | 45.4 | 15.1 | 3.80 | 35.3 | 22.6 | 28.6 |
| 16 | 46.0 | 3.64 | 34.4 | 80.4 | 33.1 | 36.3 | 1.99 | 17.6 | 53.6 | 0.0 |

The three ticks between whole steps: night 14: 1.0, 1.2, 1.3 (after -16); 0.0, 0.6, 1.5 (after -8); 1.6 (after -4); 1.6, 1.6, 1.6 (after 0);
0.3, 0.3 (after 4); 0.7, 1.3, 1.2 (after 12); else 0.0. Night 27: 2.6, 0.1, 2.8 (after -4); 2.3 (after 8); 0.8 (after 16); else 0.0.

What the table says, numbers only:
- The step as drawn. 32.3 mm is the fifth of the nine on night 14 (larger: 74.5, 57.5, 46.0 after and 34.8 before); 32.8 mm is the fourth of
  the nine on night 27 (larger: 82.4, 47.7, 36.3, all after; the largest before is 28.5, so it is 4.3 mm over every step before it there).
- The chest alone. 26.6 mm is the largest of the five up to and with the first tick on both nights (before: 14.4 to 19.7 and 15.1 to 20.0),
  1.35 and 1.33 times the step before it; after it the chest alone carries more on three of four steps on night 14 (31.1, 41.8, 34.4) and on
  one of four on night 27 (35.3).
- Without the chest. 7.7 mm is the smallest of the nine on night 14; 6.4 mm equals the smallest of the nine on night 27.
So: 32.3 and 32.8 mm are of the size of the whole steps about them, not apart from them; what is larger on the first tick than on any step
before it is the chest's own share (26.6 against 20.0 at the most), and the yaw's share of it grows step by step through the look
(4.7, 4.0, 10.7, 19.0, 26.6 and 5.9, 9.6, 15.3, 20.8, 25.1 mm). Why the yaw's steps grow so through the look: UNKNOWN (not read).

### 54.4 Third, WORDS ONLY, for the lead's ruling: a reading beside B1 that leaves the body's own whole step out

B1 as pushed stays as it is beside it: "On the action's first tick on nights 11, 14, 16, 27 the hold's step is 30 mm or less": NOT MET on nights
14 and 27 on d13ae142 (32.3, 32.8 mm). No bar moved; none of the three below is a row or a bar until ruled.

READING P ("the part's own", the table's second builder's way, 20867cd1): on the keys' first tick the men are posed twice in the one drawing:
A, as it is; D, with nothing new (Sal's slice of the tick before set on this tick, every key of it; the tick, the other men and the table as
they are). The part's own is the right hold's place in A from its place in D, in mm; beside it are printed D's own step from the tick before
(what the body would have done with nothing new) and A's step (B1's number). Afterward he is drawn as he is again and must stand 0.000 mm from A.
On my trees: NOT READ, UNKNOWN in mm on every night. One read on scratch would give it (a probe of mine, 20 s a night, no src line).

READING Q (by the stages of the drawing; MEASURED already): on the keys' first tick the right hold's step read BEFORE the face's shoulders'
yaw is laid on top. d13ae142, rough: 6.7 (night 14), 8.5 (27), 6.9 (11), 9.4 (16), 9.9 (7), 0.0 (3, 12, 13, 21, 26, 28, 29) mm.

READING R (by the joints; MEASURED already): the first tick's step with the chest's change left out. d13ae142, rough: 7.7 (14), 6.4 (27),
8.3 (11), 6.8 (16), 9.9 (7), 0.0 (the other seven) mm.

What each leaves out, said so the lead can choose: P leaves out all that the body would have done anyway (the look's whole step AND what
is left of the action before, here "pull in the pot"), and keeps all the keys' part itself adds, through the chest too. Q leaves out the
look's yaw alone and keeps the pot's leftover go. R leaves out the whole chest, so a turn of the chest that the keys' part itself asked for
on its first tick would be hidden by it (on these two nights the chest's 26.6 mm is the yaw's 26.6 and 25.1 mm, so 0.0 and 1.5 mm of the
chest's share is not the yaw's, RECKONED by taking one from the other). My word: P is the reading that says what the lead's words ask ("as it is, with nothing new, the part's
own"); Q and R are what I hold today. With a number of 30 mm, Q and R read under it on all twelve nights by print; P: UNKNOWN.

### 54.5 The withdrawn second trial ff8aaec5 (agent/sal2-chest-yaw-at-tick-trial; man.ts alone, +11 -2): what was run before and after the ruling: MEASURED

Kept on scratch; not offered; not laid; no second started (B6495 (1)). Bars and forecast: a0ab2da9. Rough, one process.
- `npx tsc --noEmit` exit 0.
- The first tick's step (f print), trial against d13ae142: night 14: 13.7 against 32.3 mm; night 27: 14.1 against 32.8; night 11: 6.8 and
  6.8; night 16: 9.0 and 9.0. The chest alone: 8.4 mm (0.65 degrees), 7.9 (0.70), 3.4, 2.7. Without the chest: 7.7, 6.4 (unchanged).
- The ticks between, which d13ae142 holds to the whole step: on the trial the hold steps 7.3, 7.6, 7.9 mm at ages 1 to 3 on night 14 (d13ae142:
  1.6, 1.6, 1.6) and 5.3, 4.5, 6.0, 6.3, 6.6 mm at ages -5 to -1 (4.5 at age -4, a whole step); night 27: 2.4, 0.0, 0.0 at ages 1 to 3 and 4.7, 5.0, 5.3, 4.1, 6.4, 6.3, 7.1 mm at ages -7 to -1 (4.1 at age -4, a whole step). This is the move between whole
  steps that B2864 and the body-wholestep rows are there to forbid; it is what the ruling names.
- B2 by the new words: 28 of 28 ticks, 0.000 mm, on nights 14, 27, 11, 16. Probes a, c, d on nights 11, 21, 13: 0 lines differ from d13ae142.
- My rows (tests/scene.sal.keys-part on the night's seed): night 14: 2 failed, 3 passed; nights 27, 11, 16: 4 failed, 1 passed each; the lines
  of marks equal to d13ae142's on all four (same rows red, same rows green).
- Others' files on the trial against d13ae142: men.laughbuild 30 passed (30 passed); men.headturn 2 passed (2 passed);
  men.salholdstands 3 passed (3 passed); men.salglassbetween 3 passed (3 passed); scene.sal.body-wholestep (the row the ruling names): begun 2:44 PM, still running at this writing (2:44 PM MT); UNKNOWN until it ends;
  its count is added under this line when it does. It was not read on d13ae142 either: UNKNOWN there.
  ADDED 2:51 PM MT: ended 2:51:09 PM, EXIT 0, 404 s, 27 passed of 27 on ff8aaec5 (`npx vitest run tests/scene.sal.body-wholestep.test.ts --project
  unit`; seeds 2, 1987, 3; root 1,573 MB before and after, low 1,558). My forecast of RED (a0ab2da9 line 8): MISS. What the green says and
  does not: the file draws his face smooth, and the trial's change stands under `if (man.stepped)`, so by file the row does not pass through
  the changed lines; the 7.3 to 7.9 mm between whole steps above were MEASURED in the stepped draw of my own reads. The trial stays withdrawn,
  on scratch, offered to no one; no second run of it is started; the queue is ended and the tree rests on ff16c96a, status 0.
- Not read on the trial: film tier, browser files, ms a tick (no row of mine reads it).

### 54.6 Disk and runs: MEASURED

Root 1,573 MB before and after every run of this section; each run's low 1,559 MB; no start under 1,500. Logs and prints under /dev/shm; nothing
new on root but the commits. The withdrawn trial's queue was stopped between two of its files (after men.headturn, 2:28:20 PM), the ten reads
of 54.2 and 54.3 ran 2:28:20 to 2:32:19 PM, then the queue's tail was let run to its end. The tree rests on ff16c96a, status 0, between runs.

## 55. B6532: READING P ON THE KEYS' FIRST TICK, TWELVE NIGHTS; THE DRAWING E BESIDE IT; WHICH LINE TURNS THE CHEST BEFORE THAT TICK; THE TWO SENTENCES OF B2; THE ROOM'S READ, ON PAPER (written Dec 11, 2026, 3:07 PM MT)

No src line. Reads by print on scratch (d13ae142 + keysend.ts of 7ed25e2f in the working tree, rough, one process); no row turned; nothing
named, offered or laid; no bar moved; none of P, Q, R, E is a row or a bar (B6532 (6)). No look is claimed. CLOSED NOT MET BY NAME (B6532 (1)):
ff8aaec5. Prints: prints/b6532/. Forecasts pushed before each run: 082705a5 (P), 4467ff67 (E), 4a6637d1 (E's control).

### 55.0 Misses, first

1. Forecast 082705a5 line 2 (nights 14, 27): D's step 22 to 36 mm, the part's own 4 to 20 mm, D's yaw within 0.3 degrees of A's. MEASURED:
   D's step 378.5 and 362.8 mm; A from D 361.0 and 342.7 mm; D's yaw 3.17 degrees on both against A's 4.70 and 0.21. MISS on all three.
2. Line 3 (nights 11, 16, 7): D's step 0.0 to 3.0, the part's own 5 to 11 mm. MEASURED: D 351.3, 359.2, 15.9; A from D 346.0, 352.9, 15.1. MISS.
3. Forecast 4467ff67 lines 2, 3: the keys' way's own 3 to 12 mm (14, 27) and 5 to 11 mm (11, 16, 7); E's step 0.0 to 3.0 on 11, 16, 7.
   MEASURED: A from E 0.0 mm on all twelve nights; E's step 6.8, 9.0, 9.4. MISS. Line 5: D on night 7 forecast 0 to 15: 15.9. MISS by 0.9.
4. What I wrote before this read and now take back: sections 53 and 54 and my mails called the first tick's step with the chest's change
   left out (7.7 and 6.4 mm on nights 14 and 27; the lead's B6495 (2) has it as "the part's own 7.7 and 6.4 mm") the part's share. MEASURED
   here: with the keys' thing left out of the drawing the same step is drawn to 0.0 mm. Those mm are his body's (the mix of the pot's pull
   into the idle hold at the action's start), not the keys' way's.
5. In 54.4 I wrote that P "is the reading that says what the lead's words ask". On the four short nights it does not read that: D there is
   a slice past its own end (55.1).
6. One run of the probe on night 14 went before the two prints and the drawing E were added (kept: p.seed14.pass1.txt; the same numbers).

### 55.1 READING P as worded (A as it is; D his slice of the tick before set on this tick; A from D): MEASURED

`NIGHTS="14 27 11 16 7 3 12 13 21 26 28 29" bash b6532.p.sh` (each: `PL_FORM=d13 PL_SEED=<n> PL_TIER=rough npx vitest run tests/zz.b6532.p.test.ts
--project unit`), every run EXIT 0, 1 passed of 1, 12 to 36 s. Order of the drawings on the first tick: E, D, D2, A, A again. Controls: A's
step equals the print of sections 53 and 54 on all twelve nights; A again stands 0.000 mm from A on all twelve; D2 (the keys' thing of the
tick before as well) stands 0.000 mm from D on all twelve; nights 14 and 27 once more with A drawn first: the same numbers to 0.1 mm.

| night | his slice of the tick before | A's step (B1's number) | D's step | A from D ("the part's own" as worded) | D drawn by | A drawn by | E's step | A from E (the keys' way's own) |
|---|---|---|---|---|---|---|---|---|
| 14 | "pull in the pot", until 29,472 = the first tick | 32.3 | 378.5 | 361.0 | no mix | the mix | 32.3 | 0.0 |
| 27 | "pull in the pot", until 29,700 = the first tick | 32.8 | 362.8 | 342.7 | no mix | the mix | 32.8 | 0.0 |
| 11 | "pull in the pot", until 39,824 = the first tick | 6.8 | 351.3 | 346.0 | no mix | the mix | 6.8 | 0.0 |
| 16 | "pull in the pot", until 133,896 = the first tick | 9.0 | 359.2 | 352.9 | no mix | the mix | 9.0 | 0.0 |
| 7 | "idle", until 72,520 (4 ticks past the first tick 72,516) | 9.4 | 15.9 | 15.1 | the mix | the mix | 9.4 | 0.0 |
| 3 | "idle", until 101,060 (ended 104 ticks before) | 0.4 | 0.4 | 0.0 | no mix | no mix | 0.4 | 0.0 |
| 12 | "idle", until 64,796 | 0.3 | 0.3 | 0.0 | no mix | no mix | 0.3 | 0.0 |
| 13 | "idle", until 52,396 | 0.5 | 0.5 | 0.0 | no mix | no mix | 0.5 | 0.0 |
| 21 | "idle", until 40,504 | 0.8 | 0.8 | 0.0 | no mix | no mix | 0.8 | 0.0 |
| 26 | "idle", until 25,656 | 0.5 | 0.5 | 0.0 | no mix | no mix | 0.5 | 0.0 |
| 28 | "idle", until 34,816 | 0.2 | 0.2 | 0.0 | no mix | no mix | 0.2 | 0.0 |
| 29 | "idle", until 45,184 | 0.6 | 0.6 | 0.0 | no mix | no mix | 0.6 | 0.0 |

All mm. Every drawing shows the pose sal.action.idle-at-the-table.1@0 HOLD; on the first tick the keys' thing carries no stamp yet (mvSeat,
mvSince undefined) and "cut" is false on all twelve.

What P as worded reads, by these prints: on the seven long nights where he idles, 0.0 mm. On the four short nights the action before is not
cut by the keys; it ENDS on that very tick (actionUntil = the first tick). His slice of the tick before set on this tick is then a slice past
its own end, a state the world does not make; the man draws it without the mix (A is drawn by the mix: base pull-in-the-pot@9, the idle hold
at 0.022), and the hold stands 343 to 361 mm from where the world's own slice puts it. So on nights 14, 27, 11, 16 A from D is NOT what the keys'
part adds to what his body would have done; it is the distance between the mix and no mix. Night 7 (15.1 mm, D's step 15.9 against A's 9.4):
the idle before had 4 ticks to go; both are drawn by the mix; what in the slice makes the 15.1 mm: UNKNOWN (13 keys of his slice differ).

### 55.2 The drawing E beside it ("the keys' way's own"; words pushed 4467ff67 before the run): MEASURED

E = he is drawn as he is (his slice, the tick, the men as they are) with the keys' thing left out of the things for that one drawing, so that
the keys' way is not found (keys.ts 80 to 83) and all else is as it is. A from E on the keys' first tick: 0.0 mm on all twelve nights; E shows
A's pose, A's mix and A's shoulders' yaw on all twelve; the chest's own turn in E from A 0.00 degrees.
CONTROL (4a6637d1, `PL_CTRL=4`, nights 14 and 27): on the part's second whole step (age 4) A stands 75.9 and 79.1 mm from E (A's step 74.5 and
82.4 mm, E's 50.1 and 27.4 mm); A again 0.000 mm from A. So leaving the keys' thing out does take the keys' way out of the drawing, and the
0.0 mm on the first tick is a reading and not a blind print.
What it says, numbers only: on d13ae142 the keys' way puts 0.0 mm on the right hold's step on the keys' first tick on every one of the twelve
nights. The first tick's 32.3 and 32.8 mm (nights 14, 27) and 6.8, 9.0, 9.4 mm (11, 16, 7) are drawn the same with no keys on the table: they
are his body's step at the action's start (the chest's whole step by the look, 26.6 mm on nights 14 and 27, and the mix of the action before
into the idle hold). Whether another action begun on that tick in the keys' place would draw the same step: UNKNOWN (not read).

### 55.3 Beside it: which line asks the chest's turn on the four whole steps before the first tick and on it: MEASURED by print, the lines by file (`git show d13ae142:src/scenes/sal/built/man.ts`)

Two lines turn the chest's own bone. (a) The action's pose: the mix (the branch from man.ts 1627, `if (blendBase && blendChain.length > 0)`)
or the pose alone (man.ts 1923, `pose(now.name, now.step)`). (b) The yaw on top: man.ts 2355, `yawOnTop(chest, face.shoulders.yaw + takeYaw)`,
the look's shoulders as faceAt gives them. The chest's own turn from whole step to whole step, in degrees:

| age | night 14: pose shown, laid by | as drawn | by the pose alone | the yaw's step | night 27: pose shown, laid by | as drawn | by the pose alone | the yaw's step |
|---|---|---|---|---|---|---|---|---|
| -16 | pull-in-the-pot.3@6, the mix (base lean-back.1@21) | 1.41 | 1.39 | 0.18 | pull-in-the-pot.2@6, the mix (base lean-back.3@21) | 1.35 | 1.43 | 0.60 |
| -12 | @7, the mix | 1.65 | 1.57 | 0.49 | @7, the mix | 1.60 | 1.65 | 1.04 |
| -8 | @8, the mix | 1.40 | 0.97 | 1.00 | @8, the mix | 1.41 | 1.02 | 1.41 |
| -4 | @9, the pose alone | 1.61 | 0.32 | 1.58 | @9, the pose alone | 1.71 | 0.33 | 1.81 |
| 0 | idle-at-the-table.1@0 HOLD, the mix (base pull-in-the-pot.3@9) | 2.14 | 0.25 | 2.13 | the same (base pull-in-the-pot.2@9) | 2.29 | 0.28 | 2.15 |

So: at ages -16 and -12 it is the pot's pull that turns the chest (the mix's pose, 1.39 to 1.65 degrees against the yaw's 0.18 to 1.04); at
age -8 the two are of a size (0.97 and 1.00; 1.02 and 1.41); at ages -4 and 0 it is the look (the yaw on top at man.ts 2355, 1.58 to 2.15
degrees against the pose's 0.25 to 0.33). The two turns are not about one axis, so the columns do not add to the first.

### 55.4 (3) The two sentences of B2, word for word, and the reading that fails the first one's letter

FIRST, the bar as pushed (7d23c086, kit/notes/sal2/WORDS.b6429-collars-kept-bars-and-forecast.md line 19):
"B2. No move over 1 mm lies between man.ts:1993 and the measure's return on any tick probed, on all six nights."
NOT MET by its letter on d13ae142.

SECOND, the new words as a row of its own (c3abb9be, kit/notes/sal2/WORDS.b6495-b2-row-eight-nights-and-whole-steps-forecast.md), there
headed "ROW B2"; a name of its own is the lead's to give (I use "the put-back row" below and name nothing):
"On every tick of the keys' part ("take the keys", from its first tick to its last), on each of the twelve readable nights (3, 7, 11,
12, 13, 14, 16, 21, 26, 27, 28, 29): wherever the keys' call of the measure (serve.ts `measureRestShoulders`, called from man.ts for the
keys' way) is made in the drawing, the right hold's place after the call and its put-back is equal to its place before the call within
0.1 mm; and between the measure's move (serve.ts 1251 to 1253) and the put-back's end no line reads the hold. The measure's own two reads of
the upper arms (serve.ts 1254, 1256) are no reader of the hold (ruled). A tick of the part with no keys' call of the measure meets the row."
MET by print on twelve nights, rough (54.2); film UNKNOWN.

THE ONE READING THAT FAILS THE FIRST ONE'S LETTER (MEASURED, section 51, on d13ae142): inside the keys' call, between the read of the hold and
the measure's return, the measure itself sets the two collars to their rest (serve.ts 1251 to 1253) and with them the right hold moves 350.0,
353.3, 252.7 and 264.5 mm on the first tick on nights 11, 14, 16, 27, and 162.5 to 325.5 mm at ages 4, 8, 12. The put-back (man.ts 2005 on
d13ae142) comes AFTER the measure's return and takes the same mm back: 0.0 mm apart on 16 of 16 ticks probed there, 0.000 mm on every tick of
the part on twelve nights since (54.2). So the letter "no move over 1 mm ... between ... and the measure's return" is failed by a move that is
made and unmade within the one call's lines, with no reader of the hold between.

### 55.5 (2) The room's mm at the hold over the keys' part (the face drawn smooth): the cheapest read, NOT RUN

The read: the print of 54.3 (zz.b6495.g) with one line of the scratch test changed, `joinFromDisk(tier, { stepped: false })`, the page's own
draw as tests/scene.sal.body-wholestep line 190 makes it; on nights 14 and 27 it prints the hold's step on the keys' first tick, on the three
ticks between and on the four whole steps each side, by the same parts, beside the stepped print.
Its cost: 13 to 22 s a night, so about 40 s for nights 14 and 27 and about 5 minutes for all twelve; one process; root 14 to 15 MB lower while
it runs (lows 1,558 against 1,572 at rest) and 0 MB after; prints under /dev/shm.
It turns no row and names nothing; forecast first (B6173 (6)). What it cannot say: the headset; the film tier unless run again on it.

### 55.6 Disk and runs: MEASURED

Root 1,572 MB before and after every run; each run's low 1,558 MB; no start under 1,500. 17 runs of the probe (1 + 12 + 2 + 2), 12 to 36 s
each, 2:58:46 to 3:05:53 PM. The tree rests on ff16c96a, status 0, between runs. Logs and prints under /dev/shm.

## 56. B6550: THE ROOM'S READ (STEPPED FALSE) ON TWELVE NIGHTS WITH E BESIDE; B2b ON FILM; B1 WORD FOR WORD AND E'S SENTENCE; NIGHT 16'S TICKS BETWEEN (written Dec 11, 2026, 3:40 PM MT)

All on d13ae142 + keysend.ts of 7ed25e2f in the working tree alone, scratch test /dev/shm/b6380/t/zz.b6550.h.test.ts, runner
/dev/shm/b6262/b6550.h.sh, one process, tree back at ff16c96a status 0 after each run. Root 1,572 MB before each run, low 1,558, 1,572 after
(MEASURED, df, the state lines). Forecasts pushed first: 13c45649 and 02ac0fde. No src line; nothing named, offered or laid.

### 56.0 Misses first

1. MY SLIP. The first four runs called "room" and "roomnoE" (nights 14, 27, 3:24 to 3:25 PM) went without STP=false: their prints say "the man
   is built stepped true (asked true)". They are the stepped draw again, not the room. The prints h.room.seed14/27 and h.roomnoE.seed14/27 are
   kept under those wrong names and are the STEPPED draw. The room was then run as h.smooth.* and h.smoothnoE.* (each print: "built stepped false
   (asked false)"). The slip cost four runs (about 80 s) and nothing else.
2. FORECAST LINE 3 OF 13c45649 FALLS ON NIGHT 16. I wrote "ticks between 0.0 to 3.0 mm; over 3 mm on a tick between would be new". MEASURED in
   the room's draw on night 16: 4.8 mm on tick 133890 (the second tick after the whole step of age -8, in "pull in the pot") and 4.3 mm on tick
   133902 (the second tick after age 4, inside the keys' part). Then MEASURED in the stepped draw on night 16 (forecast 02ac0fde first): the
   same 4.8 and 4.3 mm on the same ticks; the nine whole-step lines differ from the room's on 0 lines. So they are not the room's own; they
   stand in both draws on d13ae142 and were unseen because nights 11 and 16 had no whole-step print before. Whether they stand on the branch of
   record or on today's join is UNKNOWN (not read). What moves the hold on those two ticks is UNKNOWN.
3. THE FILM READ RAN 321 s, 21 s OVER THE 5 MINUTES. I had written that I could not say it was under 5 and took a default: no night started
   once 300 s were used. Night 3, the twelfth, started at 285 s (RECKONED, the sum of the eleven before) and ran 36 s.
4. The stepped ten-night loop of my first queue was killed with the slip and was not run again, but for nights 16 and 11 (56.3).

### 56.1 The rulings of B6550, as they stand (STATED, the lead)

P is closed as a reading (on the short nights it is the mix against no mix, 343 to 361 mm). Q and R are his body's mm and read nothing of the
keys' way. The 32.3 and 32.8 mm on the keys' first tick on nights 14 and 27 are his body's own going at that tick, the pot's pull and then
the look's turn of the chest, not the keys' way's. B2's first sentence stays on the list, NOT MET by its letter, and is closed as a bar. B2b
(the second sentence) is the bar: MET by print on twelve nights on rough. B1 as pushed stays NOT MET by its letter on nights 14 and 27; no row
is reworded meanwhile. Night 7's 15.1 mm stays UNKNOWN by name, not chased.

### 56.2 B2b on film (MEASURED, TIER=film, twelve nights, 321 s)

| night | ticks of the keys' part drawn | with the measure called | caller | hold after from before, most | between the two |
|---|---|---|---|---|---|
| 14, 27, 11, 16 | 28 | 28 | man.ts:2001 alone | 0.000 mm | serve.ts:1253, 1254, 1256, man.ts:2005 |
| 26, 21, 28, 13, 29, 12, 7, 3 | 72 | 72 | man.ts:2001 alone | 0.000 mm | serve.ts:1253, 1254, 1256, man.ts:2005 |

B2b: MET by print on film on twelve nights. Seconds a night, in the order run (14, 27, 11, 16, 26, 21, 28, 13, 29, 12, 7, 3): 22, 19, 24, 56,
18, 21, 20, 24, 21, 27, 33, 36.

### 56.3 The room's draw (stepped false, rough), E beside (MEASURED)

The keys' first tick, right hold's step, the room's | E's step (keys' thing left out) | A from E on that tick | A from E at age 4:

| night | room's step | E's step | A from E, first tick | A from E, age 4 | most on a tick between (nine whole steps) |
|---|---|---|---|---|---|
| 14 | 32.3 | 32.3 | 0.0 | 75.9 | 1.6 |
| 27 | 32.8 | 32.8 | 0.0 | 79.1 | 2.8 |
| 11 | 6.8 | 6.8 | 0.0 | 83.9 | 2.5 |
| 16 | 9.0 | 9.0 | 0.0 | 84.3 | 4.8 |
| 7 | 9.4 | 9.4 | 0.0 | 41.1 | 0.0 |
| 3 | 0.4 | 0.4 | 0.0 | 33.0 | 0.0 |
| 12 | 0.3 | 0.3 | 0.0 | 9.8 | 0.0 |
| 13 | 0.5 | 0.5 | 0.0 | 9.6 | 0.0 |
| 21 | 0.8 | 0.8 | 0.0 | 16.9 | 0.0 |
| 26 | 0.5 | 0.5 | 0.0 | 9.1 | 0.0 |
| 28 | 0.2 | 0.2 | 0.0 | 32.8 | 0.0 |
| 29 | 0.6 | 0.6 | 0.0 | 33.0 | 0.0 |

The room's step on the first tick is the stepped print's to the decimal on all twelve (32.3, 32.8, 6.8, 9.0, 9.4, 0.4, 0.3, 0.5, 0.8, 0.5, 0.2,
0.6). Chest alone on the first tick, nights 14 and 27: 26.6 and 26.6 mm, as stepped.

The nine whole-step lines (ages -16 to 16: step, chest, rest, yaw, the three ticks between), room against stepped: 0 lines differ on each of
the twelve nights (14, 27 against the slip's stepped prints h.room.*; 16, 11 against h.stepped.*; the other eight against the prints g of
section 54). The only lines that differ between the two draws are three: "built stepped", and the two that say which ticks faceAt was given
(room: 29468 and 29472 on night 14, the whole steps, stepped false; stepped: 29471 and 29472, stepped true). So in the room the yaw on top is
held to the whole steps by the man's own hold (man.ts 2226 to 2242), and the hold reads the same mm either way.

With E not drawn (h.smoothnoE, nights 14, 27): 0 other lines differ. B2b in the room's draw: 28 of 28 (short nights) and 72 of 72 (long), 0.000
mm, between only the same four lines.

Night 16's whole steps, both draws alike (age: step | ticks between): -16: 31.1 | 0.0, 0.0, 0.7; -12: 29.6 | 0, 0, 0; -8: 28.8 | 0.6, 4.8, 0.0;
-4: 7.3 | 0.0, 0.0, 0.4; 0: 9.0 | 0, 0, 0; 4: 91.6 | 0.2, 4.3, 0.0; 8: 43.8 | 0, 0, 0; 12: 10.5 | 0, 0, 0; 16: 54.6 | 2.1, 0.0, 0.0.
Night 11: 37.6, 33.2, 20.3, 7.0 | 6.8 | 79.9, 50.9, 31.8, 51.4; ticks between 2.5 at the most (age 4), 2.4 on the first tick's second.

The forecast's lines: 1 holds (32.3, 32.8; chest 26.6, 26.6); 2 holds (0 lines); 3 FALLS on night 16 (56.0, 2); 4 holds (0.0 on twelve; 75.9,
79.1); 5 holds; 6 holds (0.0 apart); 7: MET on twelve, all twelve started inside 300 s, the whole 321 s. Of 02ac0fde: 1 and 2 hold.

So the room's mm at the hold over the keys' part, UNKNOWN till now, is MEASURED on rough on twelve nights and is the stepped draw's own. The
film tier of the whole steps stays UNKNOWN (film was read for B2b alone).

### 56.4 B1 word for word, what set it, what it guarded, and E's sentence (B6550 (4); the lead rules; nothing is reworded meanwhile)

B1 as pushed (7d23c086, kit/notes/sal2/WORDS.b6429-collars-kept-bars-and-forecast.md line 18): "B1. On the action's first tick on nights
11, 14, 16, 27 the hold's step is 30 mm or less (today 356.2, 385.1, 261.4, 297.1 mm)."
What set it: I wrote it as a bar in words before the build of the collars-kept trial, under B6429 (2), (3) (YES, I the one builder named) and
B6173 (7) (bars in words pushed before a trial build). The number 30 is the upper edge of my own forecast in paper 50.5 ("to 5 to 30 mm"); no
ruling of the lead set the number.
What it guarded: fault 2, the collars: the keys' measure, setting the collars to rest, moved the hold 356.2, 385.1, 261.4, 297.1 mm on the
action's first tick on 6a6963ec.
Its readings on d13ae142 (MEASURED, both draws): 6.8 (11), 32.3 (14), 9.0 (16), 32.8 (27): NOT MET by its letter on 14 and 27.
The sentence E would make as a row (a proposal; none is a row or a bar now): "On the keys' first tick, on each of the twelve readable nights,
his right hold as drawn stands within 1.0 mm of his right hold drawn on the same tick with the keys' thing left out of the things for that
one drawing (his slice, the tick, the men and all other things as they are); and at age 4 on nights 14 and 27 the two stand 30 mm or more
apart (the control that the drawing does take the keys' way out)." MEASURED today, both draws, rough: 0.0 mm on twelve; 75.9 and 79.1 mm.
What E's sentence does not read: his body's own going on that tick (32.3, 32.8 mm), which B1's letter does read.


## 57. B6568: THE STRIP FROM THE SEAT (ROUGH DRAWN, FILM NOT DRAWN); WHICH LINE TURNS THE CHEST 26.6 mm; THE GIVING HAND ON A TOP UP, BY FILE AND BY SUM (written Dec 11, 2026, 4:39 PM MT)

Rulings of B6568 (STATED, the lead): B1 stands as written, NOT MET by its letter on nights 14 and 27 (6.8, 32.3, 9.0, 32.8 mm), not reworded,
not closed. Sentence E stands beside it as a row of its own, MET by print on rough and no more than that. No src line, no build, nothing
offered, nothing laid.

### 57.0 Misses first

1. FILM IS NOT DRAWN. The film page of night 14 (51 draws) was killed by my own limit of 600 s, unfinished; the rough page of night 14 took
   250 s for the same 51 draws. I then stopped the runner before film 27 so as to mail on time. The strip holds the rough row alone on both
   nights; the film row says NOT DRAWN. My forecast of 30 to 90 s a page fell: rough 250 s (51 draws) and 122 s (22 draws); film over 600 s.
2. Forecast line 4 (the px) fell: the hold moves 20.1 px on the first tick and 48.6 px at age 4 on night 14, 20.4 and 52.1 px on night 27;
   I wrote 5 to 20 and 15 to 45.
3. The way was changed midway, pushed first (e78f0287): from rough 27 on a page is stepped to 13 ticks before the first tick and draws 22
   ticks, not 51. Rough 27 so drawn reads the unit print to the decimal on all five steps, as forecast.
4. A slip: commits e78f0287 and 27815bbb were pushed without the check of references/approved before them. Run after: status prints nothing,
   15 OK.
5. TAKEN BACK from 56.3 and my 3:41 PM mail: "the film tier of the whole steps stays UNKNOWN". The film prints of 56 (h.film.seed<n>.txt)
   hold the nine whole-step lines; they differ from the rough's on 0 lines on each of the twelve nights (MEASURED, unit, TIER=film). It was
   in hand and I wrote UNKNOWN.

### 57.1 The strip (a trial picture; no cell stands for a build)

kit/notes/sal2/prints/b6568/print.b6568-3a.strip.n14.png and .n27.png: d13ae142 + keysend.ts of 7ed25e2f, the seat's eye ("eyes", 1280 x 960),
night.first in capture mode, autoplay; five cells across, ages -8, -4, 0, +4, +8; each cell a plain cut (x 400 to 860, y 240 to 680) at its
own size, nothing painted on it; the mm in a band over each cell. Rough row drawn; film row NOT DRAWN.

### 57.2 The page's read (MEASURED in the page, rough, sal_hold_R and the chain above it after each draw; /dev/shm/b6568/draw3.mjs)

| night | age | hold's step mm | on the picture px | chest's turn deg | chest alone mm | ticks between mm |
|---|---|---|---|---|---|---|
| 14 | -8 | 11.9 | 2.5 | 1.40 | 16.3 | 0.0, 0.6, 1.5 |
| 14 | -4 | 14.7 | 9.3 | 1.61 | 19.7 | 1.6, 0.0, 0.0 |
| 14 | 0 | 32.3 | 20.1 | 2.14 | 26.6 | 1.6, 1.6, 1.6 |
| 14 | +4 | 74.5 | 48.6 | 1.03 | 11.5 | 0.3, 0.3, 0.0 |
| 14 | +8 | 57.5 | 33.2 | 2.95 | 31.1 | not drawn past +8 |
| 27 | -8 | 12.7 | 4.0 | 1.41 | 16.4 | 0.0, 0.0, 0.0 |
| 27 | -4 | 15.3 | 9.3 | 1.71 | 20.0 | 2.6, 0.1, 2.8 |
| 27 | 0 | 32.8 | 20.4 | 2.29 | 26.6 | 0.0, 0.0, 0.0 |
| 27 | +4 | 82.4 | 52.1 | 0.84 | 9.2 | 0.0, 0.0, 0.0 |
| 27 | +8 | 47.7 | 28.9 | 2.26 | 24.2 | not drawn past +8 |

The page's mm are the unit print's to the decimal on all ten cells (forecast lines 1 and 3 hold; line 2, film against rough in the page, NOT
READ). Night 14 was drawn from 42 ticks back, night 27 from 13. Film by the unit print: the same mm (57.0, 5).
What stands in the cells, by eye, no mm: at ages -8, -4 and 0 his head is bowed over the pot and both hands are over it; at +4 his face is
toward the seat and the right hand is lower on the picture; at +8 the crown of his head is toward the seat. The head's mm between the cells:
UNKNOWN (not read). I say nothing of the look.
Cost: rough 14 250 s, film 14 600 s (killed), rough 27 122 s. Root before 1,571, lows 1,565, 1,565, 1,559 (MEASURED, df).

### 57.3 (b) By file, no run: which line gives the chest 26.6 mm in one tick

man.ts:2355 on d13ae142 (man.ts:2342 on today's join): `yawOnTop(chest, face.shoulders.yaw + takeYaw);`. It lays
the look's yaw of his shoulders on the chest, on top of the pose. On the whole step onto the keys' first tick that yaw goes 6.83 to 4.70 deg
on night 14 (-2.13) and 2.36 to 0.21 deg on night 27 (-2.15) (MEASURED, the prints of 56); the chest's whole turn there is 2.14 and 2.29 deg,
the pose's own share 0.25 and 0.28 deg (55). 26.6 mm for 2.13 deg is a lever of about 0.72 m from the chest to the hold (RECKONED).
Where the yaw's pace is set (not my file, named only): src/faces/live.ts lines 504 to 511 (lookShares: shoulders = ease((since - 0.25 s) /
0.9 s), ease = t*t*(3-2t), line 126), line 612 to 615 (shouldersOf: 0.35 of the yaw past 30 deg, 20 deg at the most) and line 664 or 672;
config faces.live.shoulderDelaySeconds 0.25, shoulderSeconds 0.9. The look at the pot began with "pull in the pot", 40 ticks before the
keys' first tick on both nights (lookSince 29,432 and 29,660): on the first tick the shoulders' ease stands at 25/54 = 0.46 of its way, where
the ease is steepest (0.5) (RECKONED). So the first tick of the keys falls on the fastest whole step of the pot's look, by the two lengths
(40 ticks of the pull; 15 + 54 ticks of the shoulders). The yaw's steps before it: -0.18, -0.49, -1.00, -1.58 deg (14).
Night 16's 4.8 and 4.3 mm stay UNKNOWN until read.

### 57.4 (c) The giving hand on a top up: is it so, by my own file; and the sum

IT IS SO, by file (src/scenes/sal/built/handsteps.ts on today's join, the same file on d13ae142):
- lines 286 to 293: for a top up the touch is the clip's held step "wallet_out" and the let go its held step "chips_grab"; the record
  (record.seated.film.json, sal.action.top-up-his-money.1) holds them at steps 16 and 24 of 40 (held 0, 5, 16, 24, 32).
- line 291: `squeezeTicks = Math.max(1, Math.round(0.9 * clk.tickHz) - 2)` = 52. A fixed number: 0.9 s less 2 ticks. It is not the ticks the
  action was given.
- lines 173 to 178: kEff = min(4, 52 / 24) = 2.1667 ticks a step; touch = actionSince + floor(16 x 2.1667) = +34; let go = actionSince +
  floor(24 x 2.1667) = +52. As the first table's builder says.
- his body, by file, is paced otherwise: played.ts lines 165 to 168 (stepTicksOf) and 191: min(4, (actionUntil - actionSince - 2) / 24): 0.9167
  ticks a step in an action of 24 ticks, 1.0833 in one of 28; man.ts about line 1000 floors the drawn step to whole steps of 4 ticks. So in an
  action of 24 ticks his drawn body stands at clip steps 0, 4, 8, 13, 17, 21 on ticks +0, +4, ..., +20; in one of 28 at 0, 3, 7, 11, 14, 18,
  22 (RECKONED from the two lines). His hand is drawn at or past wallet_out (16) from tick +16 (24 ticks) or +20 (28 ticks), while the giver
  says the touch for +34: after the action has ended. The giver and the body are in step only in an action of 54 ticks.
- why the giver cannot know: the move the table hands it (src/scenes/table/handsteps.ts lines 30 to 63, the table's file, named only) carries
  action, variant, actionSince and cutAt; not the ticks the action was given.
That it is so on all 63 top ups of his 24 nights is STATED by the first table's builder; I cast no count.

THE SUM (RECKONED; nothing built). To bring the touch inside 24 ticks the giver would pace by the action's own span as played.ts does:
| action's ticks | ticks a step | touch | let go | steps 0 to 16 take | steps 16 to 24 take |
|---|---|---|---|---|---|
| 54 (today's giver, whatever the span) | 2.1667 | +34 | +52 | 34 ticks | 18 ticks |
| 28 | 1.0833 | +17 | +26 | 17 ticks | 9 ticks |
| 24 | 0.9167 | +14 | +22 | 14 ticks | 8 ticks |
Which steps shorten: in his body none (it is paced so already); in the giver's reckoning all 24 steps to the let go, each from 2.1667 ticks
to 1.0833 or 0.9167. What it costs: (1) the action's given ticks must reach the giver: a field on the table's move (the table's file) or
a read of his slice by the giver (handsteps.ts lines 174, 291; call.2 uses the same fixed 52 at line 272); (2) the let go at step 24 falls
on +22 or +26, and his drawn body does not stand at step 24 inside an action of 24 or 28 ticks (its last drawn steps are 21 at +20 and 22
at +24): the stack would be let go 3 or 2 clip steps past where his hand is drawn, or the let go must be set to the last drawn step;
(3) the pace grows 2.36 times (24 ticks) or 2.0 times (28 ticks) over today's giver's; the hold's fastest tick from the touch to the let go
   grows from 52.7 mm to 83.0 or 88.2 mm (the mm below).
THE HOLD'S MM (MEASURED, forecast 27815bbb first; scratch zz.b6568.t on today's join, rough, 5 s; bakeSalHoldTracks as the page calls it; 40
points). The right hold's way in each clip step, steps 0>1 to 23>24: 1.2, 137.4, 81.7, 21.4, 8.5, then 0.0 seven times (5 to 12), 69.0, 53.2,
24.3, 9.7 (12 to 16), 0.0 four times (16 to 20), 114.1, 49.5, 23.5, 9.7 (20 to 24). By the giver's own sampling (a line between baked steps):
| pace | touch | let go | fastest tick, start to let go | fastest tick, touch to let go | his drawn hold in one whole step of 4 ticks, most |
|---|---|---|---|---|---|
| a step in 4 ticks (unsqueezed) | +64 | +96 | 34.3 mm | 28.5 mm | 137.4 mm |
| today's giver, 52/24 | +34 | +52 | 63.4 mm | 52.7 mm | 195.2 mm |
| an action of 28 ticks, 26/24 | +17 | +26 | 116.2 mm | 88.2 mm | 194.9 mm |
| an action of 24 ticks, 22/24 | +14 | +22 | 133.8 mm | 83.0 mm | 216.0 mm |
So with the touch inside 24 ticks the stack in his hand would go 83.0 mm (24 ticks) or 88.2 mm (28 ticks) in its fastest tick, against 52.7 mm
by today's giver; the table's STEPS.stepMostM is 0.06 m a tick for a thing after the let go (the table's file; whether it binds a carried
thing is the table's to say: UNKNOWN to me). The last column is RECKONED from the baked steps alone, whole clip steps as man.ts floors them,
with no mix at the action's start in the sum: it is not a drawn read and reads no row. The forecast's lines 1 to 4 hold (114.1; 34.3, 63.4,
116.2, 133.8; low 1,559).


### 57.5 The film row, drawn (written Dec 11, 2026, 5:25 PM MT; B6612: the lead has the strips by mail)

Misses first. (1) Film at 22 draws a page (forecast df94133c) was killed at 900 s on night 14, no still kept; the same page of night 27 I
stopped at 90 s. The limit was not raised. (2) The film row is therefore by TEN draws a page (forecast e55ba3c9; draw4.mjs): the two ticks of
each of the five whole steps; the ticks between are not drawn on film and not read. (3) My note to the lead stamped 5:05 PM went at 5:04 PM:
the clock was not read before the stamp.

MEASURED (/dev/shm/b6262/b6568.g.sh; d13ae142 + keysend.ts of 7ed25e2f; the seat's eye; prints page4.*.txt):
| page | s | draws | a draw s | hold's step mm, ages -8, -4, 0, +4, +8 | chest alone mm | px moved | low MB |
|---|---|---|---|---|---|---|---|
| rough 27, ten draws (the way's check) | 70 | 10 | 14.1, then 4.2 to 4.9 | 12.7, 15.3, 32.8, 82.4, 47.7 | 16.4, 20.0, 26.6, 9.2, 24.2 | 4.0, 9.3, 20.4, 52.1, 28.9 | 1,559 |
| film 14, ten draws | 742 | 10 | 92.1, then 69.4 to 71.5 | 11.9, 14.7, 32.3, 74.5, 57.5 | 16.3, 19.7, 26.6, 11.5, 31.1 | 2.5, 9.3, 20.1, 48.6, 33.2 | 1,555 |
| film 27, ten draws | 734 | 10 | 89.8, then 68.9 to 71.1 | 12.7, 15.3, 32.8, 82.4, 47.7 | 16.4, 20.0, 26.6, 9.2, 24.2 | 4.0, 9.3, 20.4, 52.1, 28.9 | 1,555 |

The forecast's lines: 1 holds (the ten-draw way reads the full page's mm to the decimal on rough 27); 2: a film draw is 69 to 72 s after the
first (my guess was 30 to 90 s), a page 12.4 minutes; 3 holds (film's mm are the rough's to the decimal on all ten cells); 4 holds (film's px
the rough's to 0.1); 5 holds. No longer UNKNOWN: what a film draw costs here (about 70 s at 1280 x 960); the film page's whole steps.
The strips with both rows: kit/notes/sal2/prints/b6568/print.b6568-3a.strip.rough-film.n14.png and .n27.png (top row "rough", every tick
drawn; bottom row "film", ten ticks drawn). A trial picture; no cell stands for a build.
What stands in the cells, both rows, both nights, by eye, no mm: at -8, -4, 0 his head is bowed over the pot and both hands are over it; at
+4 his face is toward the seat and the right hand is lower on the picture; at +8 the crown of his head is toward the seat. The head's mm
between the cells: UNKNOWN. I say nothing of the look.


## 58. B6622: THE HEAD'S PITCH ABOUT THE KEYS' FIRST TICK BY UNIT PRINT; THE PALE TOP OF HIS HEAD AT AGE +8 BY THREE ROUGH DRAWS (written Dec 11, 2026, 5:38 PM MT)

Rulings of B6622 (STATED, the lead): the film row stands for ten drawn ticks a page and no more; no further film page without the lead's word;
root: stop under 1,000 MB; mend nothing. No src line, no build, nothing offered, nothing laid.

### 58.0 Misses first

1. Forecast (3) line 2 FELL: I wrote the head goes up 15 to 45 deg at age +4 and down 25 to 60 deg at age +8. MEASURED: 0.00 and 0.13 deg at
   age +4; 11.94 and 11.80 deg down at age +8.
2. Forecast (3) line 3 FELL: I guessed the clip's own neck and head carry it. MEASURED: they carry 0.00 to 0.03 deg; the trunk under the neck
   carries it (the keys' lean).
3. TAKEN BACK from 57.2, 57.5 and my mails of 4:40, 5:13 and 5:25 PM: "at +4 his face is toward the seat". It was by eye. By the unit print
   the head bone's fall stands at 30.00 deg (night 14) and 29.86 to 29.99 deg (night 27) on every tick from age 0 to age +7. What makes the
   cell at +4 read otherwise than the cell at 0: UNKNOWN (the trunk leans 7.96 deg and carries the head forward and down; shapes and eyes not read).
4. Forecast (4) line 2 FELL: the crown's points (the head's grid points above y 400) have a mean lightness of 167.7, none over 230 (most
   218); I wrote over 190 and a quarter over 230. My "crown" was set before the picture: the pale net stands across y 380 to 466, half of it
   under my line. The two bands in 58.2 were added after the pictures were seen and are no forecast.
5. Forecast (4) line 4 FELL by its number: the flat draw's spread is 36.8 against 52.7 (0.70 of it; I wrote under half).
6. The lamp-out draw put out TWO lights (both carry "lamp" in the name): the spot "world.light.lamp" and the hemisphere
   "world.light.lamp-bounce". Which of the two carries the pale net: UNKNOWN.
7. One shader error stands in the page's log of the three draws ("THREE.WebGLProgram: Shader Error 0 - VALIDATE_STATUS false"); the strip
   pages' logs have none. Which draw: UNKNOWN; the flat draw's swapped materials are the likely place; a part may be missing from the flat cut.

### 58.1 (3) The head's pitch (MEASURED, unit, no draw: /dev/shm/b6262/b6622.p.sh, scratch zz.b6622.p, d13ae142 + keysend.ts of 7ed25e2f, rough; stepped true 14 s and 13 s; the room's way, stepped false, 15 s and 14 s; forecasts 2708bf4e and bdbd4f2a first; low 1,543 MB)

The head bone's fall under his own level (his frame: body.root; the bone's own z axis is its forward), deg, down positive:
| night | age 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | largest change in one tick |
|---|---|---|---|---|---|---|---|---|---|---|
| 14 | 30.00 | 30.00 | 30.00 | 30.00 | 30.00 | 30.00 | 30.00 | 30.00 | 42.00 | 11.94 deg down at age +8 |
| 27 | 29.86 | 29.86 | 29.86 | 29.86 | 29.99 | 29.99 | 29.99 | 29.99 | 41.66 | 11.80 deg down at age +8 |
The stepped man and the room's way read the same to 0.01 deg on every tick. On the ticks between whole steps: 0.00 deg.
The change in one tick, by parts (pitch, deg):
| night | age | the head | the face's head pitch (faceAt) | the trunk under the neck | the clip's own neck and head | the face's pitch after |
|---|---|---|---|---|---|---|
| 14 | 0 | 0.00 | +0.27 | -0.26 | 0.00 | 8.27 |
| 14 | +4 | 0.00 | -7.98 | +7.96 | 0.03 | 0.28 |
| 14 | +8 | +11.94 | -0.28 | +12.22 | 0.00 | 0.00 |
| 27 | 0 | 0.00 | +0.26 | -0.27 | 0.00 | 8.34 |
| 27 | +4 | +0.13 | -7.86 | +7.99 | 0.01 | 0.48 |
| 27 | +8 | +11.80 | -0.48 | +12.27 | 0.00 | 0.00 |
His body's clip through these ticks: HOLD sal.action.idle-at-the-table.1 step 0 (the keys' part is the plan on top, not a clip).

WHAT DRIVES IT, BY FILE. (1) The trunk: the keys' lean. src/scenes/sal/built/keys.ts line 117 (leanRad: need * armWeight; the take-off's own
sum, line 113), taken at man.ts:2011 (leanRad = Math.max(leanRad, keysPlan.leanRad)) and laid at man.ts:2015 (serveRig.applyLean, serve.ts),
on whole steps: 7.96 deg at age +4, 12.22 deg at age +8 on night 14. (2) The head's cap: src/faces/face.ts lines 240 to 262 (the quality
team's folder, not mine): the whole downward pitch (his body's pose and the face's own) is held to 30.0 deg by cutting the face's own pitch,
and line 261 (Math.max(0, maxDown)) cuts it to 0 and no lower. At age +4 the face still had 8.27 deg to give and gave 7.98: the head stands.
At age +8 it had 0.28 deg left: 11.94 of the trunk's 12.22 deg go to the head, which then stands 12.00 deg past the cap. The face's pitch is
laid on the head bone and the neck by applyBody (src/faces/body.ts lines 100 to 113, neckShare 0.4).

### 58.2 (4) The pale top of his head at age +8, night 14, tick 29,480 (MEASURED in the page, rough, three draws: /dev/shm/b6262/b6622.d.sh, /dev/shm/b6622/draw5.mjs, 47 s, EXIT 0, low 1,555 MB; forecast 2708bf4e first)

Draw 1 is the strip's cell: the hold's px 553.2, 578.1 (the strip: 553, 578), stepped straight to the tick.
The picture: kit/notes/sal2/prints/b6622/print.b6622-4.crown.n14.png (three cuts: as it stands, the lamp out, flat part colours).
Lightness (mean of R, G, B, 0 to 255) at the 10 px grid's points whose ray from the eye meets the head's mesh:
| band | draw | points | mean | spread | most | over 200 | over 230 |
|---|---|---|---|---|---|---|---|
| y 310 to 390 (forecast's crown) | as it stands | 114 | 167.7 | 52.7 | 218 | 41 | 0 |
| y 310 to 390 | the lamp out | 114 | 80.6 | 57.9 | 168 | 0 | 0 |
| y 310 to 390 | flat part colours | 114 | 168.6 | 36.8 | 184 | 0 | 0 |
| y 400 to 470 (added after) | as it stands | 115 | 168.9 | 49.1 | 229 | 40 | 0 |
| y 400 to 470 | the lamp out | 115 | 116.9 | 38.1 | 165 | 0 | 0 |
| y 400 to 470 | flat part colours | 115 | 163.3 | 26.3 | 194 | 0 | 0 |
The grid ends at x 720 and y 470; the head's mesh goes on past both.
What stands in the three cuts, by eye, no mm: as it stands, the top of his head above the brows draws pale with a net of darker lines; with the
lamp out the pale net does not stand there; in flat part colours the top of his head is one even colour with no net. I say nothing of the look.
READ, no draw: the mesh on those points is "head" under sal_head_mount (the head's file), material "clay_head.002", MeshStandardMaterial:
colour map sal_mended_albedo_rough 1024 x 1024, a normal map, a roughness map, roughness 1, metalness 1, vertex colours, 70 shapes.
Lights: spot "world.light.lamp" 4.107 at 0, 1610, 0 mm, 887 mm from his head bone, the one light that casts a shadow; hemisphere
"world.light.lamp-bounce" 1.176; spots man-top-sal 6.2 (1,581 mm) and man-fill-sal 1.88 (893 mm); hemisphere fill 1.5; point neon 11.94
(2,678 mm). The renderer: tone map 0 (none), exposure 1, sRGB, three 185; no scene environment.
SO: the pale net is not in the head's colour map (flat: no point over 200) and goes with the lamp's two lights (lamp out: no point over 200,
the crown's mean down 52 per cent). It is the lamp's light on the head's lit material at this pose. Which of the normal map, the roughness
map or the metalness of 1 makes the net: UNKNOWN (not drawn; it would take a fourth draw).
WHOSE, by the kit's list (kit/05-ARCHITECTURE.md lines 22 to 48): the lamp is built in src/world/lights.ts:907 ("shared look: materials, light
groups": the quality team); the head and its material are the head's file's ("materials ... the head and its face shapes",
pipeline/blender/look/: the quality team; it ships under public/assets/men). Neither is Sal's scene's. What is Sal's scene's: the pose that
turns the top of his head 42.00 deg down under the lamp at this tick, the keys' lean (keys.ts line 117; 58.1). I mend nothing.


## 59. B6637: WHAT MOVES THE CHEST IN THE FIRST TICK, BY FILE; THE NET ON HIS HEAD SPLIT BY TWO MORE ROUGH DRAWS; THE KEYS' LEAN BY WHOLE STEPS AND THE WAYS TO PACE OR SHARE IT (written Dec 11, 2026, 6:15 PM MT)

Rulings of B6637 (STATED, the lead): on paper, no src line, forecast pushed first; two more rough draws at the same tick, no mend: the lamp and the
head's material are not mine. B6643 (STATED): the turn that ended at 5:55 PM fell to the platform; what it left was read first (mail 6:09 PM: tree
ff16c96a status 0, no process open, no draw or write cut off). Forecast e3700108 pushed before the runs. Nothing offered, nothing laid, nothing mended.

### 59.0 Misses first

1. In 58 and my 5:38 PM mail I wrote of B6622's one shader error "which draw UNKNOWN". The log named it and I did not read it: its lines say
   "Material Type: MeshBasicMaterial" and "'objectNormal' : undeclared identifier" (MEASURED: grep -n "Material Type" /dev/shm/b6622/o/draw.rough.14.log).
   MeshBasicMaterial stood only in my flat draw (draw5.mjs line 80). The error is of my scratch draw's own swapped material, not of the page as it
   stands. One program of the flat draw did not compile; which mesh it was on is UNKNOWN, so the flat cut may lack that mesh. The head drew.
2. Forecast (6) line 2, second half, FELL: I guessed the mean step to the next point falls by a third or more with the normal map off. MEASURED:
   crown band 16.5 to 16.6, brow band 27.8 to 25.1 (down 9.7 per cent).
3. Forecast (6) line 3, second half, FELL: I guessed the crown band's mean falls by over 40 per cent with the spot alone out. MEASURED: 167.7 to 138.0
   (down 17.7 per cent).
4. Forecast (4) line 1 FELL three times: the plan's lean is 8.80 deg at +4 (I wrote 7.5 to 8.5) and 22.40 deg at +8 (I wrote 19.5 to 21), and the
   need is 25.00 deg, its most, on every step (I wrote about 22.5). What I had read as the lean in 58 was the trunk's pitch, which is less.
5. Forecast (4) line 2 FELL: the trunk's pitch step is less than the lean's step by 0.84, 1.38 and 1.70 deg (night 14, ages +4, +8, +12), not within 0.3.
6. Forecast (4) line 3 FELL in part: the head's fall at +12 is 42.90 and 42.64 deg (I wrote 43 to 48).
7. Forecast (4) line 4 FELL: spine_1 alone carries 125.5 / 122.9 mm at +4 (I wrote 50 to 90) and 191.4 / 187.1 mm at +8 (I wrote 80 to 130).
8. Forecast (4) line 5 FELL in part: at +24 the hold stands 28.2 / 29.1 mm from the plan's place (I wrote within 5 mm from +12 on). Why: UNKNOWN.
9. The measure "fine relief" (59.2) was made after the forecast and the draws; no forecast stands for it.

### 59.1 B6637 (5): what moves the chest 2.13 deg in the first tick, by file, no run

MEASURED by reading the d13ae142 copies (sed -n of /dev/shm/b6429/man.d13.ts and /dev/shm/b6622/live.d13.ts); the degrees are B6550's print of night 14.
1. man.ts lines 2236 to 2242: on a tick that is not his body's whole step (`!play && !man.stepped`, `gone > 0`), `withShouldersHeld(face,
   then.shoulders.yaw, ...)` holds face.shoulders.yaw at the value of his body's last whole step. man.ts line 2355, `yawOnTop(chest,
   face.shoulders.yaw + takeYaw)`, lays it on the chest. So on a whole-step tick the chest takes four ticks of the look's turn at once.
2. The live yaw there moves about 0.6 deg a tick, not 0.06: asked again unstepped it reads 5.31 deg on the tick before and 4.70, 4.12, 3.51, 2.88
   on the next four. As drawn the chest goes 6.83 to 4.70 = 2.13 deg; the steps before it were 0.49, 1.00, 1.58 deg (ages -12, -8, -4).
3. Why 0.6: his slice carries both from-points (lookFromShoulders is a man's place, the look's point is the pot), so src/faces/live.ts line 659
   takes the branch at lines 662 to 664: `lookFromNow` (line 526) moves the shoulders' aim point from that place to the pot by lookShares (lines 504
   to 512), and the yaw is `shouldersOf(turnTo(seat, aims.shoulders).yaw)` to that travelling point. The other branch (line 672) eases between two
   fixed yaws. Which branch the faces' owner read for his 0.06 deg: UNKNOWN (STATED number, his).
4. So the switch he points at is the cause of the size: it is what gathers four ticks into one. The look is the cause of the turn.

### 59.2 B6637 (6): two more rough draws at tick 29,480 (night 14, age +8), one page, 35 s, root's low 1,554 MB

MEASURED: RUNS="rough.14.29472" bash /dev/shm/b6262/b6637.d.sh (draw6.mjs); python3 crown3.py; python3 fine.py. Memory before: free 3,182 MB,
available 7,035 MB. The hold's px 553.2, 578.1 in both (the pose as in B6622). A: the normal map off on head|clay_head.002 (the one material under
sal_head_mount that has one), put back. B: SpotLight "world.light.lamp" 4.107 held at 0; "world.light.lamp-bounce" left at 1.176.
Error lines of the page: 0 after ready, 0 after the step, 0 after A, 0 after B.

| band | draw | points | mean | most | over 200 | step to the next point | fine relief |
|---|---|---|---|---|---|---|---|
| crown, y 310 to 390 | as it stands (B6622) | 114 | 167.7 | 218 | 41 | 16.5 | 4.32 |
| crown | A, the head's normal map off | 114 | 168.2 | 220 | 41 | 16.6 | 4.13 |
| crown | B, the spot alone out | 114 | 138.0 | 180 | 0 | 14.9 | 3.62 |
| crown | spot and bounce out (B6622) | 114 | 80.6 | 168 | 0 | 16.5 | 5.15 |
| crown | flat part colours (B6622) | 114 | 168.6 | 184 | 0 | 11.4 | 2.62 |
| brow, y 400 to 470 | as it stands (B6622) | 115 | 168.9 | 229 | 40 | 27.8 | 10.76 |
| brow | A, the head's normal map off | 115 | 169.6 | 226 | 42 | 25.1 | 9.01 |
| brow | B, the spot alone out | 115 | 139.0 | 181 | 0 | 18.3 | 7.12 |
| brow | spot and bounce out (B6622) | 115 | 116.9 | 165 | 0 | 19.7 | 7.08 |
| brow | flat part colours (B6622) | 115 | 163.3 | 194 | 0 | 10.3 | 4.37 |

"Step to the next point": mean absolute difference of lightness between a grid point and the point 10 px to its right. "Fine relief" (added after):
in the 9 x 9 block round each grid point, the mean absolute difference between a pixel and the pixels 2 px right and 2 px below.
SO, by these numbers:
1. The points over 200 go with the spot alone: 41 and 40 as it stands, 0 and 0 with the spot alone out. The bounce alone holds the means at 138.0 and 139.0.
2. The normal map does not make the pale: with it off the points over 200 are 41 and 42 and the means move by under 0.5 per cent.
3. The normal map carries a part of the brow's fine relief: 10.76 to 9.01 (16 per cent); the spot carries more: 10.76 to 7.12 (34 per cent), the same
   as with both lights out (7.08).
BY EYE from the five cuts, not a measure: with the normal map off the fine lines do not stand above the brows and broad patches with edges do;
with the spot alone out neither stands. I say nothing of the look.
UNKNOWN: what makes the patches that stay with the normal map off and the spot on (the roughness map, the metalness of 1, the mesh's own normals,
or the spot's shadow on the head): not drawn. Whose: as 58 (the lamp: src/world/lights.ts; the head's material: the head's file; neither mine).
The picture: prints/b6637/print.b6637-6.net.n14.png (five cuts of the one tick, labelled).

### 59.3 B6637 (4): the keys' lean by whole steps (a scratch unit read, said to the lead at 6:09 PM before it was made)

MEASURED: NIGHTS="14 27" STP=true bash /dev/shm/b6262/b6637.l.sh (zz.b6637.l, rough, d13ae142 + keysend.ts of 7ed25e2f; 14 s and 12 s; root's low
1,542 MB). keysPlanAt wrapped, its answer passed on as it is. The palm's reach 657.7 mm. Night 14 first, night 27 after the stroke.

| age | the plan's lean, deg | arm weight | spine_1 turns, deg | the trunk under the neck pitches, deg | the head's fall, deg | its step, deg | the head bone moves, mm | the hold's step, mm | spine_1 alone carries, mm | the hold from the plan's place, mm | the place from the rest shoulder, mm |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | none | - | 0.00 / 0.02 | -0.26 / -0.27 | 30.00 / 29.86 | 0.00 / 0.00 | 3.0 / 3.0 | 32.3 / 32.8 | 0.0 / 0.3 | - | - |
| +4 | 8.80 / 8.80 | 0.352 | 8.80 / 8.80 | 7.96 / 7.99 | 30.00 / 29.99 | 0.00 / 0.13 | 76.2 / 76.8 | 74.5 / 82.4 | 125.5 / 122.9 | 82.1 / 78.5 | 677.5 / 635.2 |
| +8 | 22.40 / 22.40 | 0.896 | 13.60 / 13.60 | 12.22 / 12.27 | 42.00 / 41.66 | 11.94 / 11.80 | 116.5 / 117.3 | 57.5 / 47.7 | 191.4 / 187.1 | 31.3 / 30.2 | 673.2 / 635.7 |
| +12 | 25.00 / 25.00 | 1.000 | 2.60 / 2.61 | 0.90 / 0.89 | 42.90 / 42.64 | 0.90 / 0.94 | 20.2 / 20.6 | 32.0 / 15.1 | 35.8 / 35.5 | 0.1 / 0.1 | 681.6 / 650.6 |
| +16 | 25.00 / 25.00 | 1.000 | 0.00 / 0.19 | -1.90 / -1.90 | 41.00 / 40.85 | -1.90 / -1.85 | 9.0 / 5.5 | 46.0 / 36.3 | 0.0 / 1.5 | 0.1 / 0.1 | 713.1 / 688.8 |
| +20 | 25.00 / 25.00 | 1.000 | 0.00 / 0.19 | -1.90 / -1.90 | 39.10 / 39.03 | -1.90 / -1.86 | 6.2 / 5.5 | 67.1 / 64.2 | 0.0 / 1.6 | 0.0 / 0.0 | 768.3 / 750.9 |
| +24 | 25.00 / 25.00 | 1.000 | 0.00 / 0.17 | -1.70 / -1.70 | 37.40 / 37.38 | -1.70 / -1.68 | 5.5 / 4.9 | 57.7 / 54.8 | 0.0 / 1.6 | 28.2 / 29.1 | 826.6 / 816.1 |

What the read says (MEASURED unless marked):
1. The lean's need by keys.ts line 116 is 25.00 deg, its most (KEYS_LEAN_MOST_RAD), on every step of both nights: the place with the knuckle's 55 mm
   lies past his palm's reach by 74.8 mm at +4 and 223.9 mm at +24 (night 14; 32.5 and 213.4 mm on night 27; RECKONED from the table's last column).
   So the lean's pace is the arm weight's alone (keys.ts line 117, smooth of age / 10): 8.80, 22.40, 25.00 deg.
2. The head passes 30.0 deg on the step where the trunk's pitch from the tick before the part goes from 7.68 to 19.86 deg (night 14). The face's
   own pitch is 8.27 deg at age 0, 0.28 at +4 and 0.00 from +8: the cap (src/faces/face.ts lines 257 to 262, not my file) cuts it to 0 and no
   lower (`Math.max(0, maxDown)`, line 261). RECKONED: the head begins to pass 30.0 at a plan's lean of about 9.1 deg (night 14) and 9.3 (night 27).
3. The head stays over 30.0 deg to +24 at least (37.40 / 37.38) and comes back 1.7 to 1.9 deg a step with spine_1 still; what carries that: UNKNOWN.
4. From +12 to +20 the hold stands on the plan's place to 0.1 mm with the whole 25.00 deg. At +24 it is 28.2 / 29.1 mm short even so.
5. "The step with spine_1 as before" (240.7 mm at +8 in the print) is no forecast of a build without the lean: the arm is solved against the leaned trunk.

THE BOUND I PROPOSE, with its reason: the head's fall moves by no more than 2.0 deg on a whole step of the part. Reason: on both nights every other
whole step of the part as read keeps it (0.00, 0.00 / 0.13, 0.90 / 0.94, 1.90 / 1.85, 1.90 / 1.86, 1.70 / 1.68 deg); 2.0 is the nearest round
number over what the part already does on six steps of seven. I have no measure of what the seat's eye reads, so the number is from the part's own
steps and from nothing else. The faces' own number, "no drawn step snaps > 0.30 rad" (face.ts line 239, 17.2 deg, written of the laugh's cap), would
not bind: 11.94 and 11.80 are under it.

THE WAYS, on paper, none built, none named for a build:
| way | what it is | the head's fall | the head's step | the hold's step at +4 (74.5 / 82.4 mm) | at +8 (57.5 / 47.7 mm) | what it costs or leaves UNKNOWN |
|---|---|---|---|---|---|---|
| W1 cap | the lean held at the least of its sum and 9.0 deg | 30.0 kept (RECKONED) | 0 (RECKONED) | the same: the lean at +4 is 8.80 as now (RECKONED) | UNKNOWN: the lean's step 0.2 not 13.6 deg; the arm re-solves | the place lies 70.5 to 223.9 mm past his reach from +8 on (night 14); the whole 25 deg holds it to 0.1 mm now, so with 9 deg the hold falls short of the keys at the touch by an amount UNKNOWN without a build |
| W2 share | the lean and its pace left as they are; what the head's fall would pass 30.0 by is laid back on the neck and head (12.00, 12.90, 11.00, 9.10, 7.40 deg at +8 to +24, night 14; 11.66, 12.64, 10.85, 9.03, 7.38 on 27) | 30.00 kept (RECKONED) | 0.00 (RECKONED) | the same to the decimal (RECKONED: the hold's chain as printed, hips > spine_1 > spine_2 > chest > shoulder_R > upper_arm_R > forearm_R > hand_R, has no neck and no head) | the same (RECKONED likewise) | the head bone still moves 76.2 and 116.5 mm on the two steps; the neck and head turn 12.0 deg against the trunk in one step; whether any row reads that turn, and where the eyes then aim: UNKNOWN |
| W3 pace | the lean's weight spread over more whole steps | passes 30.0 whatever the pace: the trunk ends 20.83 / 20.89 deg over the tick before the part and the head's room is 7.96 / 8.2 deg | within 2.0 only if the 12.9 deg over 30.0 takes 7 whole steps, +8 to +36, past the touch at +28 (KEYS_TICKS.touch) | UNKNOWN (less lean at +4; the arm re-solves) | UNKNOWN | fails the first half by itself; the hold short of the place while the lean lags |
| W2 with W3 | W2, and the lean's weight over 20 ticks not 10 | 30.00 kept (RECKONED) | 0.00 (RECKONED) | UNKNOWN | UNKNOWN | RECKONED at 8.6 mm a deg: the head bone moves 22, 53, 64, 53, 22 mm a step, not 76.2 and 116.5; the lean is 16.2 deg at +12 where 25.00 holds the place now, so the hold is short there by an amount UNKNOWN |

Where W2 could be laid, by file, nothing laid: (a) src/faces/face.ts lines 260 to 262, where the cap stops at 0 (the faces' owner's file: named with
file and lines, it waits for the lead's word); (b) Sal's scene, after the face is laid on the body (man.ts, near the lean at 2015 and the face's
laying; a file of src/scenes/sal changed only by the builder the lead names, B6418). MEASURED only by a build: every RECKONED cell above.
What I would take if asked: W2 alone, because it is the one way whose sum leaves the hold's 74.5 and 57.5 mm steps as they are and the hold on the
keys. It does nothing for those two steps and nothing for the head bone's 116.5 mm. B1 stays NOT MET by its letter on nights 14 and 27 (6.8, 32.3,
9.0, 32.8 mm), not reworded, not closed; row E stands beside it, MET by print on rough and no more than that.


## 60. B6647, B6656, B6659: THE KEYS' LEAN PACED AND SHARED (FIRST TRIAL) AND SHARED ALONE (SECOND TRIAL), BY UNIT READ AND BY TWO ROUGH PAGES EACH (written Dec 11, 2026, 7:11 PM MT)

Labels: MEASURED (I ran it; the command is given), STATED (another's word), RECKONED (a sum from measured numbers), BY EYE (my eye on a picture; no
word of a look), UNKNOWN. Both trials are scratch branches of my own from d13ae142: not offered, not joined, not laid, named to no one but the lead.

### 60.0 Misses first

1. Second trial, bar b NOT MET on night 27 by 0.17 deg: the head's fall is 30.17, 30.13, 30.06, 30.02, 30.01, 30.01, 30.01 deg at +8 to +32 and
   30.00 from +36 (MEASURED). Night 14: 30.00 on every step of the plan. Forecast 1 of c857eada (MET on both nights) FELL on night 27. Why the
   sum is 0.17 deg short on night 27 and 0.00 on night 14: UNKNOWN (a guess only: the share adds two pitches, and that sum is the fall to the room
   only where the head's turn is nil). Not mended; no third build.
2. Second trial, bar c NOT MET on night 14 at +52, +56, +60, +64: the head's fall steps -8.24, -4.70, -3.27, -4.10 deg (as on d13ae142, to 0.01);
   forecast said about 8.6, 5.0, 3.5, 4.4 (each 0.2 to 0.4 deg too large). At +48: -1.14 (forecast about 1.2; d13ae142 -7.15). Night 27 MET: the
   largest step 0.16 deg at +8 (d13ae142: 11.80 at +8, -6.19 at +48).
3. Second trial, forecast 6 FELL by 0.9 / 0.8 mm: the head bone's travel at +8 is 117.4 / 118.1 mm (d13ae142 116.5 / 117.3); at +4 the same, 76.2 / 76.8.
4. First trial (072b96df), against the forecast of 8e2d713a: bar a NOT MET (forecast MET): the lean's largest step 2.32 deg (night 14, +28) and
   2.50 (night 27, +28), and -2.08, -2.28, -2.14 at +44 to +52 on night 14. Bar c NOT MET on night 14 at +48 to +64 (forecast under 0.5 deg): -5.11,
   -6.41, -4.72, -3.39, -2.40 deg. "The largest lift 8 to 13 deg" FELL: no lift was ever asked. Bar e forecast NOT MET (60 to 150 mm) FELL: MET
   (39.0 / 41.2 mm at the touch). The hold's steps FELL: 52.9 / 31.0 mm at +4 (forecast 55 to 75), 23.0 / 21.2 at +8 (forecast 60 to 110). The chest
   within 0.5 deg FELL at +4 on night 14 (2.23 for 1.03) and +8 on night 27 (1.38 for 2.26). Forecast 6 FELL: on d13ae142 the lean is 0 from +68;
   the steps down are at +48 and +52 (-7.13, -7.27 on night 14).
5. Paper 59 struck in two places by this print: "the need is 25.00 on every step" holds only to +44 (17.87, 10.60, 8.02, 6.02, 1.05, 0 after it on
   night 14); "the whole 25 deg holds the place" is struck (in the first trial 6 to 10 deg of lean hold the place to 0.0 mm at +12 to +20). My guess
   "d13ae142's hold under 40 mm at the touch" FELL: 41.1 / 42.8 mm. My RECKONED "14.0 deg at the touch, 20.0 at most, the hold short" of 6:53 PM FELL.
6. The first trial's two rough pages were drawn (6:56 to 7:00 PM) before B6659 (6:57 PM) was read at 6:59 PM; four rough pages stand in all, two a trial.
7. A slip of my runner: the first trial's pages were first written into /dev/shm/b6568/o4 (a sed missed the out path); the older files there were
   copied aside first and put back, and the trial's files moved to /dev/shm/b6647/o1. Nothing on the branch.
8. A slip in the scratch test: the SUM line prints "the hold's step at ages 0, +4, +8" wrongly (0.0, 0.1, 0.1); the steps are read from the S lines
   (the table below).
9. NOT DONE by name: tests/scene.sal.* and tests/world.sal.* (104 test files) NOT RUN on 072b96df and NOT RUN on a2d474ec (one file alone took
   404 s at 2:51 PM, STATED by my state file); neither commit is named for a join. The lean was not slowed or capped in the second trial (60.4).
   The pale top is not mended (B6647 (4)). No film page. No third build.

### 60.1 The two trials, by file and by line (MEASURED: git diff --stat d13ae142 <hash>)

| trial | branch | hash | files and lines | tsc |
|---|---|---|---|---|
| first: the lean paced and the share (B6647) | agent/sal2-lean-paced-shared-trial | 072b96df9ec7119ea149343523b5fef6f7d3ca01 | src/scenes/sal/built/keys.ts +24 -4, src/scenes/sal/built/man.ts +13 -1: 2 files changed, 32 insertions(+), 5 deletions(-) | exit 0 |
| second: the share alone, the lean at the pace it has (B6659) | agent/sal2-lean-shared-trial | a2d474ecabf82c27bf533384c6eb8587ec6cc87b | keys.ts +5 (two constants), man.ts +13 -1: 2 files changed, 17 insertions(+), 1 deletion(-) | exit 0 |

The file where the edit is smallest: man.ts (the share, 11 lines before applyBody(body, face) in the keys' part alone, and one import line); keys.ts
carries its two constants (the head's most fall 30 deg; the lift's most 20 deg). The share: the body's own down pitch at the head is read as the
faces' cap reads it; what that and the face's pitch pass 30 deg by is taken off the face's pitch, held at 20 deg of lift. Nothing in src/faces, the
men's files, the puppet, the table, serve.ts, game.ts, respond.ts.

### 60.2 The differences B6656 asked for, one line each (STATED in 8e2d713a before any run)

1. The head's 30 deg: no difference (src/faces/live.ts MAX_DOWN_HEAD_PITCH_DEG; paper 59.3).
2. "Pace alone leaves the head past its limit": no difference (paper 59.3).
3. The pale net: no difference in what it is (papers 58, 59.2).
4. One B6656 did not list: the 2.0 deg bound was for the head's fall a whole step, not for the trunk's lean. B6659 (STATED, the lead) took it so.

### 60.3 The unit read (MEASURED)

Command: BUILD=<hash> TAG=<tag> OUT=<dir> bash /dev/shm/b6262/b6647.l.sh (the scratch test zz.b6647.l.test.ts, --project unit, PL_TIER=rough, PL_SEED 14
and 27, keysend.ts of 7ed25e2f laid in the working tree alone and put back). 13 s a night a build; root 1,729 MB before, low 1,715 MB.
The table of every whole step from 0 to +88, three builds a cell, both nights: prints/b6647/table.b6647.txt. Here the rows that carry the bars.

Night 14 (d13ae142 / first trial / second trial):

| age | the plan's lean, deg | the head's fall, deg | its step, deg | the hold's step, mm | the hold from the plan's place, mm |
|---|---|---|---|---|---|
| +4 | 8.80 / 2.00 / 8.80 | 30.00 / 30.00 / 30.00 | 0.00 / 0.00 / 0.00 | 74.5 / 52.9 / 74.5 | 82.1 / 22.7 / 82.1 |
| +8 | 22.40 / 4.00 / 22.40 | 42.00 / 30.00 / 30.00 | +11.94 / 0.00 / 0.00 | 57.5 / 23.0 / 57.5 | 31.3 / 6.0 / 31.3 |
| +12 | 25.00 / 6.00 / 25.00 | 42.90 / 30.00 / 30.00 | +0.90 / 0.00 / 0.00 | 32.0 / 27.2 / 32.0 | 0.1 / 0.0 / 0.1 |
| +28 (the touch) | 25.00 / 12.32 / 25.00 | 37.35 / 30.00 / 30.00 | -0.05 / 0.00 / 0.00 | 26.7 / 18.2 / 26.7 | 41.1 / 39.0 / 41.1 |
| +44 | 25.00 / 10.92 / 25.00 | 36.20 / 30.00 / 30.00 | -0.38 / 0.00 / 0.00 | 87.1 / 85.0 / 87.1 | 9.5 / 6.9 / 9.5 |
| +48 | 17.87 / 8.64 / 17.87 | 28.83 / 24.80 / 28.83 | -7.15 / -5.11 / -1.14 | 74.3 / 72.5 / 74.3 | 16.2 / 16.8 / 16.2 |
| +52 | 10.60 / 6.50 / 10.60 | 20.24 / 18.16 / 20.24 | -8.24 / -6.41 / -8.24 | 49.7 / 50.1 / 49.7 | 28.5 / 29.0 / 28.5 |
| +56 (the let-go) | 8.02 / 4.50 / 8.02 | 15.27 / 13.21 / 15.27 | -4.70 / -4.72 / -4.70 | 18.9 / 19.0 / 18.9 | 33.4 / 33.8 / 33.4 |
| +60 | 6.02 / 2.50 / 6.02 | 11.79 / 9.62 / 11.79 | -3.27 / -3.39 / -3.27 | 16.7 / 16.9 / 16.7 | 16.8 / 17.0 / 16.8 |
| +64 | 1.05 / 0.50 / 1.05 | 7.41 / 7.06 / 7.41 | -4.10 / -2.40 / -4.10 | 35.6 / 35.6 / 35.6 | 0.0 / 0.0 / 0.0 |
| +68 | 0 / 0 / 0 | 6.42 / 6.42 / 6.42 | -0.92 / -0.60 / -0.92 | 49.3 / 49.3 / 49.3 | 0.0 / 0.0 / 0.0 |

Night 27 (d13ae142 / first trial / second trial): the head's fall 41.66 / 29.93 / 30.17 at +8, 42.64 / 29.95 / 30.13 at +12, 37.32 / 30.00 / 30.01 at
+28, 30.00 on all three from +48; its largest step 11.80 (+8) / 0.03 / 0.16 (+8); the hold from the plan's place at the touch 42.8 / 41.2 / 42.8 mm, at
the let-go 32.6 / 33.0 / 32.6 mm; the hold's step at +4 and +8: 82.4, 47.7 / 31.0, 21.2 / 82.4, 47.7 mm.

Both nights, the other things asked:

| what | d13ae142 (14 / 27) | first trial | second trial |
|---|---|---|---|
| the head's fall, its most, deg | 42.90 / 42.64 | 30.00 / 30.00 | 30.00 / 30.17 |
| the largest change of the head's fall in a whole step, deg | 11.94 (+8) / 11.80 (+8) | -6.41 (+52) / 0.03 | -8.24 (+52) / 0.16 (+8) |
| the most lift on the neck and head (the face's least pitch), deg | none by a share (the face's pitch is 0.00 at +8 to +44, the faces' cap takes it to nil and no further) | none asked (3.08 / 3.59 least while the plan stands) | 12.90 (+12) / 12.64 (+12), of 20 |
| the shoulders' turn a step (the chest) at 0, +4, +8, deg | 2.14, 1.03, 2.95 / 2.29, 0.84, 2.26 | 2.14, 2.23, 2.86 / 2.29, 0.96, 1.38 | 2.14, 1.03, 2.95 / 2.29, 0.84, 2.26 |
| the trunk under the neck, its largest pitch step, deg | 12.22 (+8) / 12.27 (+8) | -2.67 (+48) / 2.45 (+28) | 12.22 (+8) / 12.27 (+8) |
| the head bone's travel at +4, +8, mm | 76.2, 116.5 / 76.8, 117.3 | 15.8, 14.5 / 15.9, 14.5 | 76.2, 117.4 / 76.8, 118.1 |
| the hold from the plan's place at the touch (+28), mm | 41.1 / 42.8 | 39.0 / 41.2 | 41.1 / 42.8 |
| the same at the let-go (+56), mm | 33.4 / 32.6 | 33.8 / 33.0 | 33.4 / 32.6 |
| the hold's largest step, mm | 87.1 (+44) / 87.0 (+44) | 85.0 (+44) / 85.0 | 87.1 (+44) / 87.0 (+44) |

The second trial's hold: the same as d13ae142 to 0.1 mm on every whole step from 0 to +88, both nights, in its step and in its distance from the
plan's place (MEASURED: the two prints compared row by row). So the hand reaches the keys as it does today; today that is 41.1 / 42.8 mm from the
plan's place at the touch, and why it is that far on every build stays UNKNOWN.

### 60.4 The bars of the second trial, and B6659's last rule

| bar | night 14 | night 27 |
|---|---|---|
| b. the head's fall at or under 30.0 deg (30.05 in my words of c857eada) | MET, 30.00 | NOT MET by 0.17 deg (30.17 at +8; over 30.05 at +8, +12, +16) |
| c. the head's fall changes by no more than 2.0 deg a whole step | NOT MET at +52, +56, +60, +64 (-8.24, -4.70, -3.27, -4.10); MET from 0 to +48 | MET, largest 0.16 |
| d. the lift under 20 deg, left over 0.00 | MET, 12.90 | MET, 12.64 |
| e. the hold at the touch and the let-go no further than on d13ae142 plus 5 mm | MET, 41.1 and 33.4 mm, the same | MET, 42.8 and 32.6 mm, the same |

B6659: "Only if the share cannot hold both bounds is the lean slowed or capped, by the least that does it". The share as built does not hold bound c
on night 14 at +52 to +64. Slowing the lean does not hold it either: in the first print the lean leaves at 2.08 to 2.28 deg a step there and the
head's fall still steps -5.11, -6.41, -4.72, -3.39, -2.40 deg, because the face's own pitch moves with it (7.88, 5.34, 1.18, -1.51, -2.94, -3.44 deg at
+44 to +64: his look's own lift from the keys, 30.00 deg down to 6.42). So no least slowing was found, the lean is not slowed and not capped in the
second trial, and the hold falls short of the keys by 0.0 mm more than today. Default taken, the lead rules: nothing more is built.
What those four steps are made of on the second trial (RECKONED from the print, night 14): at +52 the trunk under the neck pitches -7.61 deg and the
face's pitch moves -0.98; at +56 -2.84 and -2.12; at +60 -2.17 and -1.32; at +64 -5.02 and +0.64. A way on paper only, not built: hold the head's
rise itself to 2.0 deg a whole step while the plan stands and on its way off (30.00 to 6.42 deg is 23.6 deg: 12 whole steps where there are 5 now);
that paces his look's own lift, which is the faces' side.

### 60.5 Two rough pages a trial (MEASURED)

Command: HASHFILE=<file> OUT=<dir> RUNS="rough.14.29472 rough.27.29700" bash /dev/shm/b6262/b6647.d.sh (draw3.mjs of B6568, one Chromium page at a time, the
seat's eye, ages -8 to +8). First trial 116 s and 114 s; second trial 115 s and 114 s; root 1,729 MB before, low 1,723 MB; every page under the 900 s stop.
The page's own read of the hold agrees with the unit read: second trial, night 14, 74.5 mm at +4 and 57.5 at +8, the chest alone 11.5 and 31.1 mm, the
hold at px 564,609 and 553,578 (all as the standing row); night 27, 82.4 and 47.7 mm, the chest alone 9.2 and 24.2 mm.
Strips, three rows (standing d13ae142, trial 1, trial 2), five cells: prints/b6647/print.b6647-3.strip.standing-trial.n14.png and .n27.png (strip3.py).

B6647 (4), whether the pale top still shows in the trial's last cell (+8), said only so:

| +8 cell | skin-toned pixels lighter than 200 in the cut, night 14 / 27 (MEASURED, strip3.py, a crude count; the -8 cell counts 12,449 / 12,002) | BY EYE |
|---|---|---|
| standing d13ae142 (lean 22.40, fall 42.00 / 41.66) | 17,208 / 18,098 | pale patches show on the crown and brow |
| trial 1 072b96df (lean 4.00, fall 30.00 / 29.93) | 9,703 / 9,875 | none shows |
| trial 2 a2d474ec (lean 22.40, fall 30.00 / 30.17) | 16,005 / 16,263 | pale patches still show on the crown and brow |

So with the head's fall the same (30.0 deg), it shows with the trunk leaned 22.4 deg and does not with it leaned 4.0 deg (two nights, one step). At
later steps of trial 1 (its lean at its most, 15.00 deg at +36): UNKNOWN, not drawn. Not mended: the lamp and the head's material are not mine.

### 60.6 Prints

kit/notes/sal2/prints/b6647/: o1/ (the first print: l.before.seed14/27.txt of d13ae142, l.trial.seed14/27.txt of 072b96df, cells.rough.n14/27.json), o2/
(l.trial2.seed14/27.txt of a2d474ec, cells.rough.n14/27.json), table.b6647.txt, strip.n14.txt, strip.n27.txt, the two strips, strip3.py, b6647.l.sh,
b6647.d.sh, state.b6647.txt; the scratch test at kit/notes/sal2/scratch/zz.b6647.l.test.ts.

## 61. B6673: WHERE THE SHARE STANDS AGAINST THE 30 DEG LIMIT AND WHY NIGHT 27 READS 30.17; THE HEAD'S FALL SPLIT IN THREE; THE PALE TOP ROW BY ROW; THE COST OF THE 104 FILES (written Dec 11, 2026, 7:23 PM MT)

No build, no run of the game, no page: sums alone (split.py) from the unit prints of section 60 and a reading of three files. Labels as in section 60.
STATED (the lead, B6673): the lead calls nothing MET; my MET in section 60 is my read of two nights by unit read and meets no bar of a join. Trial 2
(a2d474ec) is carried forward, trial 1 (072b96df) kept as a print; neither named for a join, offered or laid.

### 61.0 Misses first

1. Two measures were mixed in section 60 and in my 7:12 PM mail. The print's field "(step ...)" is the pitch part of the head's turn from one whole
   step to the next (pitchOf of the two head turns in zz.b6647.l.test.ts, line 68), not the change of the head's fall to the room. Every "step" I
   gave was that field. By the plain change of the fall (MEASURED falls, RECKONED difference), night 14, +52 to +64, standing and trial 2 alike:
   -8.59, -4.97, -3.48, -4.38 deg (I wrote -8.24, -4.70, -3.27, -4.10). Others: standing at +8 12.00 / 11.67 (I wrote 11.94 / 11.80); standing at +48
   -7.37 / -6.19 (-7.15 / -6.19); trial 2 at +48 on night 14 -1.17 (-1.14); trial 2's largest on night 27 +0.18 at +8 (0.16). No row turns by it:
   the same steps are over 2.0 deg by either measure.
2. So my miss 3 of 7:12 PM ("forecast figures 0.2 to 0.4 deg too large") was itself wrong: the forecast (about 8.6, 5.0, 3.5, 4.4) was of the change of
   the fall, and that reads 8.59, 4.97, 3.48, 4.38.
3. The cause of night 27's 0.17 deg is RECKONED here from the print and the files, not MEASURED: the turn it rests on was not printed (61.1).

### 61.1 B6673 (2): where the share is laid, why five steps read over 30.00, the least change

Where (a2d474ec, src/scenes/sal/built/man.ts 2346 to 2356): 2350 to 2353 read the head's forward from the body's pose alone; 2354 takes its pitch to the room
as atan2(-y, hypot(x, z)), adds face.head.pitch to it as a plain sum and takes 30 deg off; 2355 takes what is over off face.head.pitch, held at
-20 deg. 2357 is applyBody. The faces' own cap makes the same plain sum (src/faces/live.ts 616 to 617, maxHeadDown = 30 deg less bodyDownPitch; face.ts
about 257 to 262): another builder's file, named here, not opened for writing, nothing sent to its owner.
Why (RECKONED): applyBody (src/faces/body.ts 100 to 113, words at 93 to 96) lays face.head as yaw, pitch, roll in the MAN's own axes on top of the pose
the head holds. A pitch about the man's own left-right axis moves the fall by its whole self only when the head's forward lies in the man's own
fore-and-aft plane. With that forward turned an angle t to a side (the face's roll taken as nil):
sin(fall) = sin(body's down pitch) cos(pitch) + cos(body's down pitch) cos(t) sin(pitch).
So a pitch down adds less than itself and a lift takes off less than itself. Night 27's print fits one turn on both sides of 30:

| age | which sum | body's down pitch | face's pitch | plain sum | fall read (MEASURED) | the turn t that gives it (RECKONED) | the pitch that would read 30.00 |
|---|---|---|---|---|---|---|---|
| 0 | the faces' cap, d13ae142 | 21.66 | +8.34 | 30.00 | 29.86 | 10.2 deg | +8.48 |
| +4 | the faces' cap | 29.52 | +0.48 | 30.00 | 29.99 | 11.7 | +0.49 |
| +8 | the share, a2d474ec | 41.66 | -11.66 | 30.00 | 30.17 | 10.6 | -11.83 |
| +12 | the share | 42.64 | -12.64 | 30.00 | 30.13 | 9.0 | -12.77 |
| +16 | the share | 40.85 | -10.85 | 30.00 | 30.06 | 6.5 | -10.91 |
| +20 | the share | 39.03 | -9.03 | 30.00 | 30.02 | 4.0 | -9.05 |
| +24, +28, +32 | the share | 37.38, 37.32, 37.16 | -7.38, -7.32, -7.16 | 30.00 | 30.01 | about 3 (0.01 deg is the print's last figure) | -7.39, -7.33, -7.17 |
| +36 on | the share | 36.90 | -6.90 | 30.00 | 30.00 | nil to the print's figure | no change |

The five steps over (30.17, 30.13, 30.06, 30.02, 30.01 three times, then 30.00) are the turn at the head going from about 10.6 deg to nil as he comes
round to the keys; night 14 reads 30.00 on every step and asks no turn. What turns the head's forward on night 27 (the look's turn laid on his
shoulders, man.ts 2236 to 2242 and 2355 of d13ae142, is the first to read): UNKNOWN, not printed.
Forecast of the least change that reads 30.00 (not built): in man.ts alone, the three lines 2353 to 2355 become about five: the head's forward put in
the man's own axes (rolled by face.head.roll), A = its down part, B = its fore part, and the pitch solved instead of summed:
pitch = asin(sin 30 deg / hypot(A, B)) - atan2(A, B); used only where it is under face.head.pitch; held at -20 deg. keys.ts: no line.
What else it would move (RECKONED): night 27: the fall 30.00 at +8 to +32 (to the print's 0.01); the face's pitch -11.83, -12.77, -10.91, -9.05, -7.39,
-7.33, -7.17 there; the lift's most 12.77 deg (12.64 now), of 20; the fall's largest change +0.13 at +4 (the faces' cap's own 29.86 and 29.99 at 0 and
+4 stay: the share lifts only, and those are in the faces' file); the head bone's travel by under 0.1 mm (0.9 mm went with 12 deg of share). Night 14:
no number. The hold, the chest, the trunk: nothing (applyBody turns the neck and the head alone; the hold on trial 2 is the standing build's to 0.1 mm
with 12.9 deg of share laid). If the face's roll is not nil on some night the solved line carries it; the forecast's numbers are for roll nil.

### 61.2 B6673 (3): the head's fall split in three, both builds, both nights, every whole step 0 to +88

The whole table: prints/b6673/split.b6673.txt (python3 split.py). The parts, by plain subtraction of printed numbers:
L = the face's pitch as the faces leave it on d13ae142. Where the standing fall is 30.00 or more the faces' own cap is in play and L is the look's
pitch AFTER that cap; the look's wish before it is not in the print: UNKNOWN. Where the standing fall is under 30.00 (night 14 from +48) L is the look's own.
S = the share = the face's pitch on a2d474ec less L. C = the trunk's part = the standing fall less L (his clip's own pitch at the head and the lean on
it; its change a step agrees with the print's pitch of the trunk under the neck to 0.01 deg, and the trunk is the same on the two builds on every step).
The fall on trial 2 = C + S + L + r; r is nil on night 14 and +0.17, +0.13, +0.06, +0.02, +0.01, +0.01, +0.01 at +8 to +32 on night 27 (61.1).

Change a whole step, deg (C alone is "the first two together" on the standing build, where the share is nil):

| age | night 14: C | C + S, trial 2 | L | the fall, standing | the fall, trial 2 | night 27: C | C + S, trial 2 | L | the fall, standing | the fall, trial 2 |
|---|---|---|---|---|---|---|---|---|---|---|
| +4 | +7.99 | +7.99 | -7.99 | 0.00 | 0.00 | +7.99 | +7.99 | -7.86 | +0.13 | +0.13 |
| +8 | +12.28 | +0.28 | -0.28 | +12.00 | 0.00 | +12.15 | +0.49 | -0.48 | +11.67 | +0.18 |
| +12 | +0.90 | 0.00 | 0.00 | +0.90 | 0.00 | +0.98 | 0.00 | 0.00 | +0.98 | -0.04 |
| +16, +20, +24 | -1.90, -1.90, -1.70 | 0.00 | 0.00 | -1.90, -1.90, -1.70 | 0.00 | -1.79, -1.82, -1.65 | 0.00 | 0.00 | -1.79, -1.82, -1.65 | -0.07, -0.04, -0.01 |
| +28 to +44 | -0.05 to -0.38 | 0.00 | 0.00 | -0.05 to -0.38 | 0.00 | -0.06 to -0.38 | 0.00 | 0.00 | -0.06 to -0.38 | 0.00, -0.01 at +36 |
| +48 | -7.51 | -1.31 | +0.14 | -7.37 | -1.17 | -8.08 | -1.89 | +1.89 | -6.19 | 0.00 |
| +52 | -7.61 | -7.61 | -0.98 | -8.59 | -8.59 | -7.35 | -7.35 | +7.35 | 0.00 | 0.00 |
| +56 | -2.85 | -2.85 | -2.12 | -4.97 | -4.97 | -2.67 | -2.67 | +2.67 | 0.00 | 0.00 |
| +60 | -2.16 | -2.16 | -1.32 | -3.48 | -3.48 | -2.12 | -2.12 | +2.12 | 0.00 | 0.00 |
| +64 | -5.02 | -5.02 | +0.64 | -4.38 | -4.38 | -5.09 | -5.09 | +5.09 | 0.00 | 0.00 |
| +68 | -1.05 | -1.05 | +0.06 | -0.99 | -0.99 | -0.88 | -0.88 | +0.88 | 0.00 | 0.00 |
| +72 to +88 | 0.00 | 0.00 | 0.00, +0.32 at +88 | 0.00, +0.32 | 0.00, +0.32 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |

The levels (night 14 / night 27): C 21.73 / 21.52 at age 0, 29.72 / 29.51 at +4, 42.00 / 41.66 at +8, 42.90 / 42.64 at +12, 36.20 / 36.19 at +44, 28.69 / 28.11
at +48, 21.08 / 20.76 at +52, 10.00 / 10.00 from +68. S nil but at +8 to +44: -12.00, -12.90, -11.00, -9.10, -7.40, -7.35, -7.18, -6.92, -6.58, -6.20 (night 14).
L 8.27 / 8.34 at 0, 0.28 / 0.48 at +4, 0.00 from +8 to +44, then night 14: 0.14, -0.84, -2.96, -4.28, -3.64, -3.58; night 27: 1.89, 9.24, 11.91, 14.03, 19.12, 20.00.
The step at age 0 (from -4): not split, L at -4 is not in the print.

How 2.0 deg a whole step reads on the first two together, the look's pitch left out (RECKONED from MEASURED prints):
- Standing d13ae142 (C alone): over 2.0 on seven whole steps each night: +4, +8, +48, +52, +56, +60, +64 (the largest +12.28 / +12.15 at +8).
- Trial 2 (C + S): over 2.0 on five whole steps each night: +4 (+7.99 / +7.99), +52 (-7.61 / -7.35), +56 (-2.85 / -2.67), +60 (-2.16 / -2.12),
  +64 (-5.02 / -5.09). Within 2.0 on the other seventeen of the twenty-two (+4 to +88): +8 goes from +12.28 / +12.15 to +0.28 / +0.49, +48 from -7.51 / -8.08 to -1.31 / -1.89, +12 to +44 are 0.00.
- Why those five stay: the share lifts only where the fall would pass 30.0. At +4 the faces' own cap takes 7.99 / 7.86 deg off the look's pitch as the
  trunk leans 7.99, so the fall does not move and the share is nil. At +52 to +64 the lean comes off and the share is nil again: on night 27 the faces let
  the look's pitch back down by the same amount and the fall does not move (0.00); on night 14 his look is higher and the head goes up with the trunk.
- So the two readings part: the fall itself (all three parts) is within 2.0 on every step of night 27 and on all but +52 to +64 of night 14; the
  first two together are over 2.0 on the same five steps on both nights. Which reading B6659 means is the lead's to rule; +52 to +64 on night 14 stay
  NOT MET by the letter of B6659 until then (STATED, B6673 (3)).

### 61.3 B6673 (4): the pale top, one line a row a strip (BY EYE, the strips of section 60; no word of a look)

Night 14, standing d13ae142: -8 none, -4 none, 0 none, +4 none, +8 pale patches show on the crown and brow.
Night 14, trial 1 072b96df: -8 none, -4 none, 0 none, +4 none, +8 none.
Night 14, trial 2 a2d474ec: -8 none, -4 none, 0 none, +4 none, +8 pale patches show on the crown and brow.
Night 27, standing d13ae142: -8 none, -4 none, 0 none, +4 none, +8 pale patches show on the crown and brow.
Night 27, trial 1 072b96df: -8 none, -4 none, 0 none, +4 none, +8 none.
Night 27, trial 2 a2d474ec: -8 none, -4 none, 0 none, +4 none, +8 pale patches show on the crown and brow.
The crude count beside it (skin-toned pixels lighter than 200 in the cut; strip.n14.txt, strip.n27.txt): +8 standing 17,208 / 18,098, trial 1 9,703 / 9,875,
trial 2 16,005 / 16,263; the -8 cells 12,449 / 12,002 on every row; the +4 cells 9,406 / 8,925 standing and trial 2, 12,368 / 10,671 trial 1.

### 61.4 B6673 (5): the 104 files on a2d474ec, on paper (NOT RUN)

The one whole run I hold (STATED by my own state file and /tmp/k/b6075/mended.rows.txt, B6075c, Dec 11, 12:19:43 to 1:56:06 AM, on c2ad106d, one
process, a file at a time): 104 files (85 unit, 19 browser), 5,775 s by the rows' sum (96 min 23 s by the clock), the longest file 549 s; root 1,635 MB
before and 1,634 MB after. Within a file root dips: 13 to 15 MB under its start in the runs since (1,729 to 1,715 on a 13 s unit read, 1,573 to 1,558 on
a 404 s file) and comes back.
Forecast for a2d474ec, one process: about 5,800 s (97 min); root from 1,718 MB to a low of about 1,703 MB, about 1 MB lost at the end. Whether root
lets it start: yes by the numbers, 1,718 MB is 78 over the 1,640 MB start bound and the forecast low is 103 over the 1,600 MB stop. What could take
it under: runs that are stopped mid-file leave vite's temp folders behind (15 such of mine held 174 MB before 6:50 PM); a file stopped by its own
timeout could leave about 12 MB each. Counts on a2d474ec: UNKNOWN until run (on c2ad106d that night 7 files of 104 ended with an exit not 0; that was
another build).

### 61.5 NOT DONE, by name

tests/scene.sal.* and tests/world.sal.* (104 files): NOT RUN on a2d474ec and NOT RUN on 072b96df. The least change of 61.1: NOT BUILT. The turn at the
head on night 27: NOT PRINTED (UNKNOWN). The split of the step at age 0: NOT DONE (L at -4 is not in the print). The way that paces the look: not
opened; nothing sent to the faces' owner. No third build, no page, nothing mended.

## 62. B6681: THE THIRD TRIAL (THE SHARE'S PITCH SOLVED WHERE IT WAS SUMMED) BY UNIT READ ON NINE NIGHTS; THE 105 TEST FILES ON IT (written Dec 11, 2026, 7:39 PM MT; 62.4 to 62.8 added 9:20 PM MT as the files ended)

Labels as in section 60. STATED (the lead, B6681): the lead calls nothing MET. (1) The 2.0 deg a whole step is read on the fall itself, the head to the
room, the look included. By it trial 2 is inside 2.0 on every whole step of night 27 and on all of night 14 but +52 to +64; those four stay NOT MET by
the letter, read the same on the standing build, are not laid to the trial, and go on the found list as the head's rise on the way back, on both builds,
not mended; the lean is not slowed or capped for them; the way that paces the look stays unopened. (4) The lead has looked at night 14's strip and sees
the pale patches in the last cell of the standing row and of trial 2's row and none in trial 1's; night 27's strip not yet looked at. (5) Neither trial
is named for a join.

### 62.0 Misses first

1. Not forecast: on four of the seven other nights the head's fall changes by more than 2.0 deg a whole step on the third trial (MEASURED, the plain
   difference of the falls). On the way in, nights 21, 28, 29: +11.36 / +11.37 / +11.41 deg at +12, +6.93 / +6.93 / +6.77 at +16, +2.78 / +3.02 / +3.02
   at +24: his head is up when the part begins (the fall 6.42 deg at age 0 on night 21), the lean carries it down (0, 1.06, 16.99, 25.00 deg at +4 to
   +16) and the share is nil because the fall is under 30.0. On the way back, night 16: -8.37, -6.43, -3.47, -2.29, -2.67 deg at +48 to +64, and -2.12
   at +84 with the lean at 0. Nights 21 and 29: -3.58 / -3.64 at +88, the lean at 0. Whether the standing build and trial 2 read the same there:
   UNKNOWN by print (no print of them on those nights); RECKONED the same, since the trials differ from the standing build only where the share acts.
2. The trial's tree holds 105 test files named tests/scene.sal.* and tests/world.sal.*, not 104: tests/scene.sal.keys-part.test.ts is the one more.
   My 5,800 s of section 61.4 becomes about 6,200 s.
3. The edit is 8 lines for 3 (6 of code, 2 of comment), where section 61.1 said about five.
4. "Nine nights at the most" I read as nine in all: 14, 27, 11, 16, 26, 21, 28, 13, 29. Nights 12, 7, 3: NOT READ.

### 62.1 The third trial (MEASURED: git diff --stat a2d474ec ff957454)

agent/sal2-lean-solved-trial, ff957454686567ddbf83111f9e5aa52ea206f56a, cut from a2d474ec; src/scenes/sal/built/man.ts alone: 1 file changed, 8 insertions(+),
3 deletions(-); keys.ts no line; tsc exit 0 (npx tsc --noEmit). In the share (man.ts 2346 on): b = the head's forward from the body's pose in the
man's own axes, rolled by face.head.roll; w = the room's up in the man's own axes with face.head.yaw taken off; A = -(w.y b.y + w.z b.z),
B = w.y b.z - w.z b.y; most = asin((sin 30 deg + w.x b.x) / hypot(A, B)) - atan2(A, B); where face.head.pitch is over it the pitch is set to it,
held at -20 deg. Bars and forecast pushed before the build (487abdf2). Not offered, not joined, not laid.

### 62.2 Nights 14 and 27 against the bars f1 to f7 (MEASURED; BUILD=ff957454... TAG=trial3 NIGHTS="14 27" bash /dev/shm/b6262/b6647.l.sh; 13 s, 12 s; root 1,714, low 1,700 MB)

| bar | forecast | read |
|---|---|---|
| f1. night 27, the fall at +8 to +32 | 29.99 to 30.01 | 30.00 on all seven steps (trial 2: 30.17, 30.13, 30.06, 30.02, 30.01, 30.01, 30.01): held |
| f2. the most lift | 12.77 (night 27), 12.90 (night 14) | 12.77, 12.90: held |
| f3. night 27, the fall's largest change | +0.13 at +4, no other over 0.05 | +0.13 at +4, no other over 0.05: held |
| f4. the head bone's travel against trial 2 | under 0.1 mm | 0.0 mm on every step, both nights: held |
| f5. night 14, no number moves | the fall and the face's pitch to 0.01 deg | 0.00 on every step: held |
| f6. the hold's step and distance from the plan's place against trial 2 | to 0.1 mm | the same on every step, both nights (touch 41.1 / 42.8, let-go 33.4 / 32.6 mm): held |
| f7. the chest's turn and the trunk's pitch against trial 2 | to 0.01 deg | the same on every step, both nights: held |

Night 27's face pitch at +8 to +32: -11.82, -12.77, -10.91, -9.05, -7.38, -7.33, -7.17 deg (forecast -11.83, -12.77, -10.91, -9.05, -7.39, -7.33, -7.17).
Night 14 at +52 to +64: -8.59, -4.97, -3.48, -4.38 deg, as on both builds before (the found list, B6681 (1)).
So the reckoned cause of section 61.1 (the pitch laid in the man's own axes on a head turned to a side) is borne out by the read on these two nights;
the turn itself is still not printed.

### 62.3 Nine nights (MEASURED; prints/b6681/nights.b6681.txt; the seven others: TAG=trial3b NIGHTS="11 16 26 21 28 13 29", 11 to 37 s a night)

| night | the keys' first tick | the fall's most, deg | the most lift, deg (age) | the fall's largest change, deg (age) | changes over 2.0 deg | hold from the plan's place at the touch, mm | at the let-go, mm |
|---|---|---|---|---|---|---|---|
| 14 | 29,472 | 30.00 | 12.90 (+12) | -8.59 (+52) | -8.59, -4.97, -3.48, -4.38 at +52 to +64 | 41.1 | 33.4 |
| 27 | 29,700 | 30.00 | 12.77 (+12) | +0.13 (+4) | none | 42.8 | 32.6 |
| 11 | 39,824 | 30.00 | 12.90 (+12) | 0.00 | none | 40.9 | 33.1 |
| 16 | 133,896 | 30.00 | 12.77 (+12) | -8.37 (+48) | -8.37, -6.43, -3.47, -2.29, -2.67 at +48 to +64; -2.12 at +84 | 43.0 | 32.6 |
| 26 | 26,124 | 30.00 | 5.00 (+16) | 0.00 | none | 30.0 | 31.6 |
| 21 | 41,012 | 30.00 | 9.49 (+16) | +11.36 (+12) | +11.36 at +12, +6.93 at +16, +2.78 at +24; -3.58 at +88 | 29.5 | 32.3 |
| 28 | 35,644 | 30.00 | 10.65 (+16) | +11.37 (+12) | +11.37 at +12, +6.93 at +16, +3.02 at +24 | 34.1 | 31.8 |
| 13 | 52,752 | 30.00 | 5.00 (+16) | 0.00 | none | 29.9 | 32.1 |
| 29 | 45,664 | 30.00 | 10.65 (+16) | +11.41 (+12) | +11.41 at +12, +6.77 at +16, +3.02 at +24; -3.64 at +88 | 34.7 | 31.5 |

Forecast 5 (a guess) held: the fall's most 30.01 or under and the lift under 20 deg on all seven; the keys' part was found on every night.
The lean's most is 25.00 deg on all nine. Night 21 by whole step (the way in): the lean 0, 0, 1.06, 16.99, 25.00, 25.00, 25.00 at 0 to +24; the fall
6.42, 6.42, 7.22, 18.58, 25.51, 27.22, 30.00; the face's pitch -3.58, -3.58, -3.84, -8.41, -9.49, -7.78, -5.00.

### 62.4 B6681 (3), B6723 (5): the 105 files on the third trial (MEASURED: BUILD=ff957454... bash /dev/shm/b6262/b6681.t.sh; 7:37:01 to 9:18:46 PM; one process, a file at a time)

Each file alone: timeout 2400 npx vitest run <file> --reporter=verbose, on ff957454 with keysend.ts of 7ed25e2f laid in the working tree alone and put
back; 86 unit files, then 19 browser files; the files' seconds sum to 6,099; the longest tests/scene.sal.eye-glint.browser.test.ts, 551 s. Root 1,714
MB before, low 1,686, 1,702 after (1,712 once the stopped file's temp folder was taken away). Each file's count, by name, in three lists:
kit/notes/sal2/prints/b6681/lists.b6723.txt (and rows.txt, red.txt).

| list | files | by name |
|---|---|---|
| exit 0 | 96 | in the print; 5 of them hold rows marked expected fail by earlier rulings (none added) |
| red by a row | 8 | scene.sal.idle-sipcut (4 failed, 2 passed), scene.sal.keys-part (22 failed, 6 passed), scene.sal.lip-rim (1 failed, 5 passed), scene.sal.rough-lid-dots-and-crease (2 failed, 1 passed), scene.sal.b2701-iris-lower-arc.browser (2 failed of 2), scene.sal.lid-rim.browser (1 failed of 1), scene.sal.lower-lip-step.browser (1 failed of 1), world.sal.bodymask (1 failed, 3 passed) |
| not read in the run | 1 | scene.sal.serve: exit 143 after 3 s at 8:21:05 PM, no row read; its second run, alone, the same command, 9:19 PM: 10 passed of 10, 48 s, exit 0 |

The 34 red rows beside last night's prints on c2ad106d (B6075c, 104 files; keys-part: B6070b): every one was red there by the same name; 31 carry
the same line to the letter; 2 are keys-part's (h) on night 7, which differ in the eighth decimal (0.2185486750765382 m there, 0.21854866124886 m
here); 1 is world.sal.bodymask's, whose line holds the tree's sha256 of man.ts (another on each build). Rows red now and green there: 0. Rows green
now and red there: 0. Files whose count differs from last night's: none but serve's first run (not read). Row (i) is green on nights 3 and 7 alone
(keys-part holds row (i) for no other night).
MISS: no file was forecast before the run; the four red browser files were forecast late (8:21 PM), after four unit files had shown red.
WHAT THE RUN SAYS AND DOES NOT SAY: it says the third trial reads these 105 files as c2ad106d read them last night, row for row (serve by its second
run). It does not say how a2d474ec or the standing build d13ae142 read them: neither was run on these files (UNKNOWN by run); so it does not show that
the trial turned no row against its own base, only that no row differs from the one whole print I hold. It reads no row of the head's fall, of the
share or of the 2.0 deg a whole step: no file of the 105 bars them; those stand by the unit read of 62.2 and 62.3 alone.

### 62.5 The stopped file, the root, the two old waits (B6723 (3), B6726)

- scene.sal.serve was stopped by signal 15 from outside my runner (no STOPPED mark; root 1,704 MB then). Who sent it: UNKNOWN. One read at 8:26 PM
  (ps, dmesg, journalctl): no vitest, Chromium or vite but my own; dmesg holds no line of a killed process or of memory run out and its last line is
  "random: crng reseeded due to virtual machine fork" at 434,334 s of 440,186 s of uptime (about 6:49 PM); no journal files.
- A MISS of mine at 8:22 PM, set right at 8:27 PM: the root's fall in those seconds was my own run's: the stopped vitest left its temp folder
  /tmp/O8_RzNMlV4TTNIM2aUBd6 (11 MB, written 8:21:03 to 8:21:05 PM). Taken away at 9:19 PM, by its whole name, as B6726 (3) rules: root 1,702 before,
  1,712 after.
- Two old waits of mine of Dec 9 (pids 19776 and 10984; each a loop that greps a state file of mine every 5 s: "END h_trial_film_seat_t124" in
  /tmp/k/gap/half/state; "DONE" in /tmp/k/cap36/all.fanrow.state) were read again by pid and stopped at 9:19 PM (B6726 (4)); both gone.

### 62.6 B6748 (1): the head drawn paler in the +8 cell (by file and by numbers held; no new draw)

What the rows are at +8 (MEASURED by unit read, section 60's table, night 14 / night 27 the same to 0.4 deg): standing d13ae142: the lean 22.40 deg,
the head's fall 42.00 deg, the head bone's travel since age 0 about 193 mm (76.2 + 116.5); second trial a2d474ec: the lean 22.40, the fall 30.00, the
head bone's travel 76.2 + 117.4 (the same place to 0.9 mm); first trial 072b96df: the lean 4.00, the fall 30.00, the travel 15.8 + 14.5 = 30 mm.
So the two rows that draw pale share the head bone's place and not the head's fall; the row that does not draw pale shares the fall of the second
trial (30.00) and not the place.
Where the head is against the lamp (standing, night 14, tick 29,480, MEASURED in the page in B6622, read5.rough.n14.json): the spot "world.light.lamp"
4.107 stands at 0, 1610, 0 mm, 887 mm from his head bone; the hemisphere "lamp-bounce" at 0, 1000, 0 is 583 mm from it. RECKONED from those two
distances: the head bone is 939 mm high and 580 mm out from the lamp's own downward line, 671 mm under the bulb, so 40.8 deg off that line.
By file (config/look.json, lightGroups.lamp; src/world/look.ts 161 to 172; src/world/lights.ts 905 to 906): the live spot's cone is 38 deg from its
line, softness 0.22, decay 2, pointing straight down. So the head BONE stands 2.8 deg outside the cone's edge at +8 and whatever of the head is
nearer the table than the bone is inside the edge: RECKONED, not measured on the skin. For the first trial at +8 and for the cells before +8 I hold no
distance to the lamp: UNKNOWN by number; RECKONED further out, the head bone having travelled 30 mm and not 193.
That the pale goes with this one spot is MEASURED (section 59.2, standing, night 14, +8): 41 and 40 grid points over 200 as it stands, 0 and 0 with
the spot alone out, 41 and 42 with the head's normal map off, 0 and 0 in flat part colours.
Whether the skin's colour clips (MEASURED tonight on the held stills, no draw: python3 /dev/shm/b6723/clip2.py; the band x 400 to 860, y 300 to 480
of each cell, the hold standing under it; skin-toned = R > G > B and R - B > 30; the band holds his head and whatever else is skin-toned there):

| row | night | skin-toned px lighter than 200 at -8, -4, 0, +4, +8 | of the skin-toned px, red at 255 at -8, -4, 0, +4, +8 | green's most, blue's most at +8 |
|---|---|---|---|---|
| standing d13ae142 | 14 | 156, 30, 15, 123, 8,253 | 56, 3, 1, 285, 3,062 | 227, 211 |
| first trial 072b96df | 14 | 156, 30, 15, 30, 36 | 56, 3, 1, 1, 4 | 225, 215 |
| second trial a2d474ec | 14 | 156, 30, 15, 123, 6,665 | 56, 3, 1, 285, 5,523 | 231, 224 |
| standing d13ae142 | 27 | 6, 5, 14, 145, 9,004 | 0, 0, 7, 321, 2,744 | 227, 211 |
| first trial 072b96df | 27 | 6, 5, 14, 17, 23 | 0, 0, 7, 7, 7 | 225, 215 |
| second trial a2d474ec | 27 | 6, 5, 14, 145, 7,157 | 0, 0, 7, 321, 5,677 | 231, 218 |

So: the red channel stands at 255 on 2,744 to 5,677 skin-toned pixels of the band at +8 in the standing row and the second trial's row, on 4 and 7 in
the first trial's row, and on 0 to 321 in the cells before. Green and blue reach 255 in no cell (the most 231 and 224). The renderer has no tone map
(tone map 0, exposure 1, sRGB; B6622), so a channel over 1 is cut at 255. So: yes, red clips there; green and blue do not; no pixel of the band is at
250 or over in all three. The mean of R, G, B on the head's mesh points was at most 229 (B6622).
UNKNOWN: which of the roughness map, the metalness of 1, the mesh's normals or the spot's shadow shapes the patches; the lamp's distance for the first
trial's row; the count on the head's mesh alone (the band is a box, not the mesh). Not mine to mend: the lamp (src/world/lights.ts, config/look.json)
and the head's material; what is Sal's scene's is the place the keys' lean carries the head to.

### 62.7 B6748 (2): tests/scene.sal.b707-sip-look.test.ts on ab14c7dc (STATED: the second table's builder's mail of 8:58 PM, by the lead)

By file (MEASURED: git show, git merge-base, git diff --stat; no run):
- The file is Sal's scene's, and in part mine (7303b7d8, Dec 7, "Sal's scene's second").
- ab14c7dc is a commit of Dec 9, 11:18 AM, and my top ff16c96a stands on it (git merge-base ff16c96a ab14c7dc gives ab14c7dc). On ab14c7dc line 380 of the
  file is the row he reads: "the longest list of befores in the three nights is under the most it may hold (16)".
- That row is not in the file on my top. By the lead's B5479 (1) of Dec 9 it was replaced (commit 14326588, Dec 9, 11:58 PM, the file alone, 129
  lines in, 27 out; then f2b398c5, Dec 10, 3:16 AM) by "no start the most (16) lets go moves a built man: three nights, each man drawn with the
  game's list and with no most, wrists, holds and head the same to 0.1 mm on every puppet step (rough)". The file's own comment at lines 372 to 392
  names his number: "seed 3: 16 at tick 52120, 19 with no most ... The longest lists are printed, not barred."
- On my own top the row is not red: the file is the same on ff16c96a and on the third trial ff957454 (git diff --stat: nothing), and it read 16
  passed of 16 on ff957454 tonight (441 s, 7:45 PM) and on c2ad106d last night (435 s). On ff16c96a itself it was not run tonight.
- The least change, on paper: no test and no limit changes. His branch takes the file as it stands at f2b398c5 with the src it reads
  (src/scenes/sal/puppet/system.ts, `spanGiven`: one file, 16 lines more on my top than on ab14c7dc); or his base moves from ab14c7dc to a commit that holds
  14326588 and f2b398c5. As last fetched into my clone (Dec 10, 1:14 PM) origin/main does not hold those two commits; whether it does now: UNKNOWN
  (not fetched while the run went). Whose the row's cause is: the count that fills Donnie's list is src/scenes/donnie/character.ts (the men's
  scenes' builder's), by the file's own comment; not changed by me.

### 62.8 NOT DONE, by name (as section 62 is written)

Nights 12, 7, 3 on the third trial: NOT READ (not asked). The standing build d13ae142 on nights 16, 21, 28, 29: forecast pushed (a6d72c6e), the read
comes after this section (B6726 (5)). The 105 files on a2d474ec and on d13ae142: NOT RUN (not asked). No page, no draw. The third trial is not
offered, not joined, not laid; nothing is mended.


## 63. B6695 (5): THE STANDING BUILD d13ae142 BY UNIT READ ON NIGHTS 16, 21, 28, 29, BESIDE THE THIRD TRIAL ff957454 (written 9:24 PM MT, Dec 11)

MEASURED: BUILD=d13ae142f0b325be609ca707d06838cde1f95a18 TAG=standing OUT=/dev/shm/b6695/o NIGHTS="16 21 28 29" bash /dev/shm/b6262/b6647.l.sh,
9:21 to 9:22:32 PM MT, exit 0 four times (40, 15, 13, 16 s), rough tier, unit, no page, no draw; root 1,712 MB before, low 1,698, 1,712 after;
then python3 /dev/shm/b6695/cmp.py. Forecast pushed first (a6d72c6e, lines S1 to S5). Prints: kit/notes/sal2/prints/b6695/ (f2e8ad47).
The changes are plain differences of the fall from one whole step (4 ticks) to the next; the bound is 2.0 deg.

### 63.0 Misses first

1. S2 on night 16 rested on a guess (night 27's standing numbers): +20 reads 38.58 where I wrote 39.03 and +24 reads 37.36 where I wrote 37.38;
   the seven other steps of +8 to +40 read as written to 0.01. So -2.27 at +20 is a ninth step over 2.0 where S3 guessed eight.
2. Night 21: +4.53 at +28 is over 2.0 and I had named no change at that step (S3's "five or six" holds at six).
3. S5 on night 16 was loose ("0.00 or over"): the most lift reads 6.80 deg at +48, on the way back, the same on the trial at that step; the
   trial's own most lift on that night, 12.77 at +12, is the share's and is not on the standing build (0.00 there).
4. This section was not written by the 9:30 PM mail; the mail said so by name.

### 63.1 The forecast lines

| line | read | |
|---|---|---|
| S1 the same fall to 0.01 deg wherever the trial's fall is under 30.00 | on every such step of the four nights | HELD |
| S2 night 16: +11.67 at +8, -6.89 at +44 | +11.67, -6.89 | HELD; two of nine falls off, miss 1 |
| S2 nights 21, 28, 29: over 30.00, no more than 35.00, to +44 | the most 35.00, 35.00, 35.00 | HELD at the far end |
| S2 the change at +24 on night 21 between +2.78 and +7.78 | +3.25 | HELD |
| S2 at +28 on nights 28, 29 between +1.06 and +6.06 | +5.20, +5.20 | HELD |
| S2 at +48 between 0.00 and -5.00 | -5.00 on 21, 28, 29 | HELD at the far end |
| S3 at least as many steps over 2.0 as the trial | 9, 6, 5, 6 against 6, 4, 3, 4 | HELD; night 16 nine, not my eight |
| S4 ticks, the lean's most, the hold at the touch and the let-go | 133,896, 41,012, 35,644, 45,664; 25.00; 43.0, 29.5, 34.1, 34.7; 32.6, 32.3, 31.8, 31.5 mm | HELD |
| S5 the most lift on nights 21, 28, 29: 9.49, 10.65, 10.65 | the same | HELD; night 16 loose, miss 3 |

### 63.2 What it says of the found list of B6695 (3)

Every step of that list stood on the standing build before the trial, to 0.01 deg: nights 21, 28, 29 on the way in, +11.36 / +11.37 / +11.41 at +12
and +6.93 / +6.93 / +6.77 at +16; night 16 on the way back, -8.37, -6.43, -3.47, -2.29, -2.67 at +48 to +64 and -2.12 at +84; nights 21, 29:
-3.58 / -3.64 at +88. They are the look's and the lean's own, outside the steps where the share acts; the trial neither made nor unmade them.
What the standing build has over 2.0 and the third trial has not: night 16: +11.67 at +8, -2.27 at +20, -6.89 at +44; night 21: +4.53 at +28,
-5.00 at +48 (and +3.25 at +24 where the trial has +2.78); nights 28, 29: +5.20 at +28, -5.00 at +48. What the trial has over 2.0 and the
standing build has not: none on these four nights. The fall's most: 42.64, 35.00, 35.00, 35.00 standing; 30.00 four times on the trial.
Nights 12, 7, 3: NOT READ on either build (not asked). Not mended; the lean is not slowed or capped; the way that paces the look is not opened.

### 63.3 The print (s = standing d13ae142, t = third trial ff957454)

NIGHT 16: the keys' first tick 133896 (standing) / 133896 (trial 3); steps 23 / 23; the lean's most 25.00 / 25.00; the fall's most 42.64 / 30.00; the face's pitch at its lowest -6.80 / -12.77
| age | lean s / t | fall s / t | change s / t | face's pitch s / t | hold from the plan's place s / t |
| +0 | 0.00 / 0.00 | 29.86 / 29.86 |  /  | 8.34 / 8.34 | NaN / NaN |
| +4 | 8.80 / 8.80 | 29.99 / 29.99 | +0.13 / +0.13 | 0.48 / 0.48 | 79.7 / 79.7 |
| +8 | 22.40 / 22.40 | 41.66 / 30.00 | +11.67 / +0.01 | 0.00 / -11.82 | 30.1 / 30.1 |
| +12 | 25.00 / 25.00 | 42.64 / 30.00 | +0.98 / +0.00 | 0.00 / -12.77 | 0.3 / 0.3 |
| +16 | 25.00 / 25.00 | 40.85 / 30.00 | -1.79 / +0.00 | 0.00 / -10.91 | 0.1 / 0.1 |
| +20 | 25.00 / 25.00 | 38.58 / 30.00 | -2.27 / +0.00 | -0.45 / -9.05 | 0.0 / 0.0 |
| +24 | 25.00 / 25.00 | 37.36 / 30.00 | -1.22 / +0.00 | -0.02 / -7.38 | 25.7 / 25.7 |
| +28 | 25.00 / 25.00 | 37.32 / 30.00 | -0.04 / +0.00 | 0.00 / -7.33 | 43.0 / 43.0 |
| +32 | 25.00 / 25.00 | 37.16 / 30.00 | -0.16 / +0.00 | 0.00 / -7.17 | 37.9 / 37.9 |
| +36 | 25.00 / 25.00 | 36.90 / 30.00 | -0.26 / +0.00 | 0.00 / -6.91 | 26.5 / 26.5 |
| +40 | 25.00 / 25.00 | 36.57 / 30.00 | -0.33 / +0.00 | 0.00 / -6.57 | 16.8 / 16.8 |
| +44 | 25.00 / 25.00 | 29.68 / 29.68 | -6.89 / -0.32 | -6.51 / -6.51 | 10.8 / 10.8 |
| +48 | 17.29 / 17.29 | 21.31 / 21.31 | -8.37 / -8.37 | -6.80 / -6.80 | 16.5 / 16.5 |
| +52 | 10.28 / 10.28 | 14.88 / 14.88 | -6.43 / -6.43 | -5.87 / -5.87 | 27.9 / 27.9 |
| +56 | 7.88 / 7.88 | 11.41 / 11.41 | -3.47 / -3.47 | -6.68 / -6.68 | 32.6 / 32.6 |
| +60 | 5.70 / 5.70 | 9.12 / 9.12 | -2.29 / -2.29 | -6.63 / -6.63 | 11.3 / 11.3 |
| +64 | 0.29 / 0.29 | 6.45 / 6.45 | -2.67 / -2.67 | -3.84 / -3.84 | 0.0 / 0.0 |
| +68 | 0.00 / 0.00 | 6.33 / 6.33 | -0.12 / -0.12 | -3.67 / -3.67 | 0.0 / 0.0 |
| +72 | 0.00 / 0.00 | 6.33 / 6.33 | +0.00 / +0.00 | -3.67 / -3.67 | 0.1 / 0.1 |
| +76 | 0.00 / 0.00 | 8.27 / 8.27 | +1.94 / +1.94 | -1.73 / -1.73 | 3.5 / 3.5 |
| +80 | 0.00 / 0.00 | 8.89 / 8.89 | +0.62 / +0.62 | -1.11 / -1.11 | 5.8 / 5.8 |
| +84 | 0.00 / 0.00 | 6.77 / 6.77 | -2.12 / -2.12 | -3.23 / -3.23 | NaN / NaN |
| +88 | 0.00 / 0.00 | 5.93 / 5.93 | -0.84 / -0.84 | -4.07 / -4.07 | NaN / NaN |
changes over 2.0 deg, standing: 9: +11.67 at +8, -2.27 at +20, -6.89 at +44, -8.37 at +48, -6.43 at +52, -3.47 at +56, -2.29 at +60, -2.67 at +64, -2.12 at +84
changes over 2.0 deg, trial 3:  6: -8.37 at +48, -6.43 at +52, -3.47 at +56, -2.29 at +60, -2.67 at +64, -2.12 at +84
S1 (where the trial's fall is under 30.00 the standing fall is the same to 0.01): HELD on every such step

NIGHT 21: the keys' first tick 41012 (standing) / 41012 (trial 3); steps 23 / 23; the lean's most 25.00 / 25.00; the fall's most 35.00 / 30.00; the face's pitch at its lowest -9.49 / -9.49
| age | lean s / t | fall s / t | change s / t | face's pitch s / t | hold from the plan's place s / t |
| +0 | 0.00 / 0.00 | 6.42 / 6.42 |  /  | -3.58 / -3.58 | NaN / NaN |
| +4 | 0.00 / 0.00 | 6.42 / 6.42 | +0.00 / +0.00 | -3.58 / -3.58 | 31.2 / 31.2 |
| +8 | 1.06 / 1.06 | 7.22 / 7.22 | +0.80 / +0.80 | -3.84 / -3.84 | 4.6 / 4.6 |
| +12 | 16.99 / 16.99 | 18.58 / 18.58 | +11.36 / +11.36 | -8.41 / -8.41 | 0.2 / 0.2 |
| +16 | 25.00 / 25.00 | 25.51 / 25.51 | +6.93 / +6.93 | -9.49 / -9.49 | 0.1 / 0.1 |
| +20 | 25.00 / 25.00 | 27.22 / 27.22 | +1.71 / +1.71 | -7.78 / -7.78 | 0.1 / 0.1 |
| +24 | 25.00 / 25.00 | 30.47 / 30.00 | +3.25 / +2.78 | -4.53 / -5.00 | 15.6 / 15.6 |
| +28 | 25.00 / 25.00 | 35.00 / 30.00 | +4.53 / +0.00 | 0.00 / -5.00 | 29.5 / 29.5 |
| +32 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 24.3 / 24.3 |
| +36 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 14.7 / 14.7 |
| +40 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 9.7 / 9.7 |
| +44 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 5.7 / 5.7 |
| +48 | 18.19 / 18.19 | 30.00 / 30.00 | -5.00 / +0.00 | 1.81 / 1.81 | 12.6 / 12.6 |
| +52 | 10.77 / 10.77 | 30.00 / 30.00 | +0.00 / +0.00 | 9.23 / 9.23 | 26.1 / 26.1 |
| +56 | 8.10 / 8.10 | 30.00 / 30.00 | +0.00 / +0.00 | 11.90 / 11.90 | 32.3 / 32.3 |
| +60 | 6.05 / 6.05 | 30.00 / 30.00 | +0.00 / +0.00 | 13.95 / 13.95 | 17.2 / 17.2 |
| +64 | 1.11 / 1.11 | 30.00 / 30.00 | +0.00 / +0.00 | 18.89 / 18.89 | 0.0 / 0.0 |
| +68 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 0.0 / 0.0 |
| +72 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 0.0 / 0.0 |
| +76 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 3.2 / 3.2 |
| +80 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 6.5 / 6.5 |
| +84 | 0.00 / 0.00 | 28.73 / 28.73 | -1.27 / -1.27 | 18.73 / 18.73 | NaN / NaN |
| +88 | 0.00 / 0.00 | 25.15 / 25.15 | -3.58 / -3.58 | 15.15 / 15.15 | NaN / NaN |
changes over 2.0 deg, standing: 6: +11.36 at +12, +6.93 at +16, +3.25 at +24, +4.53 at +28, -5.00 at +48, -3.58 at +88
changes over 2.0 deg, trial 3:  4: +11.36 at +12, +6.93 at +16, +2.78 at +24, -3.58 at +88
S1 (where the trial's fall is under 30.00 the standing fall is the same to 0.01): HELD on every such step

NIGHT 28: the keys' first tick 35644 (standing) / 35644 (trial 3); steps 23 / 23; the lean's most 25.00 / 25.00; the fall's most 35.00 / 30.00; the face's pitch at its lowest -10.65 / -10.65
| age | lean s / t | fall s / t | change s / t | face's pitch s / t | hold from the plan's place s / t |
| +0 | 0.00 / 0.00 | 5.23 / 5.23 |  /  | -4.77 / -4.77 | NaN / NaN |
| +4 | 0.00 / 0.00 | 5.23 / 5.23 | +0.00 / +0.00 | -4.77 / -4.77 | 60.8 / 60.8 |
| +8 | 1.10 / 1.10 | 6.05 / 6.05 | +0.82 / +0.82 | -5.05 / -5.05 | 16.2 / 16.2 |
| +12 | 17.05 / 17.05 | 17.42 / 17.42 | +11.37 / +11.37 | -9.63 / -9.63 | 0.0 / 0.0 |
| +16 | 25.00 / 25.00 | 24.35 / 24.35 | +6.93 / +6.93 | -10.65 / -10.65 | 0.0 / 0.0 |
| +20 | 25.00 / 25.00 | 25.92 / 25.92 | +1.57 / +1.57 | -9.08 / -9.08 | 0.0 / 0.0 |
| +24 | 25.00 / 25.00 | 28.94 / 28.94 | +3.02 / +3.02 | -6.06 / -6.06 | 15.7 / 15.7 |
| +28 | 25.00 / 25.00 | 34.14 / 30.00 | +5.20 / +1.06 | -0.86 / -5.00 | 34.1 / 34.1 |
| +32 | 25.00 / 25.00 | 35.00 / 30.00 | +0.86 / +0.00 | 0.00 / -5.00 | 25.0 / 25.0 |
| +36 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 12.3 / 12.3 |
| +40 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 3.6 / 3.6 |
| +44 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 1.4 / 1.4 |
| +48 | 18.19 / 18.19 | 30.00 / 30.00 | -5.00 / +0.00 | 1.81 / 1.81 | 12.3 / 12.3 |
| +52 | 10.77 / 10.77 | 30.00 / 30.00 | +0.00 / +0.00 | 9.23 / 9.23 | 25.8 / 25.8 |
| +56 | 8.10 / 8.10 | 30.00 / 30.00 | +0.00 / +0.00 | 11.90 / 11.90 | 31.8 / 31.8 |
| +60 | 6.04 / 6.04 | 30.00 / 30.00 | +0.00 / +0.00 | 13.96 / 13.96 | 16.6 / 16.6 |
| +64 | 1.08 / 1.08 | 30.00 / 30.00 | +0.00 / +0.00 | 18.92 / 18.92 | 0.0 / 0.0 |
| +68 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 0.0 / 0.0 |
| +72 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 0.0 / 0.0 |
| +76 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 3.1 / 3.1 |
| +80 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 5.8 / 5.8 |
| +84 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | NaN / NaN |
| +88 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | NaN / NaN |
changes over 2.0 deg, standing: 5: +11.37 at +12, +6.93 at +16, +3.02 at +24, +5.20 at +28, -5.00 at +48
changes over 2.0 deg, trial 3:  3: +11.37 at +12, +6.93 at +16, +3.02 at +24
S1 (where the trial's fall is under 30.00 the standing fall is the same to 0.01): HELD on every such step

NIGHT 29: the keys' first tick 45664 (standing) / 45664 (trial 3); steps 23 / 23; the lean's most 25.00 / 25.00; the fall's most 35.00 / 30.00; the face's pitch at its lowest -10.65 / -10.65
| age | lean s / t | fall s / t | change s / t | face's pitch s / t | hold from the plan's place s / t |
| +0 | 0.00 / 0.00 | 5.23 / 5.23 |  /  | -4.77 / -4.77 | NaN / NaN |
| +4 | 0.00 / 0.00 | 5.23 / 5.23 | +0.00 / +0.00 | -4.77 / -4.77 | 61.1 / 61.1 |
| +8 | 1.30 / 1.30 | 6.17 / 6.17 | +0.94 / +0.94 | -5.12 / -5.12 | 15.9 / 15.9 |
| +12 | 17.27 / 17.27 | 17.58 / 17.58 | +11.41 / +11.41 | -9.69 / -9.69 | 0.0 / 0.0 |
| +16 | 25.00 / 25.00 | 24.35 / 24.35 | +6.77 / +6.77 | -10.65 / -10.65 | 0.0 / 0.0 |
| +20 | 25.00 / 25.00 | 25.92 / 25.92 | +1.57 / +1.57 | -9.08 / -9.08 | 0.0 / 0.0 |
| +24 | 25.00 / 25.00 | 28.94 / 28.94 | +3.02 / +3.02 | -6.06 / -6.06 | 13.7 / 13.7 |
| +28 | 25.00 / 25.00 | 34.14 / 30.00 | +5.20 / +1.06 | -0.86 / -5.00 | 34.7 / 34.7 |
| +32 | 25.00 / 25.00 | 35.00 / 30.00 | +0.86 / +0.00 | 0.00 / -5.00 | 25.0 / 25.0 |
| +36 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 12.3 / 12.3 |
| +40 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 3.6 / 3.6 |
| +44 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 1.4 / 1.4 |
| +48 | 18.19 / 18.19 | 30.00 / 30.00 | -5.00 / +0.00 | 1.81 / 1.81 | 12.3 / 12.3 |
| +52 | 10.77 / 10.77 | 30.00 / 30.00 | +0.00 / +0.00 | 9.23 / 9.23 | 25.6 / 25.6 |
| +56 | 8.10 / 8.10 | 30.00 / 30.00 | +0.00 / +0.00 | 11.90 / 11.90 | 31.5 / 31.5 |
| +60 | 5.96 / 5.96 | 30.00 / 30.00 | +0.00 / +0.00 | 14.04 / 14.04 | 14.6 / 14.6 |
| +64 | 0.88 / 0.88 | 30.00 / 30.00 | +0.00 / +0.00 | 19.12 / 19.12 | 0.0 / 0.0 |
| +68 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 0.0 / 0.0 |
| +72 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 0.0 / 0.0 |
| +76 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 3.0 / 3.0 |
| +80 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 6.3 / 6.3 |
| +84 | 0.00 / 0.00 | 28.71 / 28.71 | -1.29 / -1.29 | 18.71 / 18.71 | NaN / NaN |
| +88 | 0.00 / 0.00 | 25.07 / 25.07 | -3.64 / -3.64 | 15.07 / 15.07 | NaN / NaN |
changes over 2.0 deg, standing: 6: +11.41 at +12, +6.77 at +16, +3.02 at +24, +5.20 at +28, -5.00 at +48, -3.64 at +88
changes over 2.0 deg, trial 3:  4: +11.41 at +12, +6.77 at +16, +3.02 at +24, -3.64 at +88
S1 (where the trial's fall is under 30.00 the standing fall is the same to 0.01): HELD on every such step


## 64. B6758: NIGHTS 12, 7, 3 ON BOTH BUILDS; THE COMMITS BEHIND THE b707 ROW ON THREE TIPS; THE STEPS OVER 2.0 DEG THE THIRD TRIAL KEEPS, WORST FIRST, WITH A PROPOSAL (written 9:38 PM MT, Dec 11)

A proposal for the lead's ruling, not a change. No src line, no page, no draw; nothing offered, joined, laid or mended.

### 64.0 Misses first

1. Forecast T3 FELL on night 12: the most lift reads 20.00 deg at +16 (I wrote "no more than 12.90"), the same on both builds, at a step where the
   fall is 15.00: it is the look's own lift, at the lift's most, not the share's.
2. 64.4's table is RECKONED from prints, not run; the plain sum it rests on is off by up to 0.4 deg a step (the rest column of 64.3).
3. The standing build was never read by this tool on nights 11, 26, 13; so "twelve nights on both builds" cannot be said: nine.

### 64.1 B6758 (1): are 14326588 and f2b398c5 ancestors of three tips (MEASURED 9:31 PM: git ls-remote origin; gh api repos/BrandonChurch93/VR-Poker/compare/<commit>...<tip>; no fetch)

| tip | 143265887db45184ab68309a08434954254c4519 | f2b398c5916ff5d9764697de7266f2c4c2a666c9 |
|---|---|---|
| 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 (agent/whole-game-upper and two more refs) | YES: status ahead, behind_by 0, ahead_by 159 | YES: status ahead, behind_by 0, ahead_by 49 |
| main's top edb18c7ea60db3d4035d7b333b06f73ca11fc998 | NO: diverged, behind_by 3,506, merge base 209e4958 | NO: diverged, behind_by 3,616, merge base 209e4958 |
| e3fcb0cf1f671ac58f877b76461af215d4df9ac7 (twentyone/scratch-w-b6589) | NO: diverged, behind_by 193, ahead_by 1, merge base ab14c7dc | NO: diverged, behind_by 303, ahead_by 1, merge base ab14c7dc |

Six answers, each MEASURED. e3fcb0cf is one commit on ab14c7dc; so the old row of tests/scene.sal.b707-sip-look.test.ts stands on it.

### 64.2 B6758 (2): nights 12, 7, 3 (MEASURED: BUILD=ff957454... TAG=trial3c NIGHTS="12 7 3" bash /dev/shm/b6262/b6647.l.sh, 9:32 to 9:33:48 PM; BUILD=d13ae142... TAG=standing, 9:33:48 to 9:35:01 PM; exit 0 six times; root 1,712 MB before each, low 1,698; python3 /dev/shm/b6758/cmp.py; forecast 32d6fc34 pushed first; prints/b6758/)

| line | read | |
|---|---|---|
| T1 ticks 64,888, 72,516, 101,164; 23 steps; the lean's most 25.00 | the same | HELD |
| T2 the trial's fall at most 30.00 | 30.00, 30.00, 30.00 | HELD |
| T3 the most lift no more than 12.90 | 20.00 (night 12, +16), 5.00, 10.65 | FELL on night 12 |
| T4 no change larger than 11.41 on the way in, 8.59 on the way back | +11.41 (night 3, +12); -3.58 (+88) | HELD |
| T5 the hold at the touch 29.5 to 43.0 mm, at the let-go 31.5 to 33.4 mm | 30.1, 30.9, 35.9; 32.0, 31.6, 32.1 | HELD |
| U1 the same fall to 0.01 where the trial's is under 30.00 | on every such step | HELD |
| U2 standing over 30.00 where the trial is 30.00 with the face's pitch under 0 (5, 9, 5 steps); no more than 42.64 | over on all 19; the most 35.00 three times | HELD |
| U3 at least as many steps over 2.0; none the trial has alone | 6, 3, 6 against 5, 1, 4 | HELD |
| U4 ticks, lean, the hold at the touch and the let-go the same to 0.1 mm | the same | HELD |
| U5 the standing most lift no more than the trial's | 20.00 / 20.00, 0.00 / 5.00, 10.65 / 10.65 | HELD |

Steps over 2.0 deg, standing: night 12: +6.64 at +12, +5.15 at +20, +5.66 at +24, +7.69 at +28, -5.00 at +48, -3.58 at +88; night 7: +5.00 at +12,
-5.00 at +48, -3.58 at +88; night 3: +11.41 at +12, +6.80 at +16, +3.02 at +24, +5.20 at +28, -5.00 at +48, -3.58 at +88. Trial 3: night 12: +6.64
at +12, +5.15 at +20, +5.66 at +24, +4.19 at +28, -3.58 at +88; night 7: -3.58 at +88; night 3: +11.41 at +12, +6.80 at +16, +3.02 at +24, -3.58 at
+88. On the nine nights now read on both builds (14, 27, 16, 21, 28, 29, 12, 7, 3): the standing build has 49 steps over 2.0 (6, 2, 9, 6, 5, 6,
6, 3, 6), the trial 31 (4, 0, 6, 4, 3, 4, 5, 1, 4). Nights 11, 26, 13: the trial 0; the standing build NOT READ by this tool. Row (i) is green on nights 3 and 7 alone; this read turns no row.

### 64.3 B6758 (4): the 31 steps over 2.0 deg the third trial keeps, worst first (MEASURED from the unit prints: python3 /dev/shm/b6758/steps.py)

The fall's change = the change of the trunk under the neck (what the lean brings to the neck) + the change of the face's pitch (the look's, and the
share's where it acts) + a rest under 0.4 deg.

| # | night | step | fall before to after | change | lean before to after | the trunk under the neck, change | the face's pitch before to after, change | rest |
|---|---|---|---|---|---|---|---|---|
| 1 | 3 | +12 | 6.14 to 17.55 | +11.41 | 1.25 to 17.22 | +15.59 | -5.11 to -9.67, -4.56 | +0.38 |
| 2 | 29 | +12 | 6.17 to 17.58 | +11.41 | 1.30 to 17.27 | +15.59 | -5.12 to -9.69, -4.57 | +0.39 |
| 3 | 28 | +12 | 6.05 to 17.42 | +11.37 | 1.10 to 17.05 | +15.57 | -5.05 to -9.63, -4.58 | +0.38 |
| 4 | 21 | +12 | 7.22 to 18.58 | +11.36 | 1.06 to 16.99 | +15.60 | -3.84 to -8.41, -4.57 | +0.33 |
| 5 | 14 | +52 | 28.83 to 20.24 | -8.59 | 17.87 to 10.60 | -7.60 | 0.14 to -0.84, -0.98 | -0.01 |
| 6 | 16 | +48 | 29.68 to 21.31 | -8.37 | 25.00 to 17.29 | -8.08 | -6.51 to -6.80, -0.29 | -0.00 |
| 7 | 21 | +16 | 18.58 to 25.51 | +6.93 | 16.99 to 25.00 | +7.70 | -8.41 to -9.49, -1.08 | +0.31 |
| 8 | 28 | +16 | 17.42 to 24.35 | +6.93 | 17.05 to 25.00 | +7.64 | -9.63 to -10.65, -1.02 | +0.31 |
| 9 | 3 | +16 | 17.55 to 24.35 | +6.80 | 17.22 to 25.00 | +7.48 | -9.67 to -10.65, -0.98 | +0.30 |
| 10 | 29 | +16 | 17.58 to 24.35 | +6.77 | 17.27 to 25.00 | +7.43 | -9.69 to -10.65, -0.96 | +0.30 |
| 11 | 12 | +12 | 7.01 to 13.65 | +6.64 | 1.36 to 17.30 | +15.94 | -4.35 to -13.65, -9.30 | +0.00 |
| 12 | 16 | +52 | 21.31 to 14.88 | -6.43 | 17.29 to 10.28 | -7.34 | -6.80 to -5.87, +0.93 | -0.02 |
| 13 | 12 | +24 | 20.15 to 25.81 | +5.66 | 25.00 to 25.00 | +0.00 | -14.85 to -9.19, +5.66 | +0.00 |
| 14 | 12 | +20 | 15.00 to 20.15 | +5.15 | 25.00 to 25.00 | +0.00 | -20.00 to -14.85, +5.15 | -0.00 |
| 15 | 14 | +56 | 20.24 to 15.27 | -4.97 | 10.60 to 8.02 | -2.84 | -0.84 to -2.96, -2.12 | -0.01 |
| 16 | 14 | +64 | 11.79 to 7.41 | -4.38 | 6.02 to 1.05 | -5.01 | -4.28 to -3.64, +0.64 | -0.01 |
| 17 | 12 | +28 | 25.81 to 30.00 | +4.19 | 25.00 to 25.00 | +0.00 | -9.19 to -5.00, +4.19 | +0.00 |
| 18 | 29 | +88 | 28.71 to 25.07 | -3.64 | 0.00 to 0.00 | +0.00 | 18.71 to 15.07, -3.64 | +0.00 |
| 19 | 21 | +88 | 28.73 to 25.15 | -3.58 | 0.00 to 0.00 | +0.00 | 18.73 to 15.15, -3.58 | -0.00 |
| 20 | 12 | +88 | 28.73 to 25.15 | -3.58 | 0.00 to 0.00 | +0.00 | 18.73 to 15.15, -3.58 | -0.00 |
| 21 | 7 | +88 | 28.73 to 25.15 | -3.58 | 0.00 to 0.00 | +0.00 | 18.73 to 15.15, -3.58 | -0.00 |
| 22 | 3 | +88 | 28.73 to 25.15 | -3.58 | 0.00 to 0.00 | +0.00 | 18.73 to 15.15, -3.58 | -0.00 |
| 23 | 14 | +60 | 15.27 to 11.79 | -3.48 | 8.02 to 6.02 | -2.16 | -2.96 to -4.28, -1.32 | +0.00 |
| 24 | 16 | +56 | 14.88 to 11.41 | -3.47 | 10.28 to 7.88 | -2.66 | -5.87 to -6.68, -0.81 | -0.00 |
| 25 | 29 | +24 | 25.92 to 28.94 | +3.02 | 25.00 to 25.00 | +0.02 | -9.08 to -6.06, +3.02 | -0.02 |
| 26 | 28 | +24 | 25.92 to 28.94 | +3.02 | 25.00 to 25.00 | +0.02 | -9.08 to -6.06, +3.02 | -0.02 |
| 27 | 3 | +24 | 25.92 to 28.94 | +3.02 | 25.00 to 25.00 | +0.02 | -9.08 to -6.06, +3.02 | -0.02 |
| 28 | 21 | +24 | 27.22 to 30.00 | +2.78 | 25.00 to 25.00 | +0.02 | -7.78 to -5.00, +2.78 | -0.02 |
| 29 | 16 | +64 | 9.12 to 6.45 | -2.67 | 5.70 to 0.29 | -5.46 | -6.63 to -3.84, +2.79 | +0.00 |
| 30 | 16 | +60 | 11.41 to 9.12 | -2.29 | 7.88 to 5.70 | -2.33 | -6.68 to -6.63, +0.05 | -0.01 |
| 31 | 16 | +84 | 8.89 to 6.77 | -2.12 | 0.00 to 0.00 | +0.00 | -1.11 to -3.23, -2.12 | -0.00 |

By term, as the prints give it:
- The lean (the trunk under the neck changes by more than 2.0 in the step): 20 steps: 1 to 12, 15, 16, 23, 24, 29, 30. The lean is keys.ts 119 to
  122: need x armWeight; armWeight is smooth(age / KEYS_BLEND_TICKS 10), so 0.352, 0.896, 1 at +4, +8, +12; the need rises with the hold's place
  on the way in and falls with it from +48. The lean's largest step 15.97 deg (night 3, +12), 7.71 back (night 16, +48).
- The face's pitch alone, the lean at rest (the look's own): 11 steps: 13, 14, 17 (night 12, +20 to +28), 25 to 28 (+24 on nights 29, 28, 3, 21),
  31 (night 16, +84) and 18 to 22 (+88 on nights 29, 21, 12, 7, 3: past the part's end, where no plan of the keys stands).
- The share: 0 steps. It makes none; it ends two short at 30.00 (17: +4.19 where the standing build has +7.69; 28: +2.78 for +3.25).
What stands under the lean's 20, by an older print (MEASURED, section 60, the first trial 072b96df, night 14 alone): with the lean held to about
2.0 deg a step the fall still read -5.11, -6.41, -4.72, -3.39, -2.40 at +48 to +64. So on the way back the look's wish itself leaves the keys at
that rate and the face's pitch takes up what the lean does not bring; whether the same holds on the way in on nights 3, 29, 28, 21, 12 is UNKNOWN
by print (the first trial was read on nights 14 and 27 alone), and the look's wish before the faces' cap is not printed.

### 64.4 The least change by file, and its cost (a proposal; nothing built)

A. The fall's change held to 2.0 deg a whole step, laid on the face's pitch where the share is laid (src/scenes/sal/built/man.ts, the isKeysPlan
   block before applyBody, about 10 lines and one kept number: the fall at the last whole step of the part; keys.ts one constant). Inside the
   lift's most 20.00 and the fall's most 30.00. The lean is not slowed or capped (B6681 (1)); the faces' way is not opened.
   RECKONED from the trial's prints (python3 /dev/shm/b6758/reckon.py; a deg off the fall taken as a deg off the face's pitch):

| night | steps over 2.0 now | left over 2.0 with the hold (age: change) | the fall at the touch +28: the look's / with the hold | at the let-go +56: the look's / with the hold | the most lift with the hold | the fall against the look's at +80, where the plan ends |
|---|---|---|---|---|---|---|
| 14 | 4 | 1: +84: -6.41 | 30.00 / 30.00 | 15.27 / 24.83 | 12.90 | +6.41 |
| 27 | 0 | 0: none | 30.00 / 30.00 | 30.00 / 30.00 | 12.77 | +0.00 |
| 11 | 0 | 0: none | 30.00 / 30.00 | 30.00 / 30.00 | 12.90 | +0.00 |
| 16 | 6 | 1: +84: -4.91 | 30.00 / 30.00 | 11.41 / 23.68 | 12.77 | +2.79 |
| 26 | 0 | 0: none | 30.00 / 30.00 | 30.00 / 30.00 | 5.00 | +0.00 |
| 21 | 4 | 2: +16: +5.78, +88: -3.58 | 30.00 / 21.00 | 30.00 / 30.00 | 20.00 | +0.00 |
| 28 | 3 | 1: +16: +6.95 | 30.00 / 21.00 | 30.00 / 30.00 | 20.00 | +0.00 |
| 13 | 0 | 0: none | 30.00 / 30.00 | 30.00 / 30.00 | 5.00 | +0.00 |
| 29 | 4 | 2: +16: +6.83, +88: -3.64 | 30.00 / 21.00 | 30.00 / 30.00 | 20.00 | +0.00 |
| 12 | 5 | 2: +16: +5.99, +88: -3.58 | 30.00 / 21.00 | 30.00 / 30.00 | 20.00 | +0.00 |
| 7 | 1 | 1: +88: -3.58 | 30.00 / 30.00 | 30.00 / 30.00 | 5.00 | +0.00 |
| 3 | 4 | 2: +16: +6.86, +88: -3.58 | 30.00 / 21.00 | 30.00 / 30.00 | 20.00 | +0.00 |
| all | 31 | 12 | | | | |

   So A is RECKONED to bring 31 to 12. Left: +16 on nights 21, 28, 29, 12, 3 (+5.78 to +6.95: the lift's most 20.00 runs out); +84 on nights 14 and
   16 (-6.41, -4.91: what the hold owes when the plan ends is paid in one step); +88 on five nights (past the part).
   Cost at the touch (+28): the hold 0.0 mm by structure (the head is not in the arm's chain; MEASURED for the share: the hold the same to 0.1 mm on
   the nine nights read on both builds); the head's fall 21.00 deg where the look's is 30.00 on nights 21, 28, 29, 12, 3 (9.00 deg short of where he looks now), no cost on
   the seven others. Cost at the let-go (+56): the hold 0.0 mm; the fall 24.83 for 15.27 on night 14 and 23.68 for 11.41 on night 16 (9.56 and 12.27
   deg lower than the look's), no cost on the ten others. Whether that reads as he looks at the keys or not: BY EYE, not drawn, UNKNOWN.
B. To clear the five at +16 as well: either the lift's most over 20.00 (the faces' config headMaxDegrees.up: not mine, not opened) or the lean
   paced as the first trial paced it (keys.ts +24 -4; MEASURED there on nights 14, 27: the hold at the touch 39.0 / 41.2 mm against 41.1 / 42.8, at
   the let-go 33.8 / 33.0 against 33.4 / 32.6; its bars a and c NOT MET). B6681 (1) rules the lean is not slowed; named so the ruling has the
   numbers, not asked for.
C. To clear the two at +84: the hold of A carried past the part's end until it has paid what it owes at 2.0 a step (man.ts, 3 to 4 lines more; the
   kept number outlives the plan): night 14 four steps more (6.41 deg owed, to +96), night 16 two (2.79 owed; its -2.12 at +84 is the look's own, D). Cost at the touch and the let-go: none more than A's.
D. The six steps past or at the part's end made by the face's pitch alone (+88 on five nights, -3.58 or -3.64; +84 on night 16, -2.12): no file of
   mine acts there. They are the pace of the look: the faces' side, not opened; least change UNKNOWN by file.
My default while no ruling stands: none of A to D is built.

### 64.5 NOT DONE, by name

The 105 files on a2d474ec and on d13ae142; b707-sip-look on ff16c96a itself (B6758 (3): not now). A to D: NOT BUILT. The first trial on any night but
14 and 27: NOT READ. No page, no draw, no film.

### 64.6 The print of nights 12, 7, 3 (s = standing d13ae142, t = third trial ff957454)

NIGHT 12: the keys' first tick 64888 (standing) / 64888 (trial 3); steps 23 / 23; the lean's most 25.00 / 25.00; the fall's most 35.00 / 30.00; the face's pitch at its lowest -20.00 / -20.00
| age | lean s / t | fall s / t | change s / t | face's pitch s / t | hold from the plan's place s / t |
| +0 | 0.00 / 0.00 | 6.33 / 6.33 |  /  | -3.67 / -3.67 | NaN / NaN |
| +4 | 0.00 / 0.00 | 6.33 / 6.33 | +0.00 / +0.00 | -3.67 / -3.67 | 17.9 / 17.9 |
| +8 | 1.36 / 1.36 | 7.01 / 7.01 | +0.68 / +0.68 | -4.35 / -4.35 | 8.4 / 8.4 |
| +12 | 17.30 / 17.30 | 13.65 / 13.65 | +6.64 / +6.64 | -13.65 / -13.65 | 0.1 / 0.1 |
| +16 | 25.00 / 25.00 | 15.00 / 15.00 | +1.35 / +1.35 | -20.00 / -20.00 | 0.1 / 0.1 |
| +20 | 25.00 / 25.00 | 20.15 / 20.15 | +5.15 / +5.15 | -14.85 / -14.85 | 0.0 / 0.0 |
| +24 | 25.00 / 25.00 | 25.81 / 25.81 | +5.66 / +5.66 | -9.19 / -9.19 | 13.1 / 13.1 |
| +28 | 25.00 / 25.00 | 33.50 / 30.00 | +7.69 / +4.19 | -1.50 / -5.00 | 30.1 / 30.1 |
| +32 | 25.00 / 25.00 | 35.00 / 30.00 | +1.50 / +0.00 | 0.00 / -5.00 | 25.1 / 25.1 |
| +36 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 15.5 / 15.5 |
| +40 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 7.9 / 7.9 |
| +44 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 3.5 / 3.5 |
| +48 | 18.19 / 18.19 | 30.00 / 30.00 | -5.00 / +0.00 | 1.81 / 1.81 | 12.4 / 12.4 |
| +52 | 10.77 / 10.77 | 30.00 / 30.00 | +0.00 / +0.00 | 9.23 / 9.23 | 26.0 / 26.0 |
| +56 | 8.10 / 8.10 | 30.00 / 30.00 | +0.00 / +0.00 | 11.90 / 11.90 | 32.0 / 32.0 |
| +60 | 5.83 / 5.83 | 30.00 / 30.00 | +0.00 / +0.00 | 14.17 / 14.17 | 12.3 / 12.3 |
| +64 | 0.52 / 0.52 | 30.00 / 30.00 | +0.00 / +0.00 | 19.48 / 19.48 | 0.0 / 0.0 |
| +68 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 0.0 / 0.0 |
| +72 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 0.0 / 0.0 |
| +76 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 3.3 / 3.3 |
| +80 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 5.5 / 5.5 |
| +84 | 0.00 / 0.00 | 28.73 / 28.73 | -1.27 / -1.27 | 18.73 / 18.73 | NaN / NaN |
| +88 | 0.00 / 0.00 | 25.15 / 25.15 | -3.58 / -3.58 | 15.15 / 15.15 | NaN / NaN |
changes over 2.0 deg, standing: 6: +6.64 at +12, +5.15 at +20, +5.66 at +24, +7.69 at +28, -5.00 at +48, -3.58 at +88
changes over 2.0 deg, trial 3:  5: +6.64 at +12, +5.15 at +20, +5.66 at +24, +4.19 at +28, -3.58 at +88
S1 (where the trial's fall is under 30.00 the standing fall is the same to 0.01): HELD on every such step

NIGHT 7: the keys' first tick 72516 (standing) / 72516 (trial 3); steps 23 / 23; the lean's most 25.00 / 25.00; the fall's most 35.00 / 30.00; the face's pitch at its lowest 0.00 / -5.00
| age | lean s / t | fall s / t | change s / t | face's pitch s / t | hold from the plan's place s / t |
| +0 | 0.00 / 0.00 | 30.00 / 30.00 |  /  | 20.00 / 20.00 | NaN / NaN |
| +4 | 5.51 / 5.51 | 30.00 / 30.00 | +0.00 / +0.00 | 14.49 / 14.49 | 39.9 / 39.9 |
| +8 | 19.44 / 19.44 | 30.00 / 30.00 | +0.00 / +0.00 | 0.56 / 0.56 | 21.1 / 21.1 |
| +12 | 25.00 / 25.00 | 35.00 / 30.00 | +5.00 / +0.00 | 0.00 / -5.00 | 0.2 / 0.2 |
| +16 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 0.2 / 0.2 |
| +20 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 0.0 / 0.0 |
| +24 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 19.6 / 19.6 |
| +28 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 30.9 / 30.9 |
| +32 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 26.3 / 26.3 |
| +36 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 16.6 / 16.6 |
| +40 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 8.9 / 8.9 |
| +44 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 4.4 / 4.4 |
| +48 | 18.19 / 18.19 | 30.00 / 30.00 | -5.00 / +0.00 | 1.81 / 1.81 | 12.4 / 12.4 |
| +52 | 10.77 / 10.77 | 30.00 / 30.00 | +0.00 / +0.00 | 9.23 / 9.23 | 25.6 / 25.6 |
| +56 | 8.10 / 8.10 | 30.00 / 30.00 | +0.00 / +0.00 | 11.90 / 11.90 | 31.6 / 31.6 |
| +60 | 6.00 / 6.00 | 30.00 / 30.00 | +0.00 / +0.00 | 14.00 / 14.00 | 15.6 / 15.6 |
| +64 | 0.99 / 0.99 | 30.00 / 30.00 | +0.00 / +0.00 | 19.01 / 19.01 | 0.0 / 0.0 |
| +68 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 0.0 / 0.0 |
| +72 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 0.0 / 0.0 |
| +76 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 3.1 / 3.1 |
| +80 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 5.4 / 5.4 |
| +84 | 0.00 / 0.00 | 28.73 / 28.73 | -1.27 / -1.27 | 18.73 / 18.73 | NaN / NaN |
| +88 | 0.00 / 0.00 | 25.15 / 25.15 | -3.58 / -3.58 | 15.15 / 15.15 | NaN / NaN |
changes over 2.0 deg, standing: 3: +5.00 at +12, -5.00 at +48, -3.58 at +88
changes over 2.0 deg, trial 3:  1: -3.58 at +88
S1 (where the trial's fall is under 30.00 the standing fall is the same to 0.01): HELD on every such step

NIGHT 3: the keys' first tick 101164 (standing) / 101164 (trial 3); steps 23 / 23; the lean's most 25.00 / 25.00; the fall's most 35.00 / 30.00; the face's pitch at its lowest -10.65 / -10.65
| age | lean s / t | fall s / t | change s / t | face's pitch s / t | hold from the plan's place s / t |
| +0 | 0.00 / 0.00 | 5.23 / 5.23 |  /  | -4.77 / -4.77 | NaN / NaN |
| +4 | 0.00 / 0.00 | 5.23 / 5.23 | +0.00 / +0.00 | -4.77 / -4.77 | 61.1 / 61.1 |
| +8 | 1.25 / 1.25 | 6.14 / 6.14 | +0.91 / +0.91 | -5.11 / -5.11 | 16.0 / 16.0 |
| +12 | 17.22 / 17.22 | 17.55 / 17.55 | +11.41 / +11.41 | -9.67 / -9.67 | 0.0 / 0.0 |
| +16 | 25.00 / 25.00 | 24.35 / 24.35 | +6.80 / +6.80 | -10.65 / -10.65 | 0.0 / 0.0 |
| +20 | 25.00 / 25.00 | 25.92 / 25.92 | +1.57 / +1.57 | -9.08 / -9.08 | 0.0 / 0.0 |
| +24 | 25.00 / 25.00 | 28.94 / 28.94 | +3.02 / +3.02 | -6.06 / -6.06 | 14.3 / 14.3 |
| +28 | 25.00 / 25.00 | 34.14 / 30.00 | +5.20 / +1.06 | -0.86 / -5.00 | 35.9 / 35.9 |
| +32 | 25.00 / 25.00 | 35.00 / 30.00 | +0.86 / +0.00 | 0.00 / -5.00 | 24.8 / 24.8 |
| +36 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 12.4 / 12.4 |
| +40 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 2.5 / 2.5 |
| +44 | 25.00 / 25.00 | 35.00 / 30.00 | +0.00 / +0.00 | 0.00 / -5.00 | 1.5 / 1.5 |
| +48 | 18.19 / 18.19 | 30.00 / 30.00 | -5.00 / +0.00 | 1.81 / 1.81 | 12.4 / 12.4 |
| +52 | 10.77 / 10.77 | 30.00 / 30.00 | +0.00 / +0.00 | 9.23 / 9.23 | 26.0 / 26.0 |
| +56 | 8.10 / 8.10 | 30.00 / 30.00 | +0.00 / +0.00 | 11.90 / 11.90 | 32.1 / 32.1 |
| +60 | 5.99 / 5.99 | 30.00 / 30.00 | +0.00 / +0.00 | 14.01 / 14.01 | 15.4 / 15.4 |
| +64 | 0.95 / 0.95 | 30.00 / 30.00 | +0.00 / +0.00 | 19.05 / 19.05 | 0.0 / 0.0 |
| +68 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 0.0 / 0.0 |
| +72 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 0.0 / 0.0 |
| +76 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 3.1 / 3.1 |
| +80 | 0.00 / 0.00 | 30.00 / 30.00 | +0.00 / +0.00 | 20.00 / 20.00 | 5.3 / 5.3 |
| +84 | 0.00 / 0.00 | 28.73 / 28.73 | -1.27 / -1.27 | 18.73 / 18.73 | NaN / NaN |
| +88 | 0.00 / 0.00 | 25.15 / 25.15 | -3.58 / -3.58 | 15.15 / 15.15 | NaN / NaN |
changes over 2.0 deg, standing: 6: +11.41 at +12, +6.80 at +16, +3.02 at +24, +5.20 at +28, -5.00 at +48, -3.58 at +88
changes over 2.0 deg, trial 3:  4: +11.41 at +12, +6.80 at +16, +3.02 at +24, -3.58 at +88
S1 (where the trial's fall is under 30.00 the standing fall is the same to 0.01): HELD on every such step


## 65. B6765: THE FOURTH TRIAL (A: THE FALL'S CHANGE HELD TO 2.0 DEG A WHOLE STEP ON THE FACE'S PITCH) AND C ON TOP OF IT (THE HOLD CARRIED PAST THE PART'S END UNTIL PAID); TWELVE NIGHTS BY UNIT READ; TWO STRIPS (written 10:21 PM MT, Dec 11)

Ruled by the lead (B6765): A and C yes, on scratch, not offered, named for no join; B no; D not mine. No bar, pin, limit or test of record changed;
no file outside src/scenes/sal/built/man.ts and keys.ts. The lead calls nothing MET.

### 65.0 Misses first

1. The strips' cost forecast FELL: the first strip's rows took 272 s and 277 s (I wrote 150 s), root's low 1,705 MB (I wrote 1,670).
   The second strip's rows: 393 s and 389 s (I wrote about 400 s), root's low 1,692 MB (I wrote about 1,700).
2. Forecast A7 FELL in one word: the head bone's step differs from the third trial's by up to 0.60 mm (night 21, +12: 142.50 for 141.90); I wrote
   "the head bone's place the same". The neck takes part of the pitch, and the head bone stands on the neck.
3. Forecast A3 held a wrong aside ("28.94 (night 3)": that is the +24 read; at +28 the third trial reads 30.00 on all five nights).
4. Paper 64.4 C said night 16 needs two steps more; by sum three (said in C's forecast before the build). The reader ends at +88: 2.09 deg is still
   owed on night 14 and 1.75 on night 16 there; where each is paid: NOT READ.
5. A property of A and C, said before the build: one kept number (the whole step last drawn inside the plan and the fall laid at its first draw),
   so a tick drawn alone is not the tick in a run: alone, the fall is the look's own, unheld.
6. tests/scene.sal.* and tests/world.sal.*: NOT RUN on A or on C; tsc alone (exit 0 on each).

### 65.1 The two builds

| build | branch | commit | on | change (MEASURED: git diff --shortstat) | tsc |
|---|---|---|---|---|---|
| A, the fourth trial | agent/sal2-fall-held-trial | 55460d3f70028e48b43822c4565420f9e06a2f6e | ff957454 | man.ts and keys.ts: 2 files changed, 28 insertions(+), 1 deletion(-) | exit 0 |
| C on A | agent/sal2-fall-carried-trial | 33cc73f1a9c0d7918f735df1f2befe63fb8d3c5b | 55460d3f | man.ts alone: 1 file changed, 13 insertions(+), 3 deletions(-) | exit 0 |

A in words: in the keys' block before applyBody, after the share, the fall the face's pitch gives is solved by the share's own sum turned round
(sin fall = H sin(pitch + ph) - off); where it is more than KEYS_HEAD_FALL_STEP_RAD (2.0 deg, keys.ts) from the fall laid at the whole step before, it
is brought to 2.0 from it and the pitch that gives it is laid, never under the lift's most 20.00. The first draw of a whole step keeps its fall.
C in words: where no keys' plan stands on a whole step but a fall was laid at the step before, the same hold runs without the share's 30.00; on
the first such step where the look's own fall is within 2.0 of the fall laid before, nothing is laid and the kept number is let go.

### 65.2 A on twelve nights beside the third trial (MEASURED: BUILD=55460d3f... TAG=trial4 NIGHTS="21 14 16 27 11 26 28 13 29 12 7 3" bash /dev/shm/b6262/b6647.l.sh, 9:46 to 9:49:52 PM, exit 0 twelve times, root 1,711 before, low 1,697; python3 /dev/shm/b6765/cmpA.py trial4 ...; forecast 1162ce3d pushed first)

| night | steps over 2.0: third / trial4 | trial4: which | the fall at +28: third / trial4 | at +56: third / trial4 | at +80: third / trial4 | the most lift: third / trial4 | the fall's most | the lean, trunk, head bone, hold: differ anywhere? |
|---|---|---|---|---|---|---|---|---|
| 14 | 4 / 1 | -6.41 at +84 | 30.00 / 30.00 | 15.27 / 24.83 | 6.42 / 12.83 | 12.90 / 12.90 | 30.00 | +52, +56, +60, +64, +80, +84 |
| 27 | 0 / 0 | none | 30.00 / 30.00 | 30.00 / 30.00 | 30.00 / 30.00 | 12.77 / 12.77 | 30.00 | no |
| 11 | 0 / 0 | none | 30.00 / 30.00 | 30.00 / 30.00 | 30.00 / 30.00 | 12.90 / 12.90 | 30.00 | no |
| 16 | 6 / 1 | -4.91 at +84 | 30.00 / 30.00 | 11.41 / 23.68 | 8.89 / 11.68 | 12.77 / 12.77 | 30.00 | +48, +52, +56, +68, +84 |
| 26 | 0 / 0 | none | 30.00 / 30.00 | 30.00 / 30.00 | 30.00 / 30.00 | 5.00 / 5.00 | 30.00 | no |
| 21 | 4 / 2 | +5.78 at +16, -3.58 at +88 | 30.00 / 21.00 | 30.00 / 30.00 | 30.00 / 30.00 | 9.49 / 20.00 | 30.00 | +12, +28, +32, +48 |
| 28 | 3 / 1 | +6.95 at +16 | 30.00 / 21.00 | 30.00 / 30.00 | 30.00 / 30.00 | 10.65 / 20.00 | 30.00 | +12, +28, +32, +36, +48 |
| 13 | 0 / 0 | none | 30.00 / 30.00 | 30.00 / 30.00 | 30.00 / 30.00 | 5.00 / 5.00 | 30.00 | no |
| 29 | 4 / 2 | +6.83 at +16, -3.64 at +88 | 30.00 / 21.00 | 30.00 / 30.00 | 30.00 / 30.00 | 10.65 / 20.00 | 30.00 | +12, +20, +24, +32, +36, +40 |
| 12 | 5 / 2 | +5.99 at +16, -3.58 at +88 | 30.00 / 21.00 | 30.00 / 30.00 | 30.00 / 30.00 | 20.00 / 20.00 | 30.00 | +12, +16, +20, +24, +36, +40 |
| 7 | 1 / 1 | -3.58 at +88 | 30.00 / 30.00 | 30.00 / 30.00 | 30.00 / 30.00 | 5.00 / 5.00 | 30.00 | no |
| 3 | 4 / 2 | +6.86 at +16, -3.58 at +88 | 30.00 / 21.00 | 30.00 / 30.00 | 30.00 / 30.00 | 10.65 / 20.00 | 30.00 | +12, +28, +40, +48 |
| all | 31 / 12 | | | | | | | |

The last column names the whole steps where any of those four fields differs. By a field-by-field compare of the two prints on all 276 whole steps
(twelve nights, ages 0 to +88; MEASURED 10:21 PM: a python read of the l files, each line split on its bars): the lean, spine_1's turn, the chest's
turn, the trunk under the neck, the hold's step, the hold from the plan's place and the place from the rest shoulder differ on 0 steps; the head's
fall and the face's pitch differ on 69; the head bone's step differs on 36, by 0.60 mm at most. So every step that column names is the head bone's.

Forecast lines A1 to A6 held to the digit; A7 held but for the head bone (65.0, 2); A8's worry (the look's own numbers moving) did not show.
The count's rule: a step of A or C is counted over 2.0 only above 2.005 (the print rounds to 0.01); the third trial's above 2.0. Whether a held step
is 2.000 and a hair in the float: NOT READ. All counts are by the fall column's difference; the reader's own "(step ...)" column is another
measure (night 14, +52: -8.24 for the third where the fall's difference is -8.59; -1.92 for A and C where it is -2.00); what it measures: UNKNOWN tonight.

### 65.3 C on twelve nights (MEASURED: BUILD=33cc73f1... TAG=trial5, the same reader, 10:00:40 to 10:04:36 PM, exit 0 twelve times, root 1,711 before, low 1,697; forecast 26de4fdc pushed first)

| night | steps over 2.0: third / trial5 | trial5: which | the fall at +28: third / trial5 | at +56: third / trial5 | at +80: third / trial5 | the most lift: third / trial5 | the fall's most | the lean, trunk, head bone, hold: differ anywhere? |
|---|---|---|---|---|---|---|---|---|
| 14 | 4 / 0 | none | 30.00 / 30.00 | 15.27 / 24.83 | 6.42 / 12.83 | 12.90 / 12.90 | 30.00 | +52, +56, +60, +64, +80, +88 |
| 27 | 0 / 0 | none | 30.00 / 30.00 | 30.00 / 30.00 | 30.00 / 30.00 | 12.77 / 12.77 | 30.00 | no |
| 11 | 0 / 0 | none | 30.00 / 30.00 | 30.00 / 30.00 | 30.00 / 30.00 | 12.90 / 12.90 | 30.00 | no |
| 16 | 6 / 0 | none | 30.00 / 30.00 | 11.41 / 23.68 | 8.89 / 11.68 | 12.77 / 12.77 | 30.00 | +48, +52, +56, +68 |
| 26 | 0 / 0 | none | 30.00 / 30.00 | 30.00 / 30.00 | 30.00 / 30.00 | 5.00 / 5.00 | 30.00 | no |
| 21 | 4 / 2 | +5.78 at +16, -3.58 at +88 | 30.00 / 21.00 | 30.00 / 30.00 | 30.00 / 30.00 | 9.49 / 20.00 | 30.00 | +12, +28, +32, +48 |
| 28 | 3 / 1 | +6.95 at +16 | 30.00 / 21.00 | 30.00 / 30.00 | 30.00 / 30.00 | 10.65 / 20.00 | 30.00 | +12, +28, +32, +36, +48 |
| 13 | 0 / 0 | none | 30.00 / 30.00 | 30.00 / 30.00 | 30.00 / 30.00 | 5.00 / 5.00 | 30.00 | no |
| 29 | 4 / 2 | +6.83 at +16, -3.64 at +88 | 30.00 / 21.00 | 30.00 / 30.00 | 30.00 / 30.00 | 10.65 / 20.00 | 30.00 | +12, +20, +24, +32, +36, +40 |
| 12 | 5 / 2 | +5.99 at +16, -3.58 at +88 | 30.00 / 21.00 | 30.00 / 30.00 | 30.00 / 30.00 | 20.00 / 20.00 | 30.00 | +12, +16, +20, +24, +36, +40 |
| 7 | 1 / 1 | -3.58 at +88 | 30.00 / 30.00 | 30.00 / 30.00 | 30.00 / 30.00 | 5.00 / 5.00 | 30.00 | no |
| 3 | 4 / 2 | +6.86 at +16, -3.58 at +88 | 30.00 / 21.00 | 30.00 / 30.00 | 30.00 / 30.00 | 10.65 / 20.00 | 30.00 | +12, +28, +40, +48 |
| all | 31 / 10 | | | | | | | |

- Ages 0 to +80: C's print is A's on every night, to 0.01 deg and 0.1 mm.
- Night 14: -2.00 at +84 and at +88; the fall 10.83, 8.83 where the look's own is 6.42, 6.74; 2.09 deg still owed at +88; where it is paid: NOT READ.
- Night 16: -2.00 at +84 and at +88; the fall 9.68, 7.68 where the look's own is 6.77, 5.93; 1.75 deg still owed at +88; where it is paid: NOT READ.
- Left, 10: +16 on nights 21, 28, 29, 12, 3 (the lift's most 20.00 runs out: the faces', B says no); +88 on nights 21, 29, 12, 7, 3 (the look's
  own step past the part with no fall laid before it: D, found, not mended, the lead carries it to the faces' owner).
- Forecast lines C1 to C6 held to the digit; C7's worry did not happen.

### 65.4 The two strips (rough, the seat's eye; each cell a plain cut of the seat's still; over each cell the fall, the pitch and the lean by the unit print, not read in the page)

| strip | night | cells | upper row | lower row | cost a row (MEASURED: the state lines) | root before / low | file under kit/notes/sal2/prints/b6765/ |
|---|---|---|---|---|---|---|---|
| 1 (step 3) | 21, the touch at +28 | +12 to +44, nine | third trial ff957454 | A 55460d3f | 272 s, 277 s | 1,711 / 1,705 | strip.b6765-3.n21.touch.third-above.fourth-below.png |
| 2 (step 4) | 14, the let-go at +56 | +40 to +72, nine | third trial ff957454 | C 33cc73f1 | 393 s, 389 s | 1,709 / 1,692 | strip.b6765-4.n14.letgo.third-above.C-below.png |

In both strips every tick from 13 before the keys' first tick (41012 on night 21, 29472 on night 14) to the last cell was drawn in order (MEASURED: the draw logs' line "back 13"), so the kept number stands.
Strip 1, the fall over each cell: third 18.58, 25.51, 27.22, 30.00 and 30.00 from +24; A 9.22, 15.00, 17.00, 19.00, 21.00, 23.00, 25.00, 27.00, 29.00.
Strip 2, the fall over each cell: third 30.00, 30.00, 28.83, 20.24, 15.27, 11.79, 7.41, 6.42, 6.42; C 30.00, 30.00, 28.83, 26.83, 24.83, 22.83, 20.83, 18.83, 16.83.
Strip 2, the two builds' whole stills by count (MEASURED: PIL ImageChops.difference, 1280 x 960): +40, +44, +48: 0 pixels differ; +52 to +72: 22,050,
25,344, 25,839, 27,390, 26,144, 24,356 pixels differ by more than 8 of 255, all inside x 570 to 918, y 69 to 538 (strip2.b6765.txt).
Strip 2 does not show C's own change: over +40 to +72 C's numbers are A's; C differs from A at +84 and +88 alone. A strip of the part's end: NOT DRAWN.
BY EYE, no more than this. Strip 1: in the lower row his face is turned further up toward the seat in the cells +16 to +36 than in the upper row;
at +44 the two cells are near alike; the paler head shows in both rows from +32. Strip 2: the first three cells are the same in both rows; from +52
the upper row's head comes up toward the seat step by step and stands level from +64; the lower row's head stays tipped further down in every cell
through +72. How either reads is the lead's to say.

### 65.5 B6779: the men's builder's scratch trial d4656fd4 and lines 739 to 757 of src/scenes/sal/puppet/system.ts (no run, no checkout)

- MEASURED (git rev-parse <commit>:src/scenes/sal/puppet/system.ts; sed -n 739,757p | sha256sum): on d13ae142, 072b96df, a2d474ec, ff957454, 55460d3f,
  33cc73f1 and ff16c96a the file is one blob (9c842bd3) and lines 739 to 757 equal his base acab0d54's (1fc27fdef889). None of my trials changes them.
  c2ad106d holds an older file (blob 317c9712) and stays on its branch. His base acab0d54 is not an ancestor of my top.
- By file (his diff read by the GitHub API): with the key false the new clause of line 746 is the only way in for Sal: while his action is "top up",
  something waits in his queue and the tick is before orderedUntil, a new order of the game no longer cuts the top-up nor drops what waits; it goes
  behind. Line 749 changes Sal only when the top-up's ordered time is over with something still waiting. So what follows his top-up can start later.
  Whether Sal ever has a queue during a top-up on any night: UNKNOWN.

### 65.6 NOT DONE, by name, and what stands

- tests/scene.sal.* and tests/world.sal.* on 55460d3f and on 33cc73f1: NOT RUN. Where the carry is paid past +88: NOT READ. A strip of the part's end:
  NOT DRAWN. The first trial on other nights; the standing build on nights 11, 26, 13: NOT READ.
- Root read 1,697 MB at 10:19 PM where it read 1,711 before the first strip, with nothing of mine running; what holds the 14 MB: UNKNOWN, not chased.
- Trials ff957454, 55460d3f, 33cc73f1: on scratch, not offered, named for no join. B1 stays on the NOT MET list in those words. Row E MET by print on
  rough and no more than that. Row (i) green on nights 3 and 7 alone. Found, not mended: the +16 steps (the lift's most), D (the look's own at +88),
  the paler head. The lead calls nothing MET.

### 65.7 B6792 (2), B6795 (1), (3), (4): one counting rule, the head's own turn apart, the part's end by the print (by file, no run, no page; written 10:33 PM MT)

Two lines the lead asked for (B6795 (4)):
- What the reader's own "(step ...)" column measures is UNKNOWN, and it is not my count: every count of mine is by the difference of the fall column.
  (SET RIGHT in section 66.4, Dec 12: read by file since; it is the x part of the head bone's turn into the whole step. It is still not my count.)
- Where the carry is paid past +88 is NOT READ: the reader ends at +88, with 2.09 deg (night 14) and 1.75 deg (night 16) still owed on C.

One rule for the three trials (MEASURED: python3 /dev/shm/b6765/count8.py, prints/b6792/count.b6795.txt): a whole step is counted when the difference of
the two printed falls is over 2.00, an exact decimal sum with no tolerance. The float is in no file: the prints hold two decimals.

| build | counted before (my two rules) | one rule: printed difference over 2.00 | of them inside the reach (+4 to +84) | of them the head's own turn (+88) | steps printing a difference of 1.99, 2.00 or 2.01 (undecided on the float) |
|---|---|---|---|---|---|
| third ff957454 | 31 | 31 | 26 | 5 | 0 (of them printing 2.01: 0, 2.00: 0, 1.99: 0) |
| A 55460d3f | 12 | 12 | 7 | 5 | 57 (of them printing 2.01: 0, 2.00: 57, 1.99: 0) |
| C 33cc73f1 | 10 | 10 | 5 | 5 | 61 (of them printing 2.01: 0, 2.00: 61, 1.99: 0) |

So by the print the counts stand at 31, 12 and 10 under one rule. On the float with no rounding they are UNKNOWN: 57 steps of A and 61 of C print a
difference of exactly 2.00 (the held steps), and the print cannot say on which side of 2.0 each lies; A's count on the float lies between 12 and 69,
C's between 10 and 71. The third trial has no step printing 1.99, 2.00 or 2.01, so its 31 does not move. A read with all digits: NOT DONE (a unit
read, one process; it cannot run beside the checks).

The head's own turn after the reach in a column of its own (B6792 (2); MEASURED: python3 /dev/shm/b6765/table7.py, prints/b6792/table.b6792.txt):

| night | the reach (+4 to +84), steps over 2.0: third / A / C | A: which | C: which | the head's own turn after the reach (+88), over 2.0: third / A / C | that step: third / A / C | all: third / A / C |
|---|---|---|---|---|---|---|
| 14 | 4 / 1 / 0 | -6.41 at +84 | none | 0 / 0 / 0 | +0.32 / +0.32 / -2.00 | 4 / 1 / 0 |
| 27 | 0 / 0 / 0 | none | none | 0 / 0 / 0 | +0.00 / +0.00 / +0.00 | 0 / 0 / 0 |
| 11 | 0 / 0 / 0 | none | none | 0 / 0 / 0 | +0.00 / +0.00 / +0.00 | 0 / 0 / 0 |
| 16 | 6 / 1 / 0 | -4.91 at +84 | none | 0 / 0 / 0 | -0.84 / -0.84 / -2.00 | 6 / 1 / 0 |
| 26 | 0 / 0 / 0 | none | none | 0 / 0 / 0 | +0.00 / +0.00 / +0.00 | 0 / 0 / 0 |
| 21 | 3 / 1 / 1 | +5.78 at +16 | +5.78 at +16 | 1 / 1 / 1 | -3.58 / -3.58 / -3.58 | 4 / 2 / 2 |
| 28 | 3 / 1 / 1 | +6.95 at +16 | +6.95 at +16 | 0 / 0 / 0 | +0.00 / +0.00 / +0.00 | 3 / 1 / 1 |
| 13 | 0 / 0 / 0 | none | none | 0 / 0 / 0 | +0.00 / +0.00 / +0.00 | 0 / 0 / 0 |
| 29 | 3 / 1 / 1 | +6.83 at +16 | +6.83 at +16 | 1 / 1 / 1 | -3.64 / -3.64 / -3.64 | 4 / 2 / 2 |
| 12 | 4 / 1 / 1 | +5.99 at +16 | +5.99 at +16 | 1 / 1 / 1 | -3.58 / -3.58 / -3.58 | 5 / 2 / 2 |
| 7 | 0 / 0 / 0 | none | none | 1 / 1 / 1 | -3.58 / -3.58 / -3.58 | 1 / 1 / 1 |
| 3 | 3 / 1 / 1 | +6.86 at +16 | +6.86 at +16 | 1 / 1 / 1 | -3.58 / -3.58 / -3.58 | 4 / 2 / 2 |
| all | 26 / 7 / 5 | | | 5 / 5 / 5 | | 31 / 12 / 10 |

The reach's count without the head's own turn: third 26, A 7, C 5. A's seven: the five at +16 (the lift's most runs out) and the two at +84 (the
part's end on nights 14 and 16). C's five: the five at +16.

The part's end by the unit print (B6795 (3); fall / the reader's own step column / the face's pitch); +92 is NOT READ, the reader ends at +88:

- night 14, third ff957454: +76: 6.42 / -0.00 / -3.58 | +80: 6.42 / -0.00 / -3.58 | +84: 6.42 / -0.00 / -3.58 | +88: 6.74 / 0.27 / -3.26
- night 14, A 55460d3f: +76: 14.83 / -1.82 / 4.83 | +80: 12.83 / -1.79 / 2.83 | +84: 6.42 / -5.68 / -3.58 | +88: 6.74 / 0.27 / -3.26
- night 14, C 33cc73f1: +76: 14.83 / -1.82 / 4.83 | +80: 12.83 / -1.79 / 2.83 | +84: 10.83 / -1.77 / 0.83 | +88: 8.83 / -1.76 / -1.17
- night 16, third ff957454: +76: 8.27 / 1.94 / -1.73 | +80: 8.89 / 0.62 / -1.11 | +84: 6.77 / -2.12 / -3.23 | +88: 5.93 / -0.84 / -4.07
- night 16, A 55460d3f: +76: 13.68 / -2.00 / 3.68 | +80: 11.68 / -2.00 / 1.68 | +84: 6.77 / -4.91 / -3.23 | +88: 5.93 / -0.84 / -4.07
- night 16, C 33cc73f1: +76: 13.68 / -2.00 / 3.68 | +80: 11.68 / -2.00 / 1.68 | +84: 9.68 / -2.00 / -0.32 | +88: 7.68 / -2.00 / -2.32

Root's 15 MB (B6795; one df, one du, names and MB only, 10:32 PM, nothing deleted): root 25,189 MB, 23,237 used, 1,681 free (a run of mine going).
/tmp/k 2,960; /tmp/x.plumb.idx 3; /tmp/playwright_chromiumdev_profile-9N5MFt 7, -LM8d50 3, -b8Ziyy 7 (dated 4:27 PM, 4:56 PM, 1:16 PM MT; the three
playwright-artifacts folders 0); vr 6,996 of which .git 5,163, node_modules 358, references 309, public 230, kit 42, tests 15, src 11. /dev/shm is
not root (tmpfs, 265 used). Which of these grew by the 15 MB: UNKNOWN; tonight's pushes laid about 5 MB of new objects in .git (RECKONED: two strips
of 2.2 and 2.0 MB and the prints).

## 66. B6792, B6795, B6818: THE SCENE AND WORLD CHECKS ON A (55460d3f) AND ON C (33cc73f1); THE COUNT ON THE FLOAT BY AN ALL-DIGIT READ; THE PART'S END TO +100 (written 1:54 AM MT, Dec 12)

Ruled by the lead: the checks on both trials, one process, bound and forecast pushed first (B6792 (1)); one counting rule on the float (B6795 (1));
the part's end as numbers (B6795 (3)); the all-digit read after the checks (B6818). Nothing is offered. The lead calls nothing MET.

### 66.0 Misses first

1. On the float with no rounding A and C count more steps over 2.0 deg than the third trial, not fewer: 54 and 56 against 31. My 12 and 10 (mails of
   10:06 PM and 12:06 AM, sections 65.2, 65.3) rest on the print's two decimals and on a tolerance of 0.005 I gave A and C alone.
2. Forecast G2 FELL ("over 2.0 by more than 0.000001 deg: A 12, C 10"; read 35 and 33). Forecast G3 FELL in its size ("none by more than 0.000001";
   the most is 0.000012). Forecast G4 FELL on night 14 (the carry is paid at +92, not +96: the look's own rose 2.69 there).
3. The hold is "to 2.0 deg" give or take 0.000025: the fall my code solves and the fall read from the bones part by up to 0.00015 deg (night 21, +16:
   14.99985 where the code lays 15.0). Which term of the sum makes it: NOT READ.
4. The checks started at 10:27:25 PM on the bound I had pushed (1,640 MB), before B6795's 1,650 reached me; a watcher for 1,650 ran from 10:32:10 to
   10:42:19 PM and laid no mark; B6809 took the 1,650 back. Root's low in that time 1,681.
5. Section 65.7 says "what the reader's own step column measures is UNKNOWN". Read by file since (66.4): it is known, and it is still not my count.
6. Cost forecasts: the checks about 6,100 s a trial, read 5,872 s each; their low about 1,668, read 1,678; the all-digit read 600 to 900 s, read 486 s.

### 66.1 The checks (MEASURED: BUILD=<hash> TAG=<A or C> bash /dev/shm/b6262/b6792.t.sh; each file alone: timeout 2400 npx vitest run <file> --reporter=verbose; keysend.ts of 7ed25e2f laid in the working tree alone and put back; forecast 3271cb64 pushed first)

| | A, 55460d3f | C, 33cc73f1 | the third trial ff957454 (section 62.4) |
|---|---|---|---|
| clock | 10:27:25 PM to 12:05:22 AM | 12:05:24 to 1:43:22 AM | 7:37:01 to 9:18:46 PM, serve again 9:19 PM |
| files read | 105 of 105 (86 unit, 19 browser) | 105 of 105 | 105 (serve by its second run) |
| exit 0 / exit not 0 | 97 / 8 | 97 / 8 | 97 / 8 |
| rows passed / failed / expected fail | 473 / 34 / 12 | 473 / 34 / 12 | the same rows and marks, file by file |
| files whose rows or marks differ from the third trial's print | 0 | 0 | |
| the 34 red rows' own lines beside the third's | 33 to the letter, 1 not | 33 to the letter, 1 not | |
| ended from outside / stops | 0 / 0 | 0 / 0 | 1 (serve, exit 143) / 0 |
| seconds summed | 5,872 | 5,872 (the longest file 520 s; A's 525 s) | 6,099 |
| root before / low / after | 1,696 / 1,678 / 1,696 | 1,696 / 1,678 / 1,696 | 1,714 / 1,686 / 1,702 |

The eight red files on both, each with the third trial's count: scene.sal.idle-sipcut (4 failed, 2 passed), scene.sal.keys-part (22 failed, 6 passed),
scene.sal.lip-rim (1 failed, 5 passed), scene.sal.rough-lid-dots-and-crease (2 failed, 1 passed), scene.sal.b2701-iris-lower-arc.browser (2 failed of
2), scene.sal.lid-rim.browser (1 failed of 1), scene.sal.lower-lip-step.browser (1 failed of 1), world.sal.bodymask (1 failed, 3 passed). The one red
line that differs is world.sal.bodymask's: it holds the tree's sha256 of man.ts (bf91d2fd on A, d3562a3e on C, 0f137857 on the third).
Row (i) of keys-part is green on nights 3 and 7 alone, film and rough, on both (it is held for no other night).
Forecast K1 to K5 held on both; no line fell. Each file's count by name: prints/b6792/lists.b6792.A.txt, lists.b6792.C.txt, A.rows.txt, C.rows.txt.
WHAT THE RUNS SAY AND DO NOT SAY: A and C read the 105 files as the third trial does, row for row. No file of the 105 bars the head's fall, the 2.0 deg
a whole step or the carry. How the standing build d13ae142 and a2d474ec read the 105 files stays UNKNOWN (not run).

### 66.2 The count on the float (MEASURED: bash /dev/shm/b6792/f.run.sh, 1:43:39 to 1:51:55 AM, 26 runs, exit 0 on all, 486 s, root 1,696 before, low 1,682; python3 /dev/shm/b6792/float.py; forecast 8fa6f451 pushed first)

The reader zz.b6818.f is zz.b6647.l with rows kept to +100 and one more printed line a whole step holding the fall as the float prints it. Every "S
age" line of ages 0 to +88 is the same to the letter as the print pushed before: 276 of 276 on A, 276 of 276 on C, 46 of 46 on the third (nights 14, 16).

| rule, ages +4 to +88, twelve nights | third ff957454 | A 55460d3f | C 33cc73f1 |
|---|---|---|---|
| by the print: the two printed falls' difference over 2.00 | 31 | 12 | 10 |
| on the float, no rounding: over 2.0 | 31 | 54 | 56 |
| the same without the head's own turn at +88 (5 / 5 / 5) | 26 | 49 | 51 |
| on the float: over 2.000001 | 31 | 35 | 33 |
| on the float: over 2.0001 | 31 | 12 | 10 |
| held steps (printing 2.00): over / not over 2.0 | none | 42 / 15 | 46 / 15 |
| held steps: the most over, the most under | | +0.000012, -0.000025 | +0.000012, -0.000025 |

The third trial's 31 is by the print on ten nights (it has no step printing 1.99 to 2.01) and by the float on nights 14 and 16 (10 of 10).
The hold lays the fall at 2.0 from the whole step before, not under it; the float then falls on either side. Nothing is mended.

### 66.3 The part's end to +100 (the fall; in brackets the step from the whole step before)

- Night 14, the third and A alike from +84: +84 6.42, +88 6.74 (+0.31), +92 9.42 (+2.69), +96 7.95 (-1.47), +100 5.87 (-2.09). A: +80 12.83, +84 6.42 (-6.41).
- Night 14, C: +80 12.83, +84 10.83 (-2.00), +88 8.83 (-2.00), +92 9.42 (+0.59), +96 7.95 (-1.47), +100 5.87 (-2.09). The carry is paid at +92.
- Night 16, the third and A alike from +84: +84 6.77, +88 5.93 (-0.84), +92 6.33 (+0.39), +96 6.33, +100 6.33. A: +80 11.68, +84 6.77 (-4.91).
- Night 16, C: +80 11.68, +84 9.68 (-2.00), +88 7.68 (-2.00), +92 6.33 (-1.35), +96 6.33, +100 6.33. The carry is paid at +92.
- Past +88 the look's own turn goes on (A and C; no plan stands, nothing of mine is laid but C's carry). Steps over 2.0 at +92, +96, +100: nights 21 and
  12: -5.07, -5.28, -4.26; night 29: -5.21, -5.52, -4.50; nights 7 and 3: -5.07 at +92; night 14: +2.69 at +92 (on C +0.59), -2.09 at +100. A 13 such
  steps, C 12; in no count of 66.2. They are the faces' side (D): found, not mended; the lead carries D to the faces' owner.

### 66.4 The reader's own step column, set right (by file, no run: /dev/shm/b6380/t/zz.b6647.l.test.ts, the lines of pitchOf, fall and "S age")

The column "(step ...)" is pitchOf(a.qH, b.qH): the x part of the head bone's turn, in the man's frame, from the tick before the whole step to the
whole step. The fall column is the angle of the head's forward axis under level at the whole step. They part where the head also yaws or rolls. Every
count of mine is by the fall column's difference; the step column is not my count.

### 66.5 NOT DONE, by name, and what stands

- The third trial with all digits on its ten other nights: NOT READ (its count cannot move by the print). A strip of the part's end: NOT DRAWN (ruled:
  numbers, not a strip). The 105 files on d13ae142 and on a2d474ec: NOT RUN.
- A hold a hair under 2.0: on paper only; nothing built, nothing mended.
- A (55460d3f) and C (33cc73f1): on scratch, not offered, named for no join. B1 stays on the NOT MET list in those words. Row E MET by print on rough
  and no more than that. Row (i) green on nights 3 and 7 alone. The lead calls nothing MET.

## 67. B6897: THE HOLD A HAIR UNDER 2.0 DEG, A SCRATCH TRIAL ON C (443fbe65): THE ALL-DIGIT READ, TWELVE NIGHTS

Written 2:18 AM MT, Dec 12. Root free 1695 MB (MEASURED: df -m /). Scratch: not offered, named for no join. The lead calls nothing MET.

### 67.1 The ruling and the build

B6897 (1): the rule is not moved: a step counts when it is over 2.0 deg on the float; by it A and C do not count fewer than the third (STATED, the lead).
B6897 (2): granted as a scratch trial and no more, the hold a hair under 2.0 (at least 0.0015 deg), on A or on C.
Named: C, because C holds A's hold and the carry and ages 0 to +80 are A's to the letter, so one build and one read cover both.
Build 443fbe6521aba2396a09a16674133bd33e0223ef, branch agent/sal2-fall-hair-trial, parent 33cc73f1. src/scenes/sal/built/man.ts alone, 5 lines in and
2 out: the clamp's two sides and the carry's paid line use KEYS_HEAD_FALL_STEP_RAD less 0.0015 deg. keys.ts untouched. MEASURED: npx tsc --noEmit exit 0.
The 105 scene and world files on it: NOT RUN (B6897 (3)). Forecast pushed before the build: be18a457 (WORDS.b6897-hold-a-hair-under-forecast.md).

### 67.2 The read (MEASURED: BUILD=443fbe65 TAG=H NIGHTS="21 14 16 27 11 26 28 13 29 12 7 3" bash b6818.f.sh; python3 floatH.py)

12 runs, each exit 0, 219 s in all (2:13:03 to 2:16:45 AM), root 1,695 MB before, low 1,681, 1,695 after. Prints: kit/notes/sal2/prints/b6897/ (bdf9aa7a).

| build | steps over 2.0 deg on the float, ages +4 to +88, twelve nights | without the +88 steps | held steps | held steps over 2.0 |
|---|---|---|---|---|
| third (ff957454) | 31 | 26 | none (no hold) | none |
| A (55460d3f) | 54 | 49 | 57 | 42 |
| C (33cc73f1) | 56 | 51 | 61 | 46 |
| hair trial (443fbe65) | 10 | 5 | 61 | 0 |

The 10 by name: +16 on nights 21, 28, 29, 12, 3 (+5.781808, +6.951885, +6.828679, +5.987447, +6.860346: the lift's most runs out; C's sizes plus
0.0015) and +88 on nights 21, 29, 12, 7, 3 (-3.581491, -3.636038, -3.581491, -3.581491, -3.581491: the look's own turn; C's to the digit).
Held steps: least 1.998475 (night 29 +12), most 1.998512 (night 29 +24); none between 1.9990 and 2.0; by night 3: 8, 12: 8, 14: 10, 16: 11, 21: 8, 28: 8, 29: 8.
The carry: night 14 -1.9985 at +84 and +88, fall 8.847081 at +88, paid at +92 with +0.576525 (C: 8.832081, +0.591525); night 16 -1.9985 at +84 and +88,
fall 7.696758, paid at +92 with -1.371110 (C: 7.680258, -1.354610). From +92 the fall is C's to all digits.
Past +88: the same 12 steps of the look's own over 2.0 as on C (nights 21, 12: -5.07, -5.28, -4.26; night 29: -5.21, -5.52, -4.50; nights 7, 3: -5.07
at +92; night 14: -2.09 at +100). The faces' side: found, not mended; the lead carries it (B6897 (4)).
Beside C's all-digit print, ages 0 to +100: the lean, spine_1, the chest, the trunk under the neck, the head bone's move, the hold's step, the hold from
the plan's place and the place from the rest shoulder the same on every line of all twelve nights. The fall and the face's pitch part by 0.02 deg at
most as printed (all digits: 0.016500, night 16 +88). Lines not the same as C's: night 21: 5, 14: 10, 16: 9, 28: 6, 29: 7, 12: 5, 3: 6; nights 27, 11,
26, 13, 7: none. The fall at the touch on nights 21, 28, 29, 12, 3: 20.99538 (C 20.99988).

### 67.3 The forecast beside the read, misses first

- H7 fell in one line: forecast the fall at the touch printing 20.99; it prints 21.00 (20.99538 rounds up).
- H1 fell in its size: forecast about 4 lines in and 3 out; 5 in, 2 out.
- Not forecast: the reader's "(step)" column (the head bone's own turn into the whole step) parts from C's by up to 0.02 deg (night 14 +92).
- Stood: H2 (10; 5), H3 (61 held, none over 2.0, all between 1.998475 and 1.998525), H4, H5, H6, H8, H9 (219 s for about 220; low 14 MB under the start),
  H10's fall did not show (no step of the look's own between 1.9985 and 2.0).

### 67.4 What this does and does not say

By the rule on the float the hair trial counts 10 where the third counts 31, and none of the 10 is a step the hold lays. It says nothing of a picture:
no page was drawn (UNKNOWN). Why the code's fall parts from the bones' fall by up to 0.00015 deg: NOT READ. B1 stays on the NOT MET list in those
words. Row E MET by print on rough and no more than that. Row (i) green on nights 3 and 7 alone.
NOT DONE, by name: the 105 files on 443fbe65, on d13ae142, on a2d474ec; the third trial's all digits on its ten other nights.

## 68. B6903: THE 105 SCENE AND WORLD FILES ON THE HAIR TRIAL (443fbe65)

Written 4:09 AM MT, Dec 12. Root free 1695 MB (MEASURED: df -m /). Scratch: not offered, named for no join. The lead calls nothing MET.

### 68.1 The ruling

B6903 (2): granted, the 105 scene and world files on 443fbe65 alone; forecast with its seconds and bound pushed first; one process; the lowest root
said; no start under 1,640 MB, stop at 1,600. (3): on paper until the lead's word: the same files on d13ae142 and on a2d474ec, the third trial's all
digits on its ten other nights. (5): a start that ends by its bound alone may go once more at 1.5 times the bound (not used). Forecast: eeebc09b.

### 68.2 The run (MEASURED: BUILD=443fbe65 TAG=H bash b6792.t.sh, 2:29:13 to 4:08:12 AM; python3 lists.py H)

| build | files read | exit 0 | red | passed | failed | expected fail | files whose row names differ from the third trial's | seconds summed | root's low |
|---|---|---|---|---|---|---|---|---|---|
| A (55460d3f) | 105 | 97 | 8 | 473 | 34 | 12 | 0 | 5,872 | 1,678 |
| C (33cc73f1) | 105 | 97 | 8 | 473 | 34 | 12 | 0 | 5,872 | 1,678 |
| hair trial (443fbe65) | 105 | 97 | 8 | 473 | 34 | 12 | 0 | 5,933 | 1,677 |

The 8 red files, their count lines: scene.sal.idle-sipcut 4 failed, 2 passed (6); scene.sal.keys-part 22 failed, 6 passed (28); scene.sal.lip-rim
1 failed, 5 passed (6); scene.sal.rough-lid-dots-and-crease 2 failed, 1 passed (3); scene.sal.b2701-iris-lower-arc.browser 2 failed (2);
scene.sal.lid-rim.browser 1 failed (1); scene.sal.lower-lip-step.browser 1 failed (1); world.sal.bodymask 1 failed, 3 passed (4).
Files whose exit or count differs from C's: 0. Files ended from outside: 0. No stop. No file neared its 2,400 s bound.
Red rows' own lines: 33 of 34 the same to the letter as the third trial's; world.sal.bodymask's differs (it holds man.ts's sha256, d2fb1df8 here).
Root 1,695 MB at the start, lowest read 1,677, 1,695 at the end. Prints: kit/notes/sal2/prints/b6903/ (e4a65e05).

### 68.3 The forecast beside the run, misses first

- No line fell: J1 (105, 97, the eight), J2 (473, 34, 12), J3 (0 turned, 0 from outside), J4 (33 of 34), J5 (5,933 s for 5,872 give or take 200; low
  18 MB under the start for 14 to 18).
- A slip of mine in J1's words: the three browser reds were written "2 failed, 2 passed", "1 failed, 1 passed", "1 failed, 1 passed"; their count
  lines read 2 failed (2), 1 failed (1), 1 failed (1). The totals stand.

### 68.4 What this does and does not say

The 105 files read on the hair trial as on A, on C and on the third trial. No file of the 105 bars the head's fall, so the run says nothing of B1;
it says nothing of a picture (no page drawn): UNKNOWN. B1 stays on the NOT MET list in those words. Row E MET by print on rough and no more than
that. Row (i) green on nights 3 and 7 alone.
NOT DONE, by name: the 105 files on d13ae142 and on a2d474ec; the third trial's all digits on its ten other nights.

### 68.5 B6943 (2): the three browser reds' count lines on A and on C, by file, no start (written 4:27 AM MT, Dec 12; root free 1695 MB)

MEASURED (git show 86f193b7:kit/notes/sal2/prints/b6792/lists.b6792.A.txt, the same for C, and prints/b6903/lists.b6903.H.txt; grep "browser | exit 1"):

| file | A (55460d3f) | C (33cc73f1) | hair trial (443fbe65) |
|---|---|---|---|
| tests/scene.sal.b2701-iris-lower-arc.browser.test.ts | exit 1, Tests 2 failed (2) | exit 1, Tests 2 failed (2) | exit 1, Tests 2 failed (2) |
| tests/scene.sal.lid-rim.browser.test.ts | exit 1, Tests 1 failed (1) | exit 1, Tests 1 failed (1) | exit 1, Tests 1 failed (1) |
| tests/scene.sal.lower-lip-step.browser.test.ts | exit 1, Tests 1 failed (1) | exit 1, Tests 1 failed (1) | exit 1, Tests 1 failed (1) |

The count lines read on A and on C as on H: no passed row in the three files.
Where the slip is and is not (MEASURED: grep "2 failed, 2 passed\|1 failed, 1 passed" over the paper and kit/notes/sal2 of 86f193b7):
- This paper's summaries of the third trial (section 62's table), of A and of C (section 66) write "2 failed of 2", "1 failed of 1", "1 failed of 1":
  they do not carry the slip; no word of them is changed. The forecast for A and C (WORDS.b6792-checks-on-A-and-C-bound-and-forecast.md) writes the same.
- The slip stands in two places alone: line J1 of WORDS.b6903-checks-on-hair-trial-bound-and-forecast.md (eeebc09b) and my 3:00 AM mail of Dec 12.
  The forecast's lines are left as pushed; a dated note is added at its end.
- My mails on A's end (12:06 AM) and C's end (1:44 AM): their wording is NOT READ here (no copy of them is in a file of mine): UNKNOWN.

## 69. B6943 (3): ONE STRIP OF THE HAIR TRIAL (443fbe65) BESIDE THE THIRD TRIAL (ff957454), NIGHT 14, FROM THE SEAT AND A CLOSER CUT

Written 4:47 AM MT, Dec 12. Root free 1691 MB (MEASURED: df -m /). A picture for the lead to see, called nothing more. Scratch: nothing offered.

### 69.1 What was drawn (MEASURED: bash /dev/shm/b6943/run.sh, 4:29:52 to 4:45:39 AM; python3 strip7.py)

Night 14, rough tier, the seat's eye, the keys' first tick 29472, every tick drawn in order from 13 before it to +92 (106 ticks), draw6.mjs and the
runner b6765.d.sh of strips 1 and 2. Two pages, one at a time, each exit 0: the third trial 473 s, the hair trial 470 s. Root 1,694 MB before,
lowest 1,688, 1,694 after. Forecast before any page: 699c6395. The image, its numbers, the state lines: kit/notes/sal2/prints/b6943/ (f0d58c73).
Nine cells: the whole steps +48, +52, +56, +60, +64, +68 (the third's steps over 2.0 at +52 to +64, with the step before and the step after) and
+84, +88, +92 (the carry and its paying). Rows 1, 2: the seat's cut (x 400..860, y 240..680 of 1280 x 960, at 0.75), the third above the hair trial.
Rows 3, 4: "close" taken as a closer cut of the same stills (x 500..820, y 200..520, pixel for pixel); no second camera was made.

### 69.2 The numbers

| age | the fall and its step, third | the fall and its step, hair trial | whole stills, px whose grey difference is over 8 of 255 |
|---|---|---|---|
| +48 | 28.8321 (-1.1679) | 28.8321 (-1.1679) | 0 |
| +52 | 20.2359 (-8.5961) | 26.8336 (-1.9985) | 22,062 |
| +56 | 15.2741 (-4.9618) | 24.8351 (-1.9985) | 25,357 |
| +60 | 11.7860 (-3.4881) | 22.8366 (-1.9985) | 25,835 |
| +64 | 7.4106 (-4.3754) | 20.8381 (-1.9985) | 27,386 |
| +68 | 6.4236 (-0.9869) | 18.8396 (-1.9985) | 26,158 |
| +84 | 6.4236 (-0.0000) | 10.8456 (-1.9985) | 16,732 |
| +88 | 6.7356 (+0.3120) | 8.8471 (-1.9985) | 11,385 |
| +92 | 9.4236 (+2.6880) | 9.4236 (+0.5765) | 0 |

The third's page of now beside its page of 10:05 PM (section 65), +48 to +68: 0 px in each of the six.
The hair trial beside C's page of 10:12 PM, +48 to +68: 0, 10, 41, 68, 71, 91 px.
BY EYE, of the cut alone: the head is inside the close cut in all 18 close cells.

### 69.3 The forecast beside the run, misses first

- K2 fell in its size: root's low forecast about 1,677 MB (17 under the start); read 1,688 (6 under).
- Stood: K1 (473 and 470 s for about 480), K3 (every count inside its range; +48 and +92 at 0), K4 (0 in each), K5 (under 500 each), K6 (the numbers
  over the cells). K7's falls did not show.

### 69.4 What the strip does and does not say

It lays the two builds' stills side by side at nine whole steps of one night. It says nothing of B1, nothing of a night but 14, nothing between whole
steps. The +92 step of the look's own (+2.69 on the third; +0.58 on the hair trial after the carry) and the steps past it are the faces' side:
found, not mended. B1 stays on the NOT MET list in those words. Row E MET by print on rough and no more than that. Row (i) green on nights 3 and 7 alone.
NOT DONE, by name: the 105 files on d13ae142 and on a2d474ec; the third trial's all digits on its ten other nights. No further page without the lead's word.

## 70. B6953: THE THIRD TRIAL'S ALL DIGITS ON ITS TEN OTHER NIGHTS; A SHORT PAPER FOR THE LEAD'S WORD ON THE HAIR TRIAL (443fbe65) AGAINST THE THIRD (ff957454) (written 4:59 AM MT, Dec 12)

By file, with no start. Every number below is MEASURED from prints already on /dev/shm (the all-digit prints /dev/shm/b6792/f/l.T3.seed<n>.txt and l.H.seed<n>.txt, read by python3 over their "F age" and "S age" lines; the checks' rows /dev/shm/b6681/t/rows.txt, /dev/shm/b6792/A, C, H/rows.txt; git diff --stat and git rev-parse), unless it carries another label. "Step" is the change of the head's fall over one whole step (4 ticks), on the float, counted when over 2.0 deg (B6897: the rule is not moved). No word of the look anywhere here. Nothing offered, laid, joined or mended. The lead calls nothing MET.

### 70.1 (1) The third trial on its ten other nights (run 4:51:11 to 4:54:06 AM, prints at b78d3941, prints/b6953/)

- 10 runs, 173 s, root 1,690 MB before and after, low 1,676 MB. Forecast pushed first (4d692003). No forecast line fell.
- Steps over 2.0 deg, ages +4 to +88: 21 on the ten nights (16 without +88); with nights 14 and 16 from before, 31 on twelve nights (26 without +88).
- The 230 "S" lines print the same as the two-digit prints had them (STATED: my 4:54 AM mail; not read again for this paper). No step within 0.1 deg of 2.0 on the ten (nearest +1.72, night 21, +20).
- SLIP of mine, named: the reader's column headed "the look's own pitch" prints shown.face.head.pitch, the face's pitch as shown (on A, C and the hair trial that is after my hold), not the look's own turn before the hold. The fall's column and every count stand; the heading was wrong.

### 70.2 (2a) What the numbers say of the hair trial against the third

Steps over a size, ages +4 to +88, twelve nights (third | hair):

| over | third | hair |
|---|---|---|
| 1.0 deg | 46 | 82 |
| 2.0 deg | 31 | 10 |
| 5.0 deg | 14 | 5 |
| 8.0 deg | 6 | 0 |

- Sum of the steps' sizes, +4 to +88, twelve nights: third 199.2 deg, hair 189.6 deg. The hair trial does not take the way out of the head; it lays nearly the same way in more, smaller steps (82 steps over 1.0 deg against 46).
- Over 2.0 by night (third | hair): 21: 4|2; 14: 4|0; 16: 6|0; 28: 3|1; 29: 4|2; 12: 5|2; 7: 1|1; 3: 4|2; 27, 11, 26, 13: 0|0.
- Third's largest: +11.41, +11.40, +11.37, +11.36 at +12 (nights 29, 3, 28, 21); -8.60 at +52 (night 14). Hair's largest: +6.95, +6.86, +6.83, +5.99, +5.78, all at +16 (nights 28, 3, 29, 12, 21).
- Of the third's 31: 22 are gone on the hair trial, 9 stay (four at +16: nights 21, 28, 29, 3; five at +88: nights 21, 29, 12, 7, 3). One is new on the hair trial: night 12 at +16, +5.99 where the third has +1.35 (the third took its large step there at +12, +6.63).
- What the hold costs, in whole steps: on nights 21, 28, 29, 12, 3 the third's fall is at 30.00 by +28 (the touch); the hair trial's is 21.00 at +28 and reaches 30.00 at +48, twenty ticks after the touch and eight before the let-go (+56). Widest apart 11.00 deg at +24, night 21 (hair 19.00, third 30.00). On the way home, night 14: the hair trial's fall is over the third's from +52 to +88 (26.83 against 20.24 at +52; 13.43 apart at +64; 8.85 against 6.74 at +88), night 16 from +48 to +88 (13.24 apart at +64). Nights 27, 11, 26, 13, 7 read the same on both at all 26 ages.
- The strip (section 69, night 14): the stills part by 0 px at +48 and +92, by 22,062 to 27,386 px at +52 to +68, 16,732 at +84, 11,385 at +88. That is the same span the numbers name. What it is to the eye is the lead's to say.
- UNKNOWN: any night between whole steps (the prints are on whole steps only); the film tier on the hair trial (not read, not drawn); any picture of the way in (+12 to +44), where the two part most on five nights: no still of it exists.

### 70.3 (2b) Which steps are whose

On the hair trial, 10 steps over 2.0 remain to +88 and 12 past it. None of the 61 held steps is over 2.0 (1.998475 to 1.998512).

| steps | where | size | side |
|---|---|---|---|
| the held steps, 61 | +12 to +88, seven nights (21, 28, 29, 12, 3: eight each, +12 to +44; 14: ten, +52 to +88; 16: eleven, +48 to +88) | 1.9985 | mine: the hold in man.ts lays them |
| of those, the carry past the plan | nights 14 and 16, +84 and +88 (four of the 61) | -1.9985 each | mine: C's carry, in man.ts |
| the +16 steps, 5 | nights 28, 3, 29, 12, 21 | +6.95 to +5.78 | between: my hold asks the lift, the face's pitch stands at -20.00 (the lift's most) and the lean goes on. By B6765 B the lean is not slowed and the lift's most is the faces' and stays: found, not mended |
| the +88 steps, 5 | nights 21, 12, 7, 3 (-3.58), 29 (-3.64) | the same on third and hair | the faces': the look's own turn, plan none; my hold adds nothing there (on those five nights the third and the hair trial read the same at every age from +48 on) |
| past +88, 12 | +92 to +100, nights 21, 29, 12 (three each), 7, 3 (one each), 14 (one, at +100: -2.09) | -5.52 to -2.09, the same on third and hair | the faces' (B6897 (4): from the lead to the faces' owner as found) |

The +92 step by name:
- Night 14, third: +2.6880 (fall 6.74 to 9.42). The plan is none there; it is the look's own turn: the faces' side. It is the one step past +88 that the third has and the hair trial has not (third 13 past +88, hair 12).
- Night 14, hair: +0.5765 (fall 8.85 to 9.42). That is the carry's last paying: my side, and under 2.0. From +92 on the two builds read the same (9.42, 7.95, 5.87).
- Night 16, hair: -1.3711 at +92 (7.70 to 6.33), the carry's last paying: mine, under 2.0. Third +0.3932.
- Nights 21, 12, 7, 3: -5.0740 at +92; night 29: -5.2135. The same on both builds, the look's own, with no hold standing: the faces' side, found, not mended.
- So the hair trial lays no step over 2.0 at +92, and takes away none of the faces' five there. It moves night 14's from the faces' +2.69 to my +0.58 only because my carry is still paying down to the same fall.

### 70.4 (2c) What an offer of the hair trial would have to hold

1. B1 by name: "B1. On the action's first tick on nights 11, 14, 16, 27 the hold's step is 30 mm or less". The hair trial does not touch it. The age-0 line prints the hold's step 6.8 mm (night 11), 32.3 (14), 9.0 (16), 32.8 (27) on the hair trial and the same four on the third. By its letter B1 is NOT MET on nights 14 and 27 on the hair trial as on every build under it. An offer would carry B1 on the NOT MET list in those words; it is not reworded and not closed by me.
2. The chain. The hair trial is not one commit to lay: it sits on 6a6963ec, then d13ae142 (man.ts 14 in, 1 out), a2d474ec (keys.ts, man.ts; 17 in, 1 out), ff957454 the third (man.ts 8 in, 3 out), 55460d3f A (keys.ts, man.ts; 28 in, 1 out), 33cc73f1 C (man.ts 13 in, 3 out), 443fbe65 (man.ts 5 in, 2 out). Over 6a6963ec: man.ts 71 in, 2 out; keys.ts 7 in. None of the six is offered. Both files are my two; no other builder's file is in it.
3. keysend.ts of 7ed25e2f is the table owner's. Every count of mine was run with it laid in the working tree alone and put back. An offer's counts hold only with it under them; that is the lead's and the table owner's to say, not mine.
4. The reds it carries: of 105 scene and world files 97 exit 0 and 8 red; 473 passed, 34 failed, 12 expected fail; 0 rows turned beside the third; 33 of the 34 red lines to the letter (section 68). The 34th is bodymask's, whose film Lab record holds man.ts's sha256 (d2fb1df8): any change of man.ts turns it, and the record is re-made by its owner's tool, not by me without the lead's word.
5. No row bars the head's fall. The 2.0 deg rule is counted by my reader on scratch, not by a test of record. An offer would need a row first, seen failing (on the third: 31; on d13ae142 UNKNOWN by the all-digit read, not run), then the mend. No such row is written.
6. What it leaves, said beside it: 10 steps over 2.0 to +88 (five at +16, five at +88) and 12 past +88; the fall at 30.00 twenty ticks after the touch on five nights; row (i) green on nights 3 and 7 alone; row E MET by print on rough and no more than that; the found-not-mended list as it stands.
7. UNKNOWN that an offer would have to say or read first: the film tier; nights other than the twelve; ages between whole steps; why the code's fall parts from the bones' fall by up to 0.00015 deg (NOT READ; the hair's width, 0.0015 deg, is ten times that); the look, of which I say nothing.

### 70.5 (2d) What the 105 files on d13ae142 and on a2d474ec would take

| run | files | exit 0 | first start to last end | sum of the files' seconds | longest file | root before | root's low |
|---|---|---|---|---|---|---|---|
| third (7:37 PM) | 105 | 96, and serve at a second go | 6,103 s | 4,779 s | 551 s | 1,714 | 1,686 |
| A (10:27 PM) | 105 | 97 | 5,875 s | 4,606 s | 525 s | 1,696 | 1,678 |
| C (12:05 AM) | 105 | 97 | 5,876 s | 4,616 s | 520 s | 1,696 | 1,678 |
| hair (2:29 AM) | 105 | 97 | 5,936 s | 4,640 s | 544 s | 1,695 | 1,677 |

- RECKONED from those four: each of the two would take 5,880 to 6,100 s; the two, one after the other, one process, 11,760 to 12,200 s (3 h 16 min to 3 h 23 min). Bound 2,400 s a file, as before; no limit lengthened.
- Root: at rest 1,690 MB now. The last three runs dipped 18 MB under their start, so RECKONED low 1,672 MB (1,668 to 1,676), over the 1,640 start floor and the 1,600 stop. Root at rest has gone 1,714, 1,696, 1,696, 1,695, 1,690 over the night; which folder grew it is UNKNOWN.
- /dev/shm: 3,669 MB free; each run's logs took 2 MB. Nothing new on root but the commits.
- The earlier papers wrote these runs as 5,872, 5,872, 5,933 and 6,144 s by the runner's own stamps; the rows files read 5,875, 5,876, 5,936 and 6,103 s (the third's serve file ran again after, 48 s, ended 9:19:43 PM). Both are written here; the reckoning uses the rows files.
- What the two runs would tell: how many of the 34 red rows and the 12 expected-fail rows are already there under the third, on the standing trial and the one above it. They read no step and no look.
- They stay on paper (B6953 (3)). A page from a nearer eye stays on paper.

### 70.6 What is not done, by name

- The 105 files on d13ae142 and on a2d474ec: NOT RUN.
- The all-digit read on d13ae142 and on a2d474ec: NOT RUN, not asked.
- Any picture of the way in, any page from a nearer eye, the film tier: NOT DRAWN.
- B1 stays on the NOT MET list in those words.

## 71. B6960 (2): ONE STRIP OF THE WAY IN, NIGHT 21, +12 TO +44, THE THIRD TRIAL (ff957454) ABOVE THE HAIR TRIAL (443fbe65), FROM THE SEAT AND A CLOSER CUT (written 5:24 AM MT, Dec 12)

Forecast, bound and root pushed first (e589cb2c, 5:13 AM). A picture for the lead to see, called nothing more. Nothing offered, named or laid; no row of record written. B6960 (1): the 105 files on d13ae142 and a2d474ec are not granted and stay on paper.

- MEASURED (state log, /tmp/k/b6013/state, lines in prints/b6960/state.b6960.txt): two pages, one at a time, rough, night 21, first tick 41012, every tick drawn from 13 before to +44. Third 5:13:42 to 5:18:12 AM, exit 0, 270 s; hair 5:18:13 to 5:22:44 AM, exit 0, 271 s. Root 1,690 MB before, low 1,684 on each, 1,690 after. Tree back on ff16c96a, status 0.
- The strip: prints/b6960/strip.b6960.n21.way-in.third-above.hair-below.seat-and-close.png, 3153 x 1506, four rows of nine cells, the form of the night-14 strip (seat's cut x 400..860, y 240..680 at 0.75; close cut x 500..820, y 200..520 of the same stills, pixel for pixel). No box was moved: BY EYE of the cut alone, the head is whole in both cuts at all nine ages on both builds; the cigar's end stands at the close cut's right edge at +16.
- MEASURED (python3 strip8.py, PIL ImageChops.difference of whole stills 1280 x 960, pixels whose grey difference is over 8 of 255), the hair trial beside the third:

| age | px over 8 | fall, third | fall, hair | apart |
|---|---|---|---|---|
| +12 | 24,138 | 18.58 | 9.22 | 9.37 |
| +16 | 30,753 | 25.51 | 15.00 | 10.51 |
| +20 | 30,632 | 27.22 | 17.00 | 10.23 |
| +24 | 31,193 | 30.00 | 19.00 | 11.00 |
| +28 | 30,422 | 30.00 | 21.00 | 9.00 |
| +32 | 30,039 | 30.00 | 22.99 | 7.01 |
| +36 | 28,330 | 30.00 | 24.99 | 5.01 |
| +40 | 22,794 | 30.00 | 26.99 | 3.01 |
| +44 | 12,874 | 30.00 | 28.99 | 1.01 |

  The falls are by the unit print of each build (all-digit read), not read in the page. The lean is 16.99 at +12 and 25.00 from +16, the same on both.
- MISSES against the forecast: L3 at +36 (28,330; I wrote 14,000 to 28,000) and at +40 (22,794; I wrote 9,000 to 22,000). The other seven cells, the seconds (L1) and root (L2) fell inside.
- What the strip does not show: the film tier; the nights beyond 21 (28, 29, 12 and 3 part on the same ages by the numbers, with no picture); the ages between whole steps; ages before +12 and after +44 on night 21; anything of B1. Of the look I say nothing.
- NOT DONE, by name: the 105 files on d13ae142 and on a2d474ec; a page from a nearer eye; the film tier.

## 72. B6971 (2): ONE SHEET BY LOT FOR THE BLIND READERS, FROM THE STILLS ALREADY DRAWN ON NIGHTS 21 AND 14 (written 5:50 AM MT, Dec 12)

By python from stills already drawn (the two pages of night 14, section 69; the two pages of night 21, section 71). No start, no page. Root 1686 MB before. The key is in no commit and in no paper; it goes to the lead alone by mail. Nothing offered, named, laid or joined; no row of record written.

- The sheet: prints/b6971/sheet.b6971.png, 1976 x 4040, four rows. MEASURED (python3 over the PNG): chunks IHDR, IDAT, IEND alone, no text chunk; no name, hash, number or letter is drawn into it. The only figures in it are the scene's own (the dartboard's numerals at each cell's upper left).
- A cell is the close cut of a still (x 500..820, y 200..520 of 1280 x 960, pixel for pixel), the cut of the two strips. A side is one build's nine whole steps in three lines of three, read as a page: left to right, top to bottom, the earliest at the top left. A row is two sides, left and right, with a grey bar between; a grey line parts the rows.
- Rows 1 and 2: one night each (their order by lot), the third trial's strip and the hair trial's strip side by side, the sides by lot row by row. Rows 3 and 4 (their order by lot): one row with the same strip twice (its night and build by lot); one earlier row (1 or 2 by lot) again with its sides changed. Night 21's ages are +12 to +44; night 14's are +48 to +68 and +84 to +92.
- The lot: python's secrets (the machine's own dice), seven draws, none drawn again; which build the tool calls A and which B is a draw of its own, kept outside the commit. Tools beside the sheet: sheet.make.py (holds no key), sheet.rows.py (cuts the sheet into its rows, the same pixels).
- MEASURED on my own viewer (the read tool): the whole sheet shows at 750 x 1533, a cell at about 123 px; one row cut alone (1976 x 968) shows at 1532 x 751, a cell at about 250 px. How the readers' viewer scales is UNKNOWN. DEFAULT I took: nine cells in three lines of three, not one line of nine, since two lines of nine side by side would be 5,800 px wide and show a cell at about 87 px.
- What the sheet cannot say: the film tier; nights beyond 21 and 14; ages between whole steps; the way in on night 14 or the way home on night 21. On night 14 the first and the last cell of the two builds are the same pixels (0 px apart, section 69).
- SAID PLAINLY: the two labelled strips lie on this same branch (prints/b6943, prints/b6960). A reader who opens them can undo the lot. The row with the same strip twice can be found by any reader who lays its halves over each other.

## 73. B6975 (3): PX THAT DIFFER BETWEEN THE THIRD TRIAL AND THE HAIR TRIAL, CELL BY CELL, ON THE SHEET'S 18 CELLS (written 6:04 AM MT, Dec 12)

By python over the 36 stills already drawn; no start, no page. Forecast pushed first (f326ba08, 6:03 AM). One process, 2 s; root 1,681 MB before and after. The print: prints/b6975/cells.b6975.txt (tool cells.py beside it). It is laid beside the readers' words when they come; it calls nothing MET and says nothing of a look. B6975 (1), (2): the sheet and its row cuts go from the lead to the clerk; nothing goes from me; the key is in no commit, paper or mail but the lead's.

THE THRESHOLD NAMED: a pixel differs when its grey difference (PIL ImageChops.difference, RGB turned to L) is over 8 of 255. The cell: x 500..820, y 200..520 of the still (102,400 px), the sheet's cut. MEASURED (python3 cells.py):

| night | age | px over 8 in the cell | of the cell | box in the cell (x0, y0, x1, y1 of the still) | edges touched | px over 8 in the whole still | cell's share |
|---|---|---|---|---|---|---|---|
| 21 | +12 | 23,336 | 22.8% | 587, 250, 819, 510 | right | 24,138 | 0.967 |
| 21 | +16 | 29,261 | 28.6% | 603, 267, 819, 519 | right, bottom | 30,753 | 0.951 |
| 21 | +20 | 28,914 | 28.2% | 602, 268, 819, 519 | right, bottom | 30,632 | 0.944 |
| 21 | +24 | 29,295 | 28.6% | 599, 269, 819, 519 | right, bottom | 31,193 | 0.939 |
| 21 | +28 | 28,128 | 27.5% | 593, 270, 819, 519 | right, bottom | 30,422 | 0.925 |
| 21 | +32 | 27,522 | 26.9% | 586, 272, 819, 519 | right, bottom | 30,039 | 0.916 |
| 21 | +36 | 25,588 | 25.0% | 580, 273, 819, 519 | right, bottom | 28,330 | 0.903 |
| 21 | +40 | 20,977 | 20.5% | 576, 275, 819, 519 | right, bottom | 22,794 | 0.920 |
| 21 | +44 | 12,085 | 11.8% | 571, 277, 819, 519 | right, bottom | 12,874 | 0.939 |
| 14 | +48 | 0 | 0.0% | none | none | 0 | - |
| 14 | +52 | 21,800 | 21.3% | 572, 246, 819, 519 | right, bottom | 22,062 | 0.988 |
| 14 | +56 | 25,263 | 24.7% | 572, 241, 819, 518 | right | 25,357 | 0.996 |
| 14 | +60 | 25,814 | 25.2% | 571, 238, 819, 512 | right | 25,835 | 0.999 |
| 14 | +64 | 27,344 | 26.7% | 571, 236, 817, 511 | none | 27,386 | 0.998 |
| 14 | +68 | 26,107 | 25.5% | 571, 236, 816, 512 | none | 26,158 | 0.998 |
| 14 | +84 | 16,728 | 16.3% | 575, 236, 816, 455 | none | 16,732 | 1.000 |
| 14 | +88 | 11,384 | 11.1% | 576, 237, 809, 514 | none | 11,385 | 1.000 |
| 14 | +92 | 0 | 0.0% | none | none | 0 | - |

- MISS against the forecast: M5 fell on night 14 at +88 (3,524 px over 32 of 255 is 0.310 of the 11,384 over 8; I wrote a third to two thirds). On the other 15 cells that are not 0 the share is 0.354 to 0.550. M1 to M4 held; neither of M6's two named risks fell.
- What the sheet's cut leaves out: on night 21, 789 to 2,742 px over 8 of each still lie outside the cell (3.3% to 9.7%), to the right of x 819 (the whole still's box runs to x 849 to 899), below y 519 (to y 510 to 591) and above y 200 at +12 (to y 159). On night 14, 1 to 262 px (0.0% to 1.2%). What those px are (the cigar, a shadow, the collar) is UNKNOWN: not read.
- The largest cell is 29,295 px (28.6% of the cell), night 21 at +24, the age where the falls are widest apart (11.00 deg). The smallest that is not 0: 11,384 px, night 14 at +88 (2.11 deg apart).
- What the count cannot say: the film tier; other nights; between whole steps; the one way of each night that was not drawn. Px that differ are not px that an eye marks.

## 74. B6983 (1), (2): ONE STRIP A NIGHT OF THE WHOLE STILL'S DIFFERENCE BOX, THE PX OVER 8 MARKED; WHAT THE PX OUTSIDE THE SHEET'S CELL ARE, BY NAME (written 6:24 AM MT, Dec 12)

By python over the 36 stills already drawn; no start, no page. Forecast pushed first (5ef4c2bd, 6:22 AM). One process, 13 s; root 1,681 MB before the read. Nothing offered, named, laid or joined. B6983 (3): the sheet went from the lead to the clerk at 6:02 AM and to two readers at 6:06 AM (STATED by the lead); nothing went from me.

- The strips (prints/b6983/): strip.b6983.n21.difference-box.third.hair.marks.png (3225 x 1473; cut x 559..912, y 147..604) and strip.b6983.n14.difference-box.third.hair.marks.png (2694 x 1308; cut x 559..853, y 144..546). Nine cells across, pixel for pixel. Row 1 the third trial, row 2 the hair trial, row 3 the px over 8 of 255 in red on the third's still in dim grey, the sheet's cell (x 500..820, y 200..520) as a yellow line.
- MEASURED (python3 boxes.py; prints/b6983/outside.b6983.txt), px over 8 outside the cell, by part:

| night | age | outside the cell | right of x 819 | its box | below y 519 | its box |
|---|---|---|---|---|---|---|
| 21 | +12 | 802 | 802 | 820, 159, 883, 375 | 0 | none |
| 21 | +16 | 1,492 | 1,196 | 820, 210, 899, 464 | 296 | 658, 520, 708, 536 |
| 21 | +20 | 1,718 | 1,417 | 820, 238, 899, 433 | 301 | 658, 520, 707, 535 |
| 21 | +24 | 1,898 | 1,549 | 820, 259, 896, 439 | 349 | 658, 520, 715, 535 |
| 21 | +28 | 2,294 | 1,615 | 820, 252, 896, 434 | 679 | 657, 520, 753, 569 |
| 21 | +32 | 2,517 | 1,578 | 820, 234, 888, 424 | 939 | 645, 520, 747, 573 |
| 21 | +36 | 2,742 | 1,265 | 820, 230, 880, 411 | 1,477 | 635, 520, 779, 584 |
| 21 | +40 | 1,817 | 888 | 820, 239, 871, 402 | 929 | 628, 520, 773, 587 |
| 21 | +44 | 789 | 357 | 820, 332, 849, 392 | 432 | 622, 520, 763, 591 |
| 14 | +52 | 262 | 180 | 820, 254, 835, 311 | 82 | 600, 520, 754, 525 |
| 14 | +56 | 94 | 90 | 820, 260, 835, 302 | 4 | 627, 521, 655, 533 |
| 14 | +60 | 21 | 20 | 820, 159, 838, 290 | 1 | 630, 524 |
| 14 | +64 | 42 | 42 | 830, 156, 838, 212 | 0 | none |
| 14 | +68 | 51 | 51 | 830, 172, 838, 209 | 0 | none |
| 14 | +84 | 4 | 4 | 840, 176, 840, 179 | 0 | none |
| 14 | +88 | 1 | 0 | none | 1 | 642, 524 |

  Night 14 at +48 and +92: 0. On no cell does a px lie above the cell (y under 200, x 500..819) or left of it (x under 500).
- (2) What the px outside the cell are, BY EYE of the strips alone (a name, not a word of the look):
  1. Right of x 819, both nights: the cigar's smoke. Two thin curved lines rise from the cigar's end over the curtain, one where each build's cigar stands.
  2. Right of x 819, night 21 at +16 to +28: also the cigar's own end, where it passes the cell's right edge.
  3. The specks high on the right (to y 159 on night 21 at +12, to y 156 on night 14): the upper ends of the same smoke lines.
  4. Below y 519, night 21 at +16 to +24: the underside of the chin and the throat between the collar's points.
  5. Below y 519, night 21 from +28: the same, and a shade on the collar's right point and the lapel that runs down to the glass's rim and the fingertips. I take it for the head's and the cigar's shadow; that is not read in the code: UNKNOWN.
  6. Night 14: the smoke lines on the right; below, a few px at the collar under the chin (82 at +52, 4, 1, 1 after).
- SLIP of mine, named: section 73 and my 6:04 AM mail wrote of px "above y 200 at +12 (to y 159)" as outside the cell upward. By part they lie right of x 819 (x 820..883); none lies above the cell.
- MISSES against the forecast: N2 fell at +28 and +32 on night 21 (right of x 819 is still the larger part there: 1,615 against 679, 1,578 against 939; below is the larger only from +36). N3 fell in two of its three names: on the right it is the cigar's smoke, not what the head throws on the curtain; above the cell there is nothing. N1 held to the px.
- What the strips cannot say: the film tier; other nights; between whole steps; the one way of each night that was not drawn. Whether the smoke's place follows the head by rule or by chance of the tick is not read.

## 75. B6993 (3): BY FILE, WHAT TAKES THE COLLAR'S WINGS UNDER THE VEST ON THE HAIR TRIAL, WHAT BARES THE NECK ON ITS WAY IN, AND WHETHER THE THIRD'S STEPS CAN BE EVENED WITHOUT IT (written 6:42 AM MT, Dec 12)

Ruled by the lead (B6993): 443fbe65 is closed for the collar, NOT MET, not offered, on scratch untouched; ff957454 stays the trial in hand on scratch, not offered; B1 stays on the NOT MET list in those words. The readers' words and the lead's own look are STATED by the lead (SEEN, not MET). By file, no start. Root 1,675 MB.

(a) The wings under the vest. MEASURED (git diff ff957454 443fbe65 -- src/scenes/sal/built/): man.ts 41 in, 3 out and keys.ts 2 in (by --numstat; this line first went up at 23366793 as "43 in", a slip of mine, mended here); of the lines added or taken out, 0 name the collar, a yield or a morph. No line of 443fbe65, of A or of C touches the collar. The collar's own rule is src/scenes/sal/built/man.ts lines 2757 to 2781 at 443fbe65 (2719 on at ff957454; written at 03ac5763, B1815, Dec 7): the body's collarYield shape ("collar wings and tie top yield under his jaw") gets a weight that is the smooth step of the lesser of (the head's pitch down from the chest / 4.5 deg) and ((the head's pitch down to the room - 12) / 12 deg). The hold (man.ts line 2388 at 443fbe65) lays the face's pitch at +5.76, +6.60, +6.77, +9.79, +8.84 on night 14 at +52 to +68, where the third has -0.84, -2.96, -4.28, -3.64, -3.58, with the fall at 26.83 to 18.84 (third 20.24 to 6.42). RECKONED by the rule's own lines, the face's pitch standing in for the head's pitch from the chest (that pitch itself is NOT READ and the weight is printed nowhere): hair 1.00, 1.00, 0.97, 0.83, 0.60 at +52 to +68, 0 at +48, +84, +88, +92; third 0 at all nine. That is five cells of nine, as the readers count. So: the head's lower pitch alone, through the collar's own rule.

  The same form without any hold, BY EYE of a cut alone (x 560..800, y 380..620 of stills already drawn, /dev/shm/b6647/o1, an earlier scratch build 072b96df, night 14; which build by the state log's start line and the stills' file time, 6:58:15 PM): at ages -4 and 0, before the keys' plan stands (face's pitch +8.27, fall 30.00, lean 0.00 on every build), the wings are short, the vest stands between them and thin lines lie alone on the vest; at +4 (pitch +0.28) the wings are longer. RECKONED the same way over the twelve nights, +4 to +100: the weight is over 0.5 on 131 whole steps of the third trial and on 140 of the hair trial; the 9 more are nights 14 (+52 to +68) and 16 (+52 to +64). On the third itself it is over 0.5 on ten nights, on night 21 from +52 to +92 (face's pitch +9.23 to +20.00 at a fall of 30.00 to 20.08): the way home of night 21, which no strip or sheet shows.

(b) The block of neck and the dark gap. On the first band the side with the higher head is the hair trial (fall 9.22, 15.00, 17.00, 19.00, 21.00 at +12 to +28 against 18.58, 25.51, 27.22, 30.00, 30.00). The same line 2388 lays the face's pitch at -17.77, -20.00, -18.00, -16.00, -14.00 in those five cells (third -8.41, -9.49, -7.78, -5.00, -5.00) over a trunk leant 16.99 to 25.00 deg: the head tipped back 9 to 11 deg more, to the lift's most at +16. From the sixth cell it is -12.01 and less. Over the twelve nights the face's pitch is at -14 or under on 25 whole steps of the hair trial (five nights, +12 to +28) and on 2 of the third (night 12, +16 and +20). Which mesh the block is and why the gap at the wing is dark: NOT READ; the head's and the body's meshes are not my files.

(c) Whether the third's steps can be evened without it. By file, not within the 2.0 deg rule, in one change or in more, inside my two files. The arithmetic: on the way in the fall goes 7.22 to 30.00 (22.8 deg) between +8 and the touch at +28 while the lean takes its way in two whole steps (15.9 and 8.0 deg); on the way home 28.83 to 6.42 (22.4 deg) between +48 and +68 while the lean comes off in five (7.3, 2.6, 2.0, 5.0, 1.1 deg). At 2.0 deg a whole step either way takes twelve whole steps, so the head must lag the trunk: higher on the way in (the bared neck), lower on the way home (the collar's yield). Spread evenly over the five whole steps the lean itself takes it is 4.5 deg a step: five steps over 2.0 a night where the third has four, and the head still 3.5 to 4.6 deg under the third's on the way home (RECKONED). What is left lies outside my two files: the lean's own steps (not slowed, B6681), the look's own start, the lift's most (the faces', B6765 B), the collar's rule and shape (B1815's). Whether one of those evens it is UNKNOWN by file.

THE ONE START the lines point to, named, not made: the all-digit unit read with one column more, the collarYield weight read from the body's mesh and the head's pitch from the chest, on the third and on the hair trial, twelve nights. It turns (a)'s reckoning into a measure and says on how many whole steps the trial in hand itself yields the collar. A scratch reader under /dev/shm; no file of record, no build.
- Forecast: 24 runs, 12 to 30 s each, 380 to 460 s in all, one process; bound 300 s a run (the reader's own); root 1,675 MB before, lowest about 1,661 (14 under, as on every such read), 1,675 after; over the 1,640 floor.
- Forecast of the numbers: night 14, hair, the weight over 0.5 at +52 to +68 and under 0.05 at +48, +84, +88, +92; third under 0.05 at all nine. Night 21, both builds the same: under 0.05 at +12 to +44, over 0.5 from +52 to +92. Twelve nights, +4 to +100, over 0.5: third 120 to 140 whole steps, hair 8 to 10 more, all on nights 14 and 16.
- Where it could fall: the head's pitch from the chest is not the face's pitch (the neck's own pose adds), so the counts may shift by whole steps on every night; the unit harness may carry the shape on more than one mesh.
- A page of the third's way home on night 21 stays on paper.

## 76. B7004: THE COLLAR'S WEIGHT BY UNIT READ ON THE THIRD AND THE HAIR TRIAL, TWELVE NIGHTS; WHOSE THE FOUR THINGS ARE; WHERE THE THIRD YIELDS THE COLLAR (written 7:05 AM MT, Dec 12; root 1674 MB)

Granted by the lead (B7004 (1)). Forecast pushed first (16a9eee9, kit/notes/sal2/WORDS.b7004-collar-weight-read.md). The reader: zz.b6818.f with one column more, laid in tests/ for a run and taken out; no file of record, no build, no page. Prints: kit/notes/sal2/prints/b7004/.

### 76.1 The run (MEASURED: bash /dev/shm/b7004/all.sh; the state log's 24 lines)
24 runs, each EXIT 0, 84 lines each, 11 to 37 s, 439 s in all, one process at a time, 6:55:38 to 7:03:06 AM. Root 1,674 MB before, lowest 1,660, 1,674 after. Tree back on ff16c96a, status 0.

### 76.2 Forecast against result
| forecast | result | |
|---|---|---|
| 24 runs, 12 to 30 s each | 11 to 37 s | MISS at both ends |
| 380 to 460 s in all | 439 s | hit |
| root lowest about 1,660, 1,674 after | 1,660; 1,674 | hit |
| night 14, hair, over 0.5 at +52 to +68 | 0.22, 0.54, 0.61, 0.83, 0.60 | MISS at +52 |
| night 14, hair, under 0.05 at +48, +84, +88, +92 | 0.00, 0.00, 0.00, 0.01 | hit |
| night 14, third, under 0.05 at all nine | 0.00 on eight, 0.01 at +92 | hit |
| night 21, both alike, under 0.05 at +12 to +44 | 0.00 on all nine, both | hit |
| night 21, both alike, over 0.5 at +52 to +92 | 0.93, 1.00 on nine, 0.75; both the same | hit |
| twelve nights, third 120 to 140 whole steps over 0.5 | 129 | hit |
| hair 8 to 10 more | 5 more (134) | MISS |
| all the more on nights 14 and 16 | night 14 +56 to +68, night 16 +64 | hit |
| the pitch from the chest is not the face's pitch | the face's pitch is 0.54 to 5.60 deg over it | as named: it is why +52 fell |
| the shape may sit on more than one mesh | one mesh on every run | did not fall |

### 76.3 What the read measures
- The mesh's weight and the rule's two parts reckoned again by the rule's own lines differ by 0.0 on every whole step of the 24 runs: the reader reads what the rule laid.
- The hair trial on night 14, +48 to +92: 0.00, 0.22, 0.54, 0.61, 0.83, 0.60, 0.36, 0.01, 0.00, 0.00, 0.00, 0.01 (the head's pitch from the chest -4.2, +1.4, +2.4, +2.6, +5.3, +4.3, +2.3, +0.3, then under 0). The third: 0.00 throughout (pitch from the chest -4.2 to -8.4). Four cells of nine over 0.5, six over 0.2. Section 75's reckoned 1.00, 1.00, 0.97, 0.83, 0.60 was too high at +52 to +60: the neck's own pose takes 4.4 deg of the face's pitch there.
- Not reckoned in section 75 and found: on nights 26, 13 and 7 the weight is 1.000 at age -1, before the keys' part begins, on both builds (the head's pitch from the chest +14.5, to the room 30.0). On nights 14, 16, 27, 11 it is 0.57 to 0.60 at age -1 and 0.66 to 0.68 at age 0. On nights 21, 28, 29, 12, 3 it is 0.000 there.
- The jaw's part leads the pitch's part on 34 whole steps of the 624, all on nights 14 and 16, the weight 0.31 at its most (night 16, +16, both builds). jawOpen's most 0.173.
- Every tick from +0 to +100, weight over 0.5: third 523 of 1,212, hair 543.

### 76.4 B7004 (2): whose the four things are, by file
- The lean's steps: the value is src/scenes/sal/built/keys.ts line 122 at ff957454 ("leanRad: need * armWeight"), laid on spine_1 by serve.ts applyLean (line 1261; 2b803ae4, Dec 8, B3765 and B3795), called at man.ts 2089. keys.ts is on no main (MEASURED: git ls-tree origin/main, 0 lines); it is my scratch (a484f8f5 on). The folder src/scenes/<unit>/ is the build team's by kit/05-ARCHITECTURE.md line 29, one agent a unit folder (line 55); the kit names no agent. By ruling: not slowed (B6681), serve.ts untouched.
- The look's start: src/faces/live.ts (headDelaySeconds and headSeconds, lines 34 and 35; B2177 at line 472). src/faces/ is the quality team's by kit/05-ARCHITECTURE.md line 28; the lead's B6673 calls it the faces' side. Which line of man.ts hands the look its mark at the keys: NOT READ.
- The lift's most: config/showcase.json line 882, faces.live.headMaxDegrees (up 20, down 28, yaw 60), read at src/faces/live.ts lines 40 and 617 to 651. kit/05-ARCHITECTURE.md line 23 names no owner for config/showcase.json ("every number, id, name and path the kit sets"); the reader of it is the quality team's folder; the lead's B6765 B calls it the faces'. keys.ts line 54 holds my scratch copy of the number.
- The collar's rule: src/scenes/sal/built/man.ts 2719 on at ff957454 (2757 to 2781 at 443fbe65); the shape in public/assets/men/sal-body.rough.glb and .film.glb, made by scripts/add-sal-collar-yield.mts; all of commit 03ac5763 (B1815, Dec 7). man.ts lies in the build team's folder (kit/05 line 29); the kit's list names no owner for public/assets/ or scripts/. The commit names no agent; which builder wrote B1815 is UNKNOWN by file. Its tests of record: tests/scene.sal.collar-yield-edges.test.ts (B1911) and tests/scene.sal.pitch30-clearance.test.ts.

### 76.5 B7004 (3): the third trial, nights and ages with the collar's weight over 0.5, the worst first (MEASURED, whole steps +4 to +100; every tick in brackets)
- Nights 26 and 13: 15 whole steps each, +4, +8 and +52 to +100, 1.00 on 14 of them (61 ticks each, from +0); night 7: 14, +4 and +52 to +100 (57 ticks). On these three it stands at 1.000 before the part begins, goes to 0.00 at +12 (night 7 at +8) and comes back at +52.
- Nights 28, 27, 11, 3: 13 whole steps each, +52 to +100, 0.93 at +52 then 1.00 (49, 53, 53, 49 ticks); nights 29, 21, 12: 11 each, +52 to +92 (44 ticks each).
- Nights 14 and 16: none from +4 on (most 0.01 and 0.31); over 0.5 on ticks +0 to +3 alone (0.68 and 0.66 at age 0).

### 76.6 What this does not say
How a yielded collar reads to the eye on the third trial at any of these ages: UNKNOWN; no still of the third at these ages is drawn but night 14's +48 to +92 (weight 0.00 there). The film tier: not read. Whether main yields the collar at these ages: not read (keys.ts is on no main; at age -1 the keys' plan is null on both trials). Nothing offered, laid, joined or mended. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

## 77. B7015: THE COLLAR'S WEIGHT ON THE TREE AT REST, NIGHTS 26, 13, 7; ONE STRIP OF THE THIRD ON NIGHT 26 ABOVE THE TREE AT REST (written 7:33 AM MT, Dec 12; root 1674 MB)

Granted by the lead (B7015 (1) and (2)). Forecasts pushed first: 244319aa (1), ebc14fae (2). Prints: kit/notes/sal2/prints/b7015/.

### 77.1 (1) The read on the tree at rest (MEASURED: bash /dev/shm/b7015/r.sh; reader zz.b7015.r, nothing mocked, nothing laid but the reader, taken out after)
Three runs, each EXIT 0, 11, 16, 20 s, 47 s in all, 7:12:12 to 7:13:00 AM. Root 1,674 before, lowest 1,660, 1,674 after. Every line of the forecast hit; no miss.
- "take the keys" since 26124, 52752, 72516: the trials' ticks.
- Age -1: the collar's weight 1.000 on nights 26, 13, 7.
- Whole steps +4 to +100 over 0.5: 25 of 25 on each night; 1.00 on every one but night 7's +92, +96, +100 (0.75, 0.93, 0.95). Every tick +0 to +100 over 0.5: 101 of 101 on each night.
- The trunk's pitch from before the part: 0.00 deg on every whole step (the standing build does not lean at the keys). The head's pitch from the chest 14.5, to the room 30.0 (night 7 from +92: 4.9 to 7.1 and 20.1 to 22.3).
So: the standing build ff16c96a yields the collar at weight 1.000 before the keys' part and through all of it on these three nights. The yield at those ages does not come with a trial. The third takes it off on 10, 10 and 11 of the 25 whole steps (+12 or +8 to +48), where the trunk leans and the head's pitch from the chest goes under 0.

### 77.2 (2) The strip (MEASURED: bash /dev/shm/b7015/run.sh, then CLOSE=480,340,800,660 python3 /dev/shm/b7015/strip9.py)
kit/notes/sal2/prints/b7015/strip.b7015.n26.third-above.rest-below.seat-and-close.png, 2,100 x 1,506, 2,504,083 bytes (first written "1,508" at 6fb6428f, a slip of mine, set right here). Night 26, rough, the seat's eye, ages -1, +4, +12, +52, +76, +100. Rows 1 and 2: the seat's cut (x 400..860, y 240..680 at 0.75), the third ff957454 above the tree at rest ff16c96a. Rows 3 and 4: the close cut at the collar (x 480..800, y 340..660, pixel for pixel), the third above the rest. The close cut was set after the stills were in, from a small view of the twelve (removed after), as the forecast said.
- Pages: the third 514 s, the rest 517 s, each EXIT 0, one at a time, 7:14:25 to 7:31:40 AM (forecast 470 to 580 s a page: hit). Root 1,674 before, lowest 1,668, 1,674 after (hit).
- The collar's weight read on the page, the third: 1.0000, 1.0000, 0.0000, 0.9303, 1.0000, 1.0000; the rest: 1.0000 on all six. Each the same as the unit read's to four places (forecast: hit). The page's action "take the keys" since 26124 on both (hit); at +76 and +100 the page's action is "idle" since 26196 on both (the action lasts 72 ticks; not forecast).
- Pixels over 8 of 255, the third against the rest, in the close cut: 5,629; 11,190; 58,441; 50,908; 7,957; 2,210 at -1, +4, +12, +52, +76, +100 (whole still 18,019; 27,180; 74,922; 61,105; 13,963; 7,611). Forecast under 2,000 at -1 and at +4: MISS at both. Over 10,000 at +12 and over 5,000 at +52: hit.
- Why -1 and +4 differ, by file: the third is not the tree at rest with the keys' part added. MEASURED (git merge-base, rev-list --count): both stand on 47016648; the third is 55 commits over it, the tree at rest 2; 23 files of src and public differ. Which of them moves the man before the part: NOT READ.
- Forecast "about 1 MB" for the strip's size: MISS, it is 2.5 MB.

### 77.3 What the strip does not show
The film tier; any night but 26; ages between the six; a nearer eye. How any cell reads: no word of mine. Nothing offered, laid, joined or mended. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

### 77.4 B7015 (4): whose the collar's rule is
STATED by the lead: by the name of a picture the lead delivered then, the collar's yield of 03ac5763 was drawn as Sal's scene's own trial; that line is mine now, and the rule and its shape in the two body files are mine to try on scratch after (2), on the lead's word. My paper (76.4) says only that the commit names no agent and the kit names no owner for public/assets/ or scripts/; it does not say otherwise. Nothing is tried without the lead's word.

## 78. B7027: WHICH OF THE 23 FILES CAN MOVE THE MAN BEFORE THE KEYS' PART; THE ONE START AGAINST ONE BASE; THE FIRST TRIAL OF THE COLLAR; WHAT OF MINE ON ROOT COULD GO (written 8:08 AM MT, Dec 12; root 1671 MB). All on paper; no start.

### 78.1 (1) The 23 files that differ between the tree at rest ff16c96a and the third ff957454 (MEASURED: git diff --numstat ff16c96a ff957454 -- src public; each read by git diff -U0)
Can move the man, his clothes or his own things at -1 and +4:
- src/scenes/sal/built/man.ts (118 in, 146 out): the tree at rest alone holds the second build of the two guards and the wrist's kept side (3216b9ca, ff16c96a; B5708, B5720, B5748): both forearms and hands in and after a sip cut out of an idle. The third alone holds the cigar's extra lift's weight (mouthExtraWeight, B5539/B5569) and the keys' part.
- src/scenes/sal/built/wrist.ts (8 in, 36 out): the guard's kept side, the tree at rest alone: the forearms' swing.
- src/faces/names.ts, head.ts, face.ts, live.ts, types.ts (84 in, 11 out): the third alone lifts Sal's cigar 10.5 deg more at the mouth hold outside a laugh (B5539 (4)): the cigar at every such age.
- src/scenes/sal/built/keys.ts (253 in) with handsteps.ts (9 in): nothing at -1 (plan null to age 0); at +4 the plan stands with an arm weight of 0.352 and a lean of 0.00 on night 26 (unit print): his right arm and hand.
- src/scenes/men/reach.ts (152 in, 4 out): the men's reach, the follow's fourth form and the wrist's least height over the table: a hand on a reach. Whether it lays anything 484 ticks into an idle: UNKNOWN by file.
Cannot move the man, by file:
- src/faces/rest.ts: Vince's mouth between lines alone. public/assets/men/vince-head.film.glb, public/assets/ui/portrait-vince.png, portraits.json, src/scenes/vince/built/head.json: Vince's. src/scenes/men/holds.measured.json, lips.measured.json: a tool's records, the changed lines Vince's.
- src/scenes/sal/built/places.json (cigarTip) and headsteps.json (cigarRootOwn): records of the cigar's places, written by tools. Whether the smoke takes its first place from one of them at the draw: NOT READ.
- src/scenes/table/cards.ts, handsteps.ts, index.ts, keysend.ts: the table's things (a card's way on the tick he lays it down; where the staked keys stand; the keys' end). Not the man; they lie in the close cut's foot.

Whether the 5,629 and 11,190 px are explained. Said first (d82041d0), then read by python from the stills already drawn (MEASURED: python3 /dev/shm/b7027/p/where.py; prints/b7027/where.b7027.txt and .png):
- Age -1, 5,629 px by squares of 80 px: the cut's foot 3,650 (477; 1,804; 1,229; 140); the square of the cigar 1,198 and 81 over it; the top right square 690 and 10 under it. BY EYE of the marks alone: the foot's marks lie on the paper money on the table; the 1,279 on the cigar; the 700 on the smoke's lines. No mark lies on either hand, on the collar, the tie or the vest; the 210 px in the collar's box (x 590..700, y 440..560, not moved) are the cigar's end.
- Age +4, 11,190 px: the four squares of his right hand and forearm 5,371 (1,231; 531; 3,030; 579); the foot 3,832; the cigar 1,216 and 64; the smoke 690, 10 and 7. In the collar's box 267.
- So by kind: explained. The cigar by the faces' five files; his right arm at +4 by the keys' part; the money by a table file (which of the four: NOT READ); the smoke: NOT READ by file. Forecast "under 300 in the collar's box at -1, under 600 at +4": hit. Forecast "on the two hands and forearms" at -1: MISS, 0 px on either hand; the guards of man.ts and wrist.ts move nothing at age -1 of night 26.

### 78.2 (2) The one start that sets the keys' part alone against one base. Named, not granted.
- The base: 0743e0b4, the joined tip the keys' files were laid on. Reason, MEASURED (git merge-base --is-ancestor; git diff --numstat 0743e0b4 ff957454; rev-list --count): it lies under the third, 7 commits under; the whole difference is the keys' six files of src (sal/built/keys.ts 253 in, man.ts 76 in 1 out, handsteps.ts 9 in; table/keysend.ts 118 in, index.ts 14 in 1 out, handsteps.ts 3 in 1 out) and two test files. The third less 0743e0b4 is the keys' part and nothing else. No build is made, and the third's six stills are drawn already.
- The start: one rough page of 0743e0b4 on night 26, the seat's eye, every tick from 13 before 26124 to +100, the six ages kept, the collar's weight read on the page (draw7.mjs); the tree checked out there for the page and put back; nothing laid. Then the same strip and prints by python against the third's stills.
- Seconds 480 to 560; bound 900 s. Root: lowest about 6 MB under the start, the same after, less the strip once pushed (about 2.5 MB).
- Forecast, the collar's weight on the page: 1.0000 on all six (no lean on that base).
- Forecast, px over 8 in the close cut, the third against 0743e0b4: age -1: 3,400 to 3,900, all at the cut's foot (the staked keys' place is the keys' part's own, table/index.ts, and I forecast it is what moves the money), 0 on the man, the cigar and the smoke; +4: 8,500 to 9,800, of them 5,000 to 5,800 in the four squares of his right arm; +12: over 50,000; +52: over 45,000; +76: 5,000 to 8,000; +100: under 600 off the foot.
- Where it could fall: if the money is moved by cards.ts and not by the keys' part, age -1 reads under 300; the smoke may part between two pages for a cause I have not read.

### 78.3 (3) The first trial of the collar's rule or shape. On paper; no trial is made.
1. One read decides which, and is the trial's first step: at the standing look (pitch 30 to the room), with the collar's weight held at 0, 0.25, 0.5, 0.75 and 1: the clearances the row of record measures (jaw and chin to the wings and the tie, tests/scene.sal.pitch30-clearance, 0 mm or more) and how far the wings' points stand under the vest's front, mm. Unit, scratch, about 60 s.
2. If one weight holds the clearances at 0 mm or more and keeps the wings over the vest: the first trial is the rule alone, one number (the weight's most) at the rule's last line in src/scenes/sal/built/man.ts, on a scratch branch over ff957454. No body file touched.
3. If none does: the first trial is the shape. In a scratch copy of scripts/add-sal-collar-yield.mts the vest's neckline points beside each wing are carried with the wing's plate (the same fold, the same 26 deg), so the wing stays over the vest as it turns; the two body files baked anew as scratch copies; the rule untouched.
4. What either changes: every age where he looks down at the table, not the keys alone (the standing build holds the weight at 1.000 on 101 of 101 ticks on nights 26, 13, 7). Its strip must show an idle.
5. What it costs: the rule: a commit of a few lines, tsc, the scene.sal.* and world.sal.* files, one strip of two pages (about 1,030 s). The shape adds the bake (a node script, no page; seconds UNKNOWN) and 11.1 MB on root for each bake committed (the two files are 4,391,100 and 6,702,452 bytes): two bakes at most over the 1,640 floor from 1,671, unless 78.4's space goes. Which measured files the tools must write anew after a bake: UNKNOWN by file.
6. Where it could fall: the two rows of record on the collar (clearance 0 mm or more; edges 1.5x or less) may turn red on either trial; then I mail at once and change nothing more. references/approved is not opened for writing; the rig and the hands in the body files are not touched.

### 78.4 (4) What of my own on root could go, by path and size (MEASURED: du -sm; nothing deleted)
- /tmp/k, 2,960 MB in all: my scratch of Dec 7 to Dec 11 (stills, clips, bakes, sheets of earlier rulings). By folder, MB: slab 659; thirteen 590; collar 332; gap 246; vest 136; keys 129; print 101; b5760 89; seat 87; six 56; c3 47; b5748 47; square 41; twelve 40; sheet3 40; b5810 36; cap36 34; hole 24; b2280 23; b5942 20; poses 18; strip 15; hand 15; ref 13 (2,838 in these 24); about 120 in the smaller ones.
- To stay, by name: /tmp/k/commit.sh (the commit's tool) and /tmp/k/b6013/ (the state log, 4 MB). The tools of this night's runs name no other path of /tmp/k (MEASURED: rg over the scripts).
- What in those folders is on no branch: NOT READ. The strips, sheets and prints of record were pushed when made (STATED by my papers); the stills they were cut from were not.
- The clone's .git, 5,189 MB (1,877 packs, 4.88 GiB; loose 166.5 MiB): 731 loose objects already lie in packs, 11.9 MB (git prune-packed -n). A repack would need room for its new pack: not safe at 1,671 MB; not named for now.
- Not mine alone, named for the count only: ~/.npm/_cacache 172 MB; ~/.cache/ms-playwright 419 MB (the pages need it); /tmp/tsx-2000 25 MB.

## 79. B7040: THE COLLAR'S WEIGHT HELD AT FIVE VALUES (the one unit read); THE FOUR LARGEST FOLDERS OF /tmp/k (written 8:43 AM MT, Dec 12; root 1670 MB)

### 79.1 (1) The read (MEASURED: bash /dev/shm/b7040/w.sh; one vitest run of the scratch file zz.b7040.w on the tree at rest ff16c96a, both tiers; exit 0; 32 s; root 1,670 before, lowest 1,666, 1,670 after; the reader taken out of tests/, status 0; print prints/b7040/collar-held.b7040.txt, 46 lines)
Said first (97f2aeba): which outcome sends where, the forecast, the bound of 300 s.
P: 27 poses of 54 a tier stand at 29.5 deg and over to the room (look at his cards 24 of 26, laugh 3 of 28); the rule's own weight at all of them 1.00.

C, the least over the poses, mm (jaw and chin to the collar's wings / jaw and chin to the tie):
| weight | rough, look | rough, laugh | film, look | film, laugh |
|---|---|---|---|---|
| 0 | -10.34 / 1.16 | -9.00 / -4.93 | -6.34 / -9.09 | -11.30 / -7.86 |
| 0.25 | -6.89 / 9.56 | -7.82 / 0.65 | -7.20 / -0.57 | -6.91 / -5.51 |
| 0.5 | 0.81 / 18.26 | -0.94 / 9.29 | -2.65 / 7.65 | -5.22 / 1.76 |
| 0.75 | 6.77 / 27.25 | 4.60 / 17.98 | 3.95 / 15.40 | 0.28 / 10.13 |
| 1 | 10.62 / 36.15 | 8.62 / 26.57 | 6.94 / 23.51 | 4.44 / 17.57 |
Of the weights under 1, 0.75 alone holds every clearance at 0 mm or more on both tiers; its least is 0.28 mm (film, laugh 1, step 0).

U, the wings against the vest from the seat's eye, at one pose (step 0 of look-at-his-cards 1; step 0 of laugh 1 printed the same numbers to 0.01 mm, so it is one body pose, not two):
| weight | rough: corners under the vest, of 1,685 | rough: tip -x / tip +x under the vest, mm | film: corners under, of 4,381 | film: tip +x / tip -x |
|---|---|---|---|---|
| 0 | 60 | not / not | 158 | not / not |
| 0.25 | 111 | not / not | 421 | not / not |
| 0.5 | 335 | 15.06 / 6.73 | 661 | 8.68 / 7.59 |
| 0.75 | 381 | 32.42 / 14.62 | 391 | not / not |
| 1 | 299 | 49.37 / 23.17 | 134 | not / not |
Under the jacket's lapel: rough 0, 1, 1, 1, 0 corners (the -x tip, 1.04, 18.12 and 35.61 mm at 0.25, 0.5 and 0.75); film 0 at every weight.
The tips' move at weight 1: rough +x 67.18 mm, -x 96.87 mm; film 67.88 mm both.

THE OUTCOME BY WHAT I SAID FIRST: TO THE SHAPE. No weight under 1 does both: 0.75 alone holds the clearances, and at 0.75 more corners stand under the vest than at weight 0 on both tiers (rough 381 against 60, film 391 against 158). Not NEITHER: at weight 1 rough has 299 against 60.
WHAT THE READ DOES NOT CARRY, said beside it:
- The count is a weak measure. At weight 0 it is not 0 (60 and 158), and the deepest corner counted lies 97.92 mm (rough) and 26.96 mm (film) from the vest's nearest face: corners far behind the vest's front are counted because the line to the eye crosses the cloth. The count does not rise with the weight (film 661 at 0.5, 134 at 1). I would lean on the tips, not the count.
- The tiers part. On rough both tips stand under the vest from 0.5 up, 49.37 and 23.17 mm at weight 1. On film neither tip stands under the vest at 0.75 or 1 (at 0.5 alone: 8.68 and 7.59 mm), and at weight 1 fewer corners are under than at weight 0. The pages of my strips were rough; no film page of the yielded collar has been drawn (not granted). So what the stills showed is carried by this read for rough alone; for film: UNKNOWN.
- Rough's two sides differ: the corner the yield moves most goes 96.87 mm on -x and 67.18 mm on +x. Whether that is the bake's own lopsidedness on rough or my pick of the corner: UNKNOWN.
- One body pose for U; the rough vest is the row's own dark-cloth pick (202 triangles), what else falls in it UNKNOWN.
- The rule's most at 0.75 would leave 0.28 mm on film and the rough tips still under the vest by 32.42 and 14.62 mm: the rule alone does not bring the rough wings out.
I stop here. Lines 2 and 3 of 78.3 wait on the lead's word; nothing built, baked or changed.

Forecast against result:
- Seconds 60 to 150: MISS, 32. Root's low 10 to 16 MB under: MISS, 4 MB.
- Poses 30 to 45 a tier: MISS, 27. The rule's own weight 1.00: hit.
- Weight 1, jaw to collar 10.62, 8.62, 6.94, 4.44: hit, all four. Jaw to tie at or over 30.91, 20.84, 17.45, and 17.57: hit (36.15, 26.57, 23.51, 17.57).
- Weight 0, jaw to collar between -2 and -15 on all four: hit. At 0.5 under 0 on film: hit. At 0.75 between -2 and +4: film hit (3.95, 0.28), rough MISS (6.77, 4.60).
- U at weight 0, no corner under: MISS (60, 158). At weight 1 over 0 on both: hit by count, yet film has fewer than at 0. Deepest 3 to 15 mm: MISS (112.41, 35.95). Both tips under at 1: rough hit, film MISS. Rising with the weight: MISS.
- Outcome THE SHAPE: so by the letter, with the split above.

### 79.2 (3) The four largest folders of /tmp/k, by file (MEASURED: git hash-object of every file, then GIT_NO_LAZY_FETCH=1 git cat-file --batch-check; "in" = the same bytes as a blob in my clone; whether that blob is on a branch of the remote: NOT READ, my habit pushes every commit: STATED). Nothing deleted.
- slab, 659 MB, 749 files (Dec 7): in 23 files, 115.5 MB. Not in 726 files, 541.7 MB: 47 trial bakes of the body and head files 243.4 MB; raw arrays the folder's scripts wrote 227.6 MB (.i32, .f32, .i16, .u8, .i8); 147 pictures 30.8; .rgb 22.0. All 47 of its scripts and notes are on no branch (bake.sh, lab.sh, sides.mts, layers.mts, the .py). Not to be had again from a pushed commit: those scripts, under 1 MB; with them kept, the bakes and arrays come again from the committed body files, seconds UNKNOWN.
- thirteen, 590 MB, 2,484 files (Dec 8 to 10): in 384 files, 22.5 MB. Not in 2,100 files, 560.9 MB: 1,282 pictures 424.3 (stills and sheets of trials: form 110.4, sheet 55.6, bench 45.8, ctrial 41.5); .json reads 47.0; .kind 33.4; .rgba 27.7. Of its 247 scripts and notes, 34 are on no branch (alias.scratch.patch, arm4.dbg.patch, notes_add/NOTES.add.md, row/*.ts among them). Not to be had again: those 34, under 1 MB; and any still drawn from a trial's tree that was never committed: which stills, NOT READ.
- collar, 332 MB, 868 files (Dec 7): in 4 files, 21.0 MB. Not in 864 files, 308.4 MB: 30 trial bakes of the collar's yield 158.1 (t1 to t14, 10.5 MB a trial); 779 pictures 142.9 (frames of clips: clipL 42.5, clipE 39.8, clip 34.6); 4 clips 7.2. All 9 scripts are on no branch (bake.sh, trial.mts, lab.mts, pose.mts, cells.mjs, bars.py, sheet.py, run14.sh, try.sh), and bylot_key.json. Not to be had again: the 9 scripts and the wing's numbers of each trial (where those numbers are written: NOT READ). This folder is the collar's shape's own bench (bake.sh: "the trial's two glbs ... into /tmp only"); if line 3 of 78.3 is ever granted I would want those 9 scripts and the numbers kept.
- gap, 246 MB, 699 files (Dec 9): in 56 files, 17.8 MB, all 45 of its scripts and notes among them. Not in 643 files, 226.2 MB: 461 pictures 174.1 (d/ 180.6: stills and gap reads of 106 entries); 9 trial bakes 39.9 (out/, half/); .json 9.7. Not to be had again from a pushed commit: nothing by kind; whether each trial's numbers are on paper: NOT READ.
- Sum not in the clone, the four: 1,637.2 MB; of it scripts, notes and the key that cannot be had again: 0.8 MB (du -ch).

## 80. B7054: ROOT MADE; WHY ROUGH'S TWO SIDES DIFFER; THE SHAPE'S SCRATCH TRIAL, ONE BAKE AND ONE READ (written 9:19 AM MT, Dec 12; root 2170 MB)

### 80.1 (2) Root (MEASURED: du -sm, df -m)
- (a) pushed first, ea813fb8: 90 scripts, patches and notes of /tmp/k that were on no branch (slab 47, thirteen 34, collar 9), 0.53 MB, under kit/notes/sal2/tmpk/. Held out, my default: /tmp/k/collar/bylot_key.json, the key of Dec 7's sheet (two older rulings keep a key out of every commit; the file is not at risk).
- (b) then 380 files removed by name (prints/b7054/delete.b7054.list): from /tmp/k/slab 47 trial bakes and 324 raw arrays, from /tmp/k/gap 9 trial bakes. slab 659 to 188 MB; gap 246 to 206 MB; /tmp/k 2,960 to 2,449 MB; root 1,669 to 2,180 MB. Nothing else went.

### 80.2 (3) Why rough's two sides differ, 96.87 mm on -x against 67.18 mm on +x, by file
1. By scripts/add-sal-collar-yield.mts (the rough part): on rough a wing is no mesh of its own. Each index-joined piece of sal_body of the shirt's colour is given whole to the left wing, the right wing, the yoke or none, by a vote of its corners against the film's wings within 25 mm, and is then turned 26 deg about that side's fold. A piece larger than the film's wing turns whole.
2. RECKONED from the read: a turn of 26 deg moves a corner 0.45 of its arm from the fold line, so 67.18 mm is an arm of 149 mm and 96.87 mm an arm of 215 mm; film is 67.88 mm, 151 mm, on both sides.
3. By the bake's own print (today's scratch bake, the same vote): rough turns 821 points on +x and 842 on -x; film 2,202 and 2,197. Which piece the 21 are: NOT READ.
4. So both: the bake turns a piece on -x that reaches 66 mm further from the fold, and my pick ("the corner the yield moves most") names that far corner the tip. Whether it is the wing's point or a corner of a joined piece: NOT READ. My bench of Dec 7 says the same in its own comment (kit/notes/sal2/tmpk/collar/trial.mts.txt: "a piece is a wing only if it lies within the film wing's own box"): STATED by my own scratch, never joined.

### 80.3 (4) The shape's scratch trial (said first at eb50043d)
The trial: a scratch copy of the bake's script; on rough alone a dark point of sal_body within 20 mm of where a turned wing's point lies turns whole with that wing's plate, the turn running out from 20 to 50 mm. Copies of the two committed body files under /tmp/b7054/out, not committed; the rule untouched; the tree untouched (status 0 before and after).
ONE BAKE (MEASURED: bash /dev/shm/b7054/b.sh): exit 0, 2 s; root 2,181 to 2,170. Print: rough 150 vest points carried (99 whole), the most 55.47 mm; rough 4,391,100 to 4,447,196 bytes, film 6,702,452 to 6,798,440 bytes; sha256 rough a0ab8a08f48b403e, film b0761dd0c941d71c.
ONE READ (MEASURED: bash /dev/shm/b7054/w.sh; FACES_BODY_DIR=/tmp/b7054/out): exit 0, 71 s; root 2,170, lowest 2,165, 2,170 after; 54 lines, prints/b7054/collar-held.trial.b7054.txt.

| at weight 1 | committed (section 79; the edges' row's log) | the trial's copies |
|---|---|---|
| rough, edges: worst | 1.070x | 3.976x (sal_body 4804-4805, 3.00 mm at rest, 11.93 mm full) |
| rough, edges over 1.5x | 0 of 1,520 | 17 of 1,619 |
| film, edges: worst | 1.011x of 14,175 | 1.011x of 14,175 |
| rough, tip +x under the vest | 23.17 mm | 7.18 mm |
| rough, tip -x under the vest | 49.37 mm | 49.37 mm |
| film, tips under the vest | neither | neither |
| jaw to collar / jaw to tie, rough look, rough laugh, film look, film laugh | 10.62 / 36.15; 8.62 / 26.57; 6.94 / 23.51; 4.44 / 17.57 | the same to 0.01 mm; so at all five weights (diff of the 20 lines: none) |

Rough, the wings against the vest on the trial's copy, weights 0, 0.25, 0.5, 0.75, 1: corners under the vest 43, 70, 129, 160, 182 of 1,722; tip -x not, not, 15.06, 32.42, 49.37 mm; tip +x not, not, not, 2.12, 7.18 mm; under the lapel 5, 5, 5, 4, 3 corners. Film: every line as section 79 (diff: none).
The clearance row's own four measures on the copies, at the rule's own weight, all of the row's poses (26 look, 28 laugh), mm, jaw to collar; jaw to tie; cigar to lapel; cigar to chest: rough 10.62; 30.91; 66.64; 62.69 (look) and 8.62; 20.84; 89.14; 90.24 (laugh); film 6.94; 17.45; 66.64; 76.74 and 4.44; 17.57; 89.88; 89.25. All over 0.

WHAT IT SAYS, in numbers: the edges' own measure reads 3.976x on the rough copy, over the row's 1.5x: that row would read red on this copy. The rows of record themselves were not run and stand. The -x tip is not reached at all; the +x tip is still under by 7.18 mm. The trial as baked does not do what line 3 meant.
RECKONED, why: the worst edge is 3 mm long, between two carried points whose turns differ; where the turn runs out over 30 mm, a point 130 mm from the fold line moves 8 to 9 mm apart from a neighbour 3 mm away. And the -x corner stands 49.37 mm from the nearest face of the vest, more than the 20 mm the carry reaches, so no vest point near it was taken; by 80.2 that corner may be no wing's point at all.
UNKNOWN: on rough the read's set of wing corners changed (1,685 to 1,722) and its numbers at weight 0 changed (60 to 43 under the vest; deepest 97.92 to 24.85 mm; 0 to 5 under the lapel), which 150 added points alone do not explain. Whether today's script bakes the same rough points as the committed file carries: NOT READ. Only the tips (the same moves, 67.18 and 96.87 mm) and the jaw's numbers lie like against like. Whether the trial brought the vest nearer the cigar on rough: UNKNOWN (no read of the committed files on this tree).

Forecast against result:
- Bake seconds 10 to 40: MISS, 2. Root 11 MB for the copies: hit.
- The film copy has the committed file's bytes: MISS (95,988 bytes more; another sha). The script is not idempotent by bytes; by the read its film numbers are the same.
- Vest points carried 10 to 80: MISS, 150. The most 20 to 70 mm: hit, 55.47.
- Read seconds 60 to 110: hit, 71. Root's low 4 to 8 MB under: hit, 5.
- Jaw clearances the same to 0.01 mm at all weights, both tiers: hit.
- R: the jaw's four on each tier: hit (10.62, 8.62, 30.91, 20.84; 6.94, 4.44, 17.45, 17.57). The cigar's: MISS on both tiers, and a SLIP: I took them from the row's log of another tree (the third's line, where the cigar is lifted 10.5 deg more), and read on the tree at rest.
- Tip +x not under: MISS, 7.18 mm. Tip -x not under or under 15 mm: MISS, 49.37 mm.
- Corners under the vest at weight 1 between 60 and 200: 182, but the set is another, so no hit is claimed. At weight 0 still 60: MISS, 43.
- Film's U lines as section 79: hit.
- Edges: film as the row prints, under 1.5x: hit (1.011x). Rough "likelier than not over 1.5x": so; "between 1.3x and 2.5x": MISS, 3.976x.
I stopped there: no strip, no page, nothing named; nothing more changed.

## 81. B7062: THE TWO READS BY FILE; THE TRIAL'S COPIES REMOVED; WHAT THE VOTE WOULD HAVE TO GIVE (written 9:41 AM MT, Dec 12; root 2180 MB)

Said first at 4ce92d9f. Two python reads of files on disk, one at a time, no page, no build, no test run (MEASURED: bash /dev/shm/b7062/r.sh i, then bash /dev/shm/b7062/r.sh ii): each exit 0, 1 s inside 120; root 2,169 before, lowest 2,169, 2,169 after. Prints: prints/b7062/read-i.b7062.txt (11 lines), read-ii.b7062.txt (28 lines).

### 81.1 Read (i): does today's script bake the same rough points the committed file carries? NO, by 22 points
| sal_body, rough | the committed file | the trial's scratch copy |
|---|---|---|
| rest points; index entries | 7,601; 7,938 | the same, 0 differ |
| points with a move | 3,848 | 3,976 |
| moving in both | 3,826, every one the same to 0.001 mm | |
| moving in this file alone | 22 | 150 |
- The 150 are the trial's carried points: all dark, 75 on each side, moves 0.16 to 55.47 mm.
- The 22 the committed file moves and today's script does not: all light, all on +x, all at one height (y 1,009.0 mm; x 116.4 to 125.0, z 87.1 to 112.6 mm), moves 16.78 to 22.50 mm. By read (ii) their moves are not the rule's turn of 26 deg (up to 12.10 mm apart from it) and they lie up to 51.00 mm from the film's wing.
- By file (git log of the two paths on the tree's line): the script was last changed Dec 7 (1a7db910); the rough body file was last written Dec 9 by 7fe01508, whose subject says the body was made by "npm run sal:cap" (STATED by that subject). RECKONED and no more: the cap's making gave 22 new points a move the script never gave. What gave it: NOT READ.
- The reader's own set of wing corners: 1,685 committed, 1,722 scratch; 1,663 in both; the committed alone 22 (those above); the scratch alone 59, all dark (59 of the 150 pass the reader's three gates; which gate holds back the other 91: NOT READ). So my UNKNOWN of 9:18 is answered by count: 22 out, 59 in.
- Film's sal_shirt: 8,557 points, 0 rest points and 0 moves differ. The bytes differ because the script takes the old target's name out and leaves its bytes in the file (by file: stripExistingCollarYield and appendBin; views 6,347 to 6,351).
WHAT FOLLOWS, said against my own mail of 9:18: the scratch rough copy differed from the committed file by 22 points left still as well as by 150 carried. Whether any of the 17 edges over 1.5x (the worst sal_body 4804-4805) has an end among the 22 and not among the 150: NOT READ. So "the carry tears the vest" stands as RECKONED only; a part or the whole of the 17 may be the rebake's own. FOUND, NOT MENDED, by name: a run of the script of record on the file of record would leave 22 moved points still.

### 81.2 Read (ii): which piece the corner at -x belongs to: a corner of a joined piece, not the wing's point
- The corner my pick named the tip at -x is point 1,599 at (-170.4, 922.6, 242.4) mm: move 96.87 mm, arm 215.31 mm, 92.38 mm from the nearest point of the film's right wing, outside that wing's box. Its piece is one triangle of 3 points of the wings' colour, box x -170.4 to -50.2 mm: two corners 5 to 25 mm from the film's wing, this one 92.38 mm. Two of three gave it to the right wing; it turns whole.
- It is the one corner of the 842 on -x over 25 mm from the film's wing, and the one with an arm over the film wing's 150.88 mm.
- The wing's own point on -x is point 7,255, 5.07 mm from the film wing's most-moved point: move 67.18 mm, arm 149.31 mm, the same as +x (point 6,204, 67.18 mm, 149.31 mm, 2.00 mm from the film's wing, in a piece of 75 points all within 2.00 mm of it).
- The two tiers lie in one space; the film's wings are the rule's turn to 0.00 mm; rough's 842 on -x and 821 of 843 on +x are the rule's turn to 0.01 mm (the 22 not: 81.1).
WHAT FOLLOWS: every number of mine for "the tip at -x" on rough (96.87 mm; under the vest 15.06, 32.42, 49.37 mm in sections 79 and 80) is that stray corner's, not the wing's. Whether the wing's own point at -x (7,255) goes under the vest at any weight: NOT READ. SLIP, mine: the pick.

### 81.3 Forecast against result
- Seconds 1 to 10 and 2 to 30: 1 and 1 (hit; MISS low on (ii)). Root's low within 2 MB: hit, 0.
- (i) "likelier than not YES": MISS, NO by 22 points. Rest points and index 0 and 0: hit. Both-moving the same: hit, 0 of 3,826 differ. The scratch copy alone 140 to 150, all dark: hit, 150. The set 1,685 and 1,722: hit. "The 37 more are dark": MISS in the count: 59 dark in, 22 light out. Film 0 and 0, 95,988 bytes: hit.
- (ii) one space: hit. The rough set the rule's turn to 0.01 mm on both sides: MISS on +x (22 not). Corner at +x 67.18 mm, 149 mm, within 10 mm: hit (2.00). Corner at -x 96.87 mm, 215 mm: hit; 30 to 80 mm from the film's wing: MISS, 92.38; "a corner of a joined piece": so by the bar I set. "Its piece has more points than any on +x, 20 or more over 25 mm": MISS, it has 3 points, 1 over. The rough corner nearest the film's own tip moves 60 to 72 mm: hit, 67.18.

### 81.4 (3) The trial's two copies removed, by name
/tmp/b7054/out/sal-body.rough.glb (4,447,196 bytes) and /tmp/b7054/out/sal-body.film.glb (6,798,440 bytes), after read (i) had read them; and the two folders left empty, /tmp/b7054/out and /tmp/b7054. Root 2,169 to 2,180 MB (MEASURED: df -m /). The tree at rest on ff16c96a, status 0; the committed files' sha as they were (0b7ed72f, e173dd0d).

### 81.5 (4) On paper, not granted: what the vote would have to give each side for the turn to reach the wing alone
1. On -x: "none" to the one triangle of point 1,599. A vote that asks every corner of a piece within 25 mm of the film's wing, in place of the larger share, does that and by read (ii) takes nothing else from -x: 839 points turn, the most 67.18 mm, as +x.
2. On +x: what it gives today, 821 points, none over 25 mm from the film's wing and none past its arm. The 22 points the file moves beside them are not the vote's; they are left still or kept as the file has them by whoever made them, which is not read.
3. What no vote gives: the vest (dark, never voted) and the 118 and 90 corners that lie 5 to 25 mm from the film's wing, of which it is NOT READ whether they are wing or shirt beside it.

Named on paper only, not made: (a) a python read of the 17 edges over 1.5x on a fresh scratch bake against the 22 and the 150 (needs a scratch bake: a start); (b) a read of the wing's own point at -x (7,255) against the vest at the five weights (a unit read: a start); (c) by file, what in the cap's making gave the 22 points their move.

## 82. B7071: WHAT MOVED THE 22; THE WING'S OWN POINT AT -x AGAINST THE VEST; THE 17 EDGES ARE THE CARRY'S (written 10:08 AM MT, Dec 12; root 2180 MB)

Said first at bff76519 (with (c) by file). One at a time; no page; the two rows of record not run.

### 82.1 (c) What in the cap's making moved the 22: nothing; the yield's bake did, before the cap went down
- By file: scripts/lower-sal-shirt-cap.mts writes the height at rest of 182 cream points and "nothing else in the file"; the made depth is 36 mm (rough.cap.json); 1,045 - 36 = 1,009.0 mm, the 22's height. The yield was baked Dec 7, 01:36 and 03:35; the cap went down after (Dec 7 21:30, 23:00; Dec 9 15:00); no bake of the yield stands after it in the rough body's log.
- MEASURED (the line of (a)'s read, bash /dev/shm/b7071/e.sh): the 22's moves are the rule's turn of 26 deg made from 36 mm higher (y 1,045.00 mm) to 0.00 mm, every one; from where they rest now they are 16.10 mm apart from it. Cream points at their level 182, of them moved 22.
- So: the 22 are cap points the bake of Dec 7 turned with the left wing while they stood at 1,045 mm; the cap's making took their rest down 36 mm and left the move. Today's script finds them over 25 mm from the film's wing and leaves them still. RECKONED no longer; the dates are by file and the turn is MEASURED.
- MEASURED beside it: the edges' measure counts 1,520 active edges with the 22 moved and 1,520 with them still: no edge it counts has an end among the 22. Whether the 22 are drawn at all: NOT READ.

### 82.2 (b) ONE unit read: the wing's own point at -x (MEASURED: bash /dev/shm/b7071/w.sh)
Exit 0, 32 s inside 120; root 2,180 before, lowest 2,175, 2,180 after; 48 lines, prints/b7071/wing-points.b7071.txt; the reader out of tests/ after. Tree at rest, the committed files.
| rough, under the vest, mm (both pose groups the same) | weight 0 | 0.25 | 0.5 | 0.75 | 1 |
|---|---|---|---|---|---|
| the wing's own point at +x, point 6,204 (move 67.18 mm) | not | not | 6.73 | 14.62 | 23.17 |
| the wing's own point at -x, point 7,255 (move 67.18 mm) | not | not | 5.50 | 13.37 | 23.35 |
| the corner moved most at -x, point 1,599 (move 96.87 mm), the stray triangle's | not | not | 15.06 | 32.42 | 49.37 |
- Film, the wing's own points 5,522 and 7,719 (67.88 mm): under the vest at weight 0.5 alone, 8.68 mm (+x) and 7.59 mm (-x); not under at 0, 0.25, 0.75 or 1.
- Every C line and every count of corners as B7040's print (diff: none).
So on rough the wing's point goes under the vest from weight 0.5 up on both sides alike, 23.17 and 23.35 mm at the full weight.

### 82.3 (a) ONE scratch bake and ONE python read of the edges
The bake (MEASURED: bash /dev/shm/b7071/b.sh): exit 0, 2 s inside 120; root 2,180 to 2,169; the print as B7054's (150 carried, 99 whole, the most 55.47 mm); the same bytes as that bake (sha rough a0ab8a08f48b403e, film b0761dd0c941d71c). The read (MEASURED: bash /dev/shm/b7071/e.sh): exit 0, 1 s inside 120; root 2,169, lowest 2,169; 16 lines, prints/b7071/edges.b7071.txt.
| sal_body, rough, the edges' measure in python | active | over 1.5x | worst |
|---|---|---|---|
| the committed file (the row's own print: 1,520; 1.070x) | 1,520 | 0 | 1.070x |
| the trial's copy: 150 carried, the 22 still (my reader's print: 1,619; 17; 3.976x) | 1,619 | 17 | 3.976x, edge 4804-4805 |
| the copy with the 150 put back to rest: the script of record alone | 1,520 | 0 | 1.070x |
| the copy with the 22 given the file's move: the carry alone | 1,619 | 17 | 3.976x, edge 4804-4805 |
- The python measure gives the row's print on the committed file and my reader's on the copy, so it is the row's measure.
- All 17 edges over 1.5x have an end among the 150 carried; none has an end among the 22. By the two ends: carried and carried 11; carried and still 6. The five worst (3.976x twice, 3.837x twice, 2.814x) all join two carried points.
- So the 17 are the carry's, every one; the rebake's leaving the 22 still makes none. My word of 9:18, taken back to RECKONED at 9:41, is MEASURED now. A run of the script of record alone would read 0 over, 1.070x, by this measure; the row itself not run.

### 82.4 The trial's copies removed, by name
/tmp/b7071/out/sal-body.rough.glb (4,447,196 bytes), /tmp/b7071/out/sal-body.film.glb (6,798,440 bytes), and the folders left empty, /tmp/b7071/out and /tmp/b7071. Root 2,169 to 2,180 MB. The tree at rest on ff16c96a, status 0; the committed files' sha as they were.

### 82.5 Forecast against result
- (c): the 22's moves the turn from 36 mm higher to 0.01 mm: hit (0.00). Cream at their level 182, moved 22: hit. Cream left at 1,045.0 mm, 5: MISS, 202 by my colour gate (0.02 wide), which is not the cap's own rule; no count of the cap's is claimed from it.
- (b): seconds 25 to 45: hit, 32. Root's low 2 to 6 MB under: hit, 5. The points and moves: hit, all (6,204; 7,255; 1,599; 5,522; 7,719). +x and the stray corner as section 79: hit. Point 7,255: not, not, then within 5 mm of +x: hit (1.23, 1.25, 0.18 mm apart). Film not under at 0.75 or 1: hit. C lines and counts: hit.
- (a): bake 1 to 5 s: hit, 2. Root 11 MB: hit. The same bytes: hit. Read 1 to 5 s: hit, 1. As read (i): hit. The measure on both files: hit. The 150 put back: 0 over: hit. The carry alone: 17, 3.976x, the same edge, all with an end among the 150, none among the 22: hit.

### 82.6 What stands on paper for the vote (81.5), with these two reads
Line 1 stands: the one triangle of point 1,599 to "none" takes the stray corner out and nothing else from -x. It changes neither number that matters here: the wing's own point is under the vest by 23.35 mm at the full weight with or without it. Line 2 gains its answer: the 22 are the bake's own of Dec 7, left behind by the cap; the script of record does not make them. Line 3 stands. Nothing granted, no script changed.

## 83. B7081: THE 22 ARE NOT DRAWN; WHAT IN THE CARRY MAKES THE 17 EDGES; THE WEIGHTS AGAINST MY CHECKS (written 10:28 AM MT, Dec 12; root 2179 MB)

Said first at 0aaae4f6; a slip said and the reader mended at 18765fd9 before the second run. Python reads of the committed files alone (MEASURED: bash /dev/shm/b7081/q.sh 1, then q.sh 3): exit 0, 2 s and 1 s inside 120; root 2,179 before, lowest 2,179, after 2,179. No page, no build, no test run, no bake, no body file written.
SLIP: the first run, asked as mode 1, made mode 3 (the library's head overwrote the mode): (3)'s read ran before (1)'s, against the lead's order. By my own bar its lines were not said (python carried 158 points where the bake printed 150: my gate took red OR green under the line, the trial asks both). Mended in two lines, pushed, then mode 1 and mode 3 again. The 17 edges' lines of the two runs are the same (diff: none). The first print is kept.

### 83.1 (1) The 22 points: drawn or not
- Rough: NOT DRAWN, by file. None of the 22 is a corner of any triangle of sal_body's index (0 of 22; 0 triangles). No step of their move can bring them before the seat's eye.
- Film: there are none. sal_shirt has 4,399 points moved sideways, every one the wing's turn from where it rests (0.00 mm apart); sal_tie moves none sideways.
- Beside it, MEASURED by the same read: of rough sal_body's 7,601 points 4,194 are in no triangle. Of the 821 and 842 turned wing points, 175 and 189 are in a triangle. So my counts of "wings' corners under the vest" on rough (sections 79 to 82: 60, 111, 335, 381, 299 of 1,685) count points drawn and not drawn alike; how many of them are drawn: NOT READ. The wing's own points (6,204 and 7,255) and the stray corner (1,599) are corners of triangles.

### 83.2 (2) Not started
It was tied to (1) reading the 22 in sight on either tier. They are not drawn on rough and not there on film.

### 83.3 (3) The carry: what in it makes the 17 edges
By file (prints/b7071/trial.b7071.mts.txt, the trial's block): each dark still point takes its own weight by its own distance to the turned wing: whole within 20 mm, running out to nothing at 50 mm. Nothing holds the two ends of an edge to one weight.
The carry made again in python from the committed file gives the bake's and the read's own numbers (150 carried, 99 whole, the most 55.47 mm; 1,619 active, 17 over, 3.976x at 4804-4805), so the lines below are the trial's.
- 6 of the 17 are edges of 3.00 mm at rest between two carried points on one side, whose weights differ by 0.08 to 0.13 (their distances to the wing differ by 2.8 to 3.0 mm, in the run-out's steep part): 2.543x to 3.976x. These are the six worst.
- 11 are edges of 40.71 to 61.98 mm at rest, longer than the run-out's 30 mm: one end at weight 0.58 to 1.00, the other at 0.00 to 0.03 (5 of them) or still, 50 mm or more from the wing (6 of them): 1.506x to 1.775x.
- None lies across the middle line. So it is the run-out by each point's own distance, on a vest whose faces are either 3 mm slivers or 40 to 62 mm across.
ON PAPER, RECKONED BY PYTHON, no bake: three changes.
| the change | carried points | active edges | over 1.5x | worst | the most a point moves |
|---|---|---|---|---|---|
| the trial as it is | 150 | 1,619 | 17 | 3.976x | 55.47 mm |
| A: one side for each joined piece, each point's own weight | 150 | 1,619 | 17 | 3.976x | 55.47 mm |
| B: each joined piece whole, at the weight of its point nearest the wing | 237 | 1,778 | 0 | 1.070x | 221.93 mm |
| C: each joined piece whole, at the weight of its point farthest from the wing; none if a point of it lies outside the carry's 50 mm | 121 | 1,540 | 0 | 1.070x | 55.47 mm |
- The smallest change that leaves 0 over 1.5x is C: one line in place of the per-point weight. It leaves 0 because a piece turned whole stretches no edge of its own and no edge joins two pieces.
- What C costs, by the same numbers: it moves 20 edges where the trial moved 99 (1,540 - 1,520 against 1,619 - 1,520). The vest's 40 to 62 mm faces beside the wing do not lie whole within 50 mm, so C leaves them still. Whether the wing's point is then under the vest: NOT READ; I expect it stays under.
- B also leaves 0 but moves a point 221.93 mm: not put forward.
- So by these numbers the carry, as a way, does not lift rough's vest off the wing without either tearing or dragging; said as RECKONED, no bake made.

### 83.4 (4) The collar's weights read, against each check of mine (cells by my reader's numbers alone, no page; each cell is the worse of the two pose groups)
| check | tier | 0 | 0.25 | 0.5 | 0.75 | 1 |
|---|---|---|---|---|---|---|
| jaw clear of the collar, 0 mm or more | rough | NOT MET -10.34 | NOT MET -7.82 | NOT MET -0.94 | MET 4.60 | MET 8.62 |
| jaw clear of the collar | film | NOT MET -11.30 | NOT MET -7.20 | NOT MET -5.22 | MET 0.28 | MET 4.44 |
| jaw clear of the tie, 0 mm or more | rough | NOT MET -4.93 | MET 0.65 | MET 9.29 | MET 17.98 | MET 26.57 |
| jaw clear of the tie | film | NOT MET -9.09 | NOT MET -5.51 | MET 1.76 | MET 10.13 | MET 17.57 |
| the wing's own point not under the vest | rough | MET | MET | NOT MET 6.73, 5.50 | NOT MET 14.62, 13.37 | NOT MET 23.17, 23.35 |
| the wing's own point not under the vest | film | MET | MET | NOT MET 8.68, 7.59 | MET | MET |
| edges 1.5x or under | rough | NOT READ | NOT READ | NOT READ | NOT READ | MET 1.070x |
| edges 1.5x or under | film | NOT READ | NOT READ | NOT READ | NOT READ | MET 1.011x |
THE ONE WEIGHT I WOULD PROPOSE: none. On film the weight of record (1) holds every check read, and 0.75 holds them with 0.28 mm at the jaw where 1 has 4.44: no gain. On rough no weight holds them all: the jaw asks 0.75 or more, the wing's point asks 0.25 or less. That is the shape's, not the weight's. How any of it is drawn: UNKNOWN, no page.

### 83.5 Forecast against result
- Seconds 1 to 10: hit (2, 1). Root's low within 2 MB: hit, 0.
- (1) none of the 22 in a triangle: hit. Film none: hit.
- (3) the python carry gives the trial's numbers: MISS on the first run (158, 105), hit on the second (150, 99; the edges on both). The four worst across the middle line: MISS, they lie on one side with two weights. (A) fewer than 17: MISS, 17. (B) and (C) 0 over, 1.070x: hit. (B) 150 to 300 points: hit, 237. (C) fewer than 150: hit, 121.

## 84. B7095: wing corners under the vest over drawn points; change C against the vest; a change of shape on paper (Dec 12, written 10:45 AM MT)

Root 2179 MB free (MEASURED: df -m /). Three reads by python alone, each said first (c5d423ed, 0f995581); no page, no build, no test run, no bake. Prints: kit/notes/sal2/prints/b7095/.

Slips and misses first.
- SLIP: read 2 stopped (exit 1) after its seven lines, at a read of the film's waistcoat my reader of files cannot make. Those lines (for (3)) are NOT READ; not mended.
- MISS: I awaited that change C moves the nearest vest face by under 1 mm; at weight 1 it comes 8.71 and 7.41 mm nearer (14.52 and 16.00 against 23.23 and 23.41 mm). At 0.5 and 0.75 the same to 0.00 mm.
- MISS: I awaited "under" with change C at 0.75 on +x; python reads "not" there.
- Read 1 took 64 s (forecast 10 to 90; bound 120). Root's low 2,179 MB in all three (start 2,179).

(1) MEASURED (bash /dev/shm/b7095/q.sh 1):
- drawn wing corners in the reader's set: 364 of 1,685 (+x 175 of 821, -x 189 of 842, the 22 cap points 0 of 22). As forecast.
- python alone CANNOT make the reader's count. The test is made in the posed world; no file holds the pose. Of 225 eyes tried in the file's own space (x 0, y 1.10 to 1.80, z 0.5 to 2.0) none gives the reader's 60, 111, 335, 381, 299. Nearest, eye (0, 1.40, 1.50): 57, 108, 335, 383, 300 (misses 9 in sum). Vest faces by my gate in the file's own space 180; the reader's in the posed world 202.
- RECKONED by that nearest eye, over drawn points alone: 11, 14, 86, 79, 47 of 364 at weights 0, 0.25, 0.5, 0.75, 1. These are NOT the reader's counts.
- distance to the nearest vest face in the file's own space, weights 0, 0.25, 0.5, 0.75, 1: point 6,204: 16.67, 4.91, 6.84, 14.80, 23.23 mm; point 7,255: 17.83, 6.16, 5.61, 13.57, 23.41 mm (the reader, posed, at 0.5, 0.75, 1: 6.73, 14.62, 23.17 and 5.50, 13.37, 23.35: within 0.20 mm). The stray corner 1,599: 23.13, 5.66, 11.42, 28.30, 45.12 (the reader 15.06, 32.42, 49.37: off by up to 4.25 mm).
- the count the lead asked for, by the reader itself: UNKNOWN. It would take ONE unit read (the B7071 reader with one filter line "a corner of a triangle", 32 s). Not started; it waits on the lead's word.

(2) MEASURED (bash /dev/shm/b7095/q.sh 2 and q.sh 4), python, no bake:
- change C: 121 points carried (as before), 16 of them a corner of a triangle; 8 triangles, all three corners carried, all 8 vest faces, longest side 48.82 to 54.58 mm.
- nearest vest face to the wing's point, without the carry / with C: 6,204 at 0.5: 6.84 / 6.84; at 0.75: 14.80 / 14.80; at 1: 23.23 / 14.52 mm. 7,255 at 0.5: 5.61 / 5.61; at 0.75: 13.57 / 13.57; at 1: 23.41 / 16.00 mm.
- by the nearest eye (it gives the reader's own not, not, under, under, under for both points without the carry): with C, 6,204: not, not, under, not, under; 7,255: not, not, under, under, under. The face before the point is in no case a carried one.
- So python reads the wing's point UNDER with change C (RECKONED eye; 5 of 6 readings at 0.5 to 1). By the rule said first: NO bake. None was made. Edges, drawn points after a bake, jaw: NOT READ.

(3) On paper, not started (RECKONED from the distances above; how it reads drawn UNKNOWN):
- Part: the vest's neck opening on rough's sal_body: the dark faces beside each wing that stand before points 6,204 and 7,255 (not carried ones).
- How far: set back and down by about 25 mm (the point is 23.23 and 23.41 mm from the nearest face at weight 1; about 16 mm would do at 0.75; no weight is named).
- File: a scratch copy of public/assets/men/sal-body.rough.glb under /tmp, made by a script of the kind of the cap's (rest points of named faces moved); the committed file and the body's build untouched.
- Cost to be read if ever started: those faces are 40 to 62 mm triangles, so whole faces move; the edges' 1.5x and the two rows of record would need a read.

NOT DONE by name: the count of (1) by the reader; the bake of change C; the read of the film's waistcoat; line 2 of my six; the vote change; the page on 0743e0b4; the 105 files; the film tier; a page from a nearer eye.
Guard: no hash, count or name in B7095 differs from my paper. B7081 was addressed to "Sal's scene's builder" (the lead's word since: its miss); I am the second builder.

## 85. B7105: the reader's own count over drawn points; the scratch copy of rough with the vest's neck set back 28 mm (Dec 12, written 10:57 AM MT)

Root 2174 MB free (MEASURED: df -m /). Forecast pushed first (e039237f). One unit read, then one make by python and its read. No page, no build, no bake of the yield. Prints: kit/notes/sal2/prints/b7105/.

Misses first.
- (3) at weight 1 the wing's point is STILL UNDER on both sides on the copy (I awaited not under, at 6 in 10; and 4 mm or more, it is 1.91 and 1.56 mm).
- (3) drawn wing corners under the vest at weight 1 go UP on the copy: 81 of 364 against 47 (nearest eye). Not forecast. Why: NOT READ.
- (3) the way of the move is back but not down: +x (-0.022, 0.014, -1.000), -x (0.045, -0.005, -0.999). I awaited back and down.
- (3) edges of the copy's rest against the committed rest: most 1.327x (I awaited under 1.30x). 0 over 1.5 times.
- (3) my forecast "most 1.070x" named the reader's measure; my python measure here is wider (all 5,731 edges, shortening counted too) and reads 1.449x on BOTH files. The reader's own 1.070x was not re-read on the copy.
- Root's low in the make printed 2,179; root after is 2,174 (the copy, 4.4 MB): the low is 2,174.

(2) MEASURED (bash /dev/shm/b7105/w.sh: 32 s, exit 0, 48 lines, root before 2,179, low 2,174; tree at ff16c96a, status 0 after, no scratch file left in tests/):
- rough, the reader's own count over drawn points alone, under the vest at weights 0, 0.25, 0.5, 0.75, 1: 12, 15, 87, 79, 47 of 364; deepest 24.85, 28.82, 34.93, 32.42, 49.37 mm. Forecast 11, 14, 86, 79, 47: each within 1.
- full counts as before: 60, 111, 335, 381, 299 of 1,685. Both pose groups the same numbers.
- film (all its wing corners are corners of a triangle): 158, 421, 661, 391, 134 of 4,381; deepest 26.96, 30.89, 35.69, 40.26, 35.95 mm.

(3) MEASURED (bash /dev/shm/b7105/m.sh: 1 s, exit 0, 10 lines):
- made /tmp/b7105/sal-body.rough.glb, 4,391,260 bytes, sha256 98f2148a45710ff7637231a5a24c4d45db55f69b454ae70a533a13c75c308c8a. Against the committed file: 7,601 points, triangles, yield and colour the same; 75 rest points moved (37 on +x, 38 on -x; 57 of them a corner of a triangle; 12 the full 28.00 mm). KEPT, in no commit.
- the face before each point at weight 1: vest face 56 (+x), 24.70 mm along the line to the eye; vest face 54 (-x), 24.81 mm.
- nearest vest face on the copy, weights 0, 0.25, 0.5, 0.75, 1: point 6,204: 31.28, 22.99, 14.69, 6.39, 1.91 mm (committed 16.67, 4.91, 6.84, 14.80, 23.23); point 7,255: 33.65, 27.10, 17.38, 8.84, 1.56 mm (committed 17.83, 6.16, 5.61, 13.57, 23.41).
- under or not by the nearest eye (RECKONED, not the reader's): both points: not, not, not, not, under (committed: not, not, under, under, under).
- drawn wing corners under the vest by the nearest eye: copy 11, 12, 16, 30, 81 of 364; committed 11, 14, 86, 79, 47.
- edges over 1.5 times, weight 1 against rest on the copy: 0 (of 5,731; 1,520 with a yielding end; most 1.449x; the committed file the same). The copy's rest against the committed rest: 112 changed, 0 over, most 1.327x (5.76 mm now 7.64 mm).
- So at the one distance: the wing's point reads clear at 0.5 and 0.75 and under at 1. No second make.

(4) On paper, NOT GRANTED, not started. ONE drawn read of the copy would take:
- the two rows of record on the collar, unit, with FACES_BODY_DIR at a /tmp folder holding the copy as rough: tests/scene.sal.pitch30-clearance.test.ts (jaw and chin to the wings and the tie, 0 mm or more) and tests/scene.sal.collar-yield-edges.test.ts (1.5x or less); about 60 s, about 5 MB.
- one page, rough tier, from the seat's eye, the collar's weight held at 0.75 and at 1: two stills, cropped to the collar.
- beside a copy under /tmp of the approved "VR Poker - R4 V1 - 2720x1530.png" (the picture the collar's colour row is held to), cropped the same; references/approved not opened for writing.
- seconds and disk: my last rough page took 514 and 517 s, root's low 6 MB under its start (B7015); two stills RECKONED under that; bound 780 s; floors 1,640 / 1,600.

NOT DONE by name: any drawn read of the copy; a second distance; the bake of change C; line 2 of my six; the vote change; the page on 0743e0b4; the 105 files; the film tier; a page from a nearer eye.
Guard: no hash, count or name in B7105 differs from my paper.

## 86. B7110: the two rows of record on the copy; the weight in play; why 81 against 47 (Dec 12, written 11:12 AM MT)

Root 2163 MB free (MEASURED: df -m /; 2,174 before; 11 MB is the folder /tmp/b7110/men). Forecast pushed first (cdac461b). One unit start, then one python read. No page, no build, no make, no bake. Prints: kit/notes/sal2/prints/b7110/.

Misses first.
- (3) how deep: I awaited 1 to 35 mm; the corners under on the copy alone stand 0.33 to 4.56 mm from the nearest vest face.
- (1) I wrote "the rows' own numbers as on the committed file": the rows were not run on the committed file in this start, so that is NOT READ beside it, but for rough's edges 1.070x and laugh's jaw to collar 8.62 mm, which are the committed file's by my earlier prints.
- (1) root's low 15 MB under its start (I said about 16).

(1) MEASURED (bash /dev/shm/b7110/u.sh; ONE start; 42 s, bound 180; exit 0; root before 2,174, low 2,159, after 2,163; tree at ff16c96a, status 0 after; FACES_BODY_DIR=/tmp/b7110/men: rough sha256 98f2148a..., film e173dd0d... the committed one):
- tests/scene.sal.collar-yield-edges.test.ts: 2 of 2 green. rough: 1,520 edges with a yielding end, most 1.070x; film 1.011x.
- tests/scene.sal.pitch30-clearance.test.ts: 2 of 2 green. rough [look-cards]: jaw to collar 10.62 mm, jaw to tie 30.91 mm, cigar to lapel 66.64 mm; rough [laugh]: jaw to collar 8.62 mm, jaw to tie 20.84 mm, cigar to lapel 89.14 mm, cigar to chest 89.11 mm. film as the committed file is.
- Neither row turned red on the copy. Neither row looks at the vest's neck against the wing.

(2) By file, no start (STATED by the code, src/scenes/sal/built/man.ts lines 2747 to 2770, B1815 (2)): on both tiers the page lays no one weight; each frame the weight is the larger of two, held to 0..1: by pitch, a smooth step of the lesser of (head's pitch against the chest / 4.5 deg) and ((head's pitch down to the room - 12) / 12 deg), so 0 at 12 deg and under, 0.5 at 18 deg, 1 at 24 deg and over; by the jaw, (jawOpen / 0.55, 1 at most) times a smooth step of ((pitch - 8) / 8 deg). So a player meets 0 at rest and in level speech, every weight between on the way down, and 1 through the look at his cards (30 deg) and the laugh's start. "Under at 1" is what the look at his cards shows; 0.5 and 0.75 are passed through on the way.

(3) MEASURED (bash /dev/shm/b7110/y.sh; python, no make; 1 s, exit 0), at weight 1, by the nearest eye (RECKONED, not the reader's):
- under on both files 47; under on the copy alone 34; under on the committed file alone 0. 47 + 34 = 81.
- the 34: +x 16, -x 18; 0.33 to 4.56 mm from the nearest vest face (middle 1.72); 4.13 to 41.73 mm from the wing's own point; by number 6185, 6206 to 6211, 6215 to 6217, 6482 to 6486, 6489 on +x and 7257 to 7268, 7533 to 7537, 7540 on -x.
- before every one of the 34 stands a face with a moved corner: 6 faces in all, 17 of their 18 corners moved, none of the 6 moved whole by the full 28 mm, all 6 tilted (corners moved unequally, by 0.00 to 28.00 mm).
- 33 of the 34 stood, on the committed file, behind the plane of the face that now stands before them.
- the 34 that are themselves on a triangle with one of the 75 moved points: 0.
- So the rise is the run-out's: the six half-moved faces tilt and slide over wing corners that lay just beside them near each wing's point, 5 mm deep at most. The 47 are the same corners on both files (40 of them have a moved face before them on the copy).

NOT DONE by name: the page on the copy (not granted); a second distance or a second make; the bake of change C; line 2 of my six; the vote change; the page on 0743e0b4; the 105 files; the film tier; a page from a nearer eye.
KEPT under /tmp, in no commit: /tmp/b7105/sal-body.rough.glb (4.4 MB) and /tmp/b7110/men/ (its copy as rough and a copy of the committed film file, 11 MB).
Guard: no hash, count or name in B7110 differs from my paper.

## 87. B7120: the move for the six faces (34 mm), its make and read, and the one drawn still (Dec 12, written 11:41 AM MT)

Root 2159 MB free (MEASURED: df -m /; 2,163 before; 4 MB is the new copy). Each step said first (13bd94fe, 8cf9c257, 9972f9a0). Two finds in memory, ONE make, ONE page. Prints: kit/notes/sal2/prints/b7120/.

Misses first.
- (4) THE STILL DOES NOT SHOW THE WING'S POINTS. At the first tick where the page's own weight reads 1 (tick 350, action "sip" since 336) a hand stands before the collar: the colour at the px of points 6,204 and 7,255 is 202,115,104 and 205,104,84 (MEASURED on the page); READ BY EYE on the crop, mine, not measured: both px lie on his fingers. I awaited dark at 6 in 10. The drawn look of the wing's point against the vest stays UNKNOWN. The one still is spent.
- (2) no floor of 28 mm or under brings the 34 out (I awaited 20 to 28 mm). The move is 34 mm, past the one distance of B7105, for these places alone.
- (2) I awaited 18 points or fewer; they are 22. I made two finds, not one.
- SLIP: the first find's rounds did not stop when no place was added; mended before the second find (said in 8cf9c257).
- The wing's own points stay under at weight 1 on the new copy (python, nearest eye): nearest vest face 2.39 and 2.20 mm.
- One rest edge of the new copy stands 9.278x against the committed rest (a sliver between a place set back and its still neighbour). Not a row of record; found, not mended.
- (4) root's low 2 MB under its start (I said about 6).

(2) THE MOVE (MEASURED in memory: bash /dev/shm/b7120/s.sh find, then FLO=28 FHI=70 FST=2 bash s.sh find; 2 s each; nearest eye, RECKONED, not the reader's):
- the six faces: vest faces 89, 92, 120, 133, 134, 136 of my list; their rest places: 22 points on 10 places (numbers in the print).
- floor: count under at weight 1: 0 to 18 mm: 81; 19: 71; 22: 60; 24 to 27: 54; 28: 41 (17 of the 34, 1 other); 30: 24 (4 of the 34, 1 other); 32: 20 (1 other); 34 and up to 70: 19, none but the 47's.
- the move: the 22 points held to at least 34 mm from their committed rest places, each along its side's way; 6.00 to 34.00 mm further than on the old copy. Forecast of the count after: 19.

(3) MEASURED (bash /dev/shm/b7120/s.sh make; ONE make; 1 s, bound 120; exit 0; root low 2,159):
- /tmp/b7120/men/sal-body.rough.glb, 4,391,260 bytes, sha256 aad58c493c6abe41290464a645beea572423787ea1f4735172f052ad8eb7026b; 76 rest points moved against the committed file, farthest 34.00 mm; 22 differ from the old copy; triangles, yield, colour the same. The old copy untouched (98f2148a...).
- drawn wing corners under by the nearest eye at weights 0, 0.25, 0.5, 0.75, 1: 11, 12, 15, 13, 19 of 364 (forecast 19 at weight 1: met; old copy 11, 12, 16, 30, 81; committed 11, 14, 86, 79, 47). At weight 1: of the 34 still under 0; others 0; of the 47, 19.
- point 6,204: nearest vest face 48.17, 33.34, 20.14, 14.80, 2.39 mm; not, not, not, not, under. Point 7,255: 45.72, 30.65, 17.38, 13.57, 2.20 mm; not, not, not, not, under.
- edges, weight 1 against rest: 0 over 1.5 times, most 1.449x. Rest against the committed rest: 1 over, 9.278x.

(4) MEASURED (bash /dev/shm/b7120/d.sh; ONE rough page, ONE kept still; 93 s, my bound 300; exit 0; root before 2,159, low 2,157; tree at ff16c96a, status 0 after, no process left):
- the new copy served to the page 1 time (4,391,260 bytes); the body on the page against the copy's rest places at points 4,681, 4,997, 6,204: 0.000 mm apart each; sal_body 7,601 points; nothing in the tree written.
- night 26, from the seat (eye 0, 1200, 900 mm, fov 70), 1280x960; the page played from tick 0, 25 ticks at a time; 16 stills drawn, the last kept; played and drawn in 81.4 s.
- the collar's weight: the page's own; 0.0000 at tick 0; 1.0000 before the kept still and 1.0000 after it; tick 350; action "sip" since 336. Not held by hand.
- point 6,204 at px 664.5, 504.6: colour 202,115,104 (mean of 5x5 px 200,110,95); point 7,255 at px 637.2, 505.4: colour 205,104,84 (mean of 5x5 px 183,119,107).
- the crop (box 540,394 to 760,614): 48,400 px: dark (every channel under 90) 13,370; light (every channel over 150) 3,243; other 31,787.
- READ BY EYE, mine, not measured: a hand stands before the collar from the seat; both marked px lie on its fingers; patches of the collar's light colour show beside the hand under the chin; what they are (wing, band or cap) is NOT READ.
- Files: /dev/shm/b7120/D/S.copy34.rough.png (the still), crop.collar.x4.png, crop.collar.x4.marked.png (the two px ringed).

On paper, NOT GRANTED, not started: a second still of the same copy at the first tick where the page's own weight reads 1.0000 AND the colour at both px is not the hand's (each px read on the page before the still is kept); the same page, cap 150 s of play, bound 300 s, root's low about 2 MB under. How many ticks that takes: UNKNOWN.

NOT DONE by name: a second still; the rows of record on the new copy; a second make; the bake of change C; line 2 of my six; the vote change; the page on 0743e0b4; the 105 files; the film tier; a page from a nearer eye.
KEPT under /tmp, in no commit: /tmp/b7105/sal-body.rough.glb (4.4 MB); /tmp/b7110/men/ (11 MB); /tmp/b7120/men/sal-body.rough.glb (4.4 MB).
Guard: no hash, count or name in B7120 differs from my paper.

## 88. B7126: a second still sought (none found within the cap); the two rows of record on the new copy; the rest edge at 9.278x (Dec 12, written 11:52 AM MT)

Root 2148 MB free (MEASURED: df -m /). Forecast pushed first: 7279b4b8 (WORDS.b7126-second-still-rows-edge.md). Nothing made, baked, built, named, offered, laid, joined or mended; the committed file and the body's build untouched; the three files kept under /tmp untouched.

MISSES AND SLIPS FIRST
- (1) no such tick within the cap (I gave it 5 in 10). The play ran 153.9 s against the cap of 150 s (the last still ended 3.9 s past it): my slip of the loop's test, said here.
- (1) the page's weight does not follow a step alone (0.0000 after the step to tick 350, 1.0000 after a still there), so the way fell to its second branch: a still every 5 ticks. Ticks between were not tried. The hand-bone pre-test was never used (passed over: 0).
- (1) the print keeps the first 12 tries only (ticks 355 to 410); of the other 19 (415 to 505) the count alone is kept: none read weight 1. My script's miss.
- (1) root's low 6 MB under its start, forecast 2.
- (3) forecast missed on four of five lines: the place stood 2.86 mm set back on the old copy (I said 0); its neighbour stands 3.47 mm set back (I said still); it clears at 10 mm (I said 6 mm or less); the count does not rise (I said above 19). Met: the rest edge is 3.00 mm (I said 3 to 6).

(1) ONE rough page, bound 300 s, 163 s in all, exit 0, root before 2,158, low 2,152 (MEASURED: bash /dev/shm/b7126/d2.sh; prints draw.log, draw.json)
- The copy served 1 time, 4,391,260 bytes; the body on the page against the copy's rest places 0.000 mm at points 4681, 4997, 6204. Night 26, eye 0,1200,900, fov 70, 1280x960.
- 33 stills drawn, 31 tried for a keep (ticks 355 to 505 by 5). The page's own weight read 1.0000 at 4 of the 31: ticks 355, 360, 365, 370 (action "sip"); 0.2200 at 375; 0.0000 at 380 to 410; under 0.9999 at each of 415 to 505.
- Colour at the px of point 6,204 / point 7,255 at the four ticks of weight 1: 355: 255,175,144 / 244,155,123; 360: 240,147,115 / 203,109,82; 365: 195,117,110 / 201,124,114; 370: 180,108,104 / 133,96,55. Each is a skin colour by the rule said first (red 120 or more, red over green and over blue by 30 or more).
- RESULT: NO SUCH TICK within the cap; nothing kept, no still file written. Not started again. What stands before the px at those ticks (hand, chin or other): NOT READ. The drawn look of the wing's point against the vest stays UNKNOWN.

(2) The two rows of record on the new copy, as they stand, one start each, FACES_BODY_DIR=/tmp/b7126/men (rough aad58c49..., film e173dd0d... the committed one), FACES_HEAD_DIR=public/assets/men (MEASURED: bash /dev/shm/b7126/u.sh <file> <bound> <tag>; prints r1.txt, r2.txt)
- tests/scene.sal.collar-yield-edges.test.ts: 2 of 2 green, 3 s (bound 61), root before 2,158 low 2,145. Rough: 1,520 active edges, worst 6429-6430 4.11 to 4.40 mm, 1.070x. Film 1.011x.
- tests/scene.sal.pitch30-clearance.test.ts: 2 of 2 green, 44 s (bound 101), root before 2,148 low 2,143. Rough look-cards: jaw to collar 10.62, jaw to tie 30.91, cigar to chest 62.69 mm; laugh: 8.62, 20.84, 89.11 mm. Film (the committed file): 6.94 / 4.44 mm jaw to collar.
- Each number equals the 28 mm copy's and the forecast. Neither row reads the 22 moved points' rest edge: the edges row measures weight 1 against the file's own rest.

(3) The rest edge at 9.278x (python, in memory, no make; 2 s; MEASURED: bash /dev/shm/b7126/e.sh read; print read.txt; counts by nearest eye RECKONED)
- Which: the edge between points 4998 and 5001, at (-77.4, 989.2, 210.1) and (-77.6, 990.5, 212.8) mm, on 1 triangle, a vest face by the gate: 3.00 mm at the committed rest, 27.83 mm on the new copy. The next edges: 1.327x, 1.314x, 1.314x.
- Beside which place: point 5001's (points 4870, 4996, 5001 on one rest place, of the 22), set back 34.00 mm (2.86 on the 28 mm copy); its neighbour 4998 is not of the 22 and stands 3.47 mm set back.
- A smaller set-back of that one place clears it: held to 10 mm the edge reads 1.34x, no rest edge over 1.5 times (most 1.335x), corners under at weight 1: 19, not of the 47: 0. By the mm: 34 to 11 mm: 9.28x to 1.66x (over); 10, 9, 8 mm: 1.34x, 1.02x, 1.37x (clear; count 19, 20, 20); 7, 6, 5 mm: 2.02x, 2.37x, 1.73x (over, the edge shorter than its rest); 4 mm and under: 1.14x to 1.19x (clear; count 22). At 33 to 21 mm the count is 20 with 1 not of the 47. No make of it.

KEPT under /tmp, in no commit: /tmp/b7105/sal-body.rough.glb; /tmp/b7110/men/; /tmp/b7120/men/sal-body.rough.glb (the three, as they were); NEW /tmp/b7126/men/ (11 MB: a copy of the new copy as rough, a copy of the committed film).
NOT DONE: a second page; a make of the 10 mm set-back; a crop (no still kept).
Lists as they stand: unchanged. B1 NOT MET by its letter on nights 14 and 27. Row E MET by print on rough and no more than that. Row (i) green on nights 3 and 7 alone. Found, not mended: the 34 corners; the rest edge at 9.278x.

## 89. B7135: the copy with the one place held to 10 mm: its make, its read, the two rows of record on it; my holding on the seat's view (Dec 12, written 12:03 PM MT)

Root 2137 MB free (MEASURED: df -m /). Forecast pushed first: 63070efb (WORDS.b7135-ten-mm-make-rows.md). Nothing baked, built, named, offered, laid, joined or mended; no page, no still; the committed file and the body's build untouched; the files kept under /tmp before this ruling untouched (sums read before and after: 98f2148a..., aad58c49...; committed rough 0b7ed72f...).

MISSES AND SLIPS FIRST
- (1) the counts at weights 0.5 and 0.75 read 16 and 14 on the made file; I awaited 15 and 13 (at 6 in 10). One more corner under at each than on the 34 mm copy.
- (1) the bound's base: my last make's runner seconds were not kept on paper; I took 2 s (its own print said 0.5 s) and bound 62 s. Said in the forecast.
- No red. No stop.

(1) ONE make, 1 s of bound 62, exit 0, root before 2,147 low 2,147 after 2,143 (MEASURED: bash /dev/shm/b7135/m.sh make; print make.txt)
- Wrote /tmp/b7135/men/sal-body.rough.glb: 4,391,260 bytes, sha256 5e65a66857354c15ca4dad874936b8cbd5099e1783c211fe48558a3fba9b8adc. Against the 34 mm copy 3 points differ (4870, 4996, 5001), each now 10.00 mm set back; the other 19 of the 22 at 34 mm. Against the committed file: 7,601 points, triangles, yield and colour the same; 76 rest points moved, farthest 34.00 mm.
- Read of the made file (nearest eye, RECKONED): drawn wing corners under the vest at weights 0, 0.25, 0.5, 0.75, 1: 11, 12, 16, 14, 19 of 364 (34 mm copy 11, 12, 15, 13, 19; 28 mm copy 11, 12, 16, 30, 81; committed 11, 14, 86, 79, 47). At weight 1: of the 47: 19; of the 34: 0; others 0.
- Rest edges over 1.5 times against the committed rest: 0, most 1.335x (34 mm copy: 1, 9.278x). Weight 1 against its own rest: 0 over, most 1.449x.
- The wing's own points: 6,204 nearest vest face 48.17, 33.34, 20.14, 14.80, 2.39 mm; 7,255 45.72, 30.65, 17.38, 13.57, 2.20 mm; each not under at 0 to 0.75, under at 1. As on the 34 mm copy.

(2) The two rows of record on the made file, as they stand, one start each, FACES_BODY_DIR=/tmp/b7135/men (rough 5e65a668..., film e173dd0d... the committed one), FACES_HEAD_DIR=public/assets/men (MEASURED: bash /dev/shm/b7135/u.sh <file> <bound> <tag>; prints r1.txt, r2.txt)
- tests/scene.sal.collar-yield-edges.test.ts: 2 of 2 green, 3 s (bound 61), root before 2,143 low 2,133. Rough 1,520 active edges, worst 1.070x; film 1.011x.
- tests/scene.sal.pitch30-clearance.test.ts: 2 of 2 green, 43 s (bound 101), root before 2,137 low 2,132. Rough look-cards jaw to collar 10.62, jaw to tie 30.91 mm; laugh 8.62, 20.84 mm.

(3) MY HOLDING, three lines, nothing of it measured beyond what is named
- Seen from the seat at all: UNKNOWN, and I hold it unlikely at full weight: the weight is full only while the head is pitched down by the collar (man.ts 2747-2770), and at each of the four full-weight ticks tried a skin colour stood at both wing px from the seat; the 19 corners' own px were NOT READ, and what the skin is (hand, chin) was NOT READ.
- Where the copy changes the count is the part weights (0.5 and 0.75: 86, 79 to 16, 14), ticks the play passes in a few ticks (375 read 0.22); none of those was drawn, so whether those corners show from the seat is UNKNOWN too.
- Next with the 10 mm copy, if the lead grants it: keep it on scratch, not offered; ONE unit read, no page: in the reader's posed world from the seat's eye (0, 1.20, 0.90), at weights 0.5, 0.75 and 1 on the poses of record, count the wing corners under the vest that have no head or hand triangle before them; if that count is 0 at weight 1 the 19 do not show from the seat and only the part weights are left to weigh. A bake as a rule in the body's build comes after that and on the lead's word alone.

KEPT under /tmp, in no commit: /tmp/b7105/sal-body.rough.glb; /tmp/b7110/men/; /tmp/b7120/men/sal-body.rough.glb; /tmp/b7126/men/; NEW /tmp/b7135/men/ (11 MB: the 10 mm copy as rough, a copy of the committed film).
NOT DONE: a page; a still; the unit read of (3); a film copy; a bake.
Lists as they stand: unchanged. B1 NOT MET by its letter on nights 14 and 27. Row E MET by print on rough and no more than that. Row (i) green on nights 3 and 7 alone. Found, not mended: the 34 corners; the rest edge at 9.278x (both stand on the committed file and the earlier copies as found; the 10 mm copy is scratch).

## 90. B7146: from the seat's eye, the wing's corners under the vest with no head or hand triangle before them, on the committed rough file and on the 10 mm copy (Dec 12, written 12:21 PM MT)

Root 2136 MB free (MEASURED: df -m /). Forecast pushed first: 7289a216 (WORDS.b7146-seat-eye-read.md). ONE unit start: the scratch reader laid in tests/, run, taken out; the tree at ff16c96a, status 0, before and after. No page, no still, no make, no bake; nothing named, offered, laid, joined or mended; the committed file and the body's build untouched.

MISSES AND SLIPS FIRST
- My holding of 12:04 PM (section 89 (3), "unlikely at full weight") does not stand on the poses of record: at weight 1 the seat's eye meets 30 to 43 corners under the vest on the committed file. It rested on the sip's hand; in these poses no hand triangle stands before a corner at the first pose.
- Not read by this reader: an arm, a sleeve, a glass or a card before a corner; the sip of the page is not among these poses. The counts are of straight ways in the posed world, not of a drawn picture.
- No forecast line missed. No red. No stop.

THE READ (MEASURED: bash /dev/shm/b7146/s.sh; 8 s of bound 120, 2 of 2, exit 0, root before 2,136 low 2,132; print l.txt, 174 lines)
- The reader's check: committed, first pose (look-at-his-cards.1 step 0, 30.0 deg): under the vest 87, 79, 47 of 364 at weights 0.5, 0.75, 1: the same as B7105's.
- Poses of record at 29.5 deg and over: 27 (look at his cards 24, laugh 3). Head mount meshes: head, cigar, cigar_3, eyeball_L, eyeball_R, 13,295 triangles. Hand: 752 triangles of sal_body with a corner whose heaviest bone is a hand's or finger's.

| file | weight | under the vest, first pose | of them head before | hand before | NEITHER (the count asked), first pose | NEITHER, least to most over the 27 poses | under, least to most |
|---|---|---|---|---|---|---|---|
| committed | 0.5 | 87 | 4 | 0 | 83 | 62 to 86 | 86 to 88 |
| committed | 0.75 | 79 | 6 | 0 | 73 | 60 to 79 | 79 to 81 |
| committed | 1 | 47 | 7 | 0 | 40 | 30 to 43 | 30 to 53 |
| 10 mm copy | 0.5 | 17 | 4 | 0 | 13 | 6 to 16 | 16 to 18 |
| 10 mm copy | 0.75 | 14 | 6 | 0 | 8 | 6 to 14 | 14 to 17 |
| 10 mm copy | 1 | 19 | 7 | 0 | 12 | 10 to 14 | 12 to 22 |

- On each file, at each weight, each of the 27 poses has some (27 of 27).
- Of all 364 drawn wing corners, under or not, at the first pose: a head triangle before 266, 269, 270; a hand triangle before 0; neither 98, 95, 94 (the same on both files). Over the poses neither: 76 to 109. A hand triangle stands before one corner or more on 30 of the 162 lines.
- The wing's own points 6,204 and 7,255: no head or hand triangle before either on any line. Committed: both under at 0.5 and 0.75 on 54 of 54 lines. The 10 mm copy: neither under at 0.5 and 0.75 on 54 of 54 lines. At weight 1, the same on both files: both under on 21 of the 27 poses, one on 2, neither on 4.
- The python's count by the nearest eye (16, 14, 19) against this reader's at the first pose (17, 14, 19): 1 apart at 0.5.

(2) MY HOLDING, three lines, nothing of it measured beyond what is named
- The seat's eye meets some on the committed file, so by this read I would not drop the copy: the count met falls 83 to 13, 73 to 8, 40 to 12 at the first pose. Whether that mends anything seen: UNKNOWN, no still of it is kept; and the wing's own two points stay under at weight 1 with nothing before them.
- A bake would take: files: a scratch copy of scripts/add-sal-collar-yield.mts (543 lines) given one step more that sets the vest's neck points of rough's sal_body back at rest (the 76 points of the copy), writing a /tmp copy of sal-body.rough.glb; the rest shape itself is the body's build's (pipeline/blender/sal, not mine), so whether the step lies in my script or theirs is the lead's to say. Film has sal_waistcoat as its own mesh: no rule for it is written or read (NOT DONE; committed film read 158, 421, 661, 391, 134 of 4,381 under).
- Seconds: the script's own seconds NOT READ this session (UNKNOWN); the python make is 1 s. To read again: the two collar rows (46 s), then tsc and every file of tests/scene.sal.* and tests/world.sal.* (106 files; 30 of them read the body file by rg -l), among them the five that hold a sum and a body path (scene.sal.collar, scene.sal.collar-cap, scene.sal.joined, scene.sal.engine-integration, world.sal.bodymask: whether they pin rough's sum NOT READ), and npm run sal:roughcloth for rough.cloth.json. No bake without the lead's word.

KEPT under /tmp, in no commit: /tmp/b7105/sal-body.rough.glb; /tmp/b7110/men/; /tmp/b7120/men/sal-body.rough.glb; /tmp/b7126/men/; /tmp/b7135/men/. Nothing new.
NOT DONE: a page; a still; a film copy; a bake; the read of an arm, sleeve, glass or card before a corner.
Lists as they stand: unchanged. B1 NOT MET by its letter on nights 14 and 27. Row E MET by print on rough and no more than that. Row (i) green on nights 3 and 7 alone. Found, not mended: the 34 corners; the rest edge at 9.278x.

## 91. B7158: the pair of stills at the first pose of record (committed, the 10 mm copy); which test files pin rough's sum; what the reader needs for film; my holding (Dec 12, written 12:41 PM MT)

Root 2136 MB free (MEASURED: df -m /). Forecasts pushed first: 7f46f908 (the pair), 90bc6847 (the pale px count). Two page starts, one at a time. No make, no bake, no build; nothing named, offered, laid, joined or mended; the committed file and the body's build untouched; no file of the tree written; the tree at ff16c96a, status 0.

MISSES AND SLIPS FIRST
- Px differing between the pair: 4,868; I awaited 200 to 3,000. Pale px on the copy over committed: 869 more; I awaited 1,000 to 2,500 more.
- How the page holds the pose is mine and was said in the forecast before the starts, not ruled: the page's copy of src/scenes/sal/built/man.ts was given the row's own "play" in the browser alone by the page's route (one line as served: "const play = o.play;"), and Sal's part of the page's world was set as the row sets it. If the lead rules that out, the two stills are dropped by name.
- Whether the page's pose is the row's to the mm beyond clip, step, pitch and weight: NOT READ.
- No red. No stop.

(1) THE PAIR (MEASURED: bash /dev/shm/b7158/p.sh A committed; bash /dev/shm/b7158/p.sh B copy10 /tmp/b7135/men/sal-body.rough.glb; 33 s and 32 s of bound 300, exit 0 each, root 2,136 low 2,134 each; python3 /dev/shm/b7158/diff.py; python3 /dev/shm/b7158/pale.py)
- Both pages: night 26, tick 0, rough, from the seat ("eyes", eye 0,1200,900, fov 70), 1280x960; Sal was idle; pose sal.action.look-at-his-cards.1 step 0; the head mount's pitch 30.0 deg (11.6 before the pose); the page's own collar weight 1.0000; px differing between the two stills of the pose on the one page: 0.
- Page A: the tree's committed body file (34.000 mm from the copy at points 4681 and 4997). Page B: the copy served 1 time, 4,391,260 bytes, 0.000 mm at three points.
- Px differing: any channel 4,868 of 1,228,800; by more than 8: 2,175; by more than 24: 1,772; the greatest 156. Every one in the box x 586 to 694, y 446 to 545 (109 by 100 px). Over 8: left of the wing points' mid line (x 639.4) 1,362, right 813; by bands of 20 px down from y 440: 23, 361, 715, 778, 297, 1; within 10 / 20 / 40 px of point 6,204: 63 / 235 / 1,181; of 7,255: 98 / 491 / 1,712.
- The wing's own points, the same px on both stills: 6,204 at (653.3, 496.4), colour 66,20,27; 7,255 at (625.6, 496.4), colour 61,17,24. No hand before them here.
- Pale px (r 200, g 150, b 110 or more; the skin's light side passes it too) in the cut of 16,236 px: committed 831 (left 405, right 426), the copy 1,700 (left 995, right 705); pale on the copy and not on committed 926; pale on committed and not on the copy 57. Pale px at y 494 and below: committed 4, the copy 319. The box of the pale px: committed x 603 to 675, y 446 to 494; the copy x 589 to 693, y 446 to 509.
- READ BY EYE, mine, not measured: on the committed still two small pale wedges stand beside the tie's knot, the vest is dark below them, and two marks of a few px stand on the vest out from the wedges. On the copy a pale patch stands at each side of the tie where the committed still is dark, and the tie's striped part runs wider and further down. I say nothing of the look.

(2) MAILED 12:40 PM, copies only (under /dev/shm/b7158/M, in no commit): S.committed.rough.png and S.copy10.rough.png (seat's eye, rough, 1280x960); cut.collar.x3.pair.png (x 574 to 706, y 434 to 557 at three times, three panels: committed, the copy, the copy with differing px marked; sheet 1212x397).

(3) BY FILE, no start (MEASURED: rg and sed over the tree at ff16c96a)
- tests/scene.sal.collar.test.ts 200-210: PINS rough's sum: sha256 of public/assets/men/sal-body.rough.glb must equal from.sha256 of src/scenes/sal/built/rough.cloth.json; the mend it names is npm run sal:roughcloth.
- tests/scene.sal.collar-cap.test.ts 64-79: PINS the rough body, the cap's depth aside: body.sha256CapAsItStood of src/scenes/sal/built/rough.cap.json against the body at builtPaths("rough"); the mend it names is npm run sal:cap.
- tests/world.sal.bodymask.test.ts 22-36, 84-89: does not pin rough; it pins 11 film inputs to the Film Lab record (written 12 at first: my miscount, mended on paper 12:42 PM), among them public/assets/men/sal-body.film.glb and src/scenes/sal/built/man.ts.
- tests/scene.sal.joined.test.ts 69-80, 156 and tests/scene.sal.engine-integration.test.ts 501: sums over bone numbers, no file's sum.
- The reader for film: the tier's branch as in B7105's reader: wings' corners from sal_shirt (no UV filter), the vest from sal_waistcoat (its own mesh, y 0.75 and over), the film head; hands and head mount as now (every skinned mesh outside the head mount by heaviest bone; every mesh under it). About 15 lines. The committed film file can be read so at once (bound 120 s; B7105's film read took about 25 s). A film copy cannot: no rule says which points of sal_waistcoat are set back; NOT DONE.

(4) MY HOLDING after the pair, three lines, nothing of it measured beyond what is named
- Seen at the seat's size: yes; the change stands in a box of 109 by 100 px of the 1280x960 still, 2,175 px by more than 8.
- What the copy does there, by the count and by my eye: it does not take px away, it adds them: the corners it brings out from under the vest are drawn, so pale px rise 831 to 1,700 and stand where the committed still has the dark vest (319 against 4 at y 494 and below). "Under the vest" on the committed file is cloth not drawn at this pose, not a mark I can point to in its still beyond the two small ones named.
- Drop or bake: I would drop the copy and bake nothing, on this pair; the count under the vest is then no fault by itself and the wing rows stand as found. If the lead reads the pair otherwise, the trial is as section 90 (2) describes, and both pinned files (rough.cloth.json, rough.cap.json) go red until their commands run.

KEPT under /tmp, in no commit, nothing new: /tmp/b7105/sal-body.rough.glb; /tmp/b7110/men/; /tmp/b7120/men/sal-body.rough.glb; /tmp/b7126/men/; /tmp/b7135/men/. Under /dev/shm/b7158 (not root): the two stills and the cut.
NOT DONE: a film read; a film copy; a bake; a still at weight 0.5 or 0.75 (the page does not draw them at a pose of record).
Lists as they stand: unchanged by me. B1 NOT MET by its letter on nights 14 and 27. Row E MET by print on rough and no more than that. Row (i) green on nights 3 and 7 alone. Found, not mended: the 34 corners; the rest edge at 9.278x. The drawn look of the wing's point against the vest: a still at weight 1 with no hand before the points is now kept (committed; colour at the two px 66,20,27 and 61,17,24); whether that closes the UNKNOWN is the lead's to say.

## 92. B7167: the film read from the seat's eye; one film still at the first pose of record; what is open on Sal's scene, worst first at the seat, and my pick (Dec 12, written 12:58 PM MT)

Root 2135 MB free (MEASURED: df -m /). Forecast 7cd1495a pushed first. One unit read, then one page start; nothing else started. Nothing named, offered, laid, joined or mended; the committed files and the body's build untouched; the tree at ff16c96a, status 0. By B7167 (2) the 10 mm copy is DROPPED, nothing baked; by B7167 (1) the page as I held it is taken as a page for this read, scratch, no proof of record.

MISSES AND SLIPS FIRST
- The film page took 249 s of its 300 s bound (3 stills in 237.0 s); I awaited 30 to 150 s.
- The unit read finds a triangle of another mesh before each of the wing's own points (5522, 7719) at weight 1 on 27 of 27 poses; which mesh: NOT READ (the reader names the mesh only for corners under the vest). The colour at their px on the film still is 85,21,31 and 93,23,35.
- My mail of 12:55 PM gave the film still's pale px by side as 455 and 420; by the split of B7158's own script they are 447 and 428 (one column of px; the sum 875 stands).
- After the still I read two looser pale counts (r 160, r 180) not said in the forecast; not used, not kept.
- GUARD: B7167 (3) says "your rough count of B7158"; on my paper that count is B7146's (section 90). Mine stands; I took B7146's.
- No red. No stop.

(3) ONE unit read, film, the committed file alone (MEASURED: bash /dev/shm/b7167/f.sh; exit 0, 16 s of 120, root 2,135 low 2,131; print prints/b7167/l.txt, 88 lines)
- Seat's eye (0, 1.20, 0.90); 27 poses at 29.5 deg and over (24 of look-at-his-cards, 3 of laugh; 2 and 25 left out); weights 0.5 / 0.75 / 1; wings' drawn corners of sal_shirt 4,381 (none moved and not drawn); vest (sal_waistcoat, y 0.75 and over) 1,974 triangles; meshes with the yield sal_shirt, sal_tie.
- The check held: first pose (sal.action.look-at-his-cards.1 step 0), under the vest 661 / 391 / 134 (B7105's print).
- Under the vest with NEITHER head nor hand before: first pose 620 / 347 / 76; over the poses 526 to 629 / 291 to 379 / 57 to 102; some on every pose at every weight. Under the vest over the poses: 608 to 703 / 297 to 449 / 101 to 161. (Rough committed, section 90: 83 / 73 / 40 of 364.)
- Of those with neither, another mesh's triangle before: none, but on one pose at 0.5 (sal_body 31; nothing read before there 495). The shirt's own triangles before a corner: not read.
- Of all 4,381 at the first pose: head before 3,335 / 3,436 / 3,470; hand before 0; neither 1,046 / 945 / 911.
- The wing's own points under the vest: at 0.5 both on 27 of 27 poses; at 0.75 point 5522 on 4 poses, 7719 on 9; at 1 on none.
- Head mount 52,027 triangles (8,998 in the wings' box as the eye sees it); 2,516 triangles with a hand corner (sal_body 1,652 corners, sal_ring 153), none in the box.

(4) ONE page start, film, the committed files (MEASURED: bash /dev/shm/b7167/p.film.sh F committed; exit 0, 249 s of 300, root 2,135 low 2,129; python3 /dev/shm/b7167/pale.film.py)
- Night 26, tick 0, from the seat ("eyes", eye 0,1200,900, fov 70), 1280x960; ready 9.2 s; Sal was idle; the pose held as on the rough pages; the head mount's pitch 30.0 deg at both stills (11.6 before); the page's own collar weight 1.0000 (0.0000 before); px differing between the two stills of the pose: 0.
- Point 5522 at px (652.5, 496.6), colour 85,21,31; point 7719 at (626.3, 496.6), colour 93,23,35.
- Pale px in the cut x 574 to 706, y 434 to 557 (16,236 px): film 875 (left 447, right 428; box x 605 to 673, y 445 to 495; 9 at y 494 and below); rough committed 831 (405, 426; 4).
- READ BY EYE, mine, not measured: two pale wedges beside the tie's knot, the vest dark below them with two buttons; the two small marks on the vest of the rough still I do not find on the film still. I say nothing of the look.
- MAILED 12:55 PM, copies only (under /dev/shm/b7167/M, in no commit): S.committed.film.png (seat, film, 1280x960); cut.collar.x3.film.png (the cut at three times, film, 396x369).

(5) WHAT IS OPEN ON SAL'S SCENE, worst first as the seat sees it. The order is my holding, not measured. Where a line rests on my paper and was not read again today it says STATED.
1. The head's fall on the keys' part, and its steps. On the standing build d13ae142 the fall's most is 42.64, 35.00, 35.00, 35.00 deg on nights 16, 21, 28, 29 where the bar is 30.0, with 9, 6, 5, 6 whole steps over 2.0 deg; on the third trial ff957454 30.00 and 6, 4, 3, 4 (STATED: section 63). The trial keeps 31 whole steps over 2.0 deg on twelve nights: 20 where the lean moves the trunk under the neck, 11 where the face's pitch moves alone (STATED: section 64). At the seat it is the head: between two trials 12,000 to 31,000 px a still differ (STATED: sections 71, 73). What it takes: the third trial offered (below); the 20 are the lean's, not slowed or capped by ruling; the 11 are the faces' side.
2. The look's own steps at +88 and past it (up to 5.52 deg), the +16 steps, the head's rise on the way back on night 14, the paler head (STATED: section 66 and the found list). At the seat: the head again. What it takes: the faces' owner and the lamp's; not mine, nothing goes from me.
3. The reach: NOT MET by name on all four nights; rows (h), the no-hand rows, (f), (g), (j) on nights 3, 7, 11, 12 RED BY NAME; the short action on night 11 green on c2ad106d alone (STATED: section 10 as rewritten Dec 11). At the seat: his right hand and the keys on the felt. What it takes: no road of my paper has a forecast inside every bar (section 28); c2ad106d is one line of the table owner's file and stays on its branch by ruling.
4. B1 NOT MET by its letter on nights 14 and 27 (32.3 and 32.8 mm against 30 on the action's first tick); row E MET by print on rough and no more than that. At the seat: one tick's step of his hand. What it takes: the lead's word on the reading beside B1 (section 54.4, words only), and a film read of row E; neither granted.
5. Row (i) green on nights 3 and 7 alone; night 7's 15.1 mm UNKNOWN by name; skin against the rail UNKNOWN. At the seat: his right elbow at the table's edge. What it takes: one unit read of skin against the rail; not granted, not chased.
6. The collar's wings under the vest. At weight 1 the two stills (rough, film; committed) show two pale wedges and, on rough alone, two marks of a few px. At weights 0.5 and 0.75 the wing's own points are under the vest by the unit reads (rough both; film both on 27 of 27 poses at 0.5) and NO still at those weights exists: the page passes them only on the way in and out. What it takes: ONE page with a still at a tick where the page's own weight is between 0.4 and 0.8 (rough about 35 s, film about 250 s); until then whether the point is seen going under is UNKNOWN. The 10 mm copy is dropped; the rule itself (line 2 of my six) is not taken up.
7. Found, not mended, with nothing of them found in a still of mine: the 22 cap points (not drawn), the 34 corners, the rest edge at 9.278x. What it takes: nothing now.

MY PICK: line 1, the third trial ff957454. It is the largest at the seat by px and the one open thing with a built trial whose forecast lines held.
WHERE ff957454 STANDS (MEASURED today: git merge-base --is-ancestor, git log d13ae142..ff957454, git diff --stat, git ls-remote; the rest STATED from sections 62 to 66):
- On agent/sal2-lean-solved-trial, scratch, not offered. It is d13ae142 plus two commits: a2d474ec (the keys' lean at its own pace) and ff957454 (the share's pitch solved where it was summed); against d13ae142: man.ts and keys.ts, 22 lines in, 1 out. d13ae142 is itself a scratch trial on 6a6963ec (man.ts, 14 in, 1 out).
- tsc exit 0 on it; the 105 scene and world files: 97 exit 0, 8 red files with the same 34 red rows as c2ad106d's print and none other (one file was stopped from outside on its first run and read 10 of 10 on its second); the all-digit read on twelve nights; strips on rough, nights 14, 21, 26.
WHAT STANDS BETWEEN IT AND AN OFFER:
- The lead's word: by ruling it is not offered, and the lead calls nothing MET.
- Its base: neither ff16c96a nor ff957454 is the other's ancestor and their trees differ in 39 files (among them 6 of src/faces, 4 of src/scenes/table, 3 of src/scenes/men, none mine); main's top 75c6278e is not in my clone (NOT READ). The three commits would be carried onto the tree the lead names, and tsc and every scene.sal and world.sal file read there.
- The 8 red files are red on its base too; an offer carries them unless the lead rules whose they are.
- The film tier is not read on it (not granted; a film night's page took 734 and 742 s).
- The readers' vote between it and the hair trial is not taken (the sheet is with the lead).
- B1 stays NOT MET with it; it does not touch B1.

KEPT under /tmp, in no commit, nothing new: /tmp/b7105/sal-body.rough.glb; /tmp/b7110/men/; /tmp/b7120/men/sal-body.rough.glb; /tmp/b7126/men/; /tmp/b7135/men/ (the dropped 10 mm copy; not deleted: no word names it). Under /dev/shm (not root): b7158/A, B, M (kept until the lead has looked, B7167 (2)); b7167/F, M.
NOT DONE: which mesh lies before the wing's own points at weight 1 on film; a still at weight 0.5 or 0.75; a film copy; a bake.
Lists as they stand: unchanged by me. B1 NOT MET by its letter on nights 14 and 27. Row E MET by print on rough and no more than that. Row (i) green on nights 3 and 7 alone. Found, not mended: the 34 corners; the rest edge at 9.278x.

## 93. B7180: one rough page at a mid collar weight (three stills); the third trial already stands on 0743e0b4; the sheet; what keeps the 31 (Dec 12, written 1:16 PM MT)

Root 2135 MB free (MEASURED: df -m /). Forecasts pushed first: 3528c640 (the page), ad3fb0da (the px read). One page start; nothing else started. Nothing baked, named, offered, laid, joined or mended; no file of record, test or limit changed; the tree at ff16c96a, status 0.

MISSES AND SLIPS FIRST
- How the tick was found is mine, said in the forecast before the start, not ruled: the page's copy of src/capture/api.ts was given, in the browser alone, one line more (__pose: the scene's own draw of the world with no picture made), and the weight read at every tick. If the lead rules it out, the three stills are dropped by name.
- The page printed the vest's colour low on the vest (px 600, 545: 34,16,21), which lies badly beside the points; the vest beside each point was then read by python over the stills.
- My section 92 said of ff957454 that "the three commits would be carried onto the tree the lead names" and named ff16c96a beside it. Read today: 0743e0b4 is an ancestor of ff957454; the trial stands on it already (below). And I named "the readers' vote" as standing between the trial and an offer: by B6993 the hair trial is closed, so that vote decides nothing for the third; the line is withdrawn (below).
- No red. No stop.

(2) THE PAGE (MEASURED: bash /dev/shm/b7180/m.sh; exit 0, 45 s of 300, root 2,135 low 2,133; python3 /dev/shm/b7180/px.py; prints prints/b7180/)
- Night 26, rough, the committed files, from the seat ("eyes", eye 0,1200,900, fov 70), 1280x960; ready 7.1 s; 1,090 ticks stepped, each posed with no picture, in 32.7 s; the weight at tick 0: 0.0000 after a still and after the pose alone; the greatest met 1.0000.
- Ticks with the page's own weight 0.4 to 0.8: 7: 340 (0.6042) and 341 (0.7933) in a sip; 566 (0.7420), 1008 (0.4089), 1009 (0.6037), 1010 (0.7724), 1090 (0.7399) idle; pitch 17.4 to 21.0 deg.
- Three stills kept; at each the weight after the still is the weight after the pose alone to four places.
- Tick 1010 (weight 0.7724, pitch 20.3 deg, nearest hand bone before a point 48 px): point 6204 at px (657.8, 501.4), colour 93,56,65, the vest beside it 87,52,59: AS THE VEST (within 12 in every channel). Point 7255 at (621.1, 501.4), colour 181,122,92, the vest beside it 82,48,56: not as the vest, not pale.
- Tick 1090 (0.7399, 20.0 deg, 48 px): point 6204 at (658.5, 496.3), 93,57,65, vest beside 90,54,62: AS THE VEST. Point 7255 at (620.4, 496.3), 93,57,65, vest beside 88,53,61: AS THE VEST.
- Tick 340 (0.6042, 18.8 deg, a hand bone 14 px from a point): 6204 at (674.9, 500.9), 87,52,61; 7255 at (632.1, 502.3), 208,121,110; the px beside 7255 is the hand's (250,186,160). Not read further.
- By the way to the eye, on the page (the unit readers' test; 218 to 247 vest triangles): both points UNDER the vest on all three.
- In the 15x15 px about each point at ticks 1010 and 1090: as the vest 84 to 115, pale 35 to 37, the rest 74 to 104 of 225.
- READ BY EYE, mine, not measured: at ticks 1010 and 1090 the pale wedges beside the tie's knot are wider than at weight 1, and on each side a thin short mark stands on the vest out from the wedge, near the point's px; at tick 340 fingers stand before the left of the collar. I say nothing of the look.
- So, by the px: at a mid weight with no hand before, the wing's own point is drawn as the vest on three of four readings (under the vest), and on the fourth (7255, tick 1010) its px lies on one of the thin marks.
- A film page of the same, my holding: it would tell one thing more: whether the thin marks are drawn on film at a mid weight (the film still at weight 1 has none that I find). One start, the same tool with tier film, ticks 1010 and 1090 alone; RECKONED 150 to 250 s (a film still took 79 s), bound 300 s. Not granted.
- MAILED 1:14 PM, copies only (under /dev/shm/b7180/M, in no commit): the three stills and their three cuts (x 574 to 706, y 434 to 557 at three times, 396x369).

(3) (i) THE THREE COMMITS AND 0743e0b4 (MEASURED: git merge-base, git log 0743e0b4..ff957454, git show --stat, git ls-tree; a dry patch on a copy of 0743e0b4's man.ts under /dev/shm; no start)
- 0743e0b4 is an ancestor of ff957454. The trial stands on it already, seven commits over it: 65ae1d7d (the keys' eight files laid onto 0743e0b4: sal's handsteps.ts, keys.ts, man.ts; the table's handsteps.ts, index.ts, keysend.ts; tests/scene.sal.keys-part.test.ts, tests/table.keysend.test.ts), a484f8f5 (the keys' part on whole steps alone; three files of sal's; on my CLOSED NOT MET list), eed29ba4 and 6a6963ec (the rows, one test file), then d13ae142, a2d474ec, ff957454. In all 8 files, 1,270 lines in, 3 out.
- The three alone do not stand on 0743e0b4: every line of theirs lies in the keys' part. keys.ts is not on 0743e0b4 (a2d474ec's five lines in it have no file to meet); of the five hunks of man.ts three fail on 0743e0b4's man.ts (d13ae142's two, in the keys' lines; a2d474ec's import from ./keys); the two that lay (the share, then its solved pitch) stand inside "if (isKeysPlan)" and read two numbers of keys.ts.
- So a carry of the three is a carry of the seven, and that is ff957454 as it stands. Files that would meet by hand: none against 0743e0b4 itself. One file was met by hand in every read of mine on it: the table owner's src/scenes/table/keysend.ts of 7ed25e2f (17 lines in, 4 out against the lay's), laid in the working tree alone, in no commit of the trial. If the joined tip has moved past 0743e0b4 (NOT READ), what meets is whatever changed man.ts and the three table files since.
- Forecast of seconds, were it read again as scratch: the type check 5 to 10 s (6 s read on d13ae142); the scene.sal and world.sal files, 105 on ff957454 (104 on 0743e0b4 and the keys-part file), one at a time, 5,900 to 6,300 s (6,105 s read on the third trial, 5,933 s on the hair trial; STATED: sections 62.4, 68). That read exists for ff957454 with keysend.ts of 7ed25e2f laid: 97 exit 0, 8 red files with 34 red rows, the same as c2ad106d's print.
- What that means for an offer, my holding: the third trial cannot be offered apart from the keys' part; it is a change within it. The keys' part's own rows are RED BY NAME (the reach on four nights, rows (h), the no-hand rows, (f), (g), (j)).

(3) (ii) THE VOTE I NAMED
- The sheet: prints/b6971/sheet.b6971.png (section 72, B6971 (2)): four rows by lot from the stills of nights 21 and 14, rough; the third trial's strip and the hair trial's side by side; its key with the lead alone. No question is drawn into the sheet and my paper words none: the question was the lead's to put. Whether it was put to any reader and what came back: UNKNOWN to me.
- It is not the vote of B7062 and B7071 (the bake script's vote for the collar's rule), which stays as on paper.
- By B6993 the hair trial 443fbe65 is closed for the collar, NOT MET. So the sheet's choice is no longer open and stands between the third trial and nothing; I withdraw that line of my list.

(3) (iii) WHAT KEEPS THE 31 FROM BEING FEWER (STATED from sections 64.3, 64.4, 65, 66, 67, 75; not read again today)
- The 20 of the lean: the trunk under the neck changes by more than 2.0 deg in the step (keys.ts 119 to 122: the need times armWeight, 0.352, 0.896, 1 at +4, +8, +12; largest 15.97 deg in one step). By ruling the lean is not slowed or capped for them. A hold laid on the face's pitch can take up part: the lift's most 20.00 deg runs out at +16 on five nights.
- The 11 of the face's pitch alone: the look's own turn; five of them at +88, past the part's end, where no plan of the keys stands. The way that paces the look is the faces' side, not opened.
- What my own file could do was tried: A (55460d3f, the fall's change held to 2.0 deg a whole step) leaves 12 by the whole-step reader and costs 9.00 deg of the look at the touch on five nights; C (33cc73f1) leaves 10; both lay the fall at 2.0, not under it, so the all-digit read counts 54 and 56 over 2.0 (12 and 10 over 2.0001). The hair trial 443fbe65 leaves 10 to +88 and is closed for the collar, NOT MET: its hold takes the collar's wings under the vest on the way home and bares the neck on the way in.
- So: fewer than 31 has been built three times on scratch; what keeps it from standing is that each such build is closed or not offered, the rule on the lean, and the faces' side past +88.

KEPT under /tmp, in no commit, nothing new: /tmp/b7105/sal-body.rough.glb; /tmp/b7110/men/; /tmp/b7120/men/sal-body.rough.glb; /tmp/b7126/men/; /tmp/b7135/men/ (the dropped 10 mm copy, kept by B7180 (4)). Under /dev/shm (not root): b7158/A, B, M; b7167/F, M; b7180/R, M, c (the copy of 0743e0b4's man.ts and three patches).
NOT DONE: a film page at a mid weight; which mesh lies before the wing's own points at weight 1 on film; whether the joined tip has moved past 0743e0b4.
Lists as they stand: unchanged by me. B1 NOT MET by its letter on nights 14 and 27. Row E MET by print on rough and no more than that. Row (i) green on nights 3 and 7 alone. Found, not mended: the 34 corners; the rest edge at 9.278x; and now by name: the thin marks on the vest beside the collar at a mid weight on rough (ticks 1010, 1090 of night 26), READ BY EYE, with point 7255's px on one at tick 1010.

## 94. B7190 (4): one film page at ticks 1010 and 1090 of night 26; the marks on the vest are not the wing's own points (Dec 12, written 1:49 PM MT)

Root 2135 MB free (MEASURED: df -m /). Forecast 9a517bba pushed first. One page start. Nothing baked, named, offered, laid or mended; no file of the men's, the table's or the keys' touched; the tree at ff16c96a, status 0.

MISSES AND SLIPS FIRST
- SLIP in section 93 and in its ADDED line: I wrote that point 7255's px at tick 1010 "lies on one of the thin marks" (and "on a thin mark that stands on the vest"). It does not. With a ring drawn at each point's px on the cuts (python, a working view), both of the wing's own points sit at the wing's lower tip beside the tie, on both tiers; the tan marks on rough stand out on the vest, about 12 to 16 px from the point's px (READ BY EYE). Section 93's words are left as written; this line sets them right.
- Forecast missed twice: under the vest by the way to the eye on 2 to 4 of 4: 1 of 4. Own px as the vest on 2 to 4 of 4: 1 of 4.
- GUARD: B7190 names 6204 and 7255 on film; those are the rough mesh's numbers. On film the wing's own points are 5522 and 7719 of sal_shirt (section 92); my paper stood and the page read those.
- The page counts 3,256 triangles on sal_waistcoat; section 92 says 1,974. Which is right: NOT READ.
- The ring view was a python read over stills already drawn that my forecast did not name (it named the px read and the cuts). Said here.
- No red. No stop.

THE PAGE (MEASURED: bash /dev/shm/b7190/mf.sh; exit 0, 193 s of 300, root 2,135 low 2,128; python3 /dev/shm/b7190/pxf.py; prints prints/b7190/)
- Film, night 26, the committed files, the seat ("eyes", eye 0,1200,900, fov 70), 1280x960; ready 12.0 s; the same one line more in the page's copy of api.ts as B7180's, in the browser alone, in no commit; 1,090 ticks stepped, each posed with no picture; the stills 100.3 s and 70.0 s.
- The page's own weight 0.7724 at tick 1010 and 0.7399 at tick 1090 after the pose alone and after the still: rough's to four places. Pitch 20.3 and 20.0 deg. Nearest hand bone before a point 49 and 48 px. Meshes with the yield: sal_shirt, sal_tie.
- Tick 1010: point 5522 at px (657.1, 501.7), colour 178,121,95, the vest beside it 74,41,51: neither as the vest nor pale; by the way to the eye not under the vest. Point 7719 at (621.7, 501.7), 95,40,35, vest 75,41,51: neither; not under.
- Tick 1090: point 5522 at (657.8, 496.7), 87,49,60, vest 82,46,55: AS THE VEST; not under. Point 7719 at (621.0, 496.7), 199,142,106, vest 78,43,53: neither; UNDER.
- By count: as the vest 1 of 4, pale as the collar 0 of 4, neither 3 of 4. In the 15x15 px about each point: as the vest 72 to 122, pale 27 to 29, the rest 74 to 125 of 225.
- Pale px in the cut (x 574 to 706, y 434 to 557): 1,563 at tick 1010 (782 left of column 65, 781 right); 1,860 at tick 1090 (964, 896).
- The film points fall within 1 px of rough's at both ticks (tick 1010: rough 6204 at 657.8, 501.4 and 7255 at 621.1, 501.4; film 5522 at 657.1, 501.7 and 7719 at 621.7, 501.7).
- READ BY EYE, mine, not measured: on neither film cut does a tan mark stand out on the vest; the brown line on each wing of rough is not there; a faint thin line runs beside the tie on each wing. I say nothing of the look.

WHAT DIFFERS BY FILE (STATED from a read of the script's lines, not run)
- public/assets/men/sal-body.rough.glb: one mesh, sal_body (7,601 points), holds shirt, collar, tie and vest; its yield is laid by scripts/add-sal-collar-yield.mts lines 396 to 541, each index-joined piece classed whole by a vote against the film's shells.
- public/assets/men/sal-body.film.glb: the collar on sal_shirt (8,557 points), the tie on sal_tie, the vest its own mesh sal_waistcoat; the yield laid on the shirt's own shells, lines 290 to 393.
- At the two points themselves the tiers agree to a px. The marks lie beside them; my holding is that they are small pieces of rough's one mesh that the vote classed apart from the wing. Which pieces: NOT READ.

MAILED 1:48 PM, copies only (under /dev/shm/b7190/M, in no commit): the two film stills, their two cuts at three times (396x369), and the ring view (1066x994: the cut at four times, film above, rough below).
KEPT under /dev/shm (not root): b7190/R, M, f. Under /tmp nothing new.
NOT DONE: which pieces of sal_body draw the marks; a px count of the marks; which triangle count of the vest is right.
Lists as they stand: unchanged by me. The line added in section 93 to found, not mended, reads rightly so: the thin marks on the vest beside the collar at a mid weight on rough (ticks 1010, 1090 of night 26), READ BY EYE, about 12 to 16 px out from the wing's own points; film at the same ticks shows none.

## 95. B7210: the marks on rough's vest are 21 tan pieces a side that the tie-colour gate sent with the knot; on a throwaway copy with them given the wing's turn the mark px go to 0 (Dec 12, written 2:28 PM MT)

Root 2134 MB free, memory available 6762 MB (MEASURED: df -m /, free -m). Forecasts pushed first: 96020354 (the reads by file and by px), 0e103e3e (the copy and the start), 52a59679 (a second patch rule). One make, one page start. Nothing baked into a file of record, named, offered, laid or mended; no file of the men's, the table's or the keys' touched; the tree at ff16c96a, status 0.

MISSES AND SLIPS FIRST
- My holding of section 94 ("small pieces of rough's one mesh that the vote classed apart from the wing") was wrong in its cause. The vote never saw them: the tie-colour gate of lines 428 to 441 took them first. The ruling's (1) asks the vote's count for and against; there is none; I give what the vote would have counted.
- Forecast missed: I awaited 2 to 12 pieces by the points classed none or chest; there are 21 a side, classed with the knot.
- Forecast missed: tan px on the wing on the copy 0 to 30: 28 at tick 1010, 34 at tick 1090.
- (3): my first patch rule counts the plain edge and the chin's highlight (162 and 209 px on film where I awaited under 30 and 40 to 300); the second missed its forecast too (film: 2 and 13 at tick 1010, 17 and 3 at tick 1090, by side). Neither parts a patch from an edge. A px count of the patches as such: NOT READ.
- My pale rule (r 200, g 150, b 110) counts the chin's highlight at the top of the cut; every pale count of a whole cut in sections 91 to 94 holds those px too.
- Section 92's 1,974 triangles for sal_waistcoat is wrong. By the file: 2,288 points, 3,256 triangles; the page's count is right. Where 1,974 came from: NOT READ.
- The copy is 160 bytes longer than the committed file: its JSON part was written again because the travel accessor's min and max changed; all else in the JSON is the same (read).
- The mark rule's first form (a square box) counted the wing's own edge (90 px on film); it was dropped and the field under the wing's edge set before the forecast was written. rd.py was run twice (the first print was per piece and too long). Working views by python (masks, a zoom of the patches) were not named one by one in the forecast.
- No red. No stop.

(1) BY FILE (MEASURED: python3 /dev/shm/b7210/rd.py over the two committed body files, 3.2 s; prints prints/b7210/rd.txt)
- Rough sal_body: 7,601 points, 2,646 triangles, 4,194 points in no triangle; 4,547 index-joined pieces (4,194 of one point alone). Travel by point: left wing 821, right wing 842, chest 317, knot 1,718, knot blended by height 128, other 22, none 3,753.
- The vote made again against the film shirt's shells (9 welded pieces: left wing 2,202 points, right wing 2,197, chest 848, static 3,310): 1,988 pieces put to it; its class is the class the baked travel shows on 1,966; the 22 that differ are single points of travel "other" (the 22 cap points of section 83, in no triangle).
- The wing's own point 6204 is in piece 3534 (75 points, 80 triangles), voted left wing 75 to 0. Point 7255 is in piece 4373 (77 points, 76 triangles), voted right wing 77 to 0.
- By point 6204 (within 45 mm at rest), light pieces with triangles whose travel is not the wing's: 21 pieces, 50 triangles, 92 points, all of the colour 0.700, 0.452, 0.310: 3656 (12 triangles), 3665 to 3682 (2 each), 3683 and 3685 (1 each). Class given: none by the vote; the tie-colour gate (red over green by more than 0.06, a red of 0.65 or more taken when it stands 0.2 over green, the piece within 90 mm of the middle line and z 160 mm or more) sent them with the knot: 10 pieces whole, 9 blended by height (y 939.5 to 954.5 mm, the nine nearest the point, 0.0 to 9.4 mm from it), 2 partly each. Had they been put to the vote: 92 for the left wing, 0 against; 21 of 21 pieces to the wing.
- By point 7255: 21 pieces, 53 triangles, 96 points, the same colour: 4497 (13 triangles), 4506 to 4525 (2 each). The same gate, with the knot. Had they been put to the vote: 96 for the right wing, 0 against; 21 of 21.
- Not of these: piece 2694 (37 triangles, x -220.5 to 220.5 mm: the chest), voted chest 39 to 0; and 156 points of the same tan in no triangle (they draw nothing).
- In the whole mesh the gate sent 60 such tan pieces with triangles (135 triangles) with the knot; 42 (103 triangles) lie by the two points; 18 lie farther off.
- The script's own words at lines 430 to 436 (STATED): the gate takes "the collar's wings near the middle line, which then go with the knot as one piece", and is held by a compare of the baked points against an earlier bake's. So the gate does this by its letter, not by a slip of the vote.
- sal_waistcoat on film, by the file: 2,288 points, 3,256 triangles.

(2) THE COPY AND THE START (MEASURED: python3 /dev/shm/b7210/make.py; bash /dev/shm/b7210/mc.sh, exit 0, 34 s of 150, root 2,134 low 2,132, memory low 4,968 MB; python3 box.py, tan.py, after.py)
- The copy: /dev/shm/b7210/men/sal-body.rough.glb, sha256 e55e798a..., 4,391,260 bytes (committed 4,391,100, sha256 0b7ed72f...). The travel of the 188 points of the 42 pieces set to the wing's own turn of 26 deg. Both files read before the start: the binary part the same length, 2,169 bytes differ, every one within the travel values of a named point; in the JSON only the travel accessor (6282) differs; rest points, corners, colours and uv the same; points whose travel differs 188, all named.
- The page: rough, night 26, the seat, the copy served once in the committed body file's place in the browser alone; the weight 0.7724 at tick 1010 and 0.7399 at tick 1090; the points' px as standing's.
- The mark px on the vest in the field about each wing point: standing 27 at tick 1010 (11 the picture's right, 16 left) and 36 at tick 1090 (16, 20); on the copy 0 and 0. Film at the same ticks 0 and 0.
- Px differing between the standing still and the copy's: 206 at tick 1010 and 219 at tick 1090, all inside the cut (x 601 to 676, y 451 to 501), 0 outside it.
- Pale px in the cut: 1,609 and 1,967 on the copy against 1,630 and 1,987. Tan px on the wing: 28 and 34 against 25 and 23.
- READ BY EYE, mine, not measured: on the copy no mark stands on the vest out from either wing; on each wing a thin line stands by the tie near the wing's tip (as on film) and a short thin mark higher on the wing. I say nothing of the look.
- The standing stills are B7180's (the same page way, the committed file); they were drawn after two earlier stills on their page, the copy's after none.

(3) THE PATCHES AT TICK 1090 ON FILM (from the two film stills and film.json; no start)
- What they are: NOT READ. The still holds no depth and the print holds the weight, the pitch and the two points alone. READ BY EYE: at tick 1090 pale stands in spikes above the collar's upper edge at the outer end of each wing and beside the knot, where skin stands at tick 1010.
- How many px by side: as patches, NOT READ (two rules failed, above). What the stills do give: the pale px joined to each wing: film 592 (the picture's right) and 610 (left) at tick 1010, 714 and 816 at tick 1090; rough 703 and 692, then 846 and 943. So more of the collar is bared at tick 1090 on both tiers, by 122 and 206 px on film and 143 and 251 on rough.
- On my list or new: not on my lists by name. Its nearest kin is section 79's unit read (jaw to collar at weights under 1, at poses of 29.5 deg and over); tick 1090 stands at 20.0 deg and weight 0.7399, which that read does not cover. NEW, found, not mended.

(4) THE PAIR: /dev/shm/b7210/M/pair.rough.standing-beside-copy.x3.png, 804x750: left the standing file, right the copy; above tick 1010, below tick 1090; the cut at three times; nothing drawn into it. MAILED with this section's mail.

WHAT A MEND WOULD TOUCH (on paper; not started, not asked): the gate's lines in scripts/add-sal-collar-yield.mts and a bake of public/assets/men/sal-body.rough.glb; the rows that pin rough's travel (tests/scene.sal.collar.test.ts, tests/scene.sal.collar-cap.test.ts) would then stand to be read. Film is not touched by it.

KEPT under /dev/shm (not root): b7210/men (the throwaway copy), R, M, f. Under /tmp nothing new.
NOT DONE: a px count of the patches; whether the collar or the skin is nearer the eye at the patches; the 18 tan pieces farther from the points; where 1,974 came from.
Lists as they stand: unchanged by me but for found, not mended: (a) the thin marks on rough's vest: by file the 42 tan pieces the tie-colour gate sent with the knot; (b) the pale spikes at the collar's upper edge at tick 1090 on film, READ BY EYE.

## 96. B7223: THE GATE'S MEND ON SCRATCH: ONE COMMIT, e28135b1; STOPPED AT (4) BY A FORECAST RED (written 2:52 PM MT, Dec 12; root 2132 MB)

Said first at e648c8b2 (the read of the 18) and fb283677 (the forecast by number). Scratch branch agent/sal2-collar-gate-trial, one commit over 0743e0b4: e28135b103bda35f9a4053ed5b7d98d55a7bbd36, pushed and read back the same. Not offered, named to no one.

### 96.1 (1) By git before anything (MEASURED: git cat-file -p 0743e0b4:<path> | sha256sum against sha256sum of the tree's file)
The rough body 0b7ed72f..., the script 12129e16..., the film body e173dd0d...: each the same at 0743e0b4 and on the tree (ff16c96a). No stop.

### 96.2 The read of the 18 (MEASURED: python3 /dev/shm/b7223/g.py, g2.py; prints/b7223/read-of-the-18.g.txt, .g2.txt)
- 60 pieces of the wings' colour that hold a triangle went with the knot by the gate: 135 triangles, 256 points; 42 by the wing points (103 triangles, 188 points), 18 farther (32 triangles, 68 points).
- The 18: the vote gives every one to a wing (34 to 0, 34 to 0); 11 share a rest place with a point of the 42; all 68 points within 5.20 mm of a drawn wing point; with the knot they part from the 42 by 27 to 59 mm at weight 1. So they are taken with the 42: my word for "why not", as B7223 (2) allows.
- 1,348 single points of that colour (in no triangle) stay with the knot.

### 96.3 (3) The one scratch commit
- scripts/add-sal-collar-yield.mts: the gate's function alone: 8 lines in, 1 out (3 of code, 5 of comment): a count of the wings' colour (red 0.65 or over and 0.2 over green) and "if (c.verts.length >= 3 && wingCount >= c.verts.length * 0.5) return false;" before the gate's return. SLIP: the forecast named the lines 429, 438 and 440; by the file they are 427, 436 and 438.
- public/assets/men/sal-body.rough.glb: made by "npx tsx scripts/add-sal-collar-yield.mts" on the scratch tree (MEASURED: exit 0, 9 s of 180; root 2,133 before and after). The script's own line: LW 947, RW 972, chest 317, knot 1590; 4,391,100 -> 4,445,092 bytes. All five as forecast.
- Read back from disk against the committed file (MEASURED: python3 /dev/shm/b7223/c.py; prints/b7223/back.txt): sha256 bac379b3a2f42ca95a73e92bd6caa9926620dd456dc3bff2bed3fa24a1cc389e. The binary part's first 3,015,336 bytes the same, 53,564 more at its end (views of 7,652 and 45,912 bytes); the JSON part 428 bytes longer: one accessor and two views more, the target's accessor 6282 -> 6283, the buffer's length; every other word the same. sal_jacket: 0 values differ. sal_body: rest places, normals, colours, uv, joints, weights, index: 0 differ. Travel: 3,848 -> 3,826 points moving; 3,570 the same to 0.001 mm; 256 new, every one a point of the 60 pieces and the wing's turn of 26 deg to 0.0000 mm (126 on +x, 130 on -x, moves 8.68 to 68.17 mm); 22 go still, none of them in a triangle (the cap points of section 82).
- The film body the script also wrote (6,702,452 -> 6,798,440 bytes) was put back from git before the commit: e173dd0d..., byte-same. rough.cloth.json and rough.cap.json untouched.

### 96.4 (4) On the scratch commit's tree (MEASURED: bash /dev/shm/b7223/w.sh ...; prints/b7223/w.txt), one process at a time
| file | exit | s of bound | count |
|---|---|---|---|
| npx tsc --noEmit | 0 | 6 of 300 | |
| scene.sal.collar-yield-edges | 0 | 3 of 120 | 2 passed (2); rough worst 1.004x |
| scene.sal.pitch30-clearance | 0 | 40 of 150 | 2 passed (2); rough jaw to collar 10.62 and 8.62 mm, as the committed file's |
| men.collarband | 0 | 3 of 120 | 5 passed (5) |
| men.collargap | 0 | 3 of 120 | 2 passed (2) |
| men.neckseen | 0 | 8 of 120 | 2 passed (2) |
| men.rowact | 0 | 5 of 120 | 2 passed (2) |
| scene.sal.head-seat | 0 | 36 of 120 | 2 passed (2) |
| world.body.skin | 0 | 2 of 120 | 2 passed (2) |
| blender.sal | 0 | 1 of 120 | 3 passed, 14 skipped (17) |
| scene.sal.collar | 1 | 1 of 120 | 1 failed, 2 passed (3) |
| scene.sal.collar-cap | NOT RUN | | stopped at the first red |
- The red row: "rough.cloth.json is made from the rough sal-body file on the disk (B2026 (2))": the file's sha256 bac379b3... against rough.cloth.json's 0b7ed72f.... FORECAST. Its two other rows green (rough gap 6.00 mm, wing points y 0.9395, tie triangles 171 against 171).
- Root 2,132 before, low 2,119; memory low 5,710 MB.
- By (4), "Red: stop and mail": stopped. (5) and (6) NOT REACHED. The tree put back at rest on ff16c96a, status 0, the three files' sha as before.

### 96.5 The two marks I read by eye on the throwaway copy, by file
- The short mark higher on each wing: RECKONED, not read: the 18, which on the copy stayed with the knot beside the 42 they touch (11 shared places, 27 to 59 mm apart at weight 1). On the mended file they turn with the wing.
- The thin line by the tie near each wing's tip: NOT READ by file. The wings' pieces and the 60 are of one colour, so no colour of the file names it. The page of (5) is written to print where each of the 62 pieces draws (/dev/shm/b7223/mend.mjs, not started).

### 96.6 Forecast against result
Hits: the 32 triangles; 18 of 18 to a wing; LW 947, RW 972, chest 317, knot 1,590; 4,445,092 bytes inside 4,445,060 to 4,445,140; 53,564 bytes; 3,826 moving, 256 new, 3,570 the same, 22 still; the film file byte-same; tsc 0; edges, pitch30 and the seven other files hold; the cloth row falls. MISS: "the 18 lie over 985 mm": two start at 981.2 mm. NOT READ: the cap row (not run). SLIPS: the lines' numbers; the read in two runs; two small reads by file before a word was pushed; "the rows that pin rough's travel" in my 2:28 PM mail (they hold the file's sha256 through two made files).

## 97. B7237 (a): the cap file's run, the ONE page start on the mended rough body, the print of where each piece draws, film's pale px by part, the ONE sheet; (b) on paper (Dec 12, written 3:17 PM MT)

Forecast pushed first: 7e39ec1026a4cc3ad11e8f48270bb597ba0a9706 (WORDS.b7237-page-and-sheet.md). Nothing here is offered, named or laid. No file of the tree changed; no test, record or limit changed. The lead calls nothing MET, and neither do I.

MISSES AND SLIPS FIRST
- Forecast MISSED: "none of the 60 pieces draws the thin line by the tie". By the print the 42 draw about half of it (below, (4)).
- Forecast MISSED: "the 18 draw 10 to 45 px from where they draw on the mended file". MEASURED 1.3 to 10.5 px (mean 4.8) at tick 1010, 1.4 to 10.1 (mean 4.7) at tick 1090. My px a mm was wrong.
- Forecast said the key's paper would lie under /tmp/k/collar/. It lies under /dev/shm/b7223/key/ instead: B6429 lets nothing new onto root but the commit.
- The flat stills are not in the palette's own colours: the page's grade moves them (cyan 0,255,255 draws 160,216,216). Parts are told by the colours as drawn; px farther than 40 of 255 from every part's colour are counted apart as edge px. One flat copy of a material was changed by the draw on each tier (which mesh: NOT READ).
- Two things in the start beyond section 96's words, both said in the forecast: a flat still of rough at tick 1090, and all 7,601 points listed (not 408).
- "on e28135b1" was read as: the rough body of e28135b1 served in the browser; the tree at rest at ff16c96a, as for the standing halves. Said in the forecast.
- STILL RED BY NAME on e28135b1, not waived: tests/scene.sal.collar.test.ts row "rough.cloth.json is made from the rough sal-body file on the disk (B2026 (2))"; and now tests/scene.sal.collar-cap.test.ts row "rough: the cap lies at the depth made for the rough head and the rough body of the tree (rough.cap.json)".

(1) BY FILE, BEFORE THE START (MEASURED: rg over src, tests, tools, scripts, vite.config.ts, index.html): the page reads neither made file. rough.cap.json is read at src/scenes/sal/built/cap.ts:44 alone; cap.ts imports node:crypto (line 23) and is imported by cap.tool.ts:21, scripts/lower-sal-shirt-cap.mts:29 and tests/scene.sal.collar-cap.test.ts:35 alone. rough.cloth.json is read by no line of src (tools/sal_rough_cloth.mjs:29 writes it; tests/scene.sal.collar.test.ts:11 and tests/scene.sal.pitch30-clearance.test.ts:20 read it).

(2) tests/scene.sal.collar-cap.test.ts ON e28135b1 (MEASURED: bash /dev/shm/b7223/wc.sh; exit 1, 13 s of 240; root 2,132 low 2,118; memory low 6,236 MB; tree back at ff16c96a, status 0)
- 1 failed, 3 passed (4), as forecast. The red row stops at body.sha256CapAsItStood: the file holds a2dfe7346ea0..., the baked body with its cap put back gives 875c1ce12c400344cd3e7371571845b07d5a59a5ca5217fa87290e17d90f2069.
- The two ray rows green. Rough at the made depth of 36 mm on the baked body: 0, 0, 0 rays at ticks 0, 58, 124 (2,952 rays each).

(3) THE ONE PAGE START (MEASURED: bash /dev/shm/b7223/mp.sh; exit 0, 280 s of 420 (forecast 230 to 330); root 2,132 low 2,126; memory low 3,760 MB; python3 cnt.py, box.py, tan.py)
- Rough night 26, the mended body served once (4,445,092 bytes): weights 0.7724 and 0.7399, pitch 20.3 and 20.0 deg; wing points' px 657.8, 501.4 and 621.1, 501.4 at tick 1010; 658.5, 496.3 and 620.4, 496.3 at tick 1090: standing's to 0.1 px. My sum of rest, travel and bones against the page's place over 7,601 points: 0.0000 px. The page's triangle list is the file's (2,646).
- Mark px on the vest in the field about each wing point: mended 0 at tick 1010 and 0 at tick 1090 (standing 27 and 36; the copy 0 and 0). As forecast.
- Px differing, standing against mended: 251 at tick 1010 and 272 at tick 1090, all inside the cut (x 601..676, y 451..501), 0 outside. Forecast 220 to 450 and 0.
- Px differing, the copy against mended: 61 and 86, 0 outside. Forecast 15 to 250.
- Tan px on the vest by tan.py's whole-cut rule: 29 and 29 (standing 49 and 49; the copy 29 and 29). Pale px in the cut 1,619 and 1,979; at tick 1090 the head's share by the flat still 198, the rest 1,781.
- Film lit at tick 1090: the file is byte-same as B7190's still (sha256 4667c9dbc142...), 0 px differ. Forecast 0 to 50.

(4) THE TWO MARKS, BY FILE (MEASURED: python3 zb.py, mk.py, line.py: sal_body's triangles laid by the page's px and depth, nearest first, under the committed travel, the copy's and the mended)
- THE SHORT MARK HIGHER UP on each wing of the copy IS THE 18. On the copy, left with the knot, they draw first through the wing's own face in 5 and 5 px at tick 1010 (x 614..622 and 657..664, y 472..482) and 6 and 4 px at tick 1090 (y 467..477); the copy's still holds 2 and 3, then 1 and 3 px not pale there. On the mended file the 18 draw first in 0 px there and 0 px are not pale. Of the px differing between the copy and the mended, 95 % (tick 1010) and 98 % (tick 1090) lie within 2 px of the 18 under one travel or the other. Forecast 70 % or more.
- THE THIN LINE BY THE TIE IS, FOR ABOUT HALF ITS PX, THE 42 THEMSELVES, turned with the wing and lying along its inner edge. Boxes taken by my eye (x 619..628 and 649..658; y 473..502 at tick 1010, 468..497 at tick 1090). Tan px in them on the mended still: 37 and 46 (tick 1010), 40 and 45 (tick 1090). First there: the 42 in 18, 23, 22, 21 px; the 18 in 2, 1, 1, 2; 4 other tan triangles in 8, 11, 8, 14; the tie's own edge in 7 to 9; other 1 to 2. The 4 other tan triangles (8 points) are in none of the 62 listed pieces; their travel is 22.6 mm in both files (read at tick 1090's boxes), so they stay as they were. The standing still holds 16 or 17 tan px in the same boxes (the 42 then stood out on the vest). Px differing copy against mended in the boxes: 9, 4, 9, 6 (forecast 10 or fewer).
- Why the 42 draw darker than the wing's face, having the wing's own corner colour (0.700, 0.452, 0.310): NOT READ (their normals were not read).
- FOUND, new, said: above the knot (x 631..646) the 18 now draw first in 32 px at tick 1010 and 30 px at tick 1090, where on the copy the 42 (23, 19) and other tan (34, 38) drew. Tan px there: mended 114 and 98, the copy 106 and 93, standing 106 and 89.
- The 22 points that go still are in 0 triangles of the page's list (MEASURED).

(5) FILM AT TICK 1090: THE PALE PX GIVEN TO A PART (MEASURED: python3 film.py; flat still of the same pose)
- Pale px in the cut 1,860: sal_shirt 1,408; head 337; sal_waistcoat 35; edge px 80. THE CHIN'S HIGHLIGHT is the head's 337 (330 of them joined to neither wing); taken out, the pale count is 1,523. Forecast 150 to 400.
- Pale px joined to the picture's right wing 714: sal_shirt 664 (93 %), waistcoat 17, edge 33. Left wing 816: sal_shirt 744 (91 %), waistcoat 18, head 7, edge 47. Forecast 80 % or more.
- Px pale at 1090 and not at 1010: left 419 (sal_shirt 345, head 31, waistcoat 4, edge 39); right 331 (sal_shirt 274, head 27, waistcoat 3, edge 27). Forecast 60 % or more shirt.
- So the pale patches at the chin's edge are given to sal_shirt: the shirt's collar where it draws before the head. READ BY EYE, mine, not measured: in the flat still the line between shirt and head is ragged at the outer end of each wing and beside the knot. Found, not mended. I say nothing of the look.

(6) THE ONE SHEET (MEASURED: python3 sheet.py)
- /dev/shm/b7223/M/sheet.b7237.rough.standing-mended.bylot.png, 1140 x 1640 px, sha256 0a09b9e1ab8232a536bfaae08b17289399b05dc3b6d362dacf98f5d0c0556ec8.
- Four bands in an order by lot, sides by lot: tick 1010 standing beside mended; tick 1090 standing beside mended; one of the two again; one band the same picture twice. Each cell the cut at drawn size and at three times; band numbers and sides stand outside the pictures. Read back from the saved file: 8 of 8 cells equal their source px for px.
- The key is in /dev/shm/b7223/key/KEY.b7237.md, in no commit and no pushed paper, handed to the lead alone. Sent to no reader by me.

(7) (b) ON PAPER ONLY. No make.
- rough.cloth.json (tools/sal_rough_cloth.mjs): ONE key would change: from.sha256, 0b7ed72f... to bac379b3a2f42ca95a73e92bd6caa9926620dd456dc3bff2bed3fa24a1cc389e. The tool reads COLOR_0, TEXCOORD_0 and the index of sal_body alone (lines 77 to 80), and those are byte-same in the baked file (section 96). Forecast for the rest: triangles 2,646; tie.triangles 171; sharedUv, mean, red, greenOverRed, blueOverRed, sameColourElsewhere 0 all as they stand; 1,377 bytes.
- rough.cap.json (src/scenes/sal/built/cap.tool.ts): body.sha256CapAsItStood would change, a2dfe734... to 875c1ce1... (the row's own print, (2)). head, body.points 182, pointsAtTheBack 5, stoodM, bar, taken [4]: as they stand (the cap is found from rest points and colours, byte-same).
- CAN THE 36 mm MOVE? Deeper: NO. The least depth is the first step with every tick within the bar; at 36 mm the baked body gives 0, 0, 0 (MEASURED, (2)), and the points through the jacket are counted from the file's rest points, which are byte-same (RECKONED; tests/scene.sal.rough-cull.test.ts not run on e28135b1). Shallower: NOT SHUT OUT BY FILE. The step at 35 mm holds 1 ray at tick 124 and the step at 34 mm 2; they change only if a triangle of the 60 pieces draws in the box at tick 124 before a level face. The camera's box, moved 29 px with the jaw at tick 124, reaches in to about x 67 mm at the aim's depth; the 256 points reach |x| 88.2 mm at rest (RECKONED from cap.ts lines 187 to 192). The collar's weight at ticks 58 and 124 of that night: NOT READ. Forecast: depthMm stays 36 and every step's rays stand.
- If the depth did move, scripts/lower-sal-shirt-cap.mts would have to write the body again; I would stop there and mail.

KEPT (nothing deleted): /dev/shm/b7223/ whole (R/ five stills, page.rough.json, page.film.json, logs; f/ own.npz, list.all.json, eye pictures; M/ the sheet; key/ the key; mend.b7223.asread.mjs, the page script as section 96 left it). NOT DONE: no second page start; no make; nothing sent to a reader.

## 98. B7250 (1): the 18 above the knot, from stills and prints held; no start. (5): the laugh overlay, by file, two lines (Dec 12, written 4:58 PM MT)

Word pushed first: ec184034b59e80ab72afc4efd6fe5364769cb3a2. MEASURED: python3 /dev/shm/b7223/e18.py (prints/b7250/e18.txt). No page, no build, no test run. Nothing offered, named or laid.

MISSES FIRST
- My B7237 count "32 and 30 px" was the box above the knot alone. Under the mended travel the 18 draw first in 54 px (tick 1010) and 44 px (tick 1090) in all: above the knot 32 and 30; higher, by the collar's top, 17 and 8; low by the tie 5 and 6.
- Forecast "px of them differing from the standing still 15 to 30": 17 and 27. Hit. "mean difference 10 to 60": 35.4 and 48.0. Hit. "hidden by the head 0 to 8": 2 of 30. Hit.

(1) IN THREE LINES
- WHAT THE 18 ARE: 18 small tan pieces of rough sal_body (32 triangles, 68 points, 3 or 4 points each, the wing's own corner colour 0.700, 0.452, 0.310), 9 a side, lying at rest between the wings from the knot up the collar's inner edge: |x| 3.0 to 52.6 mm, y 981.2 to 1,057.0 mm (the wing points stand at 943.2; 41 of the 68 points over 1,030), z 203.7 to 235.8 mm. Their travel at weight 1: 32.7 to 69.2 mm in the committed file, 8.7 to 46.2 mm in the mended.
- DO THE 32 AND 30 PX SHOW FROM THE SEAT AT DRAWN SIZE: YES. At tick 1090, 27 of the 30 are sal_body by the flat still (head 2, edge 1) and 27 differ from the standing still (25 by 8 or more of 255; mean over the 30 px 48.0, greatest 104); mean colour 212, 153, 112 against standing's 168, 106, 77. At tick 1010, 17 of the 32 differ (mean 35.4, greatest 109); 175, 112, 78 against 140, 80, 54. In the box (x 631..646, 272 px) 30 and 53 px differ; pale px 45 against 39 and 141 against 131; tan px 114 against 106 and 98 against 89. Also seen: the 5 and 6 px low by the tie all differ. Not seen: the 17 and 8 px higher up differ in 0 px (at tick 1090 the head draws all 8; at tick 1010 no flat still, RECKONED the same).
- DOES THE STANDING FILE DRAW THEM TOO: NOT THERE. Under the committed travel the 18 draw first in 10 px in all at each moment, the two short marks on the wings' faces (x 616..620 and 659..662), and in 0 px above the knot; there the standing file draws other tan triangles (26 and 24 px), the wing's own (4, 3) and the tie (2, 3).
So (1) names px seen from the seat that the standing file does not draw with the 18: B7250 (3) holds. NO START made on (2). The lead rules.

(5) THE LAUGH OVERLAY, BY FILE (the faces' owner's page of 4:55 PM is STATED by him; read by me in git at 0743e0b4, no change, no start)
- WHOSE: src/scenes/sal/built/man.ts lines 2599 to 2631 at 0743e0b4 is Sal's scene's; it is mine to change only if the lead names me for it (B6418), and my branch ff16c96a already differs from 0743e0b4 in man.ts (145 lines in, 42 out), so a mend would be written on 0743e0b4. laughover.ts and laughs.ts stand in src/scenes/men (man.ts's own comment: "the men's builder's"): not mine. GUARD: B7250 (5) names them under src/scenes/sal/built; my tree holds them under src/scenes/men.
- THE LEAST CHANGE (RECKONED, not tried): in man.ts alone, at the one line that makes `laid` (2614 at 0743e0b4: size = whole.size x min(1, look)): where the action before was this row's laugh, ease the size in from the step of the cut instead of 1.0 at once. laughs.ts:176 gives null while the action is the laugh and size 1 on the next step, which is the one-step flip his page names. Whether an ease meets his three bars, and which rows read the laid size whole: UNKNOWN until a unit read.

## 99. B7260 (3), (4): the laugh laid over a cut laugh, eased in man.ts on scratch; the ONE start spent, the moment NOT FOUND by my walk (Dec 12, written 5:51 PM MT)

Forecast pushed first: 7531511ea2466dfd55ae0d918efce589785ed971. Scratch commit: a6f3a7a206d30013f0420488254446321fbb1652 on agent/sal2-laugh-ease-trial, one commit over 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, one file (src/scenes/sal/built/man.ts, 11 lines in, 1 out; MEASURED: git diff --stat). Not offered, named to no one.

MISSES FIRST
- F2 FELL. The one start read nothing of the mend. MEASURED (bash /dev/shm/b7260/run.sh, prints/b7260/read.txt and w.txt): my walk of night.later seed 9 by startNight (capture), ticks 0 to 92,640, found 0 laughs of Sal's cut by a game's action under a row still said, with the preset's own autoplay (false; 14.5 s) and with autoplay true (26.9 s). So the faces' owner's moment (tick 92380, STATED by him) is not in the night as I start it. How he starts his night: UNKNOWN to me; his page names a take file under /tmp that is not on my disk.
- MINE: the runner stopped at the red read, as I wrote it, so the 11 files of record of F10 were NOT RUN. Written the other way they would have run inside the same start.
- MINE: the read counted nothing but cut laughs; it does not say whether Sal laughed at all in my walk. NOT READ.
- F3 to F9: NOT READ. F10: NOT RUN, all 11 by name: scene.sal.laugh-stop-headstep, men.laughover, men.laughstop-headstep, faces.sal-laugh-pitch-ease, men.rowact, men.actlaugh, men.laughsaid, men.breathrow, scene.sal.joined, scene.sal.head-slice, men.laughbuild.

HITS
- F1: tsc exit 0 on a6f3a7a2 (5 s of 300).

THE START: 5:49:21 PM, 50 s of its 1,380 s bound; root before 2,131 MB, low 2,118; memory low 5,573 MB. The scratch test file was copied into tests/ for the run and taken out by the runner (MEASURED after: ls tests/zz.* empty, status 0). In no commit.

BY FILE (no start), why the drop is in three files and the size is given in mine: as in the forecast paper. B7260 (5) does not hold.

AS IT STANDS: the change is on scratch, type-checked, NOT MEASURED against the drop. No second start made: B7260 (4) grants one.

## 100. B7277, B7280, B7283: the laugh ease read on the faces' owner's moment, the list read; the 11 files (Dec 12, written 6:07 PM MT)

Forecasts pushed first: d583abf2 (B7277), ab3cf446094ad7c3fb75d7960b012486bf6b9c27 (B7280). The trial: a6f3a7a206d30013f0420488254446321fbb1652, agent/sal2-laugh-ease-trial, one file, not offered. Prints: prints/b7260/b7280.read.txt, b7280.pitch.txt, b7280.w.txt, stopped.read.txt, stopped.w.txt.

WHICH CASE OF B7280: (b). The start of B7277 (no list read) began 5:55:18 PM and was stopped by me at 5:56:32 PM on B7280's word, in its fourth file; not counted. The ONE start of B7280 began 5:57:39 PM and ended 6:05:44 PM, 485 s of 1,380, exit DONE all; root before 2,117 MB, low 2,103; memory low 5,284 MB. It had ended when B7283 came (6:05 PM): no further start, by B7283 (8).

MISSES FIRST
- H3 fell by 0.06: body.mount's whole turn on the cut's step as it stood is 17.06 deg (forecast 13 to 17). Its pitch is -15.11 deg, the faces' owner's number, now MEASURED by me.
- H5 fell: mended, the window's largest whole turn is 11.99 deg on 92376 (forecast 10.5 to 11.8), and one step AFTER the cut is over 11.0: 11.88 deg on 92424. It is not pitch (pitch step 0.0 there): the chest turns 11.9 deg in that one step and the head rides it. As it stood the same step is 11.88, and two more like it stand at 92392 (11.58) and 92408 (11.5), which the ease lowers to 3.27 and 9.8. FOUND, not mended: the laugh's clip turns the chest about 12 deg in one step every 16 ticks.
- The faces' owner's third bar (no rise over -2.00 deg from 92380 to 92424) is missed all three ways: pitch reaches +14.51 mended, +12.91 as it stood, +30.00 with nothing laid over. The rise is the look's own; not in my file.
- G7 of B7277's forecast fell in the stopped start's read: the chest's step on the cut was 4.6 deg as it stood against 1.5 mended (the mended is the smaller; my line asked for within 2.0).
- Root stands 14 MB lower than before the starts (2,117 against 2,131). node_modules/.vite holds 8 MB (vitest's cache); the rest NOT READ. Nothing deleted.

THE READ (MEASURED: bash /dev/shm/b7260/run3.sh): readTheList() once (772 items; 635 of 657 lines last their files' lengths), then startNight night.later, seed 9, capture, autoplay true, to tick 92,640 in 22.9 s: Sal's laughs begun 3; cut by an action 3; under a row still said 3; with a laugh laid over on that tick 3: tick 18924 (an idle, B2.r01), 19784 (an idle, D1.r03), 92380 (a call, D2.r02). TICK 92380 is the faces' owner's: the laugh begun 92364, the line 92353 to 92457.

On tick 92380, rough (film the same to 0.00 deg), as it stood | mended | nothing laid over:
- pitch step on the cut: -15.11 | -4.97 | -5.00 deg. Whole turn: 17.06 | 5.95 | 5.98 deg.
- size laid on the cut: 1.000 | 0.0222 | 0. Mended by step: 0.022 0.090 0.200 0.342 0.500 0.658 0.800 0.910 0.978 1.000 (whole on 92416).
- chest's step on the cut: 11.97 | 0.19 | 0.2 deg.
- pitch steps over 11.00 deg in 92356..92532: 3 (92372, 92376, 92380) | 2 (92372, 92376, each -11.00, before the cut) | 2 (the same).
- largest pitch step after the cut: +9.48 on 92532 all three ways; on 92388 +8.61 | +9.46 | +9.32.
- whole turns over 11.0 deg: 92372, 92376, 92380, 92392, 92408, 92424 | 92372, 92376, 92424 | 92372, 92376.
- pitch from the cut to 44 ticks after: -12.11 to +12.91 | -1.97 to +14.51 | -2.00 to +30.00. Mended is over nothing-laid by 0.3 deg at the most.

THE FACES' OWNER'S BARS, as he measures (pitch), read beside; I move none and call nothing MET: 5.00 at the cut's step: mended 4.97. 11.00 on every step of the window: mended 11.00 at the most (twice, before the cut). No rise over -2.00 from 92380 to 92424: missed, all three ways.

THE 11 FILES on a6f3a7a2, each exit 0: scene.sal.laugh-stop-headstep 4 passed; men.laughover 9; men.laughstop-headstep 1; faces.sal-laugh-pitch-ease 2; men.rowact 2; men.actlaugh 2; men.laughsaid 12; men.breathrow 1; scene.sal.joined 14; scene.sal.head-slice 25; men.laughbuild 30. tsc exit 0. No red row, so none was run on 0743e0b4.

FOUND, not mended: the ease reaches the idle that cuts a laugh too (cut is true there: MEASURED, ticks 18924 and 19784 of this walk, and 51744 of night.first seed 1987 with no list read). On 51744 the row ends 2 steps later: as it stood the size is 1.000 then 0.500, mended 0.022 then 0.045, so the laugh's end is hardly laid there any more; the head's step on the cut 4.43 deg as it stood, 1.73 mended, 1.72 nothing laid.

B7283: of the 14 red rows my walk reached ONE (later 9, 92380). The 13 others: NOT READ, by name in the mail. One start over the 14 rows: RECKONED 300 s (10 nights, about 700,000 ticks at my measured 22.9 s per 92,640, each row drawn three ways), bound 600 s.

## 101. B7293 (4) and (5): the laugh's beat and the look's rise, by file (6:12 PM MT, Dec 12, 2026; nothing started)

All MEASURED by a python read of the two body files and by rg/sed of files (prints/b7260/b7293.clip.txt; word pushed
first, 192e649d, but for the one slip said there). Lines of src/faces are those of 0743e0b4.

SLIPS AND FALLEN FORECASTS FIRST
- SLIP: one python read was made at 6:08 PM before its word was pushed (said in WORDS.b7293-by-file-reads.md).
- SLIP: the print's two lines headed "ticks at 120 a second" are wrong; tickHz is 60, puppetStepHz 15
  (config/showcase.json:640, 642). A CORRECTION line stands under them in the print.
- MY WORD "RISE" IN SECTION 100 AND IN THE 6:07 PM MAIL WAS A NUMBER RISING, NOT A HEAD RISING. By the faces' files
  positive pitch is DOWN (src/faces/face.ts:23 "positive = down"; src/faces/head.ts:189 "pitch down is a turn about +x";
  live.ts:358 MAX_DOWN_HEAD_PITCH_DEG = 30.0). So +30.00, +14.51 and +12.91 are the head DOWN, and -12.11 is the head UP.
  The faces' owner's third bar ("no upward throw above -2.00 deg", 92380 to 92424) I read by the number alone and wrote
  "missed all three ways". Read by the files' sign (upward = below -2.00) the lowest pitch from the cut to +44 is:
  as it stood -12.11 (10.11 past -2.00), with the trial -1.97, nothing laid over -2.00. Which reading is his: UNKNOWN,
  his to say. Both are MEASURED numbers of the same start (prints/b7260/b7280.pitch.txt).
- J2 fell in part: the keys do not last 8 ticks each; they last 12 and 4 ticks by turns (below).
- J1, J3, J4 held.

(4) THE CLIP
- Which: sal.action.laugh.3 ("rocks from side to side with his right hand on his belly", src/scenes/sal/built/PLAYED.md:79;
  39 steps). The cut laugh of tick 92380 is that one (sal.action.laugh.3, begun 92364).
- Which file holds it: public/assets/men/sal-body.rough.glb and sal-body.film.glb (animations, 143 each). It is made
  from pipeline/blender/sal/actions.json, performances[35] (line 5997 on): beats [laugh_side_l,1,3] [laugh_side_r,0,3]
  [laugh_side_l,0,3] [laugh_side_r,0,3] [laugh_back_a,0,2] [laugh_back_b,0,5] [home,2,8]; the poses at lines 1490 and
  1521; made by pipeline/blender/sal/actions.py timeline() (lines 489-507) through npm run sal:body.
- Whose: Sal's body's pipeline and Sal's built folder by path, not the men's and not the faces'. Under my standing rule
  (rig and body files untouched) not mine to change. Which builder holds it: UNKNOWN from the files (one author on all).
- Where the 16 ticks come from: a beat [pose, change, hold] is drawn as "change" steps on the way, then ONE step past the
  pose by overshootShare 0.08 (actions.json:5), then "hold" steps on the pose (actions.py:496-505). With change 0 and
  hold 3 the whole way from one side to the other is ONE drawn step, then 3 held: 4 drawn steps a beat, 16 ticks at
  60 ticks and 15 steps a second. Keys of the chest, in drawn steps: 0 2 3 4 7 8 11 12 15 16 19 20 22 23 28 29 30 31 38;
  interpolation STEP. Turn from key to key, spine_1 x spine_2 x chest: 14.2 6.3 1.5 11.9 0.9 11.9 0.9 11.9 0.9 6.9 0.5
  3.2 0.2 10.6 6.3 3.6 1.5 0.0 deg (chest alone 6.5, spine_2 3.9, spine_1 1.4 on the 11.9 keys). The three of 11.9 lie
  on steps 7, 11, 15: ticks 28, 44, 60 after the laugh begins: 92392, 92408, 92424, the three ticks of section 100.
  The 0.9 after each is the step back from the overshoot. The clip has no track of neck or head: the head rides the chest.
- The largest of the clip is its first: 14.2 deg on step 2 (tick 8 of the laugh). NOT READ on a night.
- rough and film: the same tracks and key counts, greatest difference of a number 0.00e+00, for laugh.1, laugh.2 and
  laugh.3 (41 rotation tracks each; chest keys 24, 28, 19). They share it.
- The overlay lays these same turns over another action while the laugh's row sounds (src/scenes/men/laughover.ts:26
  TRUNK, lay()): that is how the beat of 92424 is drawn after the cut. Found, not mended.

(5) WHERE THE PITCH OF +30.00 IS MADE (the number's rise after the cut, nothing laid over)
- src/faces/face.ts:224 "let pitch = look.head.pitch + headPitch" (the look's aim and the laugh's shake), the line's nods
  after it; face.ts:256-263: capped at downHeadPitchCapDeg less the body's own pitch.
- The cap: src/faces/live.ts:358 MAX_DOWN_HEAD_PITCH_DEG = 30.0; live.ts:402 Sal's cap in a laugh -2.0; live.ts:405
  LAUGH_PITCH_CAP_EASE_TICKS = 16; live.ts:407-418 downHeadPitchCapDeg.
- The cap's letting go after a cut laugh: face.ts:34 laughCapAt, lines 68-80 (wm.cut and cutOf.action "laugh": eased
  from actionSince over 16 ticks). The look's aim itself: live.ts:651.
- So by file (RECKONED, not run): -2.00 on the cut is the laugh's cap; +30.00 is the 30.0 cap reached when the laugh's
  cap has let go and the look aims lower than that. All of it is the faces'. Not opened for writing; nothing sent to him.
- The second copy of the same lines: face.ts:381, 436-442.

## 102. B7300 (4), (5), (6): what stands between a6f3a7a2 and an offer; the change in plain words; a strip's cost (6:19 PM MT, Dec 12, 2026; by paper, nothing started)

MEASURED by git ls-tree and git grep on a6f3a7a2, the BROWSER_TESTS list of its vite.config.ts, and the rows of my last
whole read (prints/b6681/rows.txt, read on ff957454). Lists: prints/b7260/b7300.direct-readers.txt, b7300.not-run.txt.

SAID FIRST: the "106 files" of sections 53 and 90 counts two helper files (tests/scene.sal.head-form.helpers.ts,
tests/world.sal.bodymask.helpers.ts). The test files named tests/scene.sal.* and tests/world.sal.* on a6f3a7a2 are 104
(85 unit, 19 browser), as section 93 has it.

(4) THE CHECKS, RUN AND NOT RUN ON a6f3a7a2
| check | of record | RUN on a6f3a7a2 | NOT RUN |
|---|---|---|---|
| npx tsc --noEmit | 1 | exit 0 | 0 |
| my rule before a commit is named: every tests/scene.sal.* and tests/world.sal.* | 104 (85 unit, 19 browser) | 3, each exit 0: scene.sal.laugh-stop-headstep 4 passed, scene.sal.joined 14, scene.sal.head-slice 25 | 101 (82 unit, 19 browser) |
| files that name man.ts, laughover.ts or laughs.ts (git grep -l "sal/built/man|men/laughover|men/laughs") | 71 (69 unit, 2 browser): 49 of the 104 and 22 others | 11, each exit 0: the 3 above and men.laughover 9, men.laughstop-headstep 1, faces.sal-laugh-pitch-ease 2, men.rowact 2, men.actlaugh 2, men.laughsaid 12, men.breathrow 1, men.laughbuild 30 | 60: 46 of the 104 (44 unit; scene.sal.collar.browser, world.sal.bodymask) and 14 others |
| the build (npm run build: node tools/build.mjs) | 1 | no | 1 |
The 14 others NOT RUN: faces.card-eye-convergence, faces.eased-step, faces.laugh, livesound.listread, men, men.headdrawn,
men.headturn, men.laughbeats, men.laughbeats-draw, men.lookhold, men.salglassbetween, men.salholdstands, shop.drawnhead,
table.twonights (faces.eased-step and men.headturn stand in NIGHT_TESTS). Files that reach man.ts through another
module without naming it: NOT COUNTED.
ALSO BETWEEN IT AND AN OFFER, not runs:
- No row of record holds the ease. My rule is a row first, seen failing, then the mend: the three reads were scratch
  files, in no commit. A row (red on 0743e0b4, green on a6f3a7a2) is not written; it waits for the lead's word.
- The look by eye (B7300 (6)): no picture kept.
- The joined line's top is 07307998 (STATED by the lead, B7277 (7)); a6f3a7a2 stands over 0743e0b4. Whether man.ts
  differs between the two: NOT READ.
- Forecast for the 101: seven were red on ff957454 and on its base alike in my last whole reads (sections 62 and 66; STATED by
  that paper, NOT READ on 0743e0b4 this session): scene.sal.idle-sipcut, scene.sal.lip-rim,
  scene.sal.rough-lid-dots-and-crease, scene.sal.b2701-iris-lower-arc.browser, scene.sal.lid-rim.browser,
  scene.sal.lower-lip-step.browser, world.sal.bodymask. A red file is run once more with 0743e0b4's man.ts laid in
  the working tree and put back, and said "red on both" or "red by the change".
COST OF ONE START for what is not run (one process, a file at a time, each file's own limits as they are):
- the 101 files: 4,681 s by the same files' rows of the last whole read (unit 2,742 s, browser 1,939 s);
- the red files once more: RECKONED 300 to 600 s;
- the 14 others: seconds UNKNOWN (never run by me); the build: seconds UNKNOWN.
- RECKONED in all 5,500 to 7,500 s (1 h 32 min to 2 h 5 min). Bound: 2,400 s a file as in the form of record; 10,800 s
  the start. Root: 2,116 MB now; the last whole read took 28 MB at its lowest (1,714 to 1,686).
- A lesser start, if the lead wants it: the 60 direct readers and the build alone: the 46 are 2,389 s by the same rows;
  the 14 and the build UNKNOWN.

(5) THE CHANGE IN PLAIN WORDS (for a status)
a6f3a7a2 changes one file, src/scenes/sal/built/man.ts, 11 lines in and 1 out: a switch for the tests (laughEase,
lines 271-272) and the rule itself (lines 2617-2625). BEFORE: when the game's next action cut one of Sal's laughs while
the laugh's row was still sounding, the laugh's turns of the trunk and head were laid over the new action at full size
on the very step of the cut; on night.later 9 at tick 92380 that threw the head up 15.11 degrees in one drawn step.
NOW: on such a cut the laid-over laugh starts at almost nothing and grows by a smooth curve over ten drawn steps (0.02,
0.09, 0.20, 0.34, 0.50, 0.66, 0.80, 0.91, 0.98, 1.00 of its size; whole 36 ticks, 0.6 s, after the cut): -4.97 degrees
at that tick. A laugh that is not cut, or that the row's own beats stop, is laid as before. WHAT IT GIVES UP: for the
first half second after a cut the body shows less of the laugh than the sound has; where the laugh's row ends within a
few steps of the cut (the one case read: 2 steps) almost none of the laugh's end is drawn on the body. It does not
touch the clip's own beats (11.9 degrees in a step), the row night.first 7 at tick 55272, or the faces' cap.

(6) THE STRIP: no pictures kept (B7297 (4)). ONE start for a strip of both ways, RECKONED 180 to 330 s, bound 600 s:
two rough pages of the game one after the other, never two at once (?mode=capture, preset night.later, seed 9, 1280x960,
from the seat; the page reads the list itself, STATED by src/sound/testing/listread.ts lines 3-7), the first with
0743e0b4's man.ts laid in the working tree and put back, the second a6f3a7a2; on each, first read Sal's action and cut
at tick 92380 (not there: no strip, said so), then 11 stills, ticks 92388 to 92428; the strip cut by python at drawn
size, as it stood above, with the change below. From: a still about 4.6 s (33 in 153.9 s, B7126), rough ready 6.3 s;
the page's pace over 92,388 ticks UNKNOWN (Node: 22.9 s). Film is not in that sum.

## 103. B7312: the strip of both ways (ONE start, two rough pages), my eye, and the row's words (6:35 PM MT, Dec 12, 2026)

Forecast pushed first: ae86b893. MEASURED: bash /dev/shm/b7312/run4.sh (prints/b7312/b7312.pages.txt), then python on
the kept stills (prints/b7312/b7312.strip.txt). ONE start, 6:28:57 to 6:33:03 PM, 246 s of 600: page 1 (0743e0b4's
man.ts laid in the working tree, sha the same as git's, put back, status 0) exit 0, 122 s; page 2 (a6f3a7a2) exit 0,
119 s. Root 2,116 MB before, low 2,109, 2,116 after; memory low 4,881 MB. Tree back on ff16c96a, status 0.
On each page: rough ready 7.9 s and under; the walk to tick 92356 11.0 s; 19 stills, 1280x960, from the seat, 96 to 98 s;
THE CUT IS AT TICK 92380 ON BOTH PAGES (action call since 92380, cut true, cutOf laugh since 92364, row D2.r02 from
92353 to 92457).

FALLEN FORECASTS FIRST
- S6 fell: on tick 92380 the head does not stand lower in the picture as it stood; the head's bone stands 7 px to the
  side and 2 px higher than with the change (650,428 against 643,430). The 15.11 degrees are a turn about that bone.
- S5 fell on one tick: on 92412, 21 px differ outside the first cut's box and the band above it. On the seven ticks
  that differ, 797 to 4,939 px a tick differ above y 230 (over Sal's head). What those px are: NOT LOOKED AT.
- S1, S2, S3, S4 held: ticks 92416 to 92428 are the same px for px over the whole picture (0 px differ); ticks 92388
  to 92412 differ (48,429 to 73,189 px). Ticks 92356 to 92376 also 0 px; 92380 71,111 px.

THE TWO CUTS (kit/notes/sal2/strips/): strip.b7312.drawn-size.png (4900 x 746: box x 440-880, y 230-600 of each still,
no scaling) and strip.b7312.sal-twice.png (6880 x 1246: box x 490-800, y 235-545, each px 2 x 2). In both: 11 columns,
ticks 92388 to 92428 left to right; above 0743e0b4's man.ts, below a6f3a7a2; 6 px of white between cells; nothing
written into the picture.

BY NUMBER, the head's bone in the picture, px moved from the drawn step before (92360 to 92428):
as it stood 0.4 0.4 1.2 1.9 2.7 6.8 0.3 0.3 20.7 1.5 0.2 0.2 20.8 1.6 0.2 0.2 20.8 2.6
a6f3a7a2    0.4 0.4 1.2 1.9 2.7 0.4 0.6 1.0 6.6 1.0 1.6 1.3 18.1 1.0 0.4 0.2 20.8 2.6
(the sixth is the cut: 6.8 against 0.4 px; the three of about 20.8 are the clip's rocks on 92392, 92408, 92424; with the
change 6.6, 18.1, 20.8.) The chest's bone: on the cut 2.7 against 0.3 px; the rocks 7.8, 7.8, 7.9 against 2.5, 6.7, 7.9.

MY EYE (mine alone, no word of it as good or bad; nothing called MET):
- THE HEAD, as it stood: in the first column it already leans to one side with the chin lifted and the cigar pointing
  up; it jumps to the other side in column 2 and holds, back in column 6, across again in column 10: three jumps, each
  in one column (the 20.8 px above).
- THE HEAD, a6f3a7a2: in the first column it sits near upright, face level, cigar level; over columns 2 to 5 the chin
  comes up and the lean grows a little each column; the jump of column 2 is small, the jump of column 6 nearly as large
  as above, column 10 the same as above. From column 8 on the two rows are the same picture.
- THE TRUNK: above, the shoulders are tilted from the first column and swing with the head; below, the shoulders are
  near level in column 1 and tilt more column by column. The hands and the things in them are in the same place in both.
- DOES THE LAUGH ON THE BODY STOP SHORT OF THE SOUND: the mouth is open in the laugh, teeth showing, in every column
  of both rows. Below, in columns 1 and 2 the head and trunk sit near upright while the mouth laughs, and lean
  more in each column to 5: to my eye the body's laugh drops to little at the cut and is back by column 6 (about 0.5 s
  after the cut); above, it does not drop.
- BOTH ROWS ALIKE, not the change's: a small pale jagged bit at the collar's wing under the chin on his right in
  several columns; the eyes read pale. Found before (the pale patches, the paler head); not mended.
- What my eye cannot tell from stills: how the one-step jump on the cut itself reads in motion; the strip begins two
  steps after it (B7312 (2)); the still of 92380 is kept on both pages and is in no cut.

THE ROW, in words only (in no file of record; B7312 (4)):
File it would stand in: tests/scene.sal.laugh-cut-ease.test.ts (unit). What it reads: readTheList() once, then
startNight night.later, seed 9, capture, autoplay true; Sal joined from the disk, rough, seated; on the three cuts of
that night to tick 92,640 (18924, 19784, 92380: an action that cuts a laugh of his while the laugh's row still sounds)
the size of the laugh laid over, on the cut's drawn step and each drawn step after while the row sounds.
ROW 1 (the ease itself): "rough: a laugh the game's action cut is not laid over whole on the cut's step: its size there
is 0.05 or under, it grows by 0.20 or under a drawn step, and is whole on the tenth drawn step where the row still
sounds (night.later 9, ticks 18924, 19784, 92380)". The limits come from the change's own curve: 0.0222 on the cut and
0.158 the largest growth of a step, MEASURED; 0743e0b4 reads 1.000 on the cut and fails.
ROW 2 (the head, for the lead's ruling whether it stands in my file): "rough: on the cut at tick 92380 of night.later 9
the head's pitch moves 5.00 degrees or under in the cut's drawn step". The limit is the faces' owner's as he measured
(B7253, B7283 (7)), not mine; a6f3a7a2 reads 4.97, 0.03 inside it; 0743e0b4 reads 15.11 and fails.
COST of ONE start that sees the row fail on 0743e0b4's man.ts and pass on a6f3a7a2: two unit runs of one scratch file,
one after the other, RECKONED 80 to 120 s (the scratch read of 5:57 PM: about 40 s a run, its walk 22.9 s); bound
150 s a run, 300 s the start.

## 104. B7326 / B7331: the two scratch rows as pins, ONE start; where each number comes from; the body's laugh after a cut, by file (6:47 PM MT, Dec 12, 2026)

MISSES AND SLIPS FIRST. (a) Seconds: forecast 80 to 120 s, MEASURED 56 s (under the forecast). (b) The scratch file's
head comment says "to tick 92,424"; the walk ends on tick 92,420 MEASURED, as the forecast's words have it. (c) My eye's
words of section 103 ("back about 0.5 s after") were of tick 92380 alone. On the two idle cuts the size laid with
a6f3a7a2 never comes back whole: largest 0.1001 after tick 18924 and 0.5055 after tick 19784, as the men's own fall of
the size (the row ending) meets the ease. As it stood those sizes begin at 1.0000 on the cut and fall.
(d) B7331: the start HAD BEGUN (6:45:37 PM) when B7331 was read; it ran 56 s, under 150 and under 300.

THE START (forecast fa687c5a pushed first; runner run5.sh; one process). MEASURED, 6:45:38 to 6:46:34 PM, 56 s:
run 1, 0743e0b4's man.ts (sha256 c8e6dd980766) laid in the working tree: exit 1, 28 s, 1 file, 2 failed of 2;
run 2, a6f3a7a2 (man.ts sha256 38456244cd11): exit 0, 27 s, 1 file, 2 passed of 2.
Root 2,110 MB before, low 2,096, 2,110 after; memory's low 6,082 MB. Tree back on ff16c96a, status 0, the scratch file
out of tests/. Whole nights walked: 0 (ONE night in part, night.later seed 9, the list read, to tick 92,420 of 120,000).
Command of each run: FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men timeout 150 npx vitest run
tests/zz.sal2.b7326.scratch.test.ts --project unit. Prints: kit/notes/sal2/prints/b7326/b7326.rows.base.txt, .trial.txt.

ROW 1 (pin, the trial's own curve). Size laid by drawn step from the cut:
  as it stood  18924: 1.0000 0.7500 0.5000 0.2500 0.0000 ...   19784: 1.0000 0.9365 0.8730 ... 0.3651   92380: 1.0000 x 11
  a6f3a7a2     18924: 0.0222 0.0676 0.1001 0.0854 0.0000 ...   19784: 0.0222 0.0845 0.1747 0.2766 0.3730 0.4494 0.4952
               0.5055 0.4812 0.4286 0.3651   92380: 0.0222 0.0902 0.2001 0.3416 0.5000 0.6584 0.7999 0.9098 0.9778 1.0000 1.0000
  As it stood: RED ("size laid on the cut's step, tick 18924: expected 1 to be less than or equal to 0.05").
  a6f3a7a2: GREEN (largest on a cut 0.0222; largest growth 0.1584; 1.0000 on tick 92416, the row sounding to 92457).
ROW 2 (pin; 5.00 is the faces' owner's number). Pitch on tick 92376 and 92380:
  as it stood 3.00, -12.11: a step of -15.11 deg: RED. a6f3a7a2 3.00, -1.97: a step of -4.97 deg: GREEN.
Both as forecast (T1, T2). T3 (the idle cuts, UNKNOWN before): no growth over 0.20 on a6f3a7a2. Pitch step on the idle
cuts' own step, read and in no row: 18924: 0.05 deg as it stood, 0.16 a6f3a7a2; 19784: 0.06 as it stood, 0.20 a6f3a7a2.
Neither row says the head is right; neither is in a file of record; both are scratch.

WHERE EACH NUMBER COMES FROM (B7326 (2)): no approved picture, no reader. 0.05, 0.20 a step, whole on the tenth: the
trial's own reading and curve (0.0222; 0.1584; TRANSITION_BLEND_STEPS + 1 = 10). 5.00 degrees: the faces' owner's
number as he measured (STATED, B7253 (1), B7283 (7)); what he takes it from: UNKNOWN to me.

THE BODY'S LAUGH AFTER A CUT, BY FILE (B7326 (5); MEASURED by rg and sed of the files of 0743e0b4 and of a6f3a7a2):
- Whether and how large: src/scenes/men/laughs.ts (the men's), laughOverOf, lines 168 to 177: line 175 gives size 1 on
  every drawn step from the row's laugh's start to its stop, then a fall in a line to its end; laidOverOf, line 210, is
  what a drawer calls (handed on by src/scenes/men/laughover.ts:239). Last commits on the file: 2dd7f246b2, a2493a11ce.
- Laid on the bones: src/scenes/men/laughover.ts (the men's), TRUNK line 26 (spine_1, spine_2, chest, the shoulders,
  neck, head). Last commits: dee28196f9, e0df671e0a.
- Asked for and scaled: src/scenes/sal/built/man.ts (Sal's scene's; mine for this one change by B7260): the call at
  line 2604 of 0743e0b4 (2606 of a6f3a7a2); the size times min(1, look) at line 2615 of 0743e0b4.
- THE DROP MY EYE FOUND IS MY OWN LINE'S: a6f3a7a2, man.ts lines 2621 to 2625 (easeIn; size x easeIn). On 0743e0b4
  the men's line 175 lays the laugh whole from the cut's step (1.0000 MEASURED above) and there is no drop of the
  body's laugh; that whole size in one step is what moved the head 15.11 deg. So the drop and the one-step fall are the
  two ends of one number. No mend asked, none made.

AS THEY STAND: a6f3a7a2 scratch, named to no one, not offered, not laid; laughover.ts and laughs.ts untouched; no bar,
limit or test of record moved; nothing called MET. KEPT: /dev/shm/b7260, /dev/shm/b7293, /dev/shm/b7312, /dev/shm/b7326.

## 105. B7338: what would hold both ends, by paper and no start; the clip's own steps beside the cut's; forecast, not started (6:55 PM MT, Dec 12, 2026)

Reads made: rg and sed of the files of 0743e0b4 and a6f3a7a2 (copies under /dev/shm) and of my own prints; arithmetic
by awk; no python, no page, no build, no test. Everything headed MY VIEW is my view; the lead calls nothing MET.

MISSES AND SLIPS FIRST
(a) My mail on B7326 said "that whole size in one step is what moved the head 15.11 deg". Not the whole of it. BY FILE:
    the laugh at 92380 was cut 4 drawn steps after it began (92364: prints/b7260/b7280.read.txt line 3), inside its
    own going-in of 9 steps (man.ts line 1504 of 0743e0b4, 1506 of a6f3a7a2: weight = smoothstep01((elapsed + 1) /
    (blendSteps + 1)); smoothstep01 at line 995 / 997 is 0.7 x cubic + 0.3 x quintic). Its share of the drawn pose by
    step: 0.0222 0.0902 0.2001 0.3416 (RECKONED by that line; my print has the chest's steps there 0.00 0.00 2.85
    4.15 deg). On the cut's step as it stood the size laid is 1.0000 (MEASURED): the laugh goes from 0.3416 to 1.0000,
    0.6584 of it in one step. That is the 11.97 deg of the chest and the 10.11 of the 15.11 deg of pitch.
(b) So my eye's "drops to little at the cut" (B7312) was not a drop from a whole laugh at 92380: the laugh was a third
    in when cut. And "size laid" in my mails is the MOVING clip's share alone: by file (man.ts 2618 to 2628 of
    0743e0b4, `carried`; laughover.ts 211 to 213) the pose he left keeps the laugh's pose STANDING STILL at the share
    the going-over has left of it, and only as much comes off as is laid. With a6f3a7a2 the trunk therefore holds the
    still pose fading over 9 steps while the moving laugh is small: RECKONED by file, NOT READ on a night. The ruling's
    "the body stops laughing" stands in that sense: it stops moving; the lean fades, it does not fall at once.
(c) When the laughs cut at 18924 and 19784 began is not in my prints: UNKNOWN. That they were whole when cut is
    RECKONED from the pitch steps of 0.05 and 0.06 deg on those cuts as it stood with 1.0000 laid.

(a) WHAT WOULD HOLD BOTH ENDS (B7338 4a). MY VIEW.
File: src/scenes/sal/built/man.ts, Sal's scene's; the block the lead named me for in B7260; the lines that are 2621 to
2625 on a6f3a7a2 (after line 2614 of 0743e0b4). No line of laughs.ts or laughover.ts.
WAY A, "the laugh's own going-in, gone on with": the size laid after a cut is the men's size times the share an UNCUT
laugh would have had on that step: smoothstep01((steps since the LAUGH began + 1) / (TRANSITION_BLEND_STEPS + 1)).
Against a6f3a7a2 it is one name in one line: s.actionSince becomes s.before.since (the cut laugh's begin; the
condition of line 2622 already asks that it is this row's laugh). By paper:
- 92380 (cut 4 steps in): 0.5000 0.6584 0.7999 0.9098 0.9778 1.0000, whole on tick 92400 (20 ticks after the cut;
  a6f3a7a2: 36). Never under the 0.3416 the pose held: no drop. On the cut's step the laugh grows 0.1584, where it
  grew 0.6584 as it stood. RECKONED in a line from my prints: pitch step -7.4 deg (-5.00 of it is there with nothing
  laid over), chest 2.9 deg (the two steps before the cut: 2.85, 4.15), the head's whole turn 8.7 deg.
- a laugh 9 or more steps old when cut (18924 and 19784, RECKONED): the factor is 1 and the size is the men's, as it
  stood (1.0000 on the cut): no drop; the pitch steps there as it stood are 0.05 and 0.06 deg.
WAY A', "held one step": the same less the "+ 1": on the cut's step the size is what the pose held (0.3416), then
0.5000 ... whole on tick 92404. RECKONED pitch step on the cut -5.0 deg, within 0.5 deg; which side of 5.00: UNKNOWN.
WHAT I CANNOT SAY: with nothing laid over the head's own step on 92380 is -5.00 deg MEASURED (the look's). A limit of
5.00 there leaves 0.00 deg for the trunk; way A is over it by reckoning, way A' stands on it. The faces' owner's 14
rows against either way: NOT READ, UNKNOWN.
A WORD OF THE MEN'S BUILDER: not needed for the lines (none of his changes; his `over` takes the still pose off as the
laid goes on, laughover.ts 211 to 213, as it stands). For him to KNOW, by the lead if at all: his laughWholeAt
(laughs.ts:179 to 180) says "whole" where laughOverOf's size is 1, and man.ts would lay less than 1 on 5 steps after
such a cut (as it already does by min(1, look), line 2615 of 0743e0b4). I send him nothing.

(b) THE CLIP'S OWN STEPS BESIDE THE CUT'S (B7338 4b), from my prints:
- By file (prints/b7260/b7293.clip.txt; sal.action.laugh.3, the trunk: spine_1 x spine_2 x chest, whole size, key to
  key): 14.2 deg the largest (drawn step 2, the first swing), 11.9 deg three times (steps 7, 11, 15), 10.6 (step 28).
  No neck or head track: the head rides the trunk.
- On the night with no cut on the step (prints/b7260/b7280.read.txt, .pitch.txt; night.later 9): the head's whole turn
  (body.mount) on the clip's beats 92392, 92408, 92424, as it stood: 11.6, 11.5, 11.9 deg; the chest 11.9 each; the
  pitch step there -0.3, +0.8, 0.0. 20.7 to 20.8 px of the head's bone at 1280x960 (section 103).
- Inside the laugh as his action before the cut: head 5.56, 11.82, 11.99 deg on 92368, 92372, 92376; of them pitch
  -5.00, -11.00, -11.00 (the look's); the chest 0.00, 2.85, 4.15.
- The cut's step as it stood: head 17.06 deg, pitch -15.11, chest 11.97; 6.8 px of the head's bone.
- NOT READ: a whole laugh of Sal's with no cut on a night (all 3 of this walk were cut); the 14.2 deg swing at whole size.
MY VIEW: the chest's 11.97 on the cut is the SIZE of the clip's own rocks (11.9) but it is no key of the clip (the
clip's key on that step is 1.5 deg): it is the share going 0.3416 to 1 in one step. The head's 17.06 is over every
step of the clip I have read (11.9 on the night, 14.2 by file), and it is in pitch, where the clip's rocks read 0.0
to 0.8 deg. So by my prints the cut's step is a thing of its own, not the clip's own size.

(c) FORECAST FOR ONE START ON WAY A, NOT STARTED (B7338 4c). It needs the lead's word and, first, bars in words pushed.
One scratch commit off 0743e0b4 on a branch of its own (one file, man.ts, 11 lines in, 1 out, as a6f3a7a2 but for the
one name). The start, one process: the scratch file once (as B7326's, the three cuts, printing beside the sizes when
each cut laugh began, the chest's step and the head's whole turn): 28 to 40 s, most 50 s. With npx tsc --noEmit and
the 11 files that were run on a6f3a7a2 before it: 380 to 470 s, most 585 s (B7280's start of the same files: 485 s).
F1. 92380: sizes 0.5000 0.6584 0.7999 0.9098 0.9778 1.0000 1.0000 ...; pitch step on the cut -6.8 to -8.0 deg; chest
    2.5 to 3.5; head 7.5 to 9.5.
F2. 18924, 19784: sizes and pitch as it stood (1.0000 0.7500 ...; 1.0000 0.9365 ...; 0.05, 0.06 deg), IF those laughs
    were 9 or more steps old when cut; else by the same curve.
F3. Both pins of B7326 RED on it (0.50 on the cut; over 5.00): they pin the closed trial's curve and are not its rows.
F4. tsc exit 0; the 11 files exit 0 (they pass on a6f3a7a2, MEASURED in B7280's start; on 0743e0b4 NOT RUN by me. CORRECTED 6:56 PM: the first push of this section said they pass on both).
F5. Root's low not under 2,085 MB; memory's low not under 3,000 MB.

AS THEY STAND: a6f3a7a2 closed as not offered, on its branch; the two pins scratch, in no file of record; laughs.ts and
laughover.ts untouched; nothing named, offered or laid; no bar, limit or test moved; nothing called MET.

## 106. B7343: way A read once (scratch commit ed2cf91d, ONE start, 28 s); each forecast line beside its reading; the lead's bar for the cut's step, by paper (7:01 PM MT, Dec 12, 2026)

MISSES AND SLIPS FIRST
(a) N3's chest FELL by 0.01: 2.49 deg read, 2.5 to 3.5 forecast.
(b) The block's comment in man.ts is a6f3a7a2's ("over the going-over's own steps") and no longer says what the line
    does: said in the bars' paper before the commit, not mended (one name in one line was the ruling).
(c) In the scratch file the second pin of B7326 lost its one print line; its title and its limit are as worded.
(d) NOT RUN on ed2cf91d: npx tsc --noEmit, the 11 files, the files of my rule, the build (B7343 (4)). The scratch file
    is run by vitest, which does not check types.

THE COMMIT: ed2cf91d5d9907063c0f0ae34c986706253850b7, agent/sal2-laugh-ease-a-trial, ONE commit over 0743e0b4, one
file (src/scenes/sal/built/man.ts, 11 lines in, 1 out; sha256 ab55c5bfea4a...); against a6f3a7a2 one name in line 2623
(s.actionSince to s.before.since). Scratch: not named to anyone, not offered, not laid. Bars and forecast pushed first:
3db67b40923b9696d9abc916c98f989011422013.

THE START (MEASURED: bash /dev/shm/b7343/run6.sh; timeout 50 npx vitest run tests/zz.sal2.b7343.scratch.test.ts
--project unit, FACES dirs set): 7:00:10 to 7:00:38 PM, 28 s (the file 27 s), exit 1 as forecast: 1 file, 5 tests,
3 passed (way A's three bars), 2 failed (the two pins of B7326). Root 2,109 MB before, least 2,095, 2,109 after;
memory's least 6,093 MB. Whole nights walked 0. Tree back on ff16c96a, status 0, the scratch file out of tests/.
Print: kit/notes/sal2/prints/b7343/b7343.wayA.txt.

EACH FORECAST LINE BESIDE ITS READING
N1 exit 1, 3 passed, 2 failed (the pins), 28 to 40 s: exit 1, 3 passed, 2 failed (the pins), 28 s. HELD.
N2 sizes at 92380 0.5000 0.6584 0.7999 0.9098 0.9778 1.0000 then 1.0000: read the same to four places. HELD.
N3 pitch step on the cut -6.8 to -8.0: -7.22 (3.00 to -4.22). HELD. Chest 2.5 to 3.5: 2.49. FELL by 0.01.
   Head's whole turn 7.5 to 9.5: 8.14. HELD.
N4 18924 and 19784 as they stood: sizes the same to four places on all 11 steps of each; pitch steps on the cut 0.05
   and -0.06 deg. HELD. What it rested on, UNKNOWN before: the laughs were 12 and 16 drawn steps old when cut.
N5 the laugh cut at 92380 began on 92364, 4 steps before: read so. HELD.
N6 root's least not under 2,085: 2,095. HELD. Memory's least not under 3,000: 6,093. HELD.

THE THREE CUTS BY NAME (way A, rough)
- 18924 (idle cut a laugh begun 18876, 12 steps old; row B2.r01 to 18940): size 1.0000 0.7500 0.5000 0.2500 0.0000;
  on the cut's step pitch 0.05 deg, head 0.97, chest 0.90. As it stood: the same sizes.
- 19784 (idle cut a laugh begun 19720, 16 steps old; row D1.r03 to 19847): size 1.0000 0.9365 ... 0.3651; on the cut's
  step pitch -0.06 deg, head 0.06, chest 0.24. As it stood: the same sizes.
- 92380 (call cut a laugh begun 92364, 4 steps old; row D2.r02 to 92457): size 0.5000 0.6584 0.7999 0.9098 0.9778
  1.0000 ...; on the cut's step pitch -7.22 deg, head 8.14, chest 2.49. As it stood 1.0000 x 11; -15.11, 17.06, 11.97.
  a6f3a7a2: 0.0222 ...; -4.97, 5.95, 0.19. After the cut with way A: pitch -4.22 -2.14 4.26 1.61 3.49 6.47 10.04
  12.91 12.19 11.96 11.96 (largest step +6.40 on 92388; as it stood +8.61 there, a6f3a7a2 +9.46); head's whole turn
  by step 2.70 6.62 9.73 2.37 4.08 4.82 11.51 2.88 0.93 0.01; chest 3.00 2.06 10.18 0.50 0.33 0.85 11.89 1.38.
FOUND IN THE SAME PRINT, not forecast, no row: an UNCUT step of a laugh as his own action on this night: tick 18920
(the step before the cut at 18924; the laugh 11 steps old): head's whole turn 13.11 deg, chest 11.95, pitch +5.14 of
it; and 11.48 / 10.40 on tick 18904. Which clip that laugh plays is not in the print: UNKNOWN.

THE LEAD'S BAR, BY PAPER (B7343 (6)): "no step of the head on the cut's step larger than the largest step the same
clip lays uncut on the same night". MY VIEW.
What it reads by my prints, night.later 9, the head's whole turn (body.mount), rough:
- the largest uncut step: 11.9 deg (92424, as it stood; 11.6 and 11.5 on 92392, 92408); or 13.11 (tick 18920) if that
  laugh's clip is the same one: UNKNOWN.
- as it stood: 17.06 on the cut. RED against 11.9 and against 13.11.
- way A: 8.14 MEASURED. GREEN.
- way A': NOT READ; RECKONED about 6 (5.98 with nothing laid, 5.95 a6f3a7a2). GREEN by reckoning.
- a6f3a7a2, closed: 5.95. GREEN. Nothing laid over: 5.98. GREEN.
What it leaves unsaid, the pitch first:
1. THE PITCH. The whole turn mixes the ways a head turns. The cut's step is nearly all pitch (as it stood -15.11 of
   17.06; way A -7.22 of 8.14); the clip's beats are not (-0.3, +0.8, 0.0 on 92392, 92408, 92424; +5.14 of 13.11 on
   18920). A cut's step of 11.9 deg all in pitch would read green. Worded in pitch alone it has no clip to stand on:
   the largest uncut pitch steps of the night are the look's own (-11.00 on 92372 and 92376), the faces' side, and
   with nothing laid the cut's step is already -5.00.
2. THE DROP. It reads green on a6f3a7a2 and with nothing laid over: it does not say the body goes on laughing.
3. THE MEASURE MOVES. All three of Sal's laughs on this night were cut: the uncut steps are those before or after a
   cut, and they change with the size laid (92392: 11.6 as it stood, 9.73 with way A). On a night with no uncut beat
   of that clip the bar has nothing to read against. It also makes the clip's rocks (found, not mended, not called a
   fault) the measure: smaller rocks would tighten it by themselves.
4. The steps after the cut (way A: pitch +6.40 on 92388, head 9.73 on 92392), the picture at the seat, any eye.

AS THEY STAND: ed2cf91d and a6f3a7a2 scratch, on their branches, named to no one, not offered, not laid (a6f3a7a2
closed as not offered); the pins and bars scratch, in no file of record, not reworded; laughs.ts and laughover.ts
untouched; no bar, limit or test of record moved; nothing called MET. KEPT: /dev/shm/b7260, b7293, b7312, b7326, b7343.

## 107. B7344: way A, the type check and the 11 files (ONE start, 432 s, nothing red); the step on 18920 by file; a strip's forecast (7:15 PM MT, Dec 12, 2026)

MISSES AND SLIPS FIRST
(a) The forecast's paper said "4 comment lines out, 6 in"; git counts the commit 3 out, 5 in (one line stands in both).
(b) GUARD, my paper stands against B7344 (4): the second pin's print line is in no commit of a tree; the scratch test
    file is in no tree. The line is back in the scratch file, pushed as a print (prints/b7344/); that file NOT RUN here.
(c) NOT RUN on 164a8e49: the files of my rule (tests/scene.sal.*, tests/world.sal.*) but the three scene.sal files
    among the 11; the other 90 files; the build. NOT RUN by me on 0743e0b4: any of the 11.

THE COMMIT: 164a8e49a35af08792d499d19342ddb789588874 over ed2cf91d on agent/sal2-laugh-ease-a-trial: one file,
src/scenes/sal/built/man.ts, the block's comment alone (no line of code: diff of the two files, lines not comments: 0).
Scratch: named to no one, not offered, not laid. Forecast pushed first: 87f06c52cb96073a2cf2ff49c445554fa85d1300.

THE START (MEASURED: bash /dev/shm/b7344/run7.sh), 7:07:15 to 7:14:27 PM, 432 s of 585, one process at a time:
npx tsc --noEmit: exit 0, 5 s, 0 lines.
Each: FACES dirs set, npx vitest run tests/<file>.test.ts --project unit:
  scene.sal.laugh-stop-headstep exit 0, 12 s, 4 passed     men.laughover exit 0, 11 s, 9 passed
  men.laughstop-headstep exit 0, 7 s, 1 passed             faces.sal-laugh-pitch-ease exit 0, 21 s, 2 passed
  men.rowact exit 0, 5 s, 2 passed                         men.actlaugh exit 0, 71 s, 2 passed
  men.laughsaid exit 0, 69 s, 12 passed                    men.breathrow exit 0, 8 s, 1 passed
  scene.sal.joined exit 0, 22 s, 14 passed                 scene.sal.head-slice exit 0, 58 s, 25 passed
  men.laughbuild exit 0, 139 s, 30 passed
11 files exit 0, 102 tests passed, 0 failed. Root 2,108 MB before, least 2,094, 2,108 after; memory's least 5,291 MB.
Tree back on ff16c96a, status 0. Print: kit/notes/sal2/prints/b7344/b7344.w.txt.
FORECAST BESIDE READING: W1 tsc exit 0: exit 0. HELD. W2 no row red, counts 4 9 1 2 2 2 12 1 14 25 30: so. HELD.
W3 400 to 470 s: 432. HELD. W4 root's least 2,085 or over: 2,094. HELD; memory's 3,000 or over: 5,291. HELD.

THE STEP ON 18920, BY FILE (B7344 (5); the read was said in the forecast before it was made; MEASURED: python of
public/assets/men/sal-body.rough.glb, print prints/b7344/b7344.clips.txt). The trunk's keys (spine_1 x spine_2 x chest):
  laugh.1: keys of 10 deg or over on steps 2 (16.5), 21 (11.2), 25 (10.8); step 7: 0.2 deg; step 11: no key.
  laugh.2: on steps 6, 9, 12 (13.5 each), 15 (13.7), 19, 23, 26 (10.8 each), 33 (13.5); step 7: 1.0; step 11: no key.
  laugh.3: on steps 2 (14.2), 7, 11, 15 (11.9 each), 28 (10.6).
The laugh cut at 18924 began on 18876: ticks 18904 and 18920 are its drawn steps 7 and 11, and the chest reads 10.40
and 11.95 deg there (section 106). Only laugh.3 has a large key on both. So the step on 18920 (head 13.11 deg) IS OF
THE SAME CLIP, sal.action.laugh.3: by the keys of the three clips and my print. The clip's NAME on that tick was not
printed on the night: that part is RECKONED, not read.
So on night.later 9 the largest step of the head this clip makes with no cut on the step is 13.11 deg (tick 18920, the
laugh as his own action, pitch +5.14 of it), over the 11.9 of 92424.

A STRIP'S FORECAST, BY PAPER, NOT STARTED (B7344 (5)): the cut at 92380 from the seat, the eleven drawn steps 92388 to
92428, as it stood above and way A below, rough and film: four pages, one at a time.
- rough, two pages: 160 to 200 s (MEASURED in B7312: 122 and 119 s a page for 19 stills; a walk 11 s, a still 5.1 s;
  11 stills a page here).
- film, two pages: RECKONED 500 to 1,100 s, and that is the weak line: I have timed no film page of 11 stills. My film
  pages of today: 249 s for one still, 193 s for two (short walks); two film pages of Dec 11 were killed at 600 and
  900 s. A film still's own seconds at 1280x960: UNKNOWN.
- whole: 660 to 1,300 s. Root's least not under 2,080 MB (a page start took 7 MB); memory's least not under 3,000 MB
  (rough page 4,881 MEASURED, a film page 3,760 MEASURED).
- A lesser way, my view: rough both ways first (160 to 200 s), then ONE film page of way A alone with one still timed
  before the rest are asked.

AS THEY STAND: 164a8e49 is the top of the way A trial (ed2cf91d under it); a6f3a7a2 closed as not offered; all scratch,
named to no one, not offered, not laid; pins and bars scratch, not reworded; laughs.ts and laughover.ts untouched; no
bar, limit or test of record moved; nothing called MET. KEPT: /dev/shm/b7260, b7293, b7312, b7326, b7343, b7344.

## 108. B7361: the two rough pages of 92380 for the eye, as it stood above and way A below (ONE start, 198 s of 250, exits 0 0); one strip (7:24 PM MT, Dec 12, 2026)

MISSES AND SLIPS FIRST
(a) E6 FELL in part: the head BONE's whole turn on the cut's step is 12.91 deg as it stood and 4.76 deg with way A. I
    forecast one of two cases; the bone is in neither as written: it carries the trunk's part and more (the chest bone
    11.97 and 2.49; the head bone 0.94 and 2.27 over it), and not the look (body.mount by the unit read 17.06 and 8.14).
(b) E3 HELD IN PART: the rows differ on 92388, 92392, 92396 and not after (HELD); but "sits a little lower" is 0.5, 0.2
    and 0.1 px of the head bone at drawn size (MEASURED), which my eye does not pick up; what my eye picks up on 92388
    is a head turned otherwise (below). The pitch pairs in E4's brackets are the unit read's; the page prints bones, not
    the pitch: NOT CHECKED against the page in this start.
(c) The lead's steps for the strip are 92388 to 92428. Each page drew 14 stills, 92376 to 92428 (said in the forecast
    0e249fb6 before the start), so that the print gives the cut's step. The stills of 92380 and 92384, where the rows
    are furthest apart, are kept and are NOT on the strip.
(d) The first strip I made cut the crown off in the head rows (box 570,280 to 720,450); it was made again with the box
    550,234 to 740,424 before it went anywhere. On 92388 the cigar's tip leaves that box at the right, in both rows.

THE START (MEASURED: bash /dev/shm/b7361/run8.sh, detached; the forecast 0e249fb6 pushed first)
7:18:42 to 7:22:00 PM MT: 198 s of 250. Page 1, as it stood (164a8e49's tree with man.ts as 0743e0b4 has it, sha256
c8e6dd980766; that is 0743e0b4's tree, file for file): exit 0, 97 s. Page 2, way A (164a8e49, man.ts c42eee386727):
exit 0, 96 s. One page after the other. The cut is at tick 92380 on both. 14 stills a page in 73.6 and 73.8 s.
Root 2,108 MB before, least 2,102, 2,108 after; memory's least 4,977 MB. The tree back on ff16c96a, status 0.

FORECAST AGAINST READING
E1 exits 0 0, cut at 92380 on both: HELD.
E2 175 to 200 s: 198 s. HELD.
E3 the eye: HELD IN PART, (b) above.
E4 px differing between the pages: 92388 64,296; 92392 60,602; 92396 49,193; 92400 to 92428 0 each. HELD.
   (Not on the strip: 92376 0; 92380 69,420; 92384 67,247.)
E5 the as-it-stood stills against B7312's kept ones, 92376 to 92428: 0 px differing on each of the 14. HELD.
E6 FELL in part, (a) above.
E7 root's least 2,102 (not under 2,090): HELD. Memory's least 4,977 (not under 4,000): HELD.

THE HEAD'S STEP AT THE CUT, EACH ROW (MEASURED, python3 /dev/shm/b7361/strip2.py, from the pages' rows.json: the
world turn of the bone named head between the drawn steps 92376 and 92380; it is the BONE's, not body.mount's)
  as it stood: head 12.91 deg, neck 12.19, chest 11.97; the head bone moved 6.8 px at drawn size.
  way A:       head  4.76 deg, neck  3.02, chest  2.49; the head bone moved 1.5 px.
The steps after it, head bone, 92384 to 92428:
  as it stood: 0.83 0.80 11.94 2.28 2.57 3.16 11.03 2.43 0.93 0.26 11.82 2.64
  way A:       3.44 3.37 10.57 2.95 2.76 3.16 11.03 2.43 0.93 0.26 11.82 2.64
Between the rows on the same tick, head bone: 92380 9.48 deg; 92384 6.48; 92388 3.80; 92392 1.71; 92396 0.41; 92400 0.00
(neck and chest the same numbers). Head bone apart at drawn size: 5 px on 92380, 2 px on 92388, under 1 px on 92392
and 92396, 0 from 92400.

THE STRIP: kit/notes/sal2/strips/strip.b7361.rough.92380.stood-over-wayA.png, 6480 x 1966 px, sha256 a5ab6004875f6249...
Columns: the ticks 92388 to 92428, left to right, each named above its column. Rows 1 and 2: as it stood, way A, at
drawn size (the box 440,230 to 880,600 of the 1280x960 still). Rows 3 and 4: the same two rows, the head (the box
550,234 to 740,424) at three times, nearest px. Names in the margins; nothing is written into a cell. To no reader.

MY EYE ON IT (no word of how it looks)
92388: at three times the two heads are not the same picture. In the upper row the crown stands toward the picture's
right and the ear sits about half way up the head's left edge; in the lower row the head is turned so that the ear
sits lower and further out at the left and more of the side of the head shows. At drawn size I can see it when I look
from one row to the other; it is small.
92392 and 92396: at three times I can tell the rows apart by a few px at the head's edge and the collar; at drawn size
I cannot tell them apart without going to and fro.
92400 to 92428: the same pictures (0 px).
The strip does not show the step on the cut itself: its first column is two drawn steps after the cut. Whether the
eye sees the cut differ at the seat in motion: UNKNOWN.

CARRIED, STATED, no answer asked (B7361 (7)): (a) the faces' owner: the 5.00 deg is the laugh pitch cap's own last ease
step (32.0 by 0.15625), so a step at the cut of 5.00 deg or less means about 0 deg added by the body's overlay; not
read by the lead, not read by me. (b) The men's builder, 7:13 PM: lines 168 to 176 of src/scenes/men/laughs.ts came in
commit 7681c4931 of Dec 6 and are his by that commit's subject; reach.ts and holds.ts do not read them. I touch
neither laughs.ts nor laughover.ts.

AS THEY STAND: 164a8e49 over ed2cf91d scratch, named to no one, not offered, not laid; a6f3a7a2 closed as not offered;
the pins and way A's three bars scratch, not reworded; B1 NOT MET by its letter on nights 14 and 27; row (i) green on
nights 3 and 7 alone; row E MET by print on rough and no more than that; the clip's 13.11 deg step found, not mended.
Film not drawn. Nothing called MET. KEPT: /dev/shm/b7260, b7293, b7312, b7326, b7343, b7344, b7361.

## 109. B7370: ONE strip of the cut's own step, ticks 92376, 92380, 92384, by python from the kept stills (3 s; no page, no still) (7:29 PM MT, Dec 12, 2026)

MISSES AND SLIPS FIRST
(a) None against the forecast 475716e4: T1 to T5 HELD.
(b) The cigar's tip leaves the head box at the right in all six head cells (the box is the lead's, 550,234 to 740,424).
(c) The strip is three stills a row, 4 ticks apart; it is not the motion. How the cut reads at the seat: UNKNOWN.

THE READ (MEASURED: timeout 120 python3 /dev/shm/b7361/strip3.py; the forecast 475716e4 pushed first)
Exit 0, 3 s by the clock (2.6 s by its own print), of 120. Six stills read, all kept from B7361's ONE start
(/dev/shm/b7361/D/stood and D/wayA, t92376, t92380, t92384), nothing else. Root 2,103 MB before and after; memory
6,548 before, 6,553 after. No page, no still, no start.

FORECAST AGAINST READING
T1 1 to 8 s: 3 s. HELD.
T2 1872 x 1966 px, 3 columns, 4 rows as ruled: HELD.
T3 px differing between the rows: 92376 0; 92380 69,420; 92384 67,247. HELD. (In the head box: 0; 25,594; 24,739.)
T4 the eye: HELD, below.
T5 root and memory within 10 MB: HELD.

THE STRIP: kit/notes/sal2/strips/strip.b7370.rough.92376-92384.stood-over-wayA.png, 1872 x 1966 px, sha256
cf5f0db0501744d1... Columns 92376, 92380, 92384, the tick above each. Rows 1 and 2: as it stood, way A, drawn size,
the box 440,230 to 880,600. Rows 3 and 4: the same two, the head box 550,234 to 740,424 at three times, nearest px.
Names in the margins; nothing written into a cell. For the lead, to no reader.

BESIDE IT (MEASURED in section 108, from the same pages' rows.json): the head bone's step 92376 to 92380: as it stood
12.91 deg (6.8 px at drawn size), way A 4.76 deg (1.5 px); 92380 to 92384: 0.83 and 3.44 deg. Between the rows: 9.48 deg
(5 px) on 92380, 6.48 deg (3 px) on 92384.

MY EYE ON IT (no word of how it looks)
92376: the two rows are the same picture (0 px): the head near upright, the face to the seat, the eyes open.
92380: above, the head has gone over toward the picture's right in the one step: the crown stands to the right, the
ear sits about half way up the left edge, the jaw's left side shows and the eyes are near shut. Below, the head has
gone part of that way: the crown a little right of where it was on 92376, the ear nearer where it was. At drawn size
I see the upper head move between columns 1 and 2 and the lower one move less.
92384: above, near the same picture as its 92380. Below, a little further over than its 92380 and not yet where the
upper one is.

AS THEY STAND: unchanged from section 108. 164a8e49 scratch, named to no one, not offered, not laid; nothing called MET.
The miss of the steps (the first strip beginning at 92388) is the lead's by B7370 (2), STATED.

## 110. B7375: way B+, the motion over the cut on 92380: ONE start of two rough pages (200 s of 263, exits 0 0); F4 MEASURED over 0; one clip at 60 and at 15 a second; a sheet of its ten steps (7:40 PM MT, Dec 12, 2026)

MISSES AND SLIPS FIRST
(a) M6 FELL for the head: I wrote "Sal's body and face 0 px by file" on the counts between the body's steps. MEASURED:
    on 92381, 92382, 92383 the head bone turns 0.40, 0.15, 0.14 deg (count to count; the same on both pages) and
    16,442 to 19,683 px of the head box differ from 92380's still. The body held: chest 0.00 deg; head, neck, chest and
    both hands' bones 0.00 px from 92380. What turns the head on those counts: NOT READ by file (the look's way is the
    faces' side: not opened).
(b) So the clip, made of the ten steps each held four counts as ruled, leaves out a small turn of the head on the
    counts between (0.69 deg over the three, the same on both sides) and the smoke's drift. By B7375 (6) the lead
    rules whether the counts between are drawn.
(c) I cannot play a clip: my eye's words below are of its frames (the sheet), not of the motion. The mp4 is not
    px-true: frame 13 against its own png differs by 2.05 a channel in the mean, 56 at most (crf 10, 4:2:0). The sheet
    and the stills are px-true.
(d) WORDS.b7373-motion-forecast.md said "ffmpeg 4.4"; it is 8.0.1 (set right in WORDS.b7375 before the start).
(e) Between the sides on 92376 the head bone reads 0.01 deg apart with 0 px differing; not chased.

THE START (MEASURED: bash /dev/shm/b7373/run9.sh 92368:92404:4+92381,92382,92383 125 263; forecast ddbb800d pushed first)
7:34:53 to 7:38:13 PM MT: 200 s of 263. Page 1, as it stood (0743e0b4's tree; man.ts c8e6dd980766): exit 0, 101 s.
Page 2, way A (164a8e49; man.ts c42eee386727): exit 0, 95 s. One after the other. The cut at 92380 on both; ticks held
13 of 13 on both (the page draws a count between the body's steps: MEASURED now). Root 2,101 MB before, least 2,095,
2,101 after; memory's least 4,833 MB. The tree back on ff16c96a, status 0.
The reads: timeout 120 python3 /dev/shm/b7373/clip.py 92368 92407: exit 0, 13 s.

FORECAST AGAINST READING
M1 exits 0 0, the cut at 92380, 13 of 13 stills on the tick asked: HELD.
M2 180 to 210 s: 200 s. HELD.
M3 memory's least 4,833 (not under 4,000), root's 2,095 (not under 2,090): HELD.
M4 the eye, by the frames: HELD, below.
M5 head bone steps as section 108 has them; between the sides 0 px on 92368, 92372, 92376, 92400, 92404: HELD.
   Between the sides: 92380 69,420 px (9.48 deg); 92381 69,382; 92382 69,391; 92383 69,370; 92384 67,247 (6.48);
   92388 64,296 (3.80); 92392 60,602 (1.71); 92396 49,193 (0.41).
M6 FELL for the head, (a) above; held for the body.
M7 the steps 92376 to 92404 against B7361's kept stills: 0 px on each of 8, both pages. HELD.

F4 MEASURED (B7375 (5)(a)): px that differ in the box 440,230 to 880,600 against 92380's still
                 92381    92382    92383
  as it stood   28,246   31,841   33,780     (with a channel step over 8: 3,069 4,045 5,046; over 32: 633 789 1,014)
  way A         30,264   34,061   36,035     (over 8: 2,906 3,802 4,767; over 32: 513 691 906)
WHERE IN THE BOX AND WHAT IT IS BY MY EYE (B7375 (6); masks kept as prints, f4.<page>.<tick>.mask.png):
 1. The head (16,442 to 19,683 px of the head box): the skin, the brows, the mouth and the cigar shift by a px or so:
    the head turns a little on each count (the bone 0.40, 0.15, 0.14 deg; its root 0.00 px). The same on both sides.
 2. A thin line from the cigar's tip up to the right, to the top of the box: the cigar's smoke by my eye (RECKONED).
 3. A curved band down the left edge of the box, about x 440 to 520, top to bottom: smoke drifting by my eye
    (RECKONED; not read by file).
 4. The trunk, the hands, the tie, the glass and the table: black in the mask by my eye; the bones 0.00 px.
On 92383 by parts (px over 0): as it stood left band 13693, way A 13735; the other parts in prints/b7373/reads.b7375.txt.

THE CLIP (B7375 (5)(b)): 40 frames, the counts 92368 to 92407, each of the ten steps held four counts; 888 x 434 px; the
box 440,230 to 880,600 at drawn size, as it stood left, way A right, the count above; the two names under the cells in
the margin; no word in a cell. mp4, libx264 crf 10, ffmpeg 8.0.1.
  kit/notes/sal2/clips/clip.b7373.rough.92380.game-rate.60.mp4: 60 a second (the game's clock: clock.tickHz 60),
    0.667 s, 40 frames, 413,072 bytes, sha256 4a27caf1c22d385c...
  kit/notes/sal2/clips/clip.b7373.rough.92380.quarter-rate.15.mp4: 15 a second, 2.667 s, 40 frames, 631,910 bytes,
    sha256 ca8c8aad2a1cbe53...
THE SHEET (B7375 (5)(c)): kit/notes/sal2/strips/sheet.b7373.rough.92380.ten-steps.png, 4472 x 876 px, 1,955,028 bytes,
sha256 31c5f875cc2119ee...: the clip's ten steps, 5 across and 2 down, each cell the clip's frame at drawn size (as it
stood left, way A right, the count above). For the lead, to no reader.

MY EYE ON THE FRAMES (no word of how it looks; not the motion)
92368, 92372, 92376: the two sides are one picture; the head near upright, the eyes open, the hands moving.
92380: left, the head has gone over toward the picture's right in the one step, the eyes near shut; right, part of
that way. 92384: left as its 92380; right a little further over. 92388: the two heads differ in tilt, less.
92392: both heads go over toward the picture's left together (the laugh's beat: 11.94 and 10.57 deg); I see small
differences only. 92396: small differences only. 92400, 92404: one picture.
In the hands, the tie, the glass and the cards I see no difference between the sides on any step.
How the cut reads at the seat in motion: UNKNOWN to me; the clip is for an eye that can play it.

AS THEY STAND: 164a8e49 scratch, named to no one, not offered, not laid; a6f3a7a2 closed; pins and bars scratch, not
reworded; B1 NOT MET; row (i) green on nights 3 and 7 alone; no film still; nothing called MET.
KEPT: /dev/shm/b7260, b7293, b7312, b7326, b7343, b7344, b7361, b7373.

## 111. B7380: the head's turn count to count from the kept print; the limits there are; where the 30 and the 386 px lie; way A's next step on paper (zero starts) (7:47 PM MT, Dec 12, 2026)

MISSES AND SLIPS FIRST
(a) THE PRINT DOES NOT HOLD EVERY COUNT (B7380 (4)). From 92376 to 92396 it holds 92376, 92380, 92381, 92382, 92383,
    92384, 92388, 92392, 92396. A turn in ONE count is held on 92381 to 92384 alone; on 92380, 92388, 92392 and 92396
    it holds the turn over four counts. So "the greatest turn in one count on each page" is NOT READ for the counts
    on which the body's steps land (92380, 92388, 92392, 92396), but for 92384. Nothing started for it.
(b) Section 110 said of the trunk, hands, tie, glass and table "black in the mask by my eye". The 30 and 386 px are
    read now, (5)(b) below: they are the chin's lower edge and the neck in the collar's opening. My cut of the box
    into parts put the head's lower edge into "the rest".
(c) The neck bone turns on the counts between as well (0.16, 0.06, 0.06 deg), not the head bone alone; section 110
    named the head only.
(d) Three cuts of one night are all I hold of "Sal's other cuts"; other nights NOT READ.

(4) THE TABLE (MEASURED: python3 /dev/shm/b7380/reads.py, 1 s, from /dev/shm/b7373/D/<page>/rows.json; named first in
a8c732f9). World turn of the bone since the count held before it, deg.
  count   span                     as it stood: head  neck  chest     way A: head  neck  chest
  92380   four counts, from 92376               12.91 12.19 11.97            4.76  3.02  2.49      (the cut)
  92381   one count                              0.40  0.16  0.00            0.40  0.16  0.00
  92382   one count                              0.15  0.06  0.00            0.15  0.06  0.00
  92383   one count                              0.14  0.06  0.00            0.14  0.06  0.00
  92384   one count                              0.41  0.17  0.00            3.40  3.16  3.00
  92388   four counts, from 92384                0.80  0.23  0.67            3.37  2.59  2.06
  92392   four counts, from 92388               11.94 11.84 11.93           10.57 10.23 10.18
  92396   four counts, from 92392                2.28  1.26  1.67            2.95  1.18  0.50
GREATEST HELD BY THE PRINT
  over one count:   as it stood head 0.41, neck 0.17, both on 92384; way A head 3.40, neck 3.16, both on 92384.
  over four counts: as it stood head 12.91, neck 12.19, both on 92380 (the cut); way A head 10.57, neck 10.23, both on
                    92392 (the laugh clip's beat; as it stood 11.94 and 11.84 there).
RECKONED, not held: the body's part of a step lands in one count (the chest 0.00 on the counts between, 3.00 of its
3.00 on 92384), so the turn in the one count 92380 is near the four counts' 12.91 less what the look turns on 92377
to 92379: 12.2 to 12.91 as it stood, 4.1 to 4.76 way A; on 92392 11.2 to 11.94 and 9.9 to 10.57.
THE ONE START THAT WOULD READ IT, named, NOT STARTED: a unit read with no draw and no page: a scratch test file (in no
tree of record; the form of /dev/shm/b7343/zz.sal2.b7343.scratch.test.ts, which steps the night one count at a time
and reads chest and body.mount) reading the head, neck and chest bones and body.mount on every count 92372 to 92400,
once with 0743e0b4's man.ts and once on 164a8e49, one after the other. 50 s low, 75 s high (B7326's start of the
same form: 56 s); its bound would be 94 s. On the page the bones are set by the draw (src/capture/api.ts, draw at
line 421): a page read with no draw is not there; with a still a count it is 21 stills a page, 260 to 290 s.

(5)(a) LIMITS THERE ARE (MEASURED by file: rg over src, tests, tools, kit/*.md, and this paper)
For a PUPPET STEP (four counts) there is one: 0.30 rad (17.19 deg) a drawn puppet step of body.mount in the room, the
lead's B1959 (3): tests/faces.sal-laugh-pitch-ease.test.ts line 17, tests/men.laughover.test.ts line 209
(HEAD_STEP_MOST_RAD), tests/men.laughstop-headstep.test.ts line 35, tests/scene.sal.laugh-stop-headstep.test.ts line
40. And the faces' owner's two on the pitch, 5.00 at the cut's step and 11.00 across the window (B7283 (7), his).
For ONE COUNT, as the hands have 60 mm: NONE FOUND. (tests/shop.*.test.ts HEAD_DEGREES_A_TICK = 8 is the player's
head as the test turns it, not a limit on a man; glassnight.tool.ts's 15 and 10 deg a tick are the glass's.)
BY THE 0.30 rad: as it stood the cut's step at 92380 is 17.06 deg of body.mount (0.2978 rad; unit read, B7343): under
the bar by 0.13 deg. Way A 8.14 deg (0.1421 rad). The bar there is does not part the two ways.
WHAT SAL'S CUTS DO ON THIS NIGHT (MEASURED, kept unit prints of B7343; body.mount a puppet step, deg):
  on the cut's step: 18924 (idle) 0.97; 19784 (idle) 0.06; 92380 (call) 17.06 as it stood, 8.14 way A.
  with no cut, the same night: 13.11 (18920, the clip's beat), 11.48 (18904), 11.82 and 11.99 (92372, 92376, the
  look's own steps), 11.51 (92408).
PROPOSED, NOT RULED: for the step of a cut alone, in the lead's own words of B7343 (6): the head turns no more on a
cut's step than the largest step the same night lays with no cut. On this night that is 13.11 deg (0.2288 rad): as it
stood 17.06 red, way A 8.14 green, the two idle cuts green. As a count's limit it is the same number, since the
body's part lands in one count. A fixed number in its place would be 0.23 rad (13.18 deg); I do not propose one
from three cuts of one night.

(5)(b) WHERE THE 30 px AND THE 386 px LIE (MEASURED: the same python, on the kept stills t92380 and t92383; the part
x 520 to 880, y 425 to 600; cuts at four times viewed by me: /dev/shm/b7380/r2.<page>.92383.x4.png, kept as prints)
  way A, 386 px in 5 groups: 352 px in one band x 617 to 697, y 425 to 434, the largest channel step 63: by my eye the
    chin's lower edge against the collar, which on way A hangs just under the head box's lower line (y 424); 34 px in
    four small groups x 642 to 651, y 438 to 448, channel step 1: the neck's skin in the collar's opening above the
    knot.
  as it stood, 30 px in 7 groups, all in x 644 to 660, y 425 to 434, channel step 1: the neck's skin in the collar's
    opening above the knot.
  Outside x 617 to 697, y 425 to 448: 0 px on both pages: the hands, the glass, the cards, the table, the vest, the
    tie's blade: 0 px. (On 92381 and 92382: way A 318 and 361, as it stood 22 and 25, the same places.)
So nothing outside the head and neck differs on the three counts but the smoke.

(5)(c) WAY A'S ONE NEXT STEP AS I WOULD TAKE IT (proposed; nothing made)
No further change of the code: by the table the largest turn left on way A in the window is the laugh clip's own
beat on 92392 (10.57 deg, under the clip's 11.94 as it stood and its 13.11 on 18920), and no clip changes. The step
is the row of record way A lacks, red first:
  FILES: one new file of mine, tests/scene.sal.laugh-cut-turn.test.ts (unit; the night walked to 92,420 as the scratch
  read does, about 25 s), on one scratch commit over 164a8e49; man.ts as 164a8e49 has it; no other file.
  ROWS: (1) on the cut at 92380 body.mount's turn on the cut's step is not over the largest step the same night lays
  with no cut; seen red with 0743e0b4's man.ts first, then green on way A. (2) the two idle cuts (18924, 19784) stand
  as they stood. The limit's wording is the lead's to rule ((5)(a) is proposed only).
  FORECAST AS NUMBERS, the greatest turn in one count: head bone, before (as it stood) 12.2 to 12.91 deg on 92380, the
  cut; after (way A) 9.9 to 10.57 deg on 92392, the clip's beat, and 4.1 to 4.76 on the cut (RECKONED from the four
  counts' turns; the one-count read is the start named in (4)). body.mount on the cut's step 17.06 before, 8.14
  after; row (1) red at 17.06 against 13.11, green at 8.14.
  WHAT IT COULD BREAK: (i) the faces' owner's 5.00 deg at the cut's step: way A's pitch step on the cut is 7.22 deg by
  my unit read (3.00 to -4.22), OVER 5.00 if his row reads that step; his 14 rows are NOT READ against way A; a6f3a7a2
  held 4.97 and was closed for dropping the body's moving laugh. (ii) every cut of a laugh less than 9 steps old, on
  any night, changes in its first steps: the other 90 files and the build are NOT RUN on 164a8e49. (iii) the laugh's
  first beat after such a cut is smaller (10.57 against 11.94 here). (iv) the pins of B7326 stay red on way A, as
  forecast, not reworded. Vince, Donnie, laughs.ts and laughover.ts are not touched by it.

CARRIED, STATED (B7380 (6), (7)): the small turn on the three counts after the cut is on the lead's found list, cause
NOT READ, and goes to the faces' owner by the lead's paper; I do not open the faces' side. The lead shows Brandon a
smaller copy of the sheet and the quarter-rate clip, named as ten steps each held four counts, not px-true and not
the game's motion.

AS THEY STAND: 164a8e49 scratch, named to no one, not offered, not laid; a6f3a7a2 closed; pins and bars scratch, not
reworded; B1 NOT MET; row (i) green on nights 3 and 7 alone; no film still; nothing called MET.
KEPT: /dev/shm/b7260, b7293, b7312, b7326, b7343, b7344, b7361, b7373, b7380.

## 112. B7389: the unit read of the bones on every count 92371 to 92400 (ONE start, 57 s of 94, exits 0 0); the unit's head is NOT the page's head (8:05 PM MT, Dec 12, 2026)

Forecast first: WORDS.b7389-unit-read-forecast.md at cd6c8691c8b160fd56753dcfdbf2205e5511baed (read back SAME). Prints:
prints/b7389/unit.b7389.txt (both runs), cmp.b7389.txt (set beside the page's print), the scratch file and run10.sh.

THE START (MEASURED: bash /dev/shm/b7389/run10.sh). 8:01:13 to 8:02:10 PM, 57 s of 94; run 1 (0743e0b4's man.ts,
c8e6dd980766) 28 s exit 0; run 2 (164a8e49, c42eee386727) 27 s exit 0; each 1 passed of 1 (a scratch file, no row of
record). Root before 2,098 MB, least 2,084, after 2,098; memory least 5,977 MB. Tree at rest on ff16c96a, status 0.
The head bone is body.mount's parent ("sal_head_mount" under "head"): their turns are the same number on every count.

MISS, FIRST. The start I named does not read the head the page drew. Chest: unit and page are the same bone to 0.00
deg on every count held. Head and neck are not: the same bone on the same count, page against unit, deg apart
(the same on both sides, as it stood and way A):
  92372 head 16.00 neck 6.40 | 92376 5.00, 2.00 | 92380 0.53, 0.21 | 92381 0.13, 0.05 | 92382 0.01, 0.01 |
  92383 0.17, 0.07 | 92384 5.01, 2.01 | 92388 14.32, 5.74 | 92392 16.86, 6.76 | 92396 20.69, 8.29 | 92400 24.91, 9.97
The page's own line lays the puppet as the unit does (src/scenes/sal/built/index.ts line 97: man.drawAt(world,
frame.tick), no options: MEASURED by file). What differs between the two that I can name: the unit laid the puppet
on every count for 424 counts before; the page laid it on the 13 counts it drew a still and on no count before
92368. Whether that is the cause: NOT READ (the face's player is the faces' side, not opened). So:
  - every head and neck in the strips, the sheet and the clip of B7361, B7370 and B7375, and the 12.91 | 4.76 of
    sections 108 to 111, is the head of a page that laid the puppet on those few counts alone;
  - which head the game lays at the seat (a film at 30 a second, the game on every frame): UNKNOWN; RECKONED nearer
    the unit's, as both lay the puppet without a break.
THE ONE START THAT WOULD PART IT, named, not started: this unit read once more, the puppet laid ONLY on the page's 13
counts (92368 to 92404 by 4, and 92381, 92382, 92383) and on none before; if the head then is the page's to 0.05
deg it is the counts laid. One side is enough (the gap is the same on both): low 28 s, high 40 s.

THE TABLE (unit, MEASURED). Turn in ONE count, deg: head bone, neck bone (as it stood | way A). On every count
that is not a puppet step the head, neck, chest and body.mount turn 0.00 to 0.01 (most 0.0095 as it stood, 0.0070
way A, head, 92395).
  92372  11.82, 6.34 | 11.82, 6.34      (chest 2.85 | 2.85)
  92376  11.99, 7.15 | 11.99, 7.15      (chest 4.15 | 4.15)
  92380  17.06, 13.96 | 8.14, 4.65      (chest 11.97 | 2.49)   the cut
  92384  4.60, 1.84 | 2.70, 1.68        (chest 0.00 | 3.00)
  92388  8.67, 3.87 | 6.62, 1.99        (chest 0.67 | 2.06)
  92392  11.58, 11.81 | 9.73, 10.01     (chest 11.93 | 10.18)  the clip's beat
  92396  3.47, 2.33 | 2.37, 1.15        (chest 1.67 | 0.50)
  92400  4.36, 2.10 | 4.08, 1.79        (chest 0.71 | 0.33)
  body.mount's pitch on those steps: 14.00, 3.00, -12.11, -7.54, 1.07, -0.09, 3.08, 6.47 | 14.00, 3.00, -4.22, -2.14,
  4.26, 1.61, 3.49, 6.47. Size laid: 1.0000 from the cut | 0.5000 0.6584 0.7999 0.9098 0.9778 1.0000.
GREATEST TURN IN ONE COUNT, 92372 to 92400: as it stood head 17.06, neck 13.96, both on 92380 (the cut); way A head
11.99 on 92376 (the laugh's own step before the cut, the same on both sides), neck 10.01 on 92392. From the cut on
(92380 to 92400): way A head 9.73, neck 10.01, both on 92392 (the clip's beat); on the cut itself 8.14, 4.65.

FORECAST, line by line.
U1 FELL, as the risk said in part: the unit gives 0.00 on 92381 to 92383 where the page gave 0.40, 0.15, 0.14 (head)
   and 0.16, 0.06, 0.06 (neck); on 92384 the unit gives 4.60, 1.84 | 2.70, 1.68 where the page gave 0.41, 0.17 | 3.40, 3.16.
U2 FELL: 17.06 | 8.14 (forecast 12.2 to 12.91 | 4.1 to 4.76).
U3 as it stood HELD (11.58); way A FELL (9.73, under 9.9).
U4 at 92380 FELL on both (13.96 | 4.65); at 92392 HELD on both (11.81 | 10.01).
U5 as it stood HELD (head and neck on 92380); way A neck HELD (92392); way A head FELL (11.99 on 92376, before the cut;
   from the cut on it is 92392 as forecast).
U6 HELD (chest 0.00 on every count that is not a step). U7 HELD (most 0.0095 deg).
U8 HELD: four counts to 92380 17.06 | 8.14; in the one count 17.06 | 8.14; between the steps body.mount turns 0.00 to 0.01.
U9 chest HELD on every count; head and neck FELL (to 92380 the page 12.91, 12.19 | 4.76, 3.02, the unit 17.06, 13.96 | 8.14, 4.65).
U10 HELD: exits 0 0; 57 s; 28 s and 27 s.

B7389 (7), by file and reading alone (MEASURED: git grep on 164a8e49's tests/faces.* and tests/men.laugh*): NO row
there holds 5.00 or 11.00 on the pitch. The rows that read a head's step are the four of the 0.30 rad.
tests/faces.sal-laugh-pitch-ease.test.ts (BAR_RAD = 0.30, line 17) has two rows: night.first seed 3, ticks 76532 to
76640, and a laugh made by hand with cutTick null (line 94): neither reads a step where the game's action cut a
laugh (RECKONED by title and line; not run). The faces' owner's 14 rows are in no tree of mine and no branch named
agent/faces* is on the remote: where they are is UNKNOWN to me; whether one reads a cut's step: NOT READ. The 5.00 I
hold is his number as he measured (B7283 (7)) and the lead's B7361 (7) (the pitch cap's last ease step), and my own
scratch pin of B7326. Way A's pitch step on the cut by this read: 3.00 to -4.22, 7.22 deg; body.mount 8.14 deg
(0.142 rad), under the 0.30 rad.

For the limit's ruling, by this read (body.mount, a puppet step): the cut 17.06 as it stood, 8.14 way A; the laugh's
own steps with no cut just before it 11.82 and 11.99; the night's largest with no cut 13.11 (18920).

KEPT: /dev/shm/b7389 (the scratch file, run10.sh, t.stood.log, t.wayA.log, rows.stood.json, rows.wayA.json, cmp.py,
cmp.txt, man.wayA.ts and faces.sal-laugh-pitch-ease.test.ts.txt, copies for reading). Nothing deleted.
As they stand: 164a8e49 scratch, not offered; a6f3a7a2 closed; B1 NOT MET; no film still; nothing called MET.
Nothing named, offered or laid. No code, no page, no draw.

## 113. B7413: the parting unit read, the puppet laid on the page's 13 counts alone (ONE start, 29 s of 50, exit 0): it is NOT the counts laid; by file the page and the game lay Sal's face smooth, my unit reads laid it in steps (9:47 PM MT, Dec 12, 2026)

Forecast first: WORDS.b7413-parting-read-forecast.md at 9ebb3853b25b0800e7cc3b3debcbc96eb9c1d3a6 (read back SAME).
Prints: prints/b7413/unit.b7413.txt, cmp.b7413.txt, cmp.py.txt, the scratch file, run11.sh.

THE START (MEASURED: bash /dev/shm/b7413/run11.sh). 9:44:53 to 9:45:22 PM, 29 s of 50 (the file 27 s), exit 0, 1 passed
of 1 (a scratch file, no row of record). ONE side: way A (164a8e49, man.ts c42eee386727). The puppet laid 19 times in
all: once on each of the 13 counts, none before, then six more on 92404. Root before 2,097 MB, least 2,084, after
2,097; memory least 6,011 MB. Tree at rest on ff16c96a, status 0, no process.

MISSES, FIRST.
(1) It is NOT the counts laid. Laid on the 13 alone, the unit's head, neck and chest are the every-count unit's
    (B7389) to 0.0070 deg on every count both hold (92372 to 92400). Against the page 12 of the 13 counts are over
    0.05 deg on head or neck. What I named in section 112 as the thing that differs is not the cause.
(2) Section 112 and my mail of 8:07 PM said "the page laid it on its 13 still counts alone": said too strongly. By
    file (src/capture/api.ts 491 to 599, 817 to 818) the page's one loop draws on every window frame at the count it
    stands on once step() was called; said in the forecast before this start.
(3) My RECKONED of section 112, "nearer the unit's", FALLS by file (below): the game and the film lay Sal's face as the
    page does (smooth); my unit reads of B7326, B7343, B7389 and this one laid it in steps.

THE TABLE (MEASURED), way A, deg apart on the same count: head, neck, chest.
  count  | laid on the 13 against the PAGE | laid on the 13 against the every-count unit
  92368  | 26.65, 10.66, 0.0000 | not held there
  92372  | 16.00, 6.40, 0.0000  | 0.0041, 0.0002, 0.0000
  92376  | 5.00, 2.00, 0.0001   | 0.0066, 0.0004, 0.0001
  92380  | 0.53, 0.21, 0.0000   | 0.0022, 0.0005, 0.0000
  92381  | 0.13, 0.05, 0.0000   | 0.0022, 0.0005, 0.0000
  92382  | 0.02, 0.01, 0.0000   | 0.0022, 0.0005, 0.0000   (the one count within 0.05)
  92383  | 0.17, 0.07, 0.0000   | 0.0022, 0.0005, 0.0000
  92384  | 5.01, 2.01, 0.0000   | 0.0000, 0.0006, 0.0000
  92388  | 14.32, 5.74, 0.0000  | 0.0000, 0.0004, 0.0000
  92392  | 16.86, 6.76, 0.0000  | 0.0070, 0.0000, 0.0000
  92396  | 20.69, 8.29, 0.0000  | 0.0034, 0.0000, 0.0000
  92400  | 24.91, 9.97, 0.0000  | 0.0012, 0.0000, 0.0000
  92404  | 29.19, 11.68, 0.0000 | not held there
THE TAIL: six more lays on 92404 with no count between: head 0.0000, neck 0.0002, chest 0.0000, body.mount 0.0000 deg
from the first lay, each of the six. In the unit a lay does not turn the head.
So: I do NOT say it is the counts laid. What is left is marked below.

FORECAST, line by line.
P1 (the bar, every count within 0.05): NOT held, 12 of 13 over; my forecast that it falls HELD (I named 92368 and
   92372: both over; "at least three": twelve).
P2 FELL: the counts laid do not change the unit's head (0.0070 deg at the most; I forecast over 1.0, about 3 in 4).
P3 HELD: chest 0.0000 to 0.0001 apart from the page on all 13.
P4 FELL: no lay on the same count turns the head (0.0000; I forecast over 0.01, about 2 in 3).
P5 HELD: exit 0; 29 s. P6 HELD: root's least 2,084 (13 under before); memory's least 6,011.

B7413 (7), BY FILE ALONE, zero starts (MEASURED: sed and rg of the tree at rest; the four files read are the same in
164a8e49, git diff 0 lines), five lines:
1. THE GAME'S LOOP (src/capture/api.ts 491 to 599): one loop on the window's or the headset's frames; live play follows
   real time in whole counts (520 to 522), then draws the count it stands on, once a frame (539, 555, 565). So the
   puppet is laid once a drawn frame, not once a count: a count can be passed over or laid twice.
2. THE FILM'S RECORDER (api.ts 768 to 782): frame(index) draws the count of that frame, once a frame; 30 frames a
   second over 60 counts (config/showcase.json 640 to 643) is every second count, each puppet step among them; a tier
   with more samples than one lays the scene again for each sample at the same count (384 to 390).
3. EVERY SUCH DRAW reaches Sal by src/scenes/sal/built/index.ts 94 to 97: man.stepped = stepped; man.drawAt(world,
   frame.tick), no options. "stepped" is false (line 46: "true, the face in steps of faces.stepHz; false, smooth. The
   body's pose stays on the puppet step either way", line 47); setStepped (48) has NO caller in src or tools
   (src/core/HANDOVER.md 1427: "setStepped: NO call"); src/scenes/sal/index.ts 21 builds with no options. So the
   game, the page and the film lay Sal's FACE SMOOTH.
4. MY UNIT READS seat him by joinFromDisk with no "stepped" (built/testing.ts 57, 71), so man.stepped is true
   (man.ts 2738): the FACE IN STEPS. That is a difference by file between every unit print of mine and the page.
   Whether it is the whole of the gap of sections 112 and 113: NOT READ (no unit read with the face smooth is made).
5. WHERE MY READ STOPS: man.ts 2021, faceBodyOf(s, tick, seed, SAL, c, man.stepped), and the calls like it: what the
   smooth face and the stepped face give the head is the faces' side, not opened.
So the RECKONED "nearer the unit's" is not turned into MEASURED: it FALLS. By file the head the seat sees is laid as
the page laid it (the face smooth); RECKONED now nearer the page's; MEASURED by no run. The strips, the sheet and the
clip carry a head laid the game's way by file; the 17.06 | 8.14 and the table of section 112 are of a face in steps,
which by file the game does not lay.
ALSO FOUND, by rg, not run: of the four test files of the 0.30 rad, tests/faces.sal-laugh-pitch-ease.test.ts and
tests/men.laughover.test.ts do not name "stepped" at all; the other two name it once each (how: NOT READ).

THE ONE START THAT WOULD READ WHAT IS LEFT, named, not started: this unit read once more with the face smooth
(joinFromDisk("rough", { stepped: false }), a scratch file in no tree), way A, laid on the page's 13 counts; if head
and neck are then the page's within 0.05 deg on all 13 the gap is the smooth face. Low 28 s, high 40 s. If it holds,
the table of section 112 would be read again with the face smooth on every count 92371 to 92400, both sides: low
50 s, high 75 s. Neither is started.

CARRIED, B7415 (STATED, the faces' owner by the lead): his two rows are in tests/faces.sal-laugh-pitch-ease.test.ts
on agent/tripo-heads-in-game at c6afede2 and on 0743e0b4; no row holds 5.00 or 11.00; neither reads a cut's count;
the count of 14 is not his. It sits with my read of section 112.

KEPT: /dev/shm/b7413 (the scratch file, run11.sh, t.laid13.log, rows.laid13.wayA.json, cmp.py, cmp.txt), /dev/shm/b7389
and all before. Nothing deleted. As they stand: 164a8e49 scratch, not offered; a6f3a7a2 closed; B1 NOT MET; no film
still; nothing called MET. Nothing named, offered or laid. No code in a tree, no page, no draw.

## 114. B7422: the unit read with the face smooth on the page's 13 counts (ONE start, 28 s of 50, exit 0): 0 of 13 hold; the gap to the page is NOT the smooth face; what is left NOT READ (9:58 PM MT, Dec 12, 2026)

Forecast first: WORDS.b7422-smooth-face-read-forecast.md at a9179c061ac9896ee6e415fc7a29364c165ac27e (read back SAME).
Prints: prints/b7422/unit.b7422.txt, cmp.b7422.txt, the scratch file, run12.sh, seat.stepped-only.txt, seat.some-smooth.txt.

THE START (MEASURED: bash /dev/shm/b7422/run12.sh). 9:56:51 to 9:57:19 PM, 28 s of 50 (the file 26 s), exit 0, 1 passed of
1 (a scratch file, no row of record). Way A (164a8e49, man.ts c42eee386727); Sal seated by joinFromDisk("rough",
{ stepped: false }), the print says man.stepped false; the puppet laid 13 times, once on each of the 13 counts, none
before; no tail. Root before 2,097 MB, least 2,083, after 2,097; memory least 6,016 MB. Tree at rest on ff16c96a,
status 0, no process.

MISS, FIRST. THE FORECAST LINE FELL: I forecast 13 of 13 within 0.05 deg and 0.02 at the most (about 2 in 3). MEASURED:
0 of 13 hold; the greatest gap 29.19 deg (head, 92404). It fell by the forecast's (c) on the puppet's steps: there the
gap reads as before. So the smooth face, which I found by file and gave as the difference in section 113, is NOT the
gap. I name no cause (B7422 (2)). What is left: NOT READ.

THE TABLE (MEASURED), way A, the face smooth, laid on the 13: deg apart from the PAGE on the same count: head, neck,
chest; and from the every-count unit with the face in steps (B7389): head, neck.
  92368  | 26.65, 10.66, 0.0000 | not held there
  92372  | 16.00, 6.40, 0.0000  | 0.0041, 0.0002
  92376  | 5.00, 2.00, 0.0001   | 0.0066, 0.0004
  92380  | 0.53, 0.21, 0.0000   | 0.0022, 0.0005
  92381  | 0.38, 0.15, 0.0000   | 0.3594, 0.1441
  92382  | 1.38, 0.55, 0.0000   | 1.3750, 0.5512
  92383  | 2.96, 1.19, 0.0000   | 2.9531, 1.1838
  92384  | 5.01, 2.01, 0.0000   | 0.0000, 0.0006
  92388  | 14.32, 5.74, 0.0000  | 0.0000, 0.0004
  92392  | 16.86, 6.76, 0.0000  | 0.0070, 0.0000
  92396  | 20.69, 8.29, 0.0000  | 0.0034, 0.0000
  92400  | 24.91, 9.97, 0.0000  | 0.0012, 0.0000
  92404  | 29.19, 11.68, 0.0000 | not held there
WHAT THE START DOES SHOW (MEASURED):
 - On the puppet's steps the smooth face and the face in steps give the same head and neck (0.0070 deg at the most on
   the 8 steps both hold). They part on the counts between: with the face smooth the head turns 0.36, 1.02, 1.58 deg
   and the neck 0.14, 0.41, 0.63 on 92381, 92382, 92383 (in steps: 0.00); on 92384 the head then turns 1.94, not 2.70.
 - The page's own turns on those three counts were 0.40, 0.15, 0.14 (head): not the smooth unit's 0.36, 1.02, 1.58.
 - The chest is the page's to 0.0001 on all 13, as before.
 - The neck's gap is 0.39 to 0.40 of the head's on every one of the 13 (10.66 of 26.65 ... 11.68 of 29.19). The
   faces' owner's neckShare is about 0.40 to 1 (STATED, B7413 (8)). RECKONED and no more: the gap lies in what the
   face hands the head and neck, not in the body's pose. No cause is named.
So, corrected against section 113: by file the game, the page and the film seat him with stepped false; by this run
that does not make the unit's head the page's. Sections 108 to 113's unit numbers on the puppet's steps (17.06 | 8.14
on the cut and the table of 112) are the same with the face smooth; they are still not the page's. Which head the seat
sees: UNKNOWN; my RECKONED of 113 "nearer the page's" rests on file alone and this run does not carry it further.
The second read (112's table again with the face smooth) is not asked: its condition, all 13 holding, is not met.

B7422 (3), BY FILE, zero starts, names only (MEASURED: git grep on 164a8e49's tests/; rg of my kept scratch files).
TESTS OF RECORD: 73 files seat Sal by joinFromDisk( or joinSal(. 5 name "stepped: false" somewhere: men.salglassbetween,
men.salholdstands, scene.sal.body-wholestep, scene.sal.head-nod, scene.sal.head-slice. 68 never do (53 scene.sal.*,
7 men.*, 4 faces.*, 3 table.*, 1 shop.*; the list is prints/b7422/seat.stepped-only.txt): he is seated with the face
in steps there. Of the 68, the 16 whose names speak of the head, the laugh or the look:
 - READ (seated by joinFromDisk with no "stepped"; the rows speak of the head "in any drawn step"): the four of the
   0.30 rad: faces.sal-laugh-pitch-ease, men.laughover, men.laughstop-headstep, scene.sal.laugh-stop-headstep.
 - NOT READ further than the name and the grep (whether the row is held against the page or the film): men.headturn,
   men.laughbuild, men.lookhold, scene.sal.b1000-cigar-return, scene.sal.b1813-sip1-looks, scene.sal.b707-sip-look,
   scene.sal.head-seat, scene.sal.head-serve, scene.sal.head-takeoff-calledoff, scene.sal.head-takeoff,
   scene.sal.pitch30-clearance, shop.drawnhead. Also scene.sal.collar.browser (a browser file that names joinFromDisk).
 By this run a row read on the puppet's steps alone is not turned by "stepped" (same head to 0.0070 deg, this cut,
 this night); a row read on counts between is.
KEPT READS OF MINE, the face in steps, set against the page in sections 108 to 113: READ: /dev/shm/b7260 (the three
 scratch files), b7326, b7343, b7344 (a copy of b7343's file), b7389, b7413. With the face smooth: b7422 (this one).
 The list of all 48 is prints/b7422/kept.seat.txt.
 Older kept scratch files (b6135 to b7223, 39 files by rg): 35 with the face in steps, 4 smooth (b6380/t zz.b6474.f,
 zz.b6495.g, zz.b6550.h; b6495/p6495 zz.b6495.g); which of them were set against a page or a film: NOT READ.

KEPT: /dev/shm/b7422 (the scratch file, run12.sh, t.smooth13.log, rows.smooth13.wayA.json, cmp.py, cmp.txt, seat.*.txt),
/dev/shm/b7413, b7389 and all before. Nothing deleted. As they stand: 164a8e49 scratch, not offered; a6f3a7a2 closed;
B1 NOT MET; no film still; nothing called MET. Nothing named, offered or laid. No line under src, no test of record
changed, no page, no draw.

## 115. B7427: the gap by axis from the kept prints; what turns Sal's head on the page's way, by file; ONE start on paper (zero starts) (10:14 PM MT, Dec 12, 2026)

Zero starts: two python reads of kept prints (said first at b14818ce and 75d94a82; each under 1 s of 60) and reading by
file on 164a8e49 (git show into /dev/shm/b7427/f; the tree at rest on ff16c96a). No page, no draw, no test run, no line
under src, no test of record changed. Root 2,096 MB, memory 6,503 MB.

MISSES AND SLIPS FIRST
(a) G3 FELL: the page's head pitch against the chest spans 9.77 deg over the 13 (I forecast under 8); the unit's 20.78 (I
    wrote "over 25").
(b) G4 FELL by its own word: lookAt changes Donnie to pot on 92380, the count where the gap's run turns (0.00 on pitch).
    The line is D2.r02 on all 13. I do not say the look carries the gap: see the reckoning below.
(c) G5 FELL: the page's head stands at -2.00 deg against the room on 2 of the 13 (92372, 92376), not on 10 or more.
(d) SLIP OF MINE, six rulings old: every unit read of mine of this laugh (sections 104 to 114) joined Sal by
    joinFromDisk, whose rows come from public/faces/<row>.json alone. I never asked what else the page lays on a row.
(e) The lead's "page's print of 9:45 PM": by my paper the page's print is 7:38 PM (B7373, draw5.mjs); 9:45 PM is the
    unit start of B7413. My paper stands.
G1 HELD (both prints hold world quaternions of head, neck, chest on all 13). G2 HELD. G6 HELD (unit at -2.00 on 0 of 13).

(1) BY AXIS (MEASURED: python3 cmp.b7427.py and cmp2.b7427.py; prints beside this paper)
Pitch carries it: of 29.19 (92404) pitch is 29.16, yaw -1.24, roll 0.21; of 26.65 (92368) pitch 26.63, yaw -0.90,
roll 0.17. Yaw is within 1.24 deg and roll within 0.21 on all 13.
Head's pitch against the ROOM, deg (positive is DOWN): count | page | unit, face smooth | gap on pitch
 92368 |  -1.64 | 25.00 | 26.63        92384 |  -7.14 | -2.14 |  5.00
 92372 |  -2.00 | 14.00 | 16.00        92388 |  -9.99 |  4.26 | 14.32
 92376 |  -2.00 |  3.00 |  5.00        92392 | -15.24 |  1.61 | 16.83
 92380 |  -4.21 | -4.22 |  0.00 (cut)  92396 | -17.16 |  3.49 | 20.69
 92381 |  -4.22 | -3.86 |  0.36        92400 | -18.41 |  6.47 | 24.89
 92382 |  -4.22 | -2.84 |  1.38        92404 | -19.11 | 10.04 | 29.16
 92383 |  -4.22 | -1.27 |  2.95
STATE the page's print names: action laugh on 92368 to 92376, call with cut true (cutOf laugh, since 92364) from 92380;
lookAt Donnie (since 92356) then pot (since 92380); line and face's line D2.r02, since 92353 until 92457, on all 13;
homing, startled, player moved: none. Who else speaks: NOT CARRIED (the print holds Sal's own state alone).
The gap goes with the laugh and its cut: it falls 11.00 a step to 0.00 on the cut's count and rises after; before the
cut the page's head stands at -2.00, the number src/faces/live.ts 401 names as Sal's cap in a laugh.

(2) BY FILE, the page's way from the puppet's pose to the draw (164a8e49; names and lines; nothing changed)
 1. the body's performance writes every bone, neck and head too (man.ts 5 to 6): READ at the header. Unit: runs it;
    fed by world.men.Sal, the seed, the count.
 2. man.ts 1922, a 0.004 rad turn laid on the head bone: NOT READ past the line.
 3. the lean of a serve and of a take-off (man.ts 1975 to 1980): NOT READ past the lines. Unit: the same code.
 4. the laugh overlay on the body (man.ts 2605 to 2640; src/scenes/men/laughover.ts): READ (sections 104 to 106).
    Unit: runs it; chest the same to 0.0001 deg.
 5. faceAt (src/faces/face.ts 168 to 307) makes face.head:
    a. the look, lookAtTick (src/faces/live.ts 580 to 708): READ by name and lines. Unit: runs it; fed by the world's
       state of Sal, the seed, the count and his own seat (eyes, the head bone's facing).
    b. addsAt (live.ts 1096 to 1224): the listening's yaw; the laugh's shake on pitch, 3.5 deg times the sound's shake
       (1139), only when the row has a SOUND (face.ts 169: performance.sound) and world.talk.speaking holds his row.
       READ. PAGE: the loader lays the sound on the row (src/faces/store.ts 262 to 281: for a row with no words or
       ".r" in its name, from the audio manifest and the piece's sidecar; here public/audio/<set>/voice/D2.r02.json,
       which holds bursts and level30; the two sets' files are one, sha256 9d4fc6273fcd...). UNIT: fed NOTHING:
       joinFromDisk's rows are lineOnDisk (src/scenes/sal/built/testing.ts 52 to 55), public/faces/D2.r02.json
       alone, whose "sound" is null (MEASURED: git show 164a8e49:public/faces/D2.r02.json).
    c. the line's nods and lifts (face.ts 226 to 235): READ; D2.r02's five accents are all "beat", neither. Same.
    d. the cap on the whole downward pitch (face.ts 237 to 262; laughCapAt 32 to 60; live.ts 393 to 420): eased from
       30.0 to -2.0 deg over 16 counts from the window's start: the action's since, or, WITH A SOUND, the speaking
       row's start if earlier. READ. PAGE: with the sound. UNIT: without.
 6. with the face smooth only: head and neck held on the body's whole step, and the look's scaling (man.ts 2167 to
    2269): READ at 2167, 2193 to 2200, 2262 to 2269; the rest NOT READ. Unit (B7422): runs it.
 7. applyBody (src/faces/body.ts 100 to 113): the head by face.head, the neck by neckShare of it (the 0.39 to 0.40
    MEASURED in section 114). READ. Unit: runs it.
 8. after applyBody (man.ts 2310 to 2460: shoulders, breath, the eyes' second aim, applyFace again): NOT READ for
    the head. 9. the page's own stage after the drawer (src/capture/api.ts): NOT READ past section 113's lines.

WHAT (1) AND (2) POINT AT: ONE, the row's laugh sound, laid on the page and not in my unit. RECKONED, not read:
the cap's ease by file (smoothstep, 30.0 to -2.0, 16 counts) begun on 92364 (the action's since) gives 25.00, 14.00,
3.00 on 92368, 92372, 92376: the unit's own MEASURED 25.00, 14.00, 3.00. Begun on 92353 (the row's since in the
page's print) it gives -1.64, -2.00, -2.00: the page's own MEASURED -1.64, -2.00, -2.00. After the cut the gap is
NOT RECKONED (the page's head rises to -19.11, the unit's falls to 10.04): NOT READ. Whether the unit's world holds
his row in talk.speaking and from which count: UNKNOWN (the unit's print does not carry it).
IF IT HOLDS, what it touches (not claimed now): every unit number of mine on this laugh was read with no sound on the
row: the 17.06 and 8.14, the 13.11, the tables of sections 112 to 114, the pins of B7326, way A's three bars. And
every test that seats Sal by joinFromDisk and does not lay a sound itself reads a laugh with no sound; whether the
four files of 0.30 rad lay one: NOT READ (git grep finds readLaughSound in none of the four).

(3) BY PAPER, THE ONE START I WOULD NAME (not granted, not started)
The unit read of B7422 again (way A, 164a8e49; the face smooth; laid on the page's 13 counts alone), with ONE change
in the scratch file and none under src: each row's performance takes its sound as the page's loader gives it
(readLaughSound of the sidecar on disk named by public/audio/manifest.json). In no tree; one process.
It prints: head, neck, chest against the page on each count; whether the row has a sound; whether the unit's
world.talk.speaking holds Sal's row on each count, and its start.
Forecast: on the three counts before the cut, 3 of 3 within 0.05 deg (about 3 in 4). All 13 within 0.05: about 1 in 3.
What makes it fall: the unit's world does not hold his row in talk.speaking or holds it from another count; or a
second feed parts them after the cut (not reckoned). Seconds: low 26, high 40; bound 50.

(5) MY PICTURES OF THIS CUT, by my own record (READ: the run scripts and draw files kept)
 - the strip of a6f3a7a2 (B7312; /dev/shm/b7312, draw3.mjs, run4.sh): drawn by the PAGE (rough, capture, the seat's
   eye), a6f3a7a2 beside 0743e0b4's man.ts. How many steps it shows: NOT READ now.
 - the strip of eleven steps 92388 to 92428 (B7361, section 108; draw4.mjs, run8.sh): the PAGE; as it stood above,
   way A below. On my paper the eleven-step strip is this one, of way A, not of a6f3a7a2.
 - the strip of three counts 92376, 92380, 92384 (B7370, section 109): the PAGE's kept stills of B7361, cut by python.
 - the sheet of ten steps four counts apart and the clip at a quarter rate (B7375, section 110; draw5.mjs): the PAGE's
   stills of B7373; the clip holds each step four counts (it is not the page's motion between steps).
 None of the four was drawn by a unit. The NUMBERS beside them were of two kinds: bone turns from the pages' own
 prints (12.91 and 4.76; the 0.40, 0.15, 0.14) are the page's; the 17.06 and 8.14 and all of sections 112 to 114 are
 the unit's. The page is the rough tier in capture: not the film, not the headset.

KEPT: /dev/shm/b7427 (WORDS, cmp.b7427.py, cmp2.b7427.py, their prints, f/ with ten files of 164a8e49 read) and all
before. Nothing deleted. As they stand: 164a8e49 scratch, not offered; a6f3a7a2 closed; B1 NOT MET; nothing called
MET. Nothing named, offered or laid; no word to another builder; the faces' files read, none changed.

## 116. B7442: the unit read with the row's sound laid as the page's loader lays it (ONE start, 28 s of 50, exit 0): 13 of 13 hold; which tests join a man with the sound null, by file (10:31 PM MT, Dec 12, 2026)

ONE start, ONE process: 10:29:55 to 10:30:23 PM MT, 28 s of 50 (the file 26 s), exit 0, 1 test passed. Way A (164a8e49 as
it is), the face smooth, laid on the page's 13 counts alone, night.later seed 9, capture, autoplay; the scratch file
copies joinFromDisk's lines and lays each row's sound from the sidecar on disk (set first). Root before 2,096 MB, least
2,082, after 2,096; memory least 6,002. Forecast first at f0b4bb44. The tree is back at rest on ff16c96a, status 0, no
scratch file in tests/. No line under src; no test of record changed; no page, no draw.

MISSES AND SLIPS FIRST
(a) None against the forecast: H1 HELD (3 of 3), H2 HELD (13 of 13; I gave it 1 in 3), H3 HELD.
(b) My count of section 114, "73 test files seat Sal by joinFromDisk or joinSal", is 74 files that name joinFromDisk
    when Vince's one (tests/scene.vince.actions.test.ts) is counted: 73 import Sal's testing.ts, 1 Vince's.
(c) The slip of section 115 (d) stands: sections 104 to 114 read this laugh with no sound on the row.

THE 13 COUNTS (MEASURED: python3 /dev/shm/b7442/cmp.b7442.py; prints beside this paper)
Unit with the sound against the page, head, neck, chest: 0.00, 0.00, 0.0000 deg on 12 counts; 0.01, 0.00, 0.0001 on
92376; the greatest 0.0081 deg (head, 92376). Head's pitch against the room, page | unit with sound | unit without:
 92368 -1.64 | -1.64 | 25.00     92384  -7.14 |  -7.14 | -2.14
 92372 -2.00 | -2.00 | 14.00     92388  -9.99 |  -9.99 |  4.26
 92376 -2.00 | -2.00 |  3.00     92392 -15.24 | -15.24 |  1.61
 92380 -4.21 | -4.21 | -4.22     92396 -17.16 | -17.16 |  3.49
 92381 to 92383 -4.22 | -4.22 | -3.86, -2.84, -1.27   92400 -18.41 | -18.41 | 6.47;  92404 -19.11 | -19.11 | 10.04
The unit's own turns with the sound, head bone, lay to lay: on the cut 4.76 deg (the page's 4.76 of section 108); on
92381 to 92383 0.40, 0.15, 0.14 (the page's 0.40, 0.15, 0.14 of section 110); the greatest from the cut on 10.57 on
92392 (chest 10.18 of it). D2.r02 got its sound (SOUND LAID); the unit's world.talk.speaking holds Sal's row D2.r02
from 92353 to 92457, not cut, on all 13.
WHAT IS READ AND NO MORE: with the row's sound laid, way A's unit is the page's head, neck and chest on these 13
counts, this cut, this night. NOT READ: the side as it stood with the sound; any other cut, night or row; the film.
So, of my unit numbers of this laugh (all read with no sound): way A's 8.14 on the cut is not the page's (4.76 with the
sound); as it stood's 17.06, the 13.11 on 18920, the pins of B7326 and way A's three bars: with the sound NOT READ.
The cut laugh's step that B7260 (3) named me for was read by me on a head the page does not draw.

(4)(a) BY FILE, zero starts (MEASURED: git grep on 164a8e49; python over public/faces and public/audio; lists in prints)
 - 0 of 657 face files under public/faces hold a sound; so every row from Sal's lineOnDisk has its sound null.
 - The page's loader asks a sidecar for 60 rows; 38 have one on disk holding bursts and level30 (Sal 14, Donnie 9,
   Vince 15; RECKONED by the keys, not by readLaughSound). Sal's: B2.r01 D1.r01 D1.r03 D2.106 D2.r02 F1.01 F1.02
   F1.03 F1.04 F1.05 F1.06 F1.08 F1.16 G5.r01.
 - 74 test files name joinFromDisk (73 Sal's, 1 Vince's). 72 never name a sound (laughSound, readLaughSound, .sound,
   sidecar). The other two: tests/faces.sal-laugh-pitch-ease.test.ts hands faceAt a sound of its own making (line
   102), not the row's sidecar; tests/scene.sal.audio-and-perf.test.ts names world.sound's events, not a row's sound.
 - Of the 72, 22 name a laugh: faces.sal-cigar-b5539-ease faces.sal-cigar-mouth-hold men.headturn men.laughbuild
   men.laughover men.laughstop-headstep men.rowact men.salglassbetween scene.sal.all-clips scene.sal.body-wholestep
   scene.sal.concurrency scene.sal.engine-integration scene.sal.idle-sipcut scene.sal.idle-start
   scene.sal.laugh-stop-headstep scene.sal.lifecycle scene.sal.plainchange scene.sal.smoke-stress
   scene.sal.smokecaption scene.sal.transitions scene.sal.vr-and-resilience scene.sal.wrist. Three of the four files of
   0.30 rad are among them (men.laughover, men.laughstop-headstep, scene.sal.laugh-stop-headstep). Whether a row of
   any of the 22 reads the head on a count where one of the 38 rows sounds: NOT READ.
 - Under src and tools, joinFromDisk is named by src/scenes/men/cigarnight.tool.ts, glassnight.tool.ts,
   nightwrists.tool.ts, src/scenes/sal/built/cap.ts, headsteps.tool.ts, places.tool.ts, three files of tools/ and
   eleven drafts under tools/table-scratch: NOT READ past the name. Vince's testing.ts: whether its rows carry a
   sound NOT READ. No testing.ts under src/scenes/donnie.
 - Kept unit reads of mine with the sound null: all of /dev/shm/b7260 to b7422 (sections 104 to 114). With: b7442.
(4)(b) Not needed: the 13 agree after the cut.

KEPT: /dev/shm/b7442 (WORDS, the scratch file, run13.sh, t.sound13.log, rows.sound13.wayA.json, cmp.b7442.py and
print, join.*.txt, sound.any.txt) and all before. Nothing deleted. As they stand: 164a8e49 scratch, not offered;
a6f3a7a2 closed; B1 NOT MET; nothing called MET. Nothing named, offered or laid; no word to another builder.

## 117. B7448: the side as it stood with the row's sound, on the same 13 counts (ONE start, 28 s of 50, exit 0): 13 of 13 hold against the page as it stood (10:37 PM MT, Dec 12, 2026)

ONE start, ONE process: 10:36:30 to 10:36:58 PM MT, 28 s of 50 (the file 26 s), exit 0, 1 test passed. 0743e0b4's man.ts
(sha256 c8e6dd980766) laid over the way A tree for the run and put back after (c42eee386727, status 0); the face smooth;
the row's sound from the sidecar on disk (D2.r02: SOUND LAID); laid on the page's 13 counts alone. Root before 2,095 MB,
least 2,081, after 2,095; memory least 5,989. Forecast first at bc974c82. The tree is back at rest on ff16c96a, status
0, no scratch file in tests/. No line under src in any commit; no test of record changed; no page, no draw.

MISSES AND SLIPS FIRST
(a) None against the forecast: J1, J2, J3, J4 HELD.
(b) Way A's three bars were NOT read with the sound by this start (said before it): one process holds one man.ts.
    From the kept print of B7442, by python: bar 1's sizes hold as far as that print goes (to 92404, not to 92420) and
    bar 2 holds on the cut; bar 3 (cuts at 18924 and 19784) with the sound: NOT READ.

THE 13 COUNTS (MEASURED: python3 /dev/shm/b7448/cmp.b7448.py; prints beside this paper)
Unit as it stood with the sound against the page as it stood: head, neck, chest within 0.01, 0.00, 0.0001 deg on all
13; the greatest 0.0075 deg (head, 92392). The unit's world holds Sal's row D2.r02 as speaking 92353 to 92457 on all 13.
Head's pitch against the room, deg: page as it stood | unit as it stood with sound | way A's unit with sound (B7442)
 92368  -1.64 |  -1.64 |  -1.64      92384 -12.53 | -12.53 |  -7.14
 92372  -2.00 |  -2.00 |  -2.00      92388 -13.12 | -13.12 |  -9.99
 92376  -2.00 |  -2.00 |  -2.00      92392 -16.94 | -16.94 | -15.24
 92380 -12.05 | -12.05 |  -4.21      92396 -17.57 | -17.57 | -17.16
 92381 -12.10 | -12.10 |  -4.22      92400 -18.41 | -18.41 | -18.41
 92382 -12.12 | -12.12 |  -4.22      92404 -19.11 | -19.11 | -19.11
 92383 -12.13 | -12.13 |  -4.22
THE HEAD BONE'S TURN, lay to lay, with the sound, deg: as it stood | way A (head, and the chest's part of it)
 on the cut, 92376 to 92380: 12.91 (chest 11.97) | 4.76 (chest 2.49): the pages' own 12.91 and 4.76 (section 108)
 92384: 0.41 | 3.40;  92388: 0.80 | 3.37;  92392: 11.94 (chest 11.93) | 10.57 (chest 10.18);  92396: 2.28 | 2.95;
 92400: 2.57 | 2.76;  92404: 3.16 | 3.16.  Between the steps, 92381 to 92383: 0.40, 0.15, 0.14 on both.
 Sizes laid: as it stood 1.0000 from the cut on; way A 0.5000 (92380 to 92383), 0.6584, 0.7999, 0.9098, 0.9778,
 1.0000, 1.0000 (92404).
WHAT IS READ AND NO MORE: with the row's sound, the unit is the page on both sides on these 13 counts, this cut, this
night. With the sound the head's turn on the cut is 12.91 deg as it stood and 4.76 with way A; the greatest step after
it is on 92392, 11.94 and 10.57, nearly all of it the chest's. The unit's 17.06 and 8.14 (no sound) are not the page's.
NOT READ: any other cut, night or row; the 13.11 on 18920 and the pins of B7326 with the sound; bar 3; the film; the
headset. No number here says the head is right.

KEPT: /dev/shm/b7448 (WORDS, the scratch file, run14.sh, t.sound13.stood.log, rows.sound13.stood.json, cmp.b7448.py and
print, unit.b7448.txt) and all before. Nothing deleted. As they stand: 164a8e49 scratch, not offered; a6f3a7a2 closed;
B1 NOT MET; nothing called MET. Nothing named, offered or laid; no word to another builder.

## 118. B7458: way A's three bars with the rows' sound, both sides in ONE process (31 s of 55, exit 0, 4 passed): the sizes are the same as with the sound null; which of my numbers I withdraw (10:54 PM MT, Dec 12, 2026)

ONE start, ONE process: 10:53:05 to 10:53:36 PM MT, 31 s of 55 (the file 30 s), exit 0, 4 tests passed (the three bars
as worded in B7343, on way A, and one scratch reading of bar 3 against as it stood with the sound). Forecast first at
ffaf40ca (low 30, high 44). Tree: 164a8e49's, man.ts c42eee386727 before and after, status 0; as it stood was 0743e0b4's
man.ts copied to tests/ (27 import lines pointed at src, no other line changed; sha fcc19e79afc5), removed after. Both
puppets drawn from the one world, 2,790 draws. Rows asked, the same on both sides: B2.r01, D1.r03, D2.r02 SOUND LAID;
B2.12, A1.01, A1.10, A3.02, B1.04 are not rows the loader gives a sound. Root before 2,095 MB, least 2,080, after 2,094;
memory least 5,925. Tree back at rest on ff16c96a, status 0, no scratch file in tests/. No line under src.

MISSES AND SLIPS FIRST
(a) Forecast: none fell. L1, L2, L3, L4, L5 HELD.
(b) SLIP before the start, caught by a file check and no start spent: my first copy of as it stood had its import
    lines rewritten twice over (a chain of sed rules); every path was missing; remade by python, each path checked
    against 164a8e49's tree. The forecast's "27 import lines" holds.
(c) NOT FORECAST, a reading and no red row: with the sound, on BOTH sides alike, the head bone's turn is 12.97 deg on
    18920 (the step before the cut at 18924; chest 11.95) and 11.03 deg on 92408 (chest 11.89). Not way A's: as it
    stood has the same. Found, not mended, not chased.
(d) The comment in way A's man.ts (164a8e49, lines 2620 to 2621: "his head went down 15.11 degrees, 10.11 of them the
    laugh laid over") quotes readings made with no sound. No line is changed; it is said here.

THE THREE BARS (MEASURED: python3 on /dev/shm/b7458/rows.sound.bars.json; print cmp.b7458.txt beside this paper)
Size laid from the cut, 11 drawn steps: WITH SOUND | sound null (kept prints of B7326, B7343); apart 0.000000 everywhere
Bar 1 (cut 92380, to 92420)
  way A:       0.5000 0.6584 0.7999 0.9098 0.9778 1.0000 x 6 | the same.   GREEN with the sound.
  as it stood: 1.0000 x 11 | the same.
Bar 2 (cut 92380: never under 0.3416; 0.16 or less over it on the cut)
  way A:       least 0.5000; 0.1584 over on the cut | the same.            GREEN with the sound.
  as it stood: least 1.0000; 0.6584 over on the cut | the same (the pin is way A's own, not asked of as it stood).
Bar 3 (cuts 18924 and 19784: within 0.0005 of 0743e0b4's)
  18924, both sides: 1.0000 0.7500 0.5000 0.2500 0.0000 x 7 | the same.
  19784, both sides: 1.0000 0.9365 0.8730 0.8095 0.7460 0.6825 0.6190 0.5556 0.4921 0.4286 0.3651 | the same.
  Way A with sound against 0743e0b4's print (null): GREEN; against as it stood with sound, this process: 0.000000 apart.
The bars are pins of way A's own curve; none says the head is right.

THE HEAD, with the sound | sound null (these are what moved)
  the cut at 92380, head bone's turn: as it stood 12.91 | 17.06;  way A 4.76 | 8.14
  the cut at 92380, pitch's step:     as it stood -10.05 | -15.11;  way A -2.21 | -7.22
  18920 (before the cut at 18924), both sides: 12.97 | 13.11
  92392: as it stood 11.94, way A 10.57 | 11.6, 9.73;   92408: both 11.03 | 11.5 (way A 11.51)
  L4: on 92376 and 92380 as it stood reads -2.00, -12.05 and way A -2.00, -4.21: the page's, with every tick drawn.

WHAT I WITHDRAW as measures of the page (each stays a true reading of the unit with no sound and no more):
  17.06 and 8.14 (the head's turn on the cut); -15.11 as MY measure, -7.22, and the "10.11 of them the laugh laid
  over" (the faces' owner's 15.11 is his and is not mine to withdraw); 13.11 on 18920; 11.6, 11.5 and 11.9 as "the
  largest uncut step" (sections 105 to 109); a6f3a7a2's 5.95 and -4.97 and the two pins of B7326 as readings (the
  pins stay scratch, as worded); and with them every number in my proposal on a cut's step (not ruled): it rested on
  11.9 and 13.11. NOT withdrawn: the three bars' sizes, 0.3416, and every page print.
NOT READ: 92424 with the sound (11.9 as it stood, null); any other night or row; a6f3a7a2 with the sound; the film; the
headset.

KEPT: /dev/shm/b7458 (WORDS, the scratch file, the copy, run15.sh, t.sound.bars.log, rows.sound.bars.json, cmp and unit
prints, man.wayA.ts) and all before. Nothing deleted. As they stand: 164a8e49 scratch, not offered; a6f3a7a2 closed;
B1 NOT MET; nothing called MET. Nothing named, offered or laid; no word to another builder.

## 119. B7466: the two records' 0.30 rad head-step bars read four ways in ONE process (18 s of 42, exit 0, 5 passed): all 20 green; what lays the 12.97 and the 11.03; B1's wording against the with-sound numbers (11:01 PM MT, Dec 12, 2026)

ONE start, ONE process: 10:59:15 to 10:59:33 PM MT, 18 s of 42 (my low 16, high 34), exit 0, 5 tests passed. Forecast
first at bb85fa41. 164a8e49's tree, man.ts c42eee386727 before and after, status 0; the copy of as it stood under tests/
(fcc19e79afc5) and the scratch file removed at once after. Rows asked on the sounded puppets: F1.04 and B2.r01 SOUND
LAID; A1.10, A1.11 not rows the loader gives a sound. Root before 2,094 MB, least 2,080, after 2,094; memory least
5,727. Tree at rest on ff16c96a. No line under src; no test of record changed or run; no page.

MISSES AND SLIPS FIRST
(a) M4 FELL: I forecast the sound would move the most by over 0.005 rad on 3 of 5 rows. It moves it on 2 of 5, by
    0.0015 rad (F1.04 seed 3: 0.2055 to 0.2070), and on the other 3 by 0.0000. M1, M2, M3, M5 HELD.
(b) MY RECKONING OF THE TIME WAS HIGH: I left 92424 out as not fitting under 60 s (high 61 with it); the start took
    18 s, so with the night's 22 to 25 s it would have fitted. 92424 with the sound stays NOT READ. No second start.
(c) Left out as said before: the records' second read (laughOver false; a print, no bar).

THE BARS (MEASURED: /dev/shm/b7466/t.headstep.log; python3 on rows.headstep.json; prints beside this paper)
The most of body.mount's turn a drawn step, rad: as it stood null | as it stood sound | way A null | way A sound
  scene.sal.laugh-stop-headstep, F1.04
    film 1987:   0.1869 | 0.1869 | 0.1869 | 0.1869   (row's tick 185, the stop's step)        GREEN x 4
    film 3:      0.2055 | 0.2070 | 0.2055 | 0.2070   (null tick 57 laugh.3.11; sound tick 73 laugh.3.15)  GREEN x 4
    rough 1987:  0.1869 | 0.1869 | 0.1869 | 0.1869                                             GREEN x 4
    rough 3:     0.2055 | 0.2070 | 0.2055 | 0.2070                                             GREEN x 4
  men.laughstop-headstep, B2.r01
    rough 5:     0.2370 | 0.2370 | 0.2370 | 0.2370   (row's tick 65, the stop's step; 13.58 deg) GREEN x 4
Way A against as it stood on every step of every row: 0.000000 rad apart, null and sound (no cut in these rows).
Sound against null on any one step, the greatest: F1.04 0.0825 rad (4.73 deg) on the row's tick 201; B2.r01 0.0904 rad
(5.18 deg) on tick 13. The stop's own step reads the same to 4 decimals with and without the sound on all five rows.
So: the two records hold with the sound laid, and their greatest steps are steps the sound does not move.

B7466 (5), BY FILE AND BY PRINT, ZERO STARTS: WHAT LAYS THE 12.97 AND THE 11.03
MEASURED (python3 on B7458's and B7343's kept prints): the CHEST bone's turn reads the same with the sound and with
the sound null on every drawn step of the three windows of night.later 9 (48 steps, way A): 0.0000 deg apart. The sound
moves the head and neck only (up to 11.23 deg of body.mount on 92364).
- 11.03 on 92408: the chest turns 11.89 of it. 92408 is the 11th drawn step of the laugh begun 92364, clip
  sal.action.laugh.3 (section 101 (4)), laid over at size 1.0000. That clip's 11th step uncut at rest turns
  body.mount 11.78 deg (this start: F1.04 seed 3, tick 57, laugh.3.11; its 15th 11.78; its 7th 10.10). TERM: the
  laid-over laugh clip's own key (the rock, on the found list), carried by the trunk. Not the laugh's lift, not its
  shake, not the row's own turn: those are the face's and turn head and neck (body.ts 100 to 113), and here they take
  0.86 deg OFF the chest's 11.89.
- 12.97 on 18920: the chest turns 11.95 of it, the same with and without the sound; the sound's part is 13.11 to
  12.97. It is the 11th drawn step of the laugh he is in as his own action (not laid over, not cut yet). TERM: the
  body's clip key on that step. WHICH CLIP: NOT READ (no print of mine holds that laugh's variant); the size is
  laugh.3's 11th-step rock.
- NOT READ by name: the clip's key by file in the glb for step 11 (section 105 read 14.2 by file for another step).

B1'S WORDING AGAINST THE WITH-SOUND NUMBERS, for the lead to rule
B1 as pushed (7d23c086, WORDS.b6429-collars-kept-bars-and-forecast.md line 18): "B1. On the action's first tick on
nights 11, 14, 16, 27 the hold's step is 30 mm or less". NOT MET by its letter on nights 14 and 27 (32.3, 32.8 mm).
- B1 reads the hold's step of his hand in mm. It names no head, no laugh and no sound. No with-sound number of
  tonight (all are turns of head or chest in deg, on night.later 9 and two rows at rest) reads on B1's letter.
- B1's own numbers (6.8, 32.3, 9.0, 32.8 mm) were read in the unit with the sound null, as every unit read of mine was.
  Whether a sounded row plays on those four ticks, and the hold's step there with the sound laid: NOT READ.
- RECKONED, not measured: no change. By file the sound enters at faceAt (head and neck); by print the chest does not
  move with it (0.0000 deg on 48 steps); the hold is the hand's.
- So B1 stays NOT MET in its words. On paper only, not asked: one unit read of the action's first tick on nights 14
  and 27 with the sound laid would turn the RECKONED into MEASURED.

KEPT: /dev/shm/b7466 (WORDS, the scratch file, the copy, run16.sh, t.headstep.log, rows.headstep.json, cmp and unit
prints) and all before. Nothing deleted. As they stand: 164a8e49 scratch, not offered; a6f3a7a2 closed; B1 NOT MET;
nothing called MET. Nothing named, offered or laid; no word to another builder.

## 120. B7476: B1's tick on nights 14 and 27, sound null and sound laid (ONE start, 33 s of 61, exit 0, 4 passed): 32.3 and 32.8 mm both ways, and no sounded row is asked of Sal there; which clip on 18920; which term makes B1's numbers (11:14 PM MT, Dec 12, 2026)

ONE start, ONE process: 11:12:18 to 11:12:51 PM MT, 33 s of 61 (the file 31 s; my low 34, high 49), exit 0, 4 tests
passed (the file asserts nothing). Forecast first at f3022403. B1's own tree as B1 was read: d13ae142 (man.ts
a3afe314dc6d) with src/scenes/table/keysend.ts of 7ed25e2f laid in the working tree for the run and put back after
(sha 2f18a103d45e; status 0 after; no line of it mine; in no commit). The probe that printed B1's numbers on Dec 11
(zz.b6380.d), its walk and reading unchanged, rough, each night read twice one after the other, a fresh join and night
each. Root before 2,094 MB, least 2,080, after 2,094; memory least 5,962. Tree at rest on ff16c96a, status 0, no
scratch file in tests/. No test of record changed or run; no page.

MISSES AND SLIPS FIRST
(a) N3 FELL: I gave 1 in 2 that a row with a laid sound speaks on B1's tick. None of Sal's does: from keys_lost to 14
    ticks past the action's first tick the sounded lines were asked ONE row, A10.13, which is not a row the loader
    gives a sound. Who speaks on the first tick: Donnie, F1.31 (night 14) and F1.32 (night 27); Sal's own row: none.
    So "with the sound laid" here is a read in which the sound had nothing of Sal's to lay. Said plainly: the two
    columns are the same because no sounded row of his is there, not because a sound was tried against the hold.
(b) (ii) 92424 with the sound and (iii) the records' second read were NOT in this start, said before it: they read
    164a8e49's tree, B1 reads d13ae142's, and one process holds one tree. NOT READ, both.
(c) The seconds: 33, one under my low of 34.
(d) N1, N2, N4 HELD.

B1'S TICK (MEASURED: /dev/shm/b7476/t.b1.log; python3 on rows.b1.json; prints beside this paper)
The right hold's step on the action's first tick, mm: sound null | sound laid
  night 14, tick 29472: 32.287 | 32.287   (Dec 11: 32.3)     chest turns 2.14 deg on that tick, both
  night 27, tick 29700: 32.753 | 32.753   (Dec 11: 32.8)     chest turns 2.39 deg, both
Over the 19 ticks printed a night (ages -4 to 14): the hold's step, the head's turn and the chest's turn are 0.0000
apart, sound laid against sound null. B1 by its letter: over 30 on both nights, both ways. NOT MET stands; with the
sound it is now MEASURED on nights 14 and 27 with the limit of (a). Nights 11 and 16 with the sound: NOT READ.

B7476 (5)(a), BY FILE AND KEPT PRINT, ZERO STARTS: WHICH CLIP LAYS THE KEY ON 18920
- No print of mine holds the variant of the laugh begun 18876. NOT READ, as before.
- RECKONED sal.action.laugh.3, from two prints: (1) by file (prints/b7260/b7293.clip.txt, section 105): laugh.3's
  trunk (spine_1 x spine_2 x chest, key to key) turns 11.9 deg three times, on drawn steps 7, 11, 15 (1.4 + 3.9 + 6.5
  by bone), and 0.9 between; that is the key in the glb, rough and film alike. (2) on the night (B7458's print): the
  chest turns 10.40 on 18904 (his 7th step), 1.31, 0.41, 0.00, then 11.95 on 18920 (his 11th): that shape.
- NOT laugh.2, by print: at rest (B7466, B2.r01 seed 5) laugh.2's steps over 5 deg are its 3rd, 4th, 5th and 9th
  (5.39, 8.55, 5.50, 7.00); its 7th and 11th are under 5.
- laugh.1's keys by file: NOT READ (the kept print holds its key count, 24, and no turns).

B7476 (5)(b), BY FILE AND KEPT PRINT: WHICH TERM MAKES B1'S 32.3 AND 32.8 (section 53.5, MEASURED Dec 11; nothing new)
- The look's shoulders' yaw laid on the chest: yawOnTop(chest, face.shoulders.yaw + takeYaw), man.ts:2355 of d13ae142.
  faceAt is asked stepped, so the yaw changes on every fourth tick alone; the keys' first tick is such a tick on both
  nights, and four ticks' turn of the shoulders (-2.13 and -2.15 deg) falls on it. It carries 26.6 and 25.1 mm of the
  hold; the arm's own going is 6.7 and 8.5 mm; they point nearly one way: 32.3 and 32.8 drawn.
- The look is the look at the pot begun 40 ticks before; on nights 11 and 16 its shoulders' yaw is 0.00 and B1 reads
  6.8 and 9.0. It is not the keys' part (the same is drawn with no keys on the table) and not the sound.
ON PAPER ONLY, what would bring them to 30 or under with the bar as it is (section 53.6; nothing typed, nothing built):
- WAY B: on the keys' first tick the yaw on top is kept as on the tick before, and from there goes to the look's yaw
  by the tick's own turn. RECKONED 7.7 and 6.4 mm. It needs one kept number in the man's state: against live.ts's rule
  that a frame drawn alone equals the frame in a run, unless the engine writes it into his slice: not mine.
- WAY A: the chest's yaw asked at the tick itself (unstepped) on the part's ticks. Alone it does NOT take the first
  tick's step (the tick before still reads the grid); only if the three ticks before are asked so too: RECKONED at
  most 15.2 and 13.0 mm. A part's start is not known three ticks ahead by the drawing.
- Both UNKNOWN until built; both touch the look's pacing, which is the faces' side and not opened.

KEPT: /dev/shm/b7476 (WORDS, the scratch file, run17.sh, t.b1.log, rows.b1.json, cmp and unit prints,
keys-part.6a69.ts) and all before. Nothing deleted. As they stand: 164a8e49 scratch, not offered; d13ae142 scratch;
B1 NOT MET; nothing called MET. Nothing named, offered or laid; no word to another builder.

## 121. B7488 (6): laugh.1's keys in the glb, by file, zero starts; and a miss of mine: section 107 held them already (11:27 PM MT, Dec 12, 2026)

Zero starts. python3 alone on public/assets/men/sal-body.rough.glb (sha256 0b7ed72f...) and sal-body.film.glb
(e173dd0d...), opened to read only; the read said first at e4c52c7d. Print: prints/b7488/clip.b7488.txt (30 lines).

MISSES AND SLIPS FIRST
(a) MINE, in two mails and two sections: I wrote "which clip NOT READ" (11:02 PM, section 119) and "laugh.1's keys
    NOT READ" (11:15 PM, section 120). Both were wrong against my own paper. Section 107 (B7344, 7:15 PM; print
    prints/b7344/b7344.clips.txt) had read the keys of all three clips by file and had written the step on 18920 as
    laugh.3's. I did not look in section 107 before writing. The lead's ask of B7488 (6) was spent on a thing I held.
(b) MINE, withdrawn: "not laugh.2 by print: its steps over 5 deg at rest are the 3rd, 4th, 5th, 9th" (11:15 PM,
    section 120). Those four numbers (5.39, 8.55, 5.50, 7.00) are the HEAD's turns under a laugh laid over a row and
    still building in (B2.r01, seed 5), not the clip's keys. By file laugh.2's large keys are on drawn steps 6, 9,
    12, 15, 19, 23, 26, 33. "Not laugh.2" stands, by file, on other ground (below).
(c) Today's read against B7344's: the same keys and steps; two numbers 0.1 apart (laugh.1 step 21: 11.3 today, 11.2
    then; step 22: 5.0, 4.9), the rest the same to the print's digit.
(d) P1, P2, P3 HELD.

BY FILE (MEASURED: python3 /dev/shm/b7488/read.py; rough and film the same on every printed line)
The glb holds three laugh clips and no more: sal.action.laugh.1, .2, .3. Each: 41 rotation tracks, STEP, no track of
neck or head. The trunk's turn from key to key (spine_1 x spine_2 x chest, whole size), by drawn step (time x 15):
  laugh.1 (24 keys, 2.800 s): 5 deg or more on steps 2 (16.5), 3 (7.3), 21 (11.3), 25 (10.8).
           Step 7: 0.2 deg. Step 11: no key.
  laugh.2 (28 keys, 3.200 s): on steps 6, 9, 12 (13.5 each), 15 (13.7), 16 (6.0), 19, 23, 26 (10.8 each), 33 (13.5),
           38 (8.0). Step 7: 1.0 deg. Step 11: no key.
  laugh.3 (19 keys, 2.533 s): on steps 2 (14.2), 3 (6.3), 7, 11, 15 (11.9 each), 19 (6.9), 28 (10.6), 29 (6.3).
           Reprints the kept line of K7293 to the digit.

THE VARIANT ON 18920
- MEASURED on the night (kept print prints/b7343, t.wayA.log line 7): the laugh cut at 18924 began on 18876, 12 drawn
  steps before the cut. So 18904 and 18920 are its drawn steps 7 and 11. The chest turns 10.40 and 11.95 deg there,
  and 1.31, 0.41, 0.00 between (B7458's print).
- By file, of the three clips laugh.3 ALONE has a key of over 1.0 deg on step 7 and any key at all on step 11.
- So: sal.action.laugh.3, by the keys of the three clips by file and the night's print. This is section 107's line,
  now read twice. What stays NOT READ by name: the clip's NAME printed on that tick on the night (no print of mine
  holds it), and the lines that pick the variant (the men's laughs.ts: not read through; a pick is a run's reading).
- Whether "named" is the word for a variant read by exclusion and not by its printed name: the lead's.
- One thing the file shows beside: laugh.2 (steps 19, 23) and laugh.1 (steps 21, 25) each have two large keys four
  steps apart, as the night's shape has. It is the begin tick 18876 that sets the steps to 7 and 11; without that
  print the shape alone would not tell the three apart.

KEPT: /dev/shm/b7488 (WORDS, read.py, clip.b7488.txt) and all before. Nothing deleted. Nothing typed under src; no
start; no test run. As they stand: 164a8e49 and d13ae142 scratch, not offered; B1 NOT MET; nothing called MET.

## 122. B7497: Way B as one trial on scratch, read from the state with no kept number (ONE start, 37 s of 150, exit 0, 5 passed): B1's tick 7.1 and 7.7 mm on nights 14 and 27; the steps after it grow (11:45 PM MT, Dec 12, 2026)

ONE start, ONE process, no retry: 11:43:58 to 11:44:35 PM MT, 37 s of 150 (the files 34 s), exit 0, 5 tests passed.
Forecast and the default first at cb98f088. The trial: 9041125b3d98b9e6838cdf6261556d9050faad0d on
agent/sal2-keys-yaw-kept-trial (scratch, not offered, not named), parent d13ae142, man.ts alone (25 lines in, 4 out;
sha cbd1bd3f1087), with src/scenes/table/keysend.ts of 7ed25e2f laid in the working tree for the run and put back.
Root before 2,093 MB, least 2,079, after 2,093; memory least 6,010. Tree at rest on ff16c96a, status 0, no scratch
file under tests, no process. npx tsc NOT RUN; no other file of record run.

MISSES AND WHAT FELL OUTSIDE THE FORECAST, FIRST
(a) THE TRIAL IS LESS THAN THE GRANT'S LETTER, by my default, said before the start: no field on ManState, no writer
    in the puppet. Found by file: the look's shoulders' yaw is read against a seat taken from his eyes on the rig
    (live.ts 664; man.ts 2048 to 2056), and the puppet system holds no rig, so it cannot write that yaw as drawn. The
    reader alone asks the faces' turnAt for the grid's yaw on the part's first tick and the tick before, from the
    state. If the lead holds this is not Way B, the trial and its numbers are set aside.
(b) NOT FORECAST: the step at age 8 grows by 7.0 mm on both nights: 57.5 to 64.5 mm (night 14), 47.7 to 54.7 (27).
    On night 14 it goes from under 60 mm to over. I forecast age 4 alone.
(c) FORECAST AND SO: the step at age 4 grows: 74.5 to 79.0 mm (night 14), 82.4 to 85.7 (27). The greatest step on
    any printed tick is larger on the trial on both nights. The kept yaw is not taken away; it is moved onto the
    next steps, which were already the largest.
(d) 37 s is under my low of 40.
(e) The kept yaw eases out over 8 whole steps (to age 32); the probe prints to age 14. Ages 15 to 32 and the part's
    end: NOT READ.
(f) W1, W2, W3, W4 HELD; W5 held but for (d).

THE READ (MEASURED: bash /dev/shm/b7497/run18.sh; python3 on rows.b1.json of b7476 and b7497; prints beside this paper)
The right hold's step, mm, d13ae142 | the trial (sound null; sound laid is 0.0000 apart on every printed tick):
  age    night 14          night 27
   -4    14.7 | 14.7       15.3 | 15.3
   -1     0.0 |  0.0        2.8 |  2.8
    0    32.3 |  7.1       32.8 |  7.7      B1's tick
    4    74.5 | 79.0       82.4 | 85.7
    8    57.5 | 64.5       47.7 | 54.7
   12    32.0 | 31.1       15.1 | 16.2
The chest's turn on B1's tick: 2.14 to 0.27 deg (14), 2.39 to 0.31 (27); the head's: 2.99 to 0.91, 3.09 to 0.88.
Off-step ticks with a hold's step over 0.05 mm: 8 and 8 (night 14), 4 and 4 (27): the trial adds none.
tests/scene.sal.slice-keys.test.ts: GREEN, 1 of 1 (1.2 s); no key is written, so it could not have turned.
B1 BY ITS LETTER on the trial: 7.1 and 7.7 mm against 30 on nights 14 and 27. Nights 11 and 16 on the trial: NOT READ.
I do not say MET: it is scratch, two nights of four, unit alone, rough alone, no eye on it.

LEFT OPEN, BY NAME (each as in the forecast): body-wholestep NOT RUN (399.5 s by kept print); the gaze sum (his head
rides his chest: turned by the kept yaw for 8 steps with his eyes aimed as if it were not there); the five faces
tests, headsum, headdrawn, cross-man parity, eye stops NOT RUN; a look begun on or inside the part (as before, and
what is still kept falls in one step); a face handed in by the caller (nothing changes); tsc; the film; the page.

KEPT: /dev/shm/b7497 (f/, man.wayB.ts, WORDS, run18.sh, t.b1.log, rows.b1.json, cmp and unit prints, trial.sha) and
all before. Nothing deleted. As they stand: 9041125b, 164a8e49, d13ae142 scratch, not offered; B1 NOT MET on the
record, not reworded, the 30 not moved; nothing called MET.

## 123. B7510 (6): by paper, zero starts: whether any way holds B1's tick under 30 without growing the steps at ages 4 and 8; what ONE start would read of the trial's unread part (11:55 PM MT, Dec 12, 2026)

Zero starts. By file (git show on d13ae142, read only) and by my kept prints (rows.b1.json of b7476 and b7497; d.seed11,
14, 16, 27 of Dec 11). The reckoning: python3 on the two kept rows.b1.json, print prints/b7510/reckon.b7510.txt. Every
number of a way below is RECKONED, not MEASURED. No road is chosen; nothing is typed.

MISSES OF MINE, FIRST
(a) The trial's ease is CUT AT AGE 28 and my forecast and mail did not see it. I wrote "eases out over 8 whole steps
    (to age 32)". By my kept prints of Dec 11 the action "take the keys" runs 28 ticks on all four nights (29472 to
    29500; 29700 to 29728; 39824 to 39852; 133896 to 133924). The trial's reader stops with the action. So at age 28
    the two eighths still kept (0.53 deg of 2.13 on night 14) fall on his chest in one step. NOT READ (the probe
    printed to age 14); RECKONED from the lines I typed. It is a fault of the trial as typed.
(b) My mail's "the kept yaw is moved onto the next steps" named the wrong carrier. It is not the trial's ease that
    lays the 25.6 mm on ages 4 and 8; it is the arm's own blend (below). The numbers stand; the reason is set right.

WHAT THE PRINTS AND THE FILE SHOW
- The trial's hold less d13ae142's, mm, both nights alike: age -1: 0.0; age 0: 25.6; age 4: 15.5 (14), 15.9 (27);
  age 8: 1.9, 2.0; age 12: 0.0. From age 12 the hold is in the same place on both trees.
- By file: keys.ts 116, armWeight = smooth(age / KEYS_BLEND_TICKS), KEYS_BLEND_TICKS = 10: from age 0 to age 10 his
  right arm goes from the pose's hold (which rides his chest) to the keys' own way, a place in the room. At age 10
  the chest's yaw no longer moves the hold.
- So whatever is kept back on his chest on the first tick is given up by the hold within 10 ticks, on the whole
  steps at ages 4 and 8, by the arm's blend and not by the yaw's ease. The trial's eighths change little: with the
  yaw kept WHOLE to the touch (way H below) the reckoning reads 77.9 and 65.4 mm (14), 84.9 and 55.7 (27) at ages 4
  and 8, against the trial's 79.0 and 64.5, 85.7 and 54.7.
- What is kept back lies 66 and 65 deg (14), 75 and 68 deg (27) off the hold's way at ages 4 and 8: mostly sideways.
  Straight from age -1 to age 14 the hold goes 75.3 mm (14) and 83.2 (27) on both trees.

(i) THE WAYS ON PAPER, EACH WITH ITS FORECAST
- EVERY WAY THAT KEEPS HIS CHEST'S YAW BACK (the trial; Way B with a number in the state, if the engine carries one;
  H, the yaw kept whole to the touch): NONE holds ages 4 and 8. RECKONED for each: B1's tick 7.1 and 7.7 mm; age 4:
  78 to 79 (14), 85 to 86 (27); age 8: 64.5 to 65.4, 54.7 to 55.7. All grow, as the trial.
- WAY K, THE HOLD KEPT AND NOT THE CHEST (on paper only; my scratch lines of the keys' part in man.ts on d13ae142
  alone; no state, no line of the faces): his chest turns on the first tick as it does today; the hold does not
  ride that turn: the keys' way is laid 25.6 mm aside (by what the look's yaw stepped on the first tick, read from
  the state as the trial reads it) through age 11, and comes back onto the keys' way over the five whole steps 12 to
  28, a fifth each. RECKONED: B1's tick 7.1 mm (14), 7.7 (27), low 5, high 10; age 4: 74.5 and 82.4, age 8: 57.5 and
  47.7, AS THEY STAND, to 0.5 mm; age 12: 29.6 (from 32.0) and 18.3 (from 15.1), each give or take 2; ages 16 to
  28: each within 5.1 mm of d13ae142's, their sizes NOT READ (no print of mine past age 14). About 1 in 2 that all
  hold: the wrist's guard and the lift after the hand-over act after the place is set, and I have not reckoned them.
- WHAT WAY K DOES NOT DO, said plainly: it answers B1's letter (the hold's step) and leaves what B1's red comes from
  as it is. His chest still turns 2.14 and 2.39 deg and his head 2.99 and 3.09 deg on that tick; the elbow's step
  there (28.2 and 29.1 mm today) UNKNOWN on K; his hold stands up to 25.6 mm off the keys' planned way for 12 ticks;
  the 25.6 mm is not gone, it is laid on ages 12 to 28. Rows (c), (h), (i) on K: UNKNOWN.
- NOT RECKONED: a longer blend (KEYS_BLEND_TICKS over 10). It moves every night's reach, nights 11 and 16 too.
- So, in one line: of the ways that keep the chest back, NONE; one way on paper keeps the hold itself and by
  reckoning leaves ages 4 and 8 as they stand, at the cost named.

(ii) WHAT ONE START WOULD READ ON THE TRIAL 9041125b (not asked for; not started)
- The probe of B7476 with its window widened to ages -4 to 88 (the keys' rest is at 84) and the sound's side left
  out; nights 11, 14, 16, 27; both sides in the one process (the trial as the tree's man.ts; d13ae142's man.ts as a
  copy under tests/ with its imports pointed at src, the way of B7458), each a fresh join. 8 reads. A scratch file
  alone; no test of record changed; no page.
- It would read: the hold's, the chest's and the head's step on every tick to age 88, both trees side by side; the
  step at age 28 where the trial's ease is cut (miss (a)); nights 11 and 16, where the kept yaw is 0.00 by print.
- FORECAST: nights 11 and 16: the trial the same as d13ae142 on every tick to 0.1 mm, B1's tick 6.8 and 9.0 (about
  4 in 5). Nights 14 and 27: the hold the same from age 12 on to 0.1 mm (about 3 in 4); the chest's turn differs
  on whole steps to age 28, at age 28 by 0.4 to 0.7 deg on night 14 (about 2 in 3); the same from age 32 on.
- SECONDS: low 60, high 130, bound 162. The high is NOT over 300 s. Root's least 2,050 MB or over; memory's least
  4,500 MB or over. If the copy cannot be joined by the probe as B7458's was: the trial alone, 4 reads, low 35,
  high 70, bound 88, and d13ae142's side past age 14 stays NOT READ.

KEPT: /dev/shm/b7497 (with reckon.b7510.txt) and all before. Nothing deleted. As they stand: 9041125b a reading of the
second road, scratch, not offered; 164a8e49, d13ae142 scratch; B1 NOT MET; nothing called MET.

## 124. B7517 (5), (6): the ONE start on 9041125b, ages -4 to 88, nights 14, 27, 11, 16, both trees in one process (114 s of 162, exit 0, 8 passed); then by paper what B1's red comes from (12:06 AM MT, Dec 13, 2026)

Labels: MEASURED = I ran it (bash /dev/shm/b7517/run19.sh: npx vitest run tests/zz.sal2.b7517.scratch.test.ts
--project unit, then python3 on rows.b7517.json; print prints/b7517/cmp.b7517.txt). RECKONED = by paper. Rough alone.

THE START. ONE start of ONE process, no retry: 12:01:51 to 12:03:45 AM MT, 114 s of the bound 162, exit 0, 1 file,
8 passed. Root before 2,092 MB, least 2,077, after 2,092; memory's least 5,945. The forecast stood pushed first in
section 123 at 035c8791. The tree: 9041125b (man.ts sha cbd1bd3f1087), keysend.ts of 7ed25e2f laid (sha 2f18a103d45e)
and put back; d13ae142's man.ts (sha a3afe314dc6d) as a copy under tests/ (sha 0711c652878f, 28 import lines pointed
at src, no other line changed), JOINED, removed after; status 0 after; the tree at rest on ff16c96a. Each read 93
rows, ages -4 to 88; "take the keys" since 29472 (14), 29700 (27), 39824 (11), 133896 (16) on both trees.

MISSES OF MINE AND WHAT WAS NOT FORECAST, FIRST
(a) NOT FORECAST: THE ELBOW. Its step differs between the trees on nights 14 and 27 from age 0 to age 28, also where
    the hold stands in the same place: night 27, age 20: 50.4 mm (d13ae142) | 35.9 (trial); age 18, off the whole
    step: 9.9 | 3.2; age 16: 14.5 | 8.7; age 4: 68.3 | 76.6. Night 14, age 12: 392.3 | 381.2; age 16: 20.3 | 25.3;
    age 8: 169.3 | 162.5. On B1's tick: 28.2 | 7.1 (14), 29.1 | 6.9 (27). The elbow's greatest step: 392.3 | 381.2
    at age 12 (14), 279.6 | 273.3 at age 8 (27); 447.7 at age 12 (11) and 279.5 at age 16 (16) on both. Row (h) of
    record was NOT RUN; by this print the elbow's largest step is over its 60 mm on both trees, as it stood.
(b) MY FORECAST'S WORDING: "the hold the same from age 12 on" holds of the hold's PLACE (the same to 0.1 mm from
    age 12 to 88). The hold's STEP at age 12 itself differs, 32.0 | 31.1 (14) and 15.1 | 16.2 (27), as B7497's
    print already had it; my line did not say so.
(c) RECKONED 0.53 deg at age 28 on night 14; MEASURED 0.49. Night 27 I gave no number; MEASURED 0.52.

THE FORECAST, LINE BY LINE
- Nights 11 and 16 the same as d13ae142 on every tick to 0.1 mm, B1's tick 6.8 and 9.0 (4 in 5): HELD. 93 of 93
  ticks on each night: hold, chest, head and elbow the same (greatest difference 0.00); B1's tick 6.8 and 9.0.
- Nights 14 and 27, the hold the same from age 12 on to 0.1 mm (3 in 4): HELD of the place; see (b).
- The chest differs on whole steps to age 28, at age 28 by 0.4 to 0.7 deg on night 14 (2 in 3): HELD, 0.49.
- The same from age 32 on: HELD (no difference in hold, chest, head or elbow from age 29 to 88, both nights).
- Seconds low 60, high 130: HELD, 114. Root's least 2,050 or over: HELD, 2,077. Memory's 4,500 or over: HELD.

EACH NIGHT'S ROWS, MEASURED (d13ae142 | trial; hold's step mm; chest's turn deg; head's turn deg)
| age | night 14 hold | chest | head | night 27 hold | chest | head |
|---|---|---|---|---|---|---|
| -4 | 14.7 \| 14.7 | 1.62 \| 1.62 | 4.79 \| 4.79 | 15.3 \| 15.3 | 1.63 \| 1.63 | 4.83 \| 4.83 |
| 0 (B1) | 32.3 \| 7.1 | 2.14 \| 0.27 | 2.99 \| 0.91 | 32.8 \| 7.7 | 2.39 \| 0.31 | 3.09 \| 0.88 |
| 4 | 74.5 \| 79.0 | 7.98 \| 7.98 | 0.02 \| 0.09 | 82.4 \| 85.7 | 8.01 \| 8.02 | 0.67 \| 0.73 |
| 8 | 57.5 \| 64.5 | 12.50 \| 12.44 | 12.23 \| 12.17 | 47.7 \| 54.7 | 12.36 \| 12.33 | 11.87 \| 11.84 |
| 12 | 32.0 \| 31.1 | 3.99 \| 4.31 | 3.99 \| 4.30 | 15.1 \| 16.2 | 4.13 \| 4.51 | 3.30 \| 3.67 |
| 16 | 46.0 \| 46.0 | 3.69 \| 3.90 | 3.70 \| 3.91 | 36.3 \| 36.3 | 2.47 \| 2.66 | 2.03 \| 2.08 |
| 20 | 67.1 \| 67.1 | 1.90 \| 1.92 | 1.90 \| 1.92 | 64.2 \| 64.2 | 2.47 \| 2.65 | 2.04 \| 2.11 |
| 24 | 57.7 \| 57.7 | 1.70 \| 1.72 | 1.70 \| 1.72 | 54.8 \| 54.8 | 2.21 \| 2.38 | 1.84 \| 1.91 |
| 28 | 26.7 \| 26.6 | 0.05 \| 0.54 | 0.05 \| 0.54 | 26.1 \| 26.0 | 0.07 \| 0.59 | 0.06 \| 0.56 |
| 32 to 88 | the same | the same | the same | the same | the same | the same |
The hold's place, trial less d13ae142: 25.6 mm at ages 0 to 3; 15.5 (14) and 15.9 (27) at ages 4 to 7; 1.9 and 2.0
at ages 8 to 11; 0.0 from age 12. Nights 11 and 16, both trees alike: B1's tick 6.8 and 9.0; age 4: 79.9 and 91.6;
age 8: 50.9 and 43.8; age 12: 31.8 and 10.5; age 28: 26.9 and 27.1 with the chest 0.05 and 0.07 deg.
On all four nights and both trees the hold's step is over 30 mm on the whole steps 4, 8, 16, 20, 24, 36 to 52 and
64 to 76 (the greatest 87.0 to 87.1 at age 44; 91.6 at age 4 on night 16), as section 51's table had it for
d13ae142. B1 bars the first tick alone; I move no bar and say this as a number.

THE STEP AT AGE 28, MEASURED (the trial's ease cut where the action ends; my miss (a) of section 123)
- Chest: 0.05 to 0.54 deg (night 14), 0.07 to 0.59 (27): 0.49 and 0.52 deg laid in the one step.
- Head: 0.05 to 0.54 (14), 0.06 to 0.56 (27). Hold: 26.7 to 26.6 mm (14), 26.1 to 26.0 (27), the same place.
- Elbow: 25.5 to 26.5 mm (14), 24.0 to 24.5 (27). Age 29: 0.00 on both.

WHAT THE PRINT DOES NOT READ, BY NAME
A page, film, a still, the headset; the film body (rough alone); the sound laid on a row; any night but 11, 14, 16,
27; a look begun on or inside the part (the state's lookSince was not printed); the wrist, the fingers, the keys
themselves in his hand; skin against the rail; rows (c), (h), (i) as their tests word them (no test of record ran);
body-wholestep; determinism; the five faces tests, headsum, headdrawn, cross-man parity, eye stops; the gaze sum;
the type check; slice-keys on this start (green on B7497's). Ages past 88.

BY PAPER ONLY: WHAT B1'S RED COMES FROM, AND WHETHER ANY WAY MENDS IT
WHAT IT COMES FROM, by these prints: two motions that fall on the one whole step. (1) A look's turn of his shoulders
is under way when the action begins on nights 14 and 27: the chest steps 2.14 and 2.39 deg on that tick (on the
whole step before, age -4, it stepped 1.62 and 1.63 deg and the hold 14.7 and 15.3 mm; whether that turn was the
look's or the clip's NOT READ). The hold stands about
0.69 m from that turn's line (25.6 mm for 2.13 deg), so the look's step alone carries it 25.6 mm. (2) The arm's own
first step, 7.1 and 7.7 mm (the trial's reading, the look's step kept back). On nights 11 and 16 no look's turn
crosses the tick and B1's tick reads 6.8 and 9.0 mm, MEASURED on both trees. Neither motion alone is over 30.
WAYS, each named with whose files it lies in; none typed, none asked for:
- IN MY FILES (man.ts, keys.ts of Sal's built): NONE that mends where it comes from. The reader can keep the yaw
  back (MEASURED: it lands on ages 4 and 8, and 0.5 deg at age 28) or keep the hold back (way K, called no mend).
- THE FACES' SIDE (src/faces/face.ts, turnAt at line 360 and the look's pace; the faces' owner's): the shoulders'
  part of a look stepping about 1.9 deg or less on a whole step. RECKONED from the lever alone: B1's tick at 30 or
  under on nights 14 and 27 needs the look's part 2.3 and 2.8 mm smaller, that is 1.94 and 1.91 deg in place of
  2.13 and 2.15. It changes every look of every man. The lead's standing words: the way that paces the look is the
  faces' side, not opened; the lean is not slowed or capped. His files not read for this; chance UNKNOWN.
- THE ENGINE'S SIDE (src/scenes/sal/puppet/system.ts, start(), where actionSince is set; the puppet, which I do
  not change): the action begins only when no look's turn of the shoulders is under way, or the look's turn waits
  for the action's first step. RECKONED: nights 14 and 27 would read as 11 and 16 do, 5 to 10 mm (about 2 in 3). It
  moves the night's ticks after 29472 and 29700, so the records, determinism and slice-keys' compare are touched;
  how many steps the look's turn has yet to run on those ticks NOT READ.
I choose no road. Whether B1's red is a fault of the look, of the action's start or of neither is the lead's.

KEPT: /dev/shm/b7517 (run19.sh, the scratch test, the copy, t.b7517.log, rows.b7517.json, cmp.b7517.txt, sha.txt,
times, wlow, wmlow, done, run.log) and all before. Nothing deleted. As they stand: 9041125b a reading of the second
road, scratch, not offered; d13ae142, 164a8e49 scratch; way K on paper, called no mend; B1 NOT MET, not reworded,
the 30 not moved; nothing called MET.

## 125. B7523 (6): by paper, zero starts, python on kept rows alone: the elbow's steps on both trees; the engine's way in ticks, RECKONED; the shoulders' turn at age 0 (12:12 AM MT, Dec 13, 2026)

Zero starts. python3 on kept rows alone: /dev/shm/b7517/rows.b7517.json (B7517's one start, both trees) and the kept
prints of B6474 (Dec 11, on d13ae142; kit/notes/sal2/prints/b6474/f.seed14, 27, 11, 16). Print:
prints/b7523/reckon.b7523.txt. No file of the faces or the puppet was opened for this; the lead asked rows alone.

MISSES OF MINE, FIRST
(a) Section 124 and my mail of 12:08 AM said a look's turn is under way when the action begins, and no more. My own
    kept print of Dec 11 (section 53) holds more, and I did not lay it beside: on d13ae142 the shoulders' stepped yaw
    GOES ON after the first tick, turns back UP at age 8, and its greatest step is at age 12, not on B1's tick.
    Night 14, by whole step, ages -8 to 20: -1.00, -1.58, -2.13 (B1), +0.01, +2.35, -3.89, -3.17, 0.00.
    Night 27: -1.41, -1.81, -2.15 (B1), +0.04, +2.45, -2.69, 0.00, 0.00.
(b) The same print holds that the look's end stands ON the action's first tick before the action (lookUntil 29472,
    29700, 39824, 133896) and on the action's last tick from it (29500, 29728, 39852, 133924), on all four nights. I
    did not say so in section 124. Whether the one is set from the other: NOT READ.
(c) So the trial 9041125b keeps back the first step alone (2.13, 2.15 deg); the yaw's steps at ages 8, 12 and 16 on
    those nights were never kept back by it. Said here; not said in sections 122 to 124.
(d) My 12:08 line for the engine's way, "14 and 27 would read as 11 and 16, 5 to 10 mm (about 2 in 3)", gave no
    count of ticks and did not say (b); see (ii) below. I lower it to about 1 in 2.

(i) THE ELBOW (the forearm_R joint), step in mm, MEASURED rows of B7517, python alone
| night | d13ae142, three greatest (age: mm) | trial, three greatest |
|---|---|---|
| 14 | 12: 392.3; 8: 169.3; 44: 109.9 | 12: 381.2; 8: 162.5; 44: 109.9 |
| 27 | 8: 279.6; 84: 130.2; 44: 115.9 | 8: 273.3; 84: 130.2; 44: 115.9 |
| 11 | 12: 447.7; 8: 196.4; 84: 121.8 | the same |
| 16 | 16: 279.5; 8: 277.3; 84: 267.1 | the same |
Every age where the trial's step is more than 5 mm OVER d13ae142's (d13ae142 | trial): night 14: age 16 alone,
20.3 | 25.3 (+5.1). Night 27: age 4 alone, 68.3 | 76.6 (+8.3). Nights 11 and 16: none. None between 4 and 5 mm.
The other way, the trial more than 5 mm UNDER: night 14: age 0: 28.2 | 7.1; 8: 169.3 | 162.5; 12: 392.3 | 381.2.
Night 27: age 0: 29.1 | 6.9; 8: 279.6 | 273.3; 16: 14.5 | 8.7; 18: 9.9 | 3.2; 20: 50.4 | 35.9.

(ii) THE ENGINE'S WAY: HOW MANY TICKS LATER THE ACTION WOULD BEGIN. RECKONED, not MEASURED, two readings
- KEPT (B6474): the yaw asked unstepped at the first tick and at +1, +2, +3: night 14: 4.70, 4.12, 3.51, 2.88 deg
  (0.60 a tick); night 27: 0.21, 0.00, 0.00, 0.00.
- READING 1, straight on at that pace with the state as on the first tick: night 14: the yaw is 0 after 7.7 ticks;
  the whole step at age 8 carries its last change (2.27 deg, 27.3 mm at the hold by the lever); the first whole
  step with no change is age 12: 12 TICKS LATER. Night 27: 0 after 0.4 ticks; the whole step at age 4 carries the
  last 0.21 deg (2.5 mm); the first with no change is age 8: 8 TICKS LATER (4 if 0.21 deg is let pass).
- READING 2, as the stepped yaw ran on d13ae142 with the action begun (miss (a)): its last change is on the whole
  step at age 16 (night 14) and age 12 (27): 20 and 16 TICKS LATER.
- WHICH: UNKNOWN. Reading 1 holds only if the yaw runs straight on; by print it did not (4.71 at age 4, where
  straight on gives 2.27), with the look's end moved by the action. With the action waiting, what the look does at
  its first end is NOT READ. My range: night 14, 8 to 20 ticks (about 3 in 4); night 27, 4 to 16 (about 3 in 4).
- By (b) the look's end and the action's first tick are the same tick on all four nights: a wait may move the
  look's end with it, and then no wait ends the turn. NOT READ by file; said so the question is not carried bare.

(iii) THE FACES' WAY: THE SHOULDERS' TURN ON THE WHOLE STEP AT AGE 0, deg
| night | faceAt's shoulders' yaw, stepped, tick before to first tick (B6474's print) | its step | chest's turn as drawn, d13ae142 \| trial (B7517's rows) |
|---|---|---|---|
| 14 | 6.83 to 4.70 | -2.13 | 2.14 \| 0.27 |
| 27 | 2.36 to 0.21 | -2.15 | 2.39 \| 0.31 |
| 11 | 0.00 to 0.00 | 0.00 | 0.27 \| 0.27 |
| 16 | 0.00 to 0.00 | 0.00 | 0.35 \| 0.35 |
The look on all four nights: at "pot", begun 40 ticks before the action's first tick; on nights 14 and 27 from a
point 0.86 m to his side and 1.30 m up, on nights 11 and 16 from a point by the pot. The yaw's other whole steps
on nights 14 and 27 are in miss (a): seven are over the 1.9 deg I reckoned for B1's tick (2.13, 2.35, 3.89, 3.17 on
night 14; 2.15, 2.45, 2.69 on night 27), B1's two among them; the hold's own step on those ages is in section 124's
table and is not all the yaw's.

KEPT: /dev/shm/b7523 (reckon.b7523.txt) and all before. Nothing deleted. As they stand: 9041125b scratch, not
offered; K no mend; B1 NOT MET, not reworded, the 30 not moved; no way chosen; nothing called MET.

## 10. Lists by name, as they stand (rewritten Dec 11, 2026, B6117 (2))
WHICH TREE EACH LINE SPEAKS FOR:
- THE JOIN = the rows' commit 6a6963ec with the table owner's src/scenes/table/keysend.ts of 7ed25e2f laid over in the working
  tree (unmended), or the same with the one-line mend c2ad106d (mended; not laid, not named). Neither is a pushed tree.
- THE BASE = the rows' commit 6a6963ec as it stands on a484f8f5, WITHOUT 7ed25e2f.
- Lines that name no tree speak for both.

Row (i) on night 7, two lines:
- THE JOIN: STRUCK Dec 11, 2026 (B6084 (2), B6117 (2)) on three greens of three on the mended join. Reading 1: 12:09 to 12:16 AM
  MT, in the whole file. Reading 2: 2:05 to 2:06 AM MT, alone. Reading 3: 2:06 AM MT, alone. Each: film and rough green, the
  print "under the felt inside the table's edge (600 mm) on no tick" (section 18.2). The unmended join read the same once,
  in the whole file, in the run of 11:59 PM Dec 10 to 12:18 AM MT (section 17.1). Struck for the join and for no other tree.
- THE BASE: RED BY NAME, 62.6 mm under. His right elbow is under the felt inside the table's edge (600 mm) on 4 ticks (ages 48,
  49, 50, 51), the lowest 62.6 mm under at age 48, film and rough alike (B6042's whole-file read, Dec 10; kept print
  /tmp/k/b6042/whole.rows.txt, lines 26 and 28). The cause, in my words: the two trees differ in one file alone, the table
  owner's keysend.ts, so the difference lies in where the keys are sent on the carry and with it where his arm goes after
  them. Which line of that file makes it is UNKNOWN: I have not read the two files against each other.

RED BY NAME (both trees): keys-part rows (h), the no-hand rows, (f)/(g)/(j) on nights 3, 7, 11, 12; the reach NOT MET.
RED BY NAME (the base and the unmended join; green on the mended join alone, c2ad106d, not laid; section 16): the short action on
night 11.
CLOSED NOT MET: e78d7369 (the flat grip trial on the keys' plan, sections 25.2, 26.1; B6173 (2); on agent/sal2-keys-grip-trial, named and
offered to no one), a484f8f5, 494f1fb5, 114765f1 (way (d)), 5cad8157 (the fingers' trial, section 22.2; B6139 (1); not mended in
place), and the earlier ones. NOT BUILT: every way of this paper (R1 to R6, A to F,
W1 to W3, T1 to T3, S1 to S6), the lean's change, the tenth way (17.3; B6084 (3)), Y1 to Y3 (22.5), the 96.0 mm road (22.6), row (k)
(22.4; proposed, not written as a row; read as a PRINT, 23.2, B6144 (3)); Y1 and Y3 CLOSED TO ME (headdrawn.ts is not mine; B6144 (4)); Y2 written again for man.ts alone (23.3), not built. No bar moved; no row changed, reworded,
skipped or loosened.
THE REACH RESTS NOT MET BY NAME on all four nights (B6194 (4), section 28): no road has a forecast inside every bar; no further
trial opens on it without the lead's word. THE NEXT PIECE: row (h), the elbow's step (section 29), on paper.
THE REACH: NOT MET BY NAME on all four nights (B6139 (3)); the 8 mm bar stands as it is until the lead rules on section 22.4.
ADDED Dec 11 (section 27, B6173 (6)): why the levelled hand stands rolled is MEASURED (19.1 degrees: levelHand's aim at the body's hold,
27.1); the roll taken out on paper does not carry bars (a) and (b) (the thumb under the felt, 27.2). NOT BUILT: any second trial; a
level-across aim in keys.ts; any change of the thumb's curl (serve.ts, not mine).
UNKNOWN BY NAME, added Dec 11 (section 22): which skin of his right hand is the lowest in the trial; what of the keys' drawn shape
the keys' place is; whom Sal looks at on night 3; whether body-wholestep's two reds of night 3 stand on the unmended join without
the trial; what row (k) reads today; whose file built/headdrawn.ts is.
ANSWERED Dec 11 (section 23): body-wholestep's two reds are the trial's (MEASURED, 23.1); what row (k) reads today (MEASURED as a print,
23.2: (k1) OVER 5.0 mm on all four nights); headdrawn.ts is not mine (23.3). STILL UNKNOWN BY NAME: which live builder holds
headdrawn.ts; how far his skin stands from the made part's drawn points (the print read the kind's disc alone); how many mm
headDrawn would stand off the drawn head under Y2; whether any row reads headDrawn in the keys' part.
ADDED Dec 11 (section 24, B6159): the hand against the keys' drawn mesh at the touch MEASURED on eight runs: any skin 26.9 to 37.3 mm,
the fingers 37.3 to 59.5 mm, no run under 5.0 mm. STILL UNKNOWN BY NAME: the hold's place before and after the lift at the touch;
whether the home pose stands alone or in a mix at the touch. ANSWERED by files (24.3): the fingers at the touch are the home
pose's (sal.action.idle-at-the-table.1), the keys' plan carries no grip. NOT BUILT: any mend of section 24.2's candidates; a grip on the keys' plan.
ADDED Dec 11 (sections 30 to 33): THE END OF ROW (h) RESTS NOT MET BY NAME on scratch readings: neither form of the end's rule is inside
every bar of E1 to E7 (31, 32); no trial was opened (B6211); row (h) whole stands at 46 over 60 today. NOT BUILT: the end's rule in
either form; PAPER 3 (a rule from age 68); any mend of section 33. RED BY NAME, MEASURED, read by no row (31.1, 33): his right arm's
skin under the felt's top inside 600 mm at ages 44 to 60 on 4 of 4 nights, and at ages 4 to 12 on 3 of 4 rough nights; by file it
has no one owner (the pole and its guard, serve.ts 1333 to 1355; the landing place, the table's; the hold's height, keys.ts).
UNKNOWN BY NAME (33.4): the table's drawn mesh; whether the guard of serve.ts fired at age 44; the cause of the points on the way
in; the same reading in his other actions; which meshes a seated eye sees there.
ADDED Dec 11 (section 34): ROW (h) WHOLE RESTS NOT MET BY NAME: of its 46 steps over 60, 19 are on the way in, 14 on the carry, 13 on
the way home. RECKONED from measured places: on nights 3 and 11 no way of the elbow between today's ends has every step of the way
in at 60 or under (floors 66.1 and 77.6); the carry's floor is 55.2 to 57.3 by a straight even way alone. NOT BUILT: PAPER 5 (the
carry at an even pace; no road, 10 of 14 would stand).

ADDED Dec 11 (section 35): THE ARM'S SKIN UNDER THE FELT'S TOP (found fault, unmended, B6220 (2)) READ AGAINST THE TABLE'S DRAWN
MESHES: points inside the rail, slab and felt at ages 44 to 60 on all five runs (rough to 99 at age 56, film to 235), deepest
22.8 mm rough and 25.7 film, and on the way in on nights 3, 7, 12 and film. The seat's eye meets his own right hand first on 84
to 92 per cent of them at ages 36 to 60. UNKNOWN: what the eye sees (nothing drawn in that read).

ADDED Dec 11 (section 36): ONE DRAW FROM THE SEAT (film night 7, age 56): 235 points inside; painted under the depth test, 4
pixels of the frame change; 208 of the points lie behind his own right hand, 21 behind the rail, 6 behind his sleeve. NOT DRAWN:
the way in, any other age or night, the rough tier. The fault rests unmended by name (B6220 (2)).

ADDED Dec 11 (section 37): THE WAY IN DRAWN FROM THE SEAT (film night 7 age 4: 66 points; rough night 12 age 12: 6). Painted
under the depth test, 0 pixels of either frame change. At the points' pixels the eye has, on film, his own hand 58, the rail
4, a stack of money 4; on rough, the rail 1, stacks 3, rolls 2. My forecast of "table first" on rough missed (money stands
before the table). NOT DRAWN: film age 8, nights 3 and 11, a moving eye.

ADDED Dec 11 (section 38): BY FILE, the elbow's place on the way in is the rig's (serve.ts, the pole and its one guard of the
joint's point); nothing in any file reads the forearm's line or the sleeve against the rail. TWO ROADS ON PAPER, NOT BUILT:
A, the rig's guard made to hold (serve.ts, not mine; touches the serve, the take-off and the keys); B, a turn of the elbow in
the keys' part (keys.ts; RECKONED 19 to 39 degrees at the fault's ticks for 60 mm; the wrist UNKNOWN). Row (h) stays NOT MET
on the way in by either. Whose the mend is: the lead's ruling.

ADDED Dec 11 (section 39): TWO PLAIN FILM STILLS OF THE WAY IN (night 7 age 8; the seat's eye, and an eye 200 mm toward Sal and
150 up). On the sleeve's pixels the rail is first on 0 in either still; the felt on 14 px from the seat, 0 from the other; his
own right hand stands before the elbow in both. Three forecast lines of the second still missed. BY GIT LOG: serve.ts is Sal's
scene's (serve and take-off; the builder's hand UNKNOWN); the stacks and rolls are drawn by src/scenes/table/draw.ts (the
table's). NOT DRAWN: any other eye, age or night.

ADDED Dec 11 (section 40): THE ROLL'S READ, TAKEN UP ON SCRATCH (B6245 (5)): with the way home's flat share begun two whole
steps later (W1-A, in the test's own function), no point of his hand is inside his own money after the let go on nights 11 and
12, rough and film (today 16, 8, 60, 44 point-ticks at ages 64 to 67); the hold's largest step falls (night 12: 60.3 to 55.7);
the elbow's largest step grows 9.1 to 15.3 mm on nights 3, 7, 11. NOT TOUCHED by it: the film's ages 48 to 51 on the carry; the
other men's piles at the touch. NOT BUILT: W1-A in keys.ts. UNKNOWN: row (i) under it.

ADDED Dec 11 (section 41): W1-A AS A SCRATCH TRIAL (B6262 (3), (4)): aa4aa584 on agent/sal2-way-home-trial, keys.ts alone, named,
offered and laid nowhere. By the rows' own tests on eight nights: (f)+(g) turns green on rough 11, 12, 26; (h) RED on every run in
both forms, NOT MET by name; the elbow's largest step after age 56 grows 9.1 to 27.8 mm on seven nights and falls 3.3 on one.
FOUND, UNMENDED, BY NAME: row (i) RED on nights 21, 26, 28 in both forms (the elbow's joint under the felt inside the table's edge
on the reach and the carry, up to 42.6 mm under); rows (h) and (i) read 41 ticks on night 11 and not the way home. LISTED, NOT
MENDED: other men's money at the touch (row (j), seven nights of eight); the film's points on the carry; night 7's way in.

ADDED Dec 11 (section 42): ROW (i)'S WIDTH ON TODAY'S JOIN (B6275 (4)), read-only: of seeds 1 to 30, 12 show keys_lost; row (i) is
RED on 3 of them (21, 26, 28: 24, 4, 4 ticks, 42.6, 12.5, 4.0 mm under), rough and film alike, all on ages 12 to 39. ROW (i) IS
GREEN ON NIGHTS 3 AND 7 ALONE AS WRITTEN; wherever row (i) is named above as green or as met, it is on nights 3 and 7 alone. FOUND,
UNMENDED, BY NAME: the joint of his right elbow under the felt inside the table's edge on nights 21, 26, 28; rows (h) and (i)
reading 41 ticks on nights 11, 14, 16, 27. The elbow's side on the reach is the rig's pole in serve.ts: not mine, not touched.

ADDED Dec 11 (section 43): B6290. (3) ROWS (h), (i) ON AGES 41 TO 84 OF NIGHTS 11, 14, 16, 27: row (i) 0 ticks, rough and film
(that UNKNOWN is closed); row (h) over 60 mm there on all four. (5) WAY (A), SCRATCH TRIAL 48f5bd8d (agent/sal2-elbow-over-felt-
trial; keys.ts alone): NOT MET IN SUBSTANCE, not named, offered or laid: row (i) stays RED on night 21 (20 ticks, 30.9 mm under,
at the touch); green on nights 26, 28 ONLY BY THE EDGE'S LINE (the joint 10.2, 14.3 mm lower than the felt's top 23, 31 mm outside
the edge at age 8; skin against the rail UNKNOWN); rows (d), (h) worse; closed NOT MET in substance by B6314 (2). ON TODAY'S JOIN
row (i)'s green holds ONLY BY THE EDGE'S LINE at age 44 on 9 of the 12 nights (21, 26, 13, 7, 11, 12, 14, 16, 27: the joint 1.4
to 9.7 mm lower than the felt's top, 1 to 6 mm outside the edge) and on night 13 at age 12 (26.5 mm lower, 9 mm outside); skin
against the rail UNKNOWN. (4)(B) THE POLE'S FLOOR: on paper by sum, in serve.ts, not mine, NOT BUILT. FOUND,
UNMENDED, BY NAME, as before: the joint of his right elbow under the felt inside the table's edge on nights 21, 26, 28 (today's
join). ROW (i) IS GREEN ON NIGHTS 3 AND 7 ALONE AS WRITTEN. Row (h) NOT MET by name.

ADDED Dec 11 (section 44, B6314): WAY (A), TRIAL 48f5bd8d, IS CLOSED NOT MET IN SUBSTANCE (the lead's ruling): row (i) red on night 21, green
on 26 and 28 only by the edge's line (10.2 and 14.3 mm lower than the felt's top, 23 and 31 mm outside the edge, skin against the rail UNKNOWN),
rows (d) and (h) worse. WAY (B), THE FLOOR UNDER THE JOINT IN THE RIG (trial 5c91bd85 on agent/sal2-elbow-floor-rig-trial, serve.ts alone, 19
lines in solveTwoBone, scratch, no word to the file's owner), is NOT MET IN SUBSTANCE by this builder's read, rough and film: row (i) RED on
nights 21 (4 ticks, 34.1 mm under), 26 (4, 12.5), 28 (4, 4.0), all at age 12, where the floor did not bite; THE HOLD MOVES 8.7 mm on night 21
(36.9 -> 44.0 mm from the keys at the touch); THE WRIST MOVES on nine nights (20.5 mm on night 21, 9.3 on night 7); on night 7 at age 20 the
trial LOWERS the joint by 48.3 mm and puts 2 points of the arm's skin under the felt's top. On night 21, ages 20 to 36, the joint is lifted from
4.8 to 42.6 mm under the felt to 20.0 to 28.7 mm over it. Row (i) green on the other nine nights as today; on night 13 ONLY BY THE EDGE'S LINE
(26.5 mm lower than the felt's top, 9 mm outside the edge, skin against the rail UNKNOWN). No test green today is red on the trial. WHY, by the
code: the drawn joint is the rig's joint turned again by keysHandOver (keys.ts); a floor after that last turn is ON PAPER ONLY and awaits the
lead's word. ONE STRIP from the seat on film at the touch (nights 21, 26, 28; today above, trial below) is pushed at 30206571, no sheet. By the
log the rig's lines 1336 to 1355 of serve.ts were last changed in 16476d16 (Dec 5); the owner's name is UNKNOWN from the log alone. Nothing is
named, offered or laid; no bar moved; no row skipped or pinned. UNKNOWN: which other actions the floor bites; the browser files and
tests/scene.sal.* / world.sal.* on the trial; seeds after 30; skin against the rail on every green by the edge's line.

ADDED Dec 11 (section 45, B6324 (4), B6335): THE FLOOR UNDER THE ELBOW'S JOINT AFTER THE LAST TURN, IN keysHandOver IN keys.ts ALONE (scratch
trial 3e8aa419 on agent/sal2-elbow-floor-keys-trial, 49 lines) is NOT MET BY THE LEAD'S BAR (green on 12 with 0 skin points), rough: ROW (i) IS
GREEN ON ALL TWELVE NIGHTS and on none only by the edge's line (no joint lower than the felt's top within 678 mm), but THE ARM'S SKIN IS UNDER THE
FELT'S TOP INSIDE THE EDGE ON EVERY NIGHT on ages 48 to 63 (840 to 1,028 point-ticks, lowest 34.4 to 37.7 mm under; the joint there stands 677
to 764 mm out, at or beyond where the floor crosses the felt's top); THE HOLD MOVES ON ALL TWELVE (16.6 mm on night 21, 51.8 mm from the keys at the touch against 36.9;
6.1 to 8.6 mm at age 44 on the others); ROW (h) IS WORSE ON EIGHT NIGHTS (largest step up by 23 to 89 mm). Night 7's (f)+(g) test turns green;
no test green today is red on the trial. No stills, no strip. Way (B), trial 5c91bd85, is CLOSED NOT MET (the lead's ruling). THE RAIL'S READ ON
NIGHT 13, today's join: at ages 12 to 15, where row (i) is green only by the edge's line, 4 skin points stand under the felt's top inside the
edge (lowest 31.7 mm under) and 5 in the rail's band under the rail's top; the rail taken as the plain ring of layout.ts, its drawn mesh UNKNOWN.
On paper only: the floor carried out to about 780 mm, more turns for the hold, the lift spread before the edge. UNKNOWN: film on the trial; the
browser files and tests/scene.sal.* / world.sal.* on it; seeds after 30; why the hold moves.

ADDED Dec 11 (section 46, B6352): TRIAL 3e8aa419 IS CLOSED NOT MET (the lead's ruling). THE TURNS READ, rough, nights 21 and 13: MORE TURNS OF
THE ARM AFTER THE FLOOR DO NOT BRING THE HOLD BACK (16.6, 16.5, 16.5 mm from today's on night 21 and 8.4, 8.3, 8.3 mm on night 13 after 3, 6, 12
turns; two forecasts fell), so by the lead's rule NO SECOND FORM IS BUILT. Today's own keys.ts with 12 turns stands within 0.2 mm of today's.
The hold on the floor stands HIGHER (up to +15.0 mm up on night 21) with the wrist's side bend at the guard's stop; the candidate BY FILES is the
lift after keysHandOver (liftBlendClearance, man.ts 2387), not measured, man.ts not touched. B6352 (5): ROW (c) IS RED ON MY OWN TREE ON SEED 3
(6a6963ec as it stands, rough: 3 ticks over 30 mm, the furthest 37.8 mm, 42.7 mm at the touch); TAKING THE TOUCH AND THE LET GO FROM THE ACTION'S
OWN MARKS IS NOT keys.ts ALONE: keys.ts and lines 191, 192, 194 of src/scenes/sal/built/handsteps.ts; on paper, forecast written, not built.
Row (i) is green on nights 3 and 7 alone on the branch of record. UNKNOWN: which line lifts the hold; film; seeds after 30.

ADDED Dec 11 (section 47, B6365): THE READ OF THE HOLD AT keysHandOver's END (a print laid in the working tree alone, nights 21 and 13, rough):
THE HOLD STANDS ON ITS AIM WHEN keysHandOver IS DONE (within 0.9 mm) AND IS DRAWN UP TO 44.4 mm FROM THERE (night 21, the touch: +40.5 mm up),
so THE MOVE IS MADE AFTER keysHandOver; that it is the lift at man.ts 2387 is by files, which line UNKNOWN. THE LIFT IS TODAY'S TOO (+26.7 and
+28.2 mm at the touch on nights 21 and 13); the floor adds up to 15.1 mm on night 21. Four of my forecasts' lines fell. FORMS (i) AND (ii) ON
PAPER, NEITHER BUILT: (i), the swivel cut where the wrist is at its stop, is forecast to leave row (i) RED on night 21 and row (h) over today's;
(ii), the hand levelled by the lift's own points, moves the hold down on purpose (so "within 0.5 mm of today's" cannot be laid on it), is the
only one that goes toward the 8 mm keys.ts asks, by a forecast 5 to 15 mm of 27, and not to 8 mm with skin over the felt. Next read named, not run.

ADDED Dec 11 (section 48, B6373): THE SHORT NIGHTS (11, 14, 16, 27; "take the keys" 28 ticks by the puppet's squeeze, STATED): TWO WAYS SIDE BY
SIDE ON PAPER, NOTHING BUILT. WAY 1 (mine: the touch and the let go from the action's marks, keys.ts and three lines of Sal's handsteps.ts) and
WAY 2 (the puppet's: the action kept at its 72 ticks) both turn row (a) green and take away the 16 ticks the keys go alone; ROW (c) STAYS RED IN
BOTH (44 to 56 mm and 36 to 44 mm at the touch), ROWS (d) AND (h) STAY RED IN BOTH; row (h) is forecast 380 to 520 mm in WAY 1 and 150 to 220 mm
in WAY 2 (today 375.9 to 466.1); THE HOLD'S STEP WHERE THE ACTION BEGINS (261.4 to 385.1 mm) IS FORECAST TO STAY IN BOTH, its cause UNKNOWN.

ADDED Dec 11 (section 49, B6380): THREE READS, NO SRC LINE CHANGED, NOTHING BUILT. (1) THE HOLD IS MOVED AFTER keysHandOver BY ONE LINE: man.ts 630
(the upper arm's turn in liftBlendClearance, between man.ts:628 and :631), called from man.ts:2387; one move an age, 20 of 20 age-rows, both
nights, both forms. (2) THE LOWEST OF THE LIFT'S POINTS IS THE LITTLE FINGER'S TIP: at the touch 29.8 mm under the felt's top + 2 mm, 112.3 mm
ahead of the hold, 68.3 mm aside, 39.8 mm under it (floor, night 21: 43.1 mm under, 53.0 mm under the hold). (3) NIGHT 14, THE 385.1 mm WHERE
THE ACTION BEGINS: 353.3 mm of it is ONE MOVE on tick 29,472 between man.ts:1993 and serve.ts:1253 by man.ts:1994 (measureRestShoulders puts the
collars back to rest, serve.ts 1251, 1252, and on that tick no plan follows); my candidate of section 48 (the pull's row left mid-reach) is
WITHDRAWN. Ten forecast lines fell whole or in part. The lines are in files not mine and wait for the lead's word.

ADDED Dec 11 (section 50, B6408, B6418): THE TWO FAULTS ON FIVE NIGHTS, NOTHING BUILT. THE COLLARS (man.ts 1994 with serve.ts 1251 to 1253) show
on 4 of 5 nights probed, the four where the keys come behind "pull in the pot" (350.0, 353.3, 252.7, 264.5 mm in one move on the first tick,
and 162.5 to 325.5 mm on every tick probed of the run-in), and not on night 21 (under 1 mm). THE LIFT (man.ts 630 by 2387) shows on 6 of 6 nights
probed at the touch (+26.7 to +40.4 mm). THE RECKONED 41.8 mm HOLDS ON NIGHTS 21 AND 13 AND NOT ON THE SHORT NIGHTS (51.5 to 53.8 mm there).
man.ts is three different blobs on the joined tip, the scratch tip and my branch of record; serve.ts is one. The smallest change for each is
written in 50.5, on paper only; none is forecast to turn a row green by itself.

ADDED Dec 11 (section 51, B6429): THE COLLARS KEPT OVER THE KEYS' MEASURE, BUILT ON SCRATCH d13ae142 (agent/sal2-collars-kept-keys-trial; man.ts
alone, +14 -1; not offered, not laid). The first tick's hold step falls from 261.4 to 385.1 mm to 6.8, 32.3, 9.0, 32.8 mm on nights 11, 14,
16, 27. AGAINST ITS BARS AS PUSHED: B1 NOT MET (nights 14 and 27 over 30 mm), B2 NOT MET BY ITS LETTER (the move is made and unmade, 0.0 mm
apart), B3 MET, B4 MET (no green row red, no red row green), B5 MET (the same passes before and after on the 4 files run: 3, 3, 2 and 30 tests; 0 printed lines differ but for the runs' times). Row (h) stays red on all four short nights (279.5 to 447.7 mm); the
lift at the touch is not mended (40.0 to 42.3 mm under the felt's top + 2 mm). OPEN TRIAL BY NAME: d13ae142; the lead rules.
ADDED Dec 11 (section 52, B6442 (4), (5)): what is left of the first tick's step on nights 14 and 27 is the shoulders' yaw of `faceAt`
stepping about 2.1 degrees on a tick of the face's grid (every fourth tick), FROM THE TICK and not from his action's change (the world alone:
0.00 degree); found, not mended. The bar for "kept and put back" is worded in 52.3 on paper for the lead's ruling; by file no reader stands
between the measure's move and the put-back's end but the measure's own two reads of the upper arms.
UNKNOWN BY NAME, added Dec 11 (sections 51, 52): what inside `lookAtTick` turns with the tick; the yaw's step on nights 11 and 16; whether row
(i)'s green on the trial holds only by the edge's line and by how many mm; the collars' turns after the put-back by print; nights 3, 7, 12,
26, 28, 29 on the trial; the film files and every browser file on the trial.

ADDED Dec 11 (section 53, B6474 (2) to (5)): B2 as reworded read on every tick of the keys' part on nights 14, 27, 11, 16 on d13ae142: 28 of
28 ticks, the hold after the put-back 0.000 mm from its place before the call, between the move and the put-back's end only serve.ts:1253,
1254, 1256 (the two reads of the upper arms, named) and man.ts:2005. The first tick's 32.3 and 32.8 mm by joints: the chest alone 26.6 and
26.6 mm (2.14, 2.29 degrees), the arm's four joints 0.3 to 8.1 mm each, as on nights 11 and 16 where the chest carries 3.4 and 2.7 mm. Its
input: the look's shoulders' yaw laid on the chest at man.ts:2355, read on the faces' step grid of 4 ticks; the keys' first tick is a grid
tick, so four ticks' turn (-2.13, -2.15 degrees; -0.60 and -0.53 a tick unstepped) falls on it. No look starts on the first tick on nights 14
and 27 (lookSince 29,432 and 29,660 on both ticks, 40 ticks before). Found, not mended; WAY A and WAY B on paper only. Trial open by name.
ADDED Dec 11 (section 54, B6495): the second trial ff8aaec5 (the chest's yaw at the tick on every tick) is WITHDRAWN by the lead's ruling:
it undoes B2864 in Sal's chest (the hold moves 7.3 to 7.9 mm on the ticks between whole steps on night 14); kept on scratch, offered to no
one, not laid; WAY A and WAY B (53.6) stay unbuilt. ROW B2 by the new words (c3abb9be) MET on all twelve nights by print on d13ae142,
rough: the keys' call on every tick of the part, 0.000 mm, between only serve.ts:1253, 1254, 1256, man.ts:2005. B2 as first pushed stays
NOT MET by its letter. B1 as pushed stays NOT MET on nights 14 and 27 (32.3, 32.8 mm), where the first tick is a whole step of his body by
design (26.6 mm by the chest alone); those steps are the fifth and the fourth of the nine whole steps about them by size (54.3). ON PAPER
ONLY, for the lead's ruling: readings P, Q, R beside B1 (54.4); none is a row or a bar. OPEN trial by name: d13ae142 alone (B1 NOT MET,
B2 as pushed NOT MET by its letter, B3 to B5 MET), not offered, not laid. UNKNOWN: reading P's mm; the film tier of every read here; the
room's (smooth face) mm at the hold over the keys' part; row (i)'s depth on d13ae142; skin against the rail; why the yaw rises at age 8.
Row (i) is green on nights 3 and 7 alone on the branch of record.
ADDED Dec 11 (section 55, B6532): CLOSED NOT MET BY NAME: ff8aaec5 (the chest's yaw at the tick on every tick; first tick 13.7 and 14.1 mm
but the hold moves 4.7 to 7.9 mm between whole steps in the stepped draw; scratch only, no second). READING P as worded read on twelve
nights on d13ae142, rough: 361.0, 342.7, 346.0, 352.9 mm on nights 14, 27, 11, 16, where it does NOT read the part's own (the action before
ends on that tick; the slice of the tick before is a slice past its end, drawn with no mix); 15.1 mm on night 7; 0.0 mm on the other seven.
THE DRAWING E (the keys' thing left out): the keys' way puts 0.0 mm on the first tick's step on all twelve nights (control at age 4: 75.9
and 79.1 mm). So the 7.7 and 6.4 mm I called the part's share are his body's, and B1's 32.3 and 32.8 mm on nights 14 and 27 are drawn the
same with no keys on the table. B1 as pushed stays NOT MET on nights 14 and 27 by its letter; which of P, Q, R (or E) reads B1 is the
lead's ruling; none is a row or a bar. B2: two sentences stand side by side (55.4); the first is the bar and NOT MET by its letter; which
is the bar is the lead's ruling. ON PAPER, NOT RUN: the room's read (55.5). UNKNOWN: the room's (smooth face) mm at the hold over the keys'
part; the film tier of every read here; what makes night 7's 15.1 mm; whether another action begun on that tick would draw the same step;
row (i)'s depth on d13ae142; skin against the rail. Row (i) is green on nights 3 and 7 alone on the branch of record.

ADDED Dec 11 (section 56, B6550): the room's draw read on twelve nights and is the stepped draw's own to the decimal; E 0.0 mm on twelve in both draws; B2b MET by print on film on twelve (321 s); misses: my STP slip, forecast line 3 falls on night 16 (4.8 and 4.3 mm on ticks between, in both draws, cause UNKNOWN), the film read 21 s over 5 minutes; B1 word for word and E's sentence in 56.4, the lead rules.
The lists after B6550 (STATED, the lead, where a ruling; MEASURED where a reading): reading P CLOSED as a reading; Q and R read nothing of the
keys' way. B2's first sentence stays on the list, NOT MET by its letter, CLOSED as a bar. B2b is the bar: MET by print on twelve nights on
rough and on film. B1 as pushed stays NOT MET by its letter on nights 14 and 27; E's sentence (56.4) is a proposal, not a row, not a bar.
OPEN trial by name: d13ae142 alone, not offered, not laid. No longer UNKNOWN: the room's mm at the hold over the keys' part on rough (56.3).
UNKNOWN: the film tier of the whole steps; night 7's 15.1 mm (by name, not chased); what moves the hold 4.8 and 4.3 mm on night 16's two
ticks between, and whether they stand on the branch of record or on today's join; row (i)'s depth on d13ae142 (row (i) is green on nights
3 and 7 alone on the branch of record); skin against the rail; why the yaw rises at age 8.

ADDED Dec 11 (section 57, B6568): B1 stands as written, NOT MET by its letter on nights 14 and 27, not reworded, not closed; sentence E a row of its own beside it, MET by print on rough and no more (STATED, the lead). The strip from the seat: rough drawn on nights 14 and 27, the page's mm the unit's to the decimal; FILM NOT DRAWN. No longer UNKNOWN: the film tier of the whole steps in the unit print (0 lines differ from rough on twelve nights). The chest's 26.6 mm: man.ts:2355, the look's yaw of the shoulders laid on the chest, paced in src/faces/live.ts (not my file). The giving hand on a top up: touch +34 and let go +52 by a fixed 52 at handsteps.ts line 291, so by file; the sum in 57.4. UNKNOWN: night 16's 4.8 and 4.3 mm until read; the head's mm between the strip's cells; whether the table's 60 mm a tick binds a carried thing.

ADDED Dec 11 (section 57.5, B6568 (3a), B6612): the strip's film row is drawn on nights 14 and 27 by ten draws a page; its mm and px are the rough's to the decimal. Film at 22 draws a page was killed at 900 s; the limit was not raised. The ticks between are not drawn on film. No src line, no build, nothing offered, nothing laid.

ADDED Dec 11 (section 58, B6622): the head bone's fall stands at 30.00 deg on ages 0 to 7 and 42.00 deg at age +8 (night 14; 29.86 to 29.99 and 41.66 on night 27); the largest change in one tick is 11.94 and 11.80 deg down at age +8, carried by the trunk's lean for the keys (keys.ts line 117, man.ts:2011, 2015) once the face's cap (src/faces/face.ts lines 240 to 262, not my file) has no pitch left to give. TAKEN BACK: 'at +4 his face is toward the seat' (by eye; the head's pitch does not change at +4). The pale net on the top of his head at age +8 goes with the lamp's two lights and is not in the head's colour map; by the kit's list the lamp (src/world/lights.ts) and the head's material are the quality team's. UNKNOWN: which of the lamp's two lights; which of the normal map, roughness map or metalness; what makes the +4 cell read otherwise than the cell at 0; which draw the page's one shader error belongs to. Nothing mended; no src line.

ADDED Dec 11 (section 59, B6637): by file, the chest's 2.13 deg in the first tick is four ticks of the look's turn gathered into one by the hold of face.shoulders.yaw between his body's whole steps (man.ts 2236 to 2242, laid at 2355); the live yaw moves about 0.6 deg a tick there (live.ts 659 to 664, lookFromNow at 526). Two more rough draws at tick 29,480: the points over 200 on his head go with the spot alone (41 and 40 as it stands, 0 and 0 with the spot alone out, 41 and 42 with the head's normal map off); B6622's one shader error was of my own flat draw's MeshBasicMaterial. By unit read the keys' lean is 8.80, 22.40, 25.00 deg at ages +4, +8, +12 (its need at its most, 25.00, on every step; the pace is the arm weight's), and the head's fall is 30.00, 42.00, 42.90, 41.00, 39.10, 37.40 deg at +4 to +24 (night 14). Ways on paper, none built: a cap (the hold then short of the keys by an amount UNKNOWN), a share at the neck and head (the hold's 74.5 and 57.5 mm steps the same, RECKONED by the chain), a pace (passes 30.0 whatever the pace). Bound proposed: 2.0 deg a whole step, from the part's own other steps. No src line, nothing offered, nothing laid, nothing mended.

ADDED Dec 11 (section 60, B6647, B6656, B6659): two scratch trials from d13ae142, not offered, not joined. First (072b96df, the lean paced and the share): the head's fall at most 30.00 deg; its largest step -6.41 deg on night 14 (+52), 0.03 on night 27; the lean's own step 2.32 / 2.50 deg at +28 (bar a NOT MET); the hold 39.0 / 41.2 mm from the plan's place at the touch (41.1 / 42.8 on d13ae142). Second (a2d474ec, the share alone, B6659): the hold the same as d13ae142 to 0.1 mm on every whole step; the head's fall at most 30.00 deg on night 14 and 30.17 on night 27 (NOT MET by 0.17 deg, why UNKNOWN); its step NOT MET on night 14 at +52 to +64 (-8.24, -4.70, -3.27, -4.10 deg; the lean coming off and his look's own lift), MET on night 27 (0.16); the lift 12.90 / 12.64 of 20 deg. The lean was not slowed: the first print says slowing does not hold those steps. In the +8 cell the pale patches on his head show on d13ae142 and on the second trial and not on the first (BY EYE, with a crude count). tests/scene.sal.* and tests/world.sal.* NOT RUN on either trial. Nothing mended, no film page, no third build.

ADDED Dec 11 (section 61, B6673): no build, no run. A miss first: section 60's "steps" of the head's fall were the print's field (the pitch part of the head's turn a step); by the change of the fall itself night 14 reads -8.59, -4.97, -3.48, -4.38 deg at +52 to +64 (not -8.24, -4.70, -3.27, -4.10); no row turns. Night 27's 30.17: the share (man.ts 2346 to 2356 of a2d474ec) adds the body's down pitch and the face's pitch as a plain sum, and applyBody lays the pitch in the man's own axes; with the head's forward turned about 10.6 deg to a side (RECKONED, not printed) a lift takes off less than itself; the same turn gives the faces' own 29.86 at age 0. Least change forecast, not built: the pitch solved instead of summed, about five lines for three in man.ts; night 27 would read 30.00, the lift's most 12.77 deg. The fall split in three: with the look's pitch left out, the trunk's part and the share together change by more than 2.0 deg on five whole steps on each night on trial 2 (+4: +7.99; +52 to +64: -7.61, -2.85, -2.16, -5.02 on night 14) and on seven on the standing build. The pale patches show in the +8 cell of the standing row and of trial 2 on both nights and in no other cell (BY EYE). The 104 files on a2d474ec would take about 5,800 s and root allows the start (NOT RUN).

ADDED Dec 11 (section 62, B6681, B6695, B6723, B6726, B6748): the third trial ff957454 (agent/sal2-lean-solved-trial; man.ts alone, 8 lines for 3; the share's pitch solved where it was summed), scratch, not offered, not joined, not laid. By unit read every forecast line held on nights 14 and 27 (night 27's fall 30.00 on every whole step +8 to +32; the hold, the head bone, the chest and the trunk as on the second trial). Found, not forecast, not mended: on nights 21, 28, 29 the head's fall changes by +11.36 to +11.41 deg in one whole step on the way in and on night 16 by -8.37 to -2.29 on the way back, where the bound is 2.0; whether the standing build reads the same is said in section 63 when it is read. The 105 files on the trial: 96 exit 0, 8 red by a row with the same 34 red rows as c2ad106d's print of last night and none other, 1 stopped from outside (signal's sender UNKNOWN) and 10 of 10 on its second run. Row (i) is green on nights 3 and 7 alone. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

ADDED Dec 11 (section 63, B6695 (5)): the standing build d13ae142 read by unit on nights 16, 21, 28, 29. Every step of B6695 (3)'s found list reads the same on it to 0.01 deg, so those steps stood before the third trial. Steps over 2.0 deg: 9, 6, 5, 6 standing against 6, 4, 3, 4 on the trial; the fall's most 42.64, 35.00, 35.00, 35.00 against 30.00. Nothing mended; the third trial stays a trial, not offered, not joined, not laid.

ADDED Dec 11 (section 64, B6758): nights 12, 7, 3 read by unit on the third trial ff957454 and on the standing build d13ae142: every forecast line held but one (the most lift on night 12 is 20.00 deg, the look's own, on both builds). The trial keeps 31 whole steps over 2.0 deg on the twelve nights: 20 where the lean moves the trunk under the neck, 11 where the face's pitch moves alone, none made by the share. A proposal on paper (the fall's change held to 2.0 a step on the face's pitch, man.ts alone) is RECKONED to leave 12 and to cost 0.0 mm at the hold and 9.00 deg of the look at the touch on five nights; nothing built. 14326588 and f2b398c5 are ancestors of 0743e0b4 and not of main's top edb18c7e nor of e3fcb0cf. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

ADDED Dec 11 (section 65, B6765): the fourth trial A (55460d3f, the fall's change held to 2.0 deg a whole step on the face's pitch; man.ts and keys.ts alone) keeps 12 whole steps over 2.0 deg on the twelve nights where the third trial keeps 31, the same 12 as forecast; C on top of it (33cc73f1, the hold carried past the part's end) keeps 10 by the reader, which ends at +88 with 2.09 and 1.75 deg still owed on nights 14 and 16. The hold, the lean and the trunk read the same as the third trial on all 276 whole steps; the head bone's step differs by 0.60 mm at most. The fall at the touch reads 21.00 for 30.00 on five nights. Two strips on rough are pushed; how they read is the lead's to say. tests/scene.sal.* and tests/world.sal.* NOT RUN on either. Both on scratch, not offered, named for no join. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

ADDED Dec 12 (section 66, B6792, B6795, B6818): the 105 scene and world files read on A (55460d3f) and on C (33cc73f1) as on the third trial, row for row: 97 files exit 0 and the same eight red, 473 rows passed, 34 failed, 12 expected fail on each; no file of the 105 bars the head's fall. By an all-digit unit read the steps over 2.0 deg on the float are 54 on A and 56 on C against the third trial's 31: the hold lays the fall at 2.0, not under it, and 42 and 46 of the held steps land over by 0.000012 deg at most; over 2.0001 the counts are 12 and 10. The carry on C is paid at +92 on nights 14 and 16. Past +88 the look's own turn goes on in steps of up to 5.52 deg (the faces' side, found, not mended). A and C on scratch, not offered, named for no join. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

ADDED Dec 12 (section 67, B6897): the hold a hair under 2.0 deg (0.0015), a scratch trial on C, 443fbe65, man.ts alone, tsc exit 0, the 105 files NOT RUN on it. By the all-digit read on the twelve nights the steps over 2.0 deg on the float, ages +4 to +88, are 10 (third 31, A 54, C 56): five at +16 where the lift's most runs out and five at +88 of the look's own turn; of 61 held steps none is over 2.0 (least 1.998475, most 1.998512). The carry is paid at +92 on nights 14 and 16. Past +88 the same 12 steps of the look's own as on C. Scratch, not offered, named for no join. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

ADDED Dec 12 (section 68, B6903): the 105 scene and world files read on the hair trial 443fbe65 as on A, on C and on the third trial: 97 exit 0, the same 8 red files, 473 passed, 34 failed, 12 expected fail, 0 files whose row names differ, 5,933 s, root's low 1,677 MB. No file of the 105 bars the head's fall. Scratch, not offered, named for no join. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

ADDED Dec 12 (sections 68.5 and 69, B6943): by file the three browser reds' count lines read on A and on C as on the hair trial (2 failed (2), 1 failed (1), 1 failed (1)); the paper's summaries of A and C did not carry the slip. One strip of the hair trial 443fbe65 beside the third trial, night 14, rough, nine whole steps (+48 to +68, +84 to +92), from the seat and a closer cut of the same stills: two pages, 473 and 470 s, root's low 1,688 MB; the stills part by 22,062 to 27,386 px at +52 to +68, 16,732 at +84, 11,385 at +88, and by 0 px at +48 and +92. A picture for the lead to see, called nothing more. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

ADDED Dec 12 (section 70, B6953): the third trial's all digits on its ten other nights: 21 steps over 2.0 deg to +88 (31 on twelve nights; the hair trial 10). By file, no start: a short paper for the lead's word. The hair trial lays nearly the same way of the head (189.6 deg against 199.2) in more, smaller steps (82 over 1.0 deg against 46; 0 over 8.0 against 6) and holds the fall off 30.00 until twenty ticks after the touch on five nights. Of its 10 steps over 2.0, five at +16 stand where the lift's most meets the lean (found, not mended, B6765 B) and five at +88 are the look's own (the faces'). At +92 on night 14 the third's +2.69 is the look's own; the hair trial's +0.58 is the carry's last paying. An offer would carry B1 NOT MET on nights 14 and 27 (32.3 and 32.8 mm), six scratch commits, the table owner's keysend.ts under every count, 8 red files, and no row of record on the head's fall. The 105 files on d13ae142 and a2d474ec: RECKONED 11,760 to 12,200 s for the two, root's low 1,672 MB; NOT RUN. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

ADDED Dec 12 (section 71, B6960): one strip of the way in, night 21, rough, nine whole steps +12 to +44, the third trial above the hair trial, from the seat and a closer cut of the same stills: two pages, 270 and 271 s, root's low 1,684 MB; the stills part by 24,138 px at +12, 30,039 to 31,193 px at +16 to +32, 28,330 at +36, 22,794 at +40, 12,874 at +44. The strip does not show the film tier, the nights beyond 21 or the ages between whole steps. The 105 files on d13ae142 and a2d474ec are not granted (B6960 (1)) and stay on paper. A picture for the lead to see, called nothing more. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

ADDED Dec 12 (section 72, B6971): one sheet by lot for the blind readers, by python from the stills of nights 21 and 14, no start and no page: four rows, the third trial's and the hair trial's strip side by side with the sides by lot, one row with the same strip twice, one earlier row again with its sides changed; no name, hash or number in the picture; the key in no commit, to the lead alone. The 105 files and the film tier stay not granted. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

ADDED Dec 12 (section 73, B6975): by python over the 36 stills, no start: px whose grey difference between the third trial and the hair trial is over 8 of 255, in each of the sheet's 18 cells (x 500..820, y 200..520): night 21, 12,085 to 29,295 px (11.8% to 28.6% of the cell); night 14, 0 at +48 and +92, 11,384 to 27,344 px between; the cell holds 0.903 to 1.000 of the whole still's count. A count to lie beside the readers' words; it calls nothing MET. The sheet and its key are the lead's; nothing went from me to the clerk or a reader. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

ADDED Dec 12 (section 74, B6983): one strip a night of the whole still's difference box, the px over 8 marked, the third and the hair trial beside it, by python over the 36 stills, no start. The px outside the sheet's cell, BY EYE of the strips alone: on the right the cigar's smoke (two thin lines, one for each build) and at +16 to +28 on night 21 the cigar's end; below, on night 21, the underside of the chin, the throat between the collar's points and from +28 a shade on the collar, the lapel and down to the glass. None lies above the cell or left of it. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

ADDED Dec 12 (section 75, B6993): by the lead's ruling 443fbe65 is closed for the collar, NOT MET, not offered, on scratch untouched; ff957454 stays the trial in hand on scratch, not offered. By file: no line of 443fbe65 touches the collar; the wings go under the vest by the collar's own rule (man.ts 2757 to 2781, B1815's collarYield) when the hold lays the face's pitch at +5.76 to +9.79 on the way home; the same form stands by eye at ages -4 and 0 of night 14 on a build with no hold, and by reckoning on the third's own way home on ten nights (not drawn). The bared neck on the way in comes with the face's pitch at -14 to -20 under the same hold; the mesh NOT READ. Within the 2.0 deg rule the third's steps cannot be evened inside my two files without the head lagging the trunk. One start named, not made: the collar's weight by unit read on twelve nights. B1 stays on the NOT MET list in those words. The lead calls nothing MET.

ADDED Dec 12 (section 76, B7004): the collar's weight read off the body's mesh, 24 runs, 439 s, root's low 1,660. Third 129 whole steps over 0.5 on ten nights, hair 134 (the 5 more: night 14 +56 to +68, night 16 +64). Section 75's reckoned weights on the hair trial's night 14 were too high at +52 to +60 (read 0.22, 0.54, 0.61). On nights 26, 13 and 7 the weight is 1.000 before the keys' part begins. Whose the lean's steps, the look's start, the lift's most and the collar's rule are, by file: 76.4; the kit names teams by folder and no agent. Nothing offered, laid, joined or mended.

ADDED Dec 12 (section 77, B7015): the tree at rest ff16c96a yields the collar at weight 1.000 at age -1 and on 25 of 25 whole steps +4 to +100 on nights 26, 13 and 7 (night 7 at +92 to +100: 0.75, 0.93, 0.95); it does not lean at the keys. The yield there does not come with a trial. One strip of the third on night 26 above the tree at rest, six ages, with each cell's weight read on the page; no word on how it reads. By the lead's B7015 (4) the collar's rule and its shape are mine to try on scratch on the lead's word; nothing tried.

ADDED Dec 12 (section 78, B7027): of the 23 files that differ between the tree at rest and the third, man.ts, wrist.ts, the faces' five files, keys.ts with handsteps.ts and the men's reach.ts can move the man or his things before or at +4; by a python read of the stills the 5,629 px at -1 are the table's money (3,650), the cigar (1,279) and the smoke (700), none on the hands, collar, tie or vest; the 11,190 at +4 add his right arm (5,371). One start named, not granted: a page of 0743e0b4, under which the third is the keys' part alone. The collar's first trial on paper. /tmp/k holds 2,960 MB of my scratch on root; nothing deleted.

ADDED Dec 12 (section 79, B7040): the collar's weight held at 0, 0.25, 0.5, 0.75, 1 at the row of record's poses of 29.5 deg and over (one unit read, 32 s): of the weights under 1 only 0.75 holds jaw to collar and jaw to tie at 0 mm or more (least 0.28 mm, film); on rough both wing tips stand under the vest from 0.5 up (49.37 and 23.17 mm at 1), on film neither at 0.75 or 1; by what was said first the outcome is TO THE SHAPE, with the tiers' split and the count's weakness said beside it; nothing built. The four largest folders of /tmp/k: 1,637.2 MB not in the clone's objects, of it 0.8 MB of scripts and notes that cannot be had again.

ADDED Dec 12 (section 80, B7054): root made (90 scripts and notes pushed, then 380 trial bakes and raw arrays of /tmp/k/slab and gap removed: root 1,669 to 2,180 MB). The shape's first scratch trial (vest points beside each wing carried with the wing's plate, rough alone; one bake under /tmp, one read): the edges' own measure reads 3.976x on the rough copy (17 edges over 1.5x), the -x tip stays 49.37 mm under the vest, the +x tip 7.18 mm; the jaw's clearances the same; the rows of record not run and standing. The trial as baked does not do what was meant. Nothing committed of the two files, nothing named.

ADDED Dec 12 (section 81, B7062): two reads by file. (i) Today's script does not bake the same rough points the committed file carries: 22 light points on +x at y 1,009.0 mm move in the file alone (not the rule's turn; the file was last written by the cap's making, Dec 9); all 3,826 others are the same to 0.001 mm; so the trial's rough copy differed by 22 left still as well as 150 carried, and whether its 17 edges over 1.5x are the carry's or the rebake's is NOT READ. (ii) The corner I named the tip at -x (point 1,599, 96.87 mm) is a corner of one stray triangle, 92.38 mm from the film's wing; the wing's own point at -x (7,255) moves 67.18 mm as +x; every number of mine for the tip at -x under the vest was the stray corner's. The trial's two copies removed by name; root 2,180 MB.

ADDED Dec 12 (section 82, B7071): (c) the 22 points are cap points the yield's bake of Dec 7 turned with the left wing at 1,045 mm; the cap's making took their rest 36 mm down and left the move (their moves are the rule's turn from 36 mm higher to 0.00 mm). (b) The wing's own point at -x on rough (7,255) goes under the vest 5.50, 13.37, 23.35 mm at weights 0.5, 0.75, 1, as +x (6.73, 14.62, 23.17). (a) All 17 edges over 1.5x on the trial's copy are the carry's (11 between two carried points, 6 between a carried and a still one); none touches the 22; the script of record alone would read 0 over, 1.070x. The copies removed by name; root 2,180 MB.

ADDED Dec 12 (section 83, B7081): (1) the 22 points are not drawn on rough (corners of no triangle) and not there on film; 4,194 of rough sal_body's 7,601 points are in no triangle, so my counts of wing corners under the vest on rough count drawn and undrawn alike. (2) not started. (3) The 17 edges come of each point's own weight in the run-out: 6 slivers of 3.00 mm with weights 0.08 to 0.13 apart, 11 faces of 41 to 62 mm spanning the whole run-out. RECKONED BY PYTHON, no bake: turning each joined piece whole at its farthest point's weight leaves 0 over (1.070x) but moves 20 edges where the trial moved 99. (4) No weight proposed: on rough the jaw asks 0.75 or more and the wing's point 0.25 or less.

ADDED Dec 12 (section 84, B7095): python alone cannot make the reader's count of wing corners under the vest (no eye in the file's own space gives its five counts; nearest misses 9 in sum); drawn wing corners 364 of 1,685; with change C python reads the wing's point under the vest (RECKONED eye), so no bake was made; a change of shape (the vest's neck opening set back about 25 mm on a scratch copy of rough) is on paper only. Lists as they stand: unchanged.

ADDED Dec 12 (section 85, B7105): the reader's own count of rough's wing corners under the vest over drawn points alone: 12, 15, 87, 79, 47 of 364 at weights 0, 0.25, 0.5, 0.75, 1 (one unit read, 32 s). A scratch copy of rough with the vest's neck faces set back 28 mm (python, /tmp/b7105, kept, in no commit): the wing's point reads clear at 0.5 and 0.75 and under at 1 by the nearest eye (RECKONED); 0 edges over 1.5 times; drawn corners under at weight 1 go up, 81 against 47. How it reads drawn: UNKNOWN. Lists as they stand: unchanged.

ADDED Dec 12 (section 86, B7110): the two rows of record on the collar run on the scratch copy of rough (28 mm): both green, 4 of 4, 42 s; neither looks at the vest's neck against the wing. In play the collar's weight is 0 at rest and 1 through the look at his cards (man.ts 2747 to 2770). The rise of drawn corners under at weight 1 on the copy (81 against 47) is 34 corners near the wings' points, under by 4.56 mm at most, before each a half-moved, tilted face of the run-out (python, nearest eye, RECKONED). How it reads drawn: UNKNOWN. Lists as they stand: unchanged.

ADDED Dec 12 (section 87, B7120): for the six half-moved faces no floor of 28 mm or under brings the 34 corners out; 22 points held to at least 34 mm do (python, nearest eye, RECKONED): drawn corners under at weight 1: 19 of 364 on the new scratch copy (/tmp/b7120/men, in no commit); the wing's own points stay under at weight 1 (2.39 and 2.20 mm); one rest edge 9.278x against the committed rest. ONE still drawn of that copy from the seat at the page's own weight 1 (tick 350, a sip): a hand stands before both wing points, so the drawn look of the wing's point against the vest stays UNKNOWN. Lists as they stand: unchanged.

ADDED Dec 12 (section 88, B7126): a second still of the new copy was sought at the page's own weight 1 with no skin colour at the two wing px: none found within the cap of 150 s (weight 1 at ticks 355 to 370 alone of 31 tried to tick 505; skin colour at both px at each), nothing kept, not started again; the drawn look of the wing's point against the vest stays UNKNOWN. The two rows of record on the new copy: 4 of 4 green (rough edges 1.070x; jaw to collar 10.62 and 8.62 mm). The rest edge at 9.278x is 4998-5001 (3.00 to 27.83 mm), beside the place of point 5001 set back 34 mm; that one place held to 10 mm reads 1.34x with the count at 19 (python, RECKONED), no make. Lists as they stand: unchanged.

ADDED Dec 12 (section 89, B7135): ONE make of a scratch copy with the place of point 5001 held to 10 mm and the other 19 of the 22 at 34 mm (/tmp/b7135/men, sha256 5e65a668..., in no commit): drawn corners under at weights 0 to 1: 11, 12, 16, 14, 19 of 364 (python, nearest eye, RECKONED); rest edges over 1.5 times against the committed rest 0 (most 1.335x); the two rows of record on it 4 of 4 green (rough edges 1.070x; jaw to collar 10.62 and 8.62 mm). Whether the wing's corners under the vest show from the seat: UNKNOWN. Lists as they stand: unchanged.

ADDED Dec 12 (section 90, B7146): ONE unit read from the seat's eye (0, 1.20, 0.90) over the 27 poses of record on rough: drawn wing corners under the vest with no head or hand triangle before them at weights 0.5, 0.75, 1, first pose: committed 83, 73, 40 (of 87, 79, 47 under); the 10 mm scratch copy 13, 8, 12 (of 17, 14, 19); some on every pose on both. The wing's own points have nothing before them and are both under at weight 1 on 21 of the 27 poses on both. How it reads drawn: UNKNOWN. Lists as they stand: unchanged.

ADDED Dec 12 (section 91, B7158): a pair of rough stills from the seat at the first pose of record (pitch 30.0 deg, the page's own weight 1.0000), the committed file and the 10 mm scratch copy: 4,868 px differ (2,175 by more than 8), all in a box of 109 by 100 px at the collar; pale px in the cut 831 against 1,700. The page held the pose by the row's own play given to the page's copy of man.ts in the browser alone (said first, not ruled). tests/scene.sal.collar.test.ts and tests/scene.sal.collar-cap.test.ts pin the rough body's sum. My holding: drop the copy, no bake. Lists as they stand: unchanged by me.

ADDED Dec 12 (section 92, B7167): the 10 mm copy is dropped by the lead's ruling, nothing baked. One film unit read from the seat's eye: wings' corners under the vest with neither head nor hand before 620 / 347 / 76 of 4,381 at the first pose at weights 0.5 / 0.75 / 1 (rough 83 / 73 / 40 of 364); the wing's own points under at 0.5 on 27 of 27 poses, at 1 on none. One film still at the first pose of record (249 s; pitch 30.0 deg, the page's weight 1.0000); pale px in the cut 875 against rough's 831. What is open on Sal's scene, worst first at the seat, with my pick (the third trial ff957454) and what stands between it and an offer. Lists as they stand: unchanged by me.

ADDED Dec 12 (section 93, B7180): one rough page of night 26 with the page's own collar weight read at every tick (45 s): 7 ticks at 0.4 to 0.8; three stills kept (ticks 340, 1010, 1090); with no hand before, the wing's own point is drawn as the vest on three of four readings and on the fourth its px lies on a thin mark that stands on the vest (READ BY EYE). The third trial ff957454 stands on 0743e0b4 already, seven commits over it; its three commits lie wholly in the keys' part and cannot be carried without it. The readers' sheet decides nothing for it since the hair trial is closed. Lists as they stand: unchanged by me but for the thin marks, found, not mended.

ADDED Dec 12 (section 94, B7190): one film page at ticks 1010 and 1090 of night 26 (193 s): the weight as rough's (0.7724, 0.7399); the film wing points 5522 and 7719 within 1 px of rough's; as the vest 1 of 4, pale 0 of 4, under the vest by the way to the eye 1 of 4; no tan mark on the vest on film (READ BY EYE). SET RIGHT: section 93's line that point 7255's px lies on a thin mark is wrong; the marks on rough stand about 12 to 16 px out from the wing's own points.

ADDED Dec 12 (section 95, B7210): by file the marks on rough's vest are 21 tan pieces a side (50 and 53 triangles) by the wing's own points that the script's tie-colour gate (lines 428 to 441) sent with the knot; the vote never saw them and would have given them to the wing 92 to 0 and 96 to 0. On a throwaway copy under /dev/shm with their 188 points given the wing's turn (one rough page, 34 s) the mark px on the vest go from 27 and 36 to 0 and 0 at ticks 1010 and 1090; 206 and 219 px differ, all inside the cut. sal_waistcoat is 3,256 triangles (section 92's 1,974 is wrong). The pale spikes at the collar's upper edge at tick 1090 on film: what they are NOT READ; new on the found list.

ADDED Dec 12 (section 96, B7223): the gate's mend on scratch: ONE commit e28135b1 on agent/sal2-collar-gate-trial over 0743e0b4 (the gate's function in scripts/add-sal-collar-yield.mts; the rough body baked by the script: 60 pieces, 256 points, turn with their wing; 22 undrawn cap points go still; film byte-same). tsc 0; nine unit files that name the collar green; tests/scene.sal.collar.test.ts red in its sha row as forecast (rough.cloth.json not made again); tests/scene.sal.collar-cap.test.ts NOT RUN. Stopped at (4); (5) and (6) not reached. Not offered, nothing named; found, not mended, stands as it stood on the record's file.

ADDED Dec 12 (section 97, B7237 (a)): one page start on the mended rough body of scratch commit e28135b1 (280 s of 420): mark px on the vest 0 and 0 at ticks 1010 and 1090 (standing 27 and 36); 251 and 272 px differ from standing, all inside the cut. By the print of where each piece draws: the short mark higher on each wing of the copy was the 18 (0 px on the mended file); the thin line by the tie is for about half its px the 42 themselves, turned with the wing. Found, new: above the knot the 18 now draw first in 32 and 30 px. Film at tick 1090 by the flat still: of 1,860 pale px in the cut sal_shirt 1,408, head 337 (the chin's highlight), so the pale patches at the chin's edge are the shirt's; found, not mended. On e28135b1 two rows are red by name (the sha rows of tests/scene.sal.collar.test.ts and tests/scene.sal.collar-cap.test.ts), not waived. One sheet by lot made, key in no commit. (b) on paper only: one key of each made file would change; the cap's 36 mm cannot go deeper, shallower is not shut out by file. Nothing offered, named or laid; the mend stays scratch.

ADDED Dec 12 (section 98, B7250 (1)): from stills held, no start: the 18 are 18 small tan pieces between the wings from the knot up the collar's inner edge; under the mended travel they draw first above the knot in 32 and 30 px, of which 17 and 27 differ from the standing still (mean 35.4 and 48.0 of 255); the standing file draws other tan triangles there, not the 18. So px seen from the seat that the standing file does not draw with the 18: B7250 (3), no start on (b), the lead rules. (5) by file: the laugh overlay's block in man.ts is Sal's scene's; laughover.ts and laughs.ts stand in src/scenes/men, the men's.

ADDED Dec 12 (section 99, B7260): the laugh laid over a cut laugh is eased in man.ts alone on scratch (a6f3a7a2, agent/sal2-laugh-ease-trial, not offered); tsc exit 0; the one start found no cut laugh of Sal's in night.later seed 9 as I start it (0 in 92,640 ticks, autoplay off and on), so the mend is NOT MEASURED against the drop and the 11 files of record were NOT RUN.

ADDED Dec 12 (section 100, B7277/B7280/B7283): on the faces' owner's tick 92380 (night.later seed 9, the list read) the pitch step at the cut is -15.11 deg as it stood and -4.97 deg with the trial a6f3a7a2 (scratch, not offered); the 11 files of record each exit 0 on the trial. Found, not mended: the laugh's clip turns the chest about 12 deg in one step every 16 ticks and the head rides it; the ease also reaches the idle that cuts a laugh. 13 of the faces' owner's 14 red rows NOT READ.

ADDED with section 101 (B7293): found, not mended, by file: the laugh clips are drawn with beats of no step on the way (sal.action.laugh.3: 11.9 deg of the trunk in one drawn step every 16 ticks; its first step 14.2 deg), rough and film the same; the +30.00 after a cut laugh is the faces' cap (src/faces/live.ts:358) reached when the laugh's cap lets go. My reading of the faces' owner's third bar by the number alone is withdrawn to UNKNOWN (section 101).

ADDED on B7297 (6:15 PM MT, Dec 12, 2026; nothing started). (a) B7297 (4): the start of 5:57 PM kept NUMBERS ALONE. MEASURED:
find /dev/shm/b7260 /dev/shm/b7293 for png, jpg, jpeg, webp, ppm, bmp gives 0 files; R3 holds 22 files (logs, read.txt,
pitch.txt, w.txt, measure.json, wlow, wmlow, done, red.txt); the scratch read ran as a unit file (--project unit) and
the words toDataURL, readPixels, screenshot and WebGLRenderer stand nowhere in it or in its runner. No strip can be
cut; none made. (b) SET RIGHT: section 101 writes src/faces/head.ts:189; on 0743e0b4 the line is 232 (189 is the line
on my tree at rest, ff16c96a). (c) The swing of the clip is not called a fault by the lead (B7297 (3)); on my list it
stays "found, not mended", no more.

ADDED with section 103 (B7312): the strip of both ways is drawn and pushed (two cuts); by my eye the body's laugh drops to little at the cut with a6f3a7a2 while the mouth laughs, and is back about 0.5 s after it; the clip's rocks (20.8 px of the head's bone in one drawn step) stand in both rows. The row's words stand on paper only. a6f3a7a2 stays scratch, named to no one.

ADDED with section 104 (B7326): two scratch rows, both titled pin, read in ONE start of 56 s: red on 0743e0b4's man.ts (size 1.0000 on the cut; 15.11 deg), green on a6f3a7a2 (0.0222; 4.97 deg). Their limits come from the trial's own reading and from the faces' owner's 5.00; from no approved picture and no reader. Found, not mended: the body's laugh dropping at the cut with a6f3a7a2 is my own line's (man.ts 2621 to 2625); on the idle cuts at 18924 and 19784 it does not come back whole (0.1001, 0.5055 at most).

ADDED with section 105 (B7338): a6f3a7a2 is CLOSED AS NOT OFFERED by the lead (the moving laugh does not come back whole after two of the three cuts); it stays on its branch. By file the 15.11 deg is the laugh's share going 0.3416 to 1.0000 in one step (the cut came 4 steps into the laugh's 9-step going-in). Way A (my view, on paper, not built): the size after a cut follows the going-in an uncut laugh would have had.

ADDED with section 106 (B7343): way A is made on scratch (ed2cf91d, agent/sal2-laugh-ease-a-trial, one file, not offered) and read once, 28 s: at 92380 the size goes 0.5000 to 1.0000 in six steps, the pitch step on the cut is -7.22 deg, head 8.14, chest 2.49; the idle cuts at 18924 and 19784 are laid as they stood. tsc and the 11 files NOT RUN on it.

ADDED with section 107 (B7344): on way A's top 164a8e49 (the comment set right over ed2cf91d; scratch, not offered) tsc exits 0 and the 11 files exit 0 with 102 tests passed, 432 s. Found, not mended: the laugh clip's uncut step on tick 18920 turns the head 13.11 deg in one drawn step (sal.action.laugh.3 by its keys).

ADDED with section 108 (B7361): the two rough pages of 92380, as it stood and way A (164a8e49, scratch, not offered), ONE start, 198 s, exits 0 0. Head BONE turn on the cut 12.91 deg as it stood, 4.76 deg way A (the bone, not body.mount). The pages differ on 92380 to 92396 and by 0 px from 92400. One strip, 92388 to 92428, for the lead alone; how the cut reads at the seat in motion stays UNKNOWN. Nothing called MET.

ADDED with section 109 (B7370): a second strip, ticks 92376, 92380, 92384, by python from the kept stills of the same start (3 s; no page). On 92376 the rows are the same picture; on 92380 and 92384 they differ (69,420 and 67,247 px; head bone 9.48 and 6.48 deg between the rows). For the lead alone. Nothing called MET.

ADDED with section 110 (B7375): the motion over the cut on 92380 on rough, ONE start, 200 s, exits 0 0: two pages of 13 stills; one clip of the ten steps each held four counts, at 60 and at 15 a second, and a sheet of the ten steps, for the lead alone. Found: on the counts between the body's steps the head turns a little (0.40, 0.15, 0.14 deg, the same on both sides) and smoke drifts; the clip leaves those counts out. How the cut reads at the seat stays UNKNOWN. Nothing called MET.

ADDED with section 111 (B7380): by the kept print the head bone's greatest turn over four counts is 12.91 deg as it stood (92380, the cut) and 10.57 deg way A (92392, the clip's beat); in one count the print holds 92381 to 92384 alone (0.41 and 3.40 on 92384). A limit for a puppet step there is (0.30 rad of body.mount; as it stood under it by 0.13 deg); for one count none found. The 30 and 386 px are the chin's edge and the neck in the collar's opening. Way A's next step is on paper only. Nothing called MET.

ADDED with section 112 (B7389): a unit read on every count (57 s, exits 0 0). In the unit the head turns only on the puppet's steps: on the cut 17.06 deg as it stood and 8.14 way A (neck 13.96 and 4.65); way A's greatest from the cut on is 9.73 on 92392. FOUND: the unit's head and neck are not the page's (up to 24.91 deg apart on the same count, chest 0.00 apart); the page had laid the puppet on 13 counts alone; cause NOT READ; which the seat sees UNKNOWN. No faces' row in my tree holds 5.00 on the pitch. Nothing called MET.

ADDED with section 113 (B7413): the parting unit read (29 s, exit 0): laid on the page's 13 counts alone the unit's head is the every-count unit's to 0.0070 deg and is over 0.05 deg from the page on 12 of 13 counts: it is NOT the counts laid. By file the game, the page and the film lay Sal's face smooth (built/index.ts 46, 96; setStepped has no caller); my unit reads laid it in steps (testing.ts 57, man.ts 2738). Whether that is the whole gap: NOT READ. My "nearer the unit's" falls. Nothing called MET.

ADDED with section 114 (B7422): the unit read with the face smooth on the page's 13 counts (28 s, exit 0): 0 of 13 within 0.05 deg of the page (29.19 deg at the most); on the puppet's steps the smooth face gives the same head as the face in steps (0.0070 deg), on the counts between it does not (0.36, 1.02, 1.58 deg a count). The gap to the page is not the counts laid and not the smooth face; no cause named; NOT READ. 68 of 73 test files that seat Sal never name stepped: false. Nothing called MET.

ADDED with section 115 (B7427): zero starts. From the kept prints the gap between the page's head and the unit's is on pitch (29.16 of 29.19 deg); before the cut the page's head stands at -2.00 deg against the room where the unit's stands at 25.00, 14.00, 3.00. By file the page's loader lays the laugh's sound on the row (src/faces/store.ts 262 to 281) and joinFromDisk does not; RECKONED, the cap's ease begun at the row's start gives the page's three numbers and begun at the action's since the unit's three. After the cut NOT READ. One start named on paper, not granted. All four pictures of the cut were the page's. Nothing called MET.

ADDED with section 116 (B7442): ONE start (28 s of 50, exit 0): with the row's sound laid from the sidecar on disk as the page's loader lays it, way A's unit is the page's head, neck and chest on all 13 counts (0.0081 deg at the most). The unit's numbers of sections 104 to 114 were read with no sound on the row; way A's 8.14 on the cut is 4.76 with the sound. By file 0 of 657 face files hold a sound; 72 of 74 test files that name joinFromDisk never name one; 22 of them name a laugh. As it stood with the sound: NOT READ. Nothing called MET.

CORRECTION to section 116 and its ADDED line (10:32 PM MT, Dec 12): "0.0081 deg" was written before it was read. MEASURED (python3 on /dev/shm/b7442/rows.sound13.wayA.json against the page): the greatest is 0.0053 deg (head, 92376). The sections are left as written; this line stands over them.

ADDED with section 117 (B7448): ONE start (28 s of 50, exit 0): as it stood, with the row's sound, the unit is the page as it stood on all 13 counts (0.0075 deg at the most). With the sound the head's turn on the cut is 12.91 deg as it stood and 4.76 with way A, the pages' own numbers; the greatest step after it, on 92392, is 11.94 and 10.57, nearly all the chest's. The unit's 17.06 and 8.14 were read with no sound and are not the page's. Bar 3, the 13.11 and the pins with the sound: NOT READ. Nothing called MET.

ADDED with section 118 (B7458): ONE start (31 s of 55, exit 0, 4 passed), both sides in one process with the rows' sound: way A's three bars are green with the sound and every size is the same as with the sound null (0.000000 apart, both sides, all three cuts). What moved with the sound is the head: on the cut 12.91 | 4.76 (null 17.06 | 8.14). Withdrawn as measures of the page: 17.06, 8.14, my -15.11, -7.22, 10.11, 13.11, 11.6, 11.5, 11.9, a6f3a7a2's 5.95 and -4.97, and my cut-step proposal's numbers. Found with the sound on both sides alike, not chased: 12.97 deg on 18920, 11.03 on 92408. Nothing called MET.

ADDED with section 119 (B7466): ONE start (18 s of 42, exit 0, 5 passed): the 0.30 rad bars of scene.sal.laugh-stop-headstep (F1.04) and men.laughstop-headstep (B2.r01), read as it stood and on way A, sound null and sound laid: 20 of 20 green; the most 0.1869, 0.2055 (0.2070 with sound), 0.2370 rad; way A is as it stood on every step. M4 fell (the sound moves the most by 0.0015 rad at the most). 92424 not read (my time reckoning was high). The 11.03 on 92408 is laugh.3's own rock on its 11th step laid over (chest 11.89); the 12.97 on 18920 is the body's clip key (chest 11.95), which clip NOT READ; the chest does not move with the sound (0.0000 deg on 48 steps). B1 names no head and no sound; its mm were read with the sound null; with the sound NOT READ. Nothing called MET.

ADDED with section 120 (B7476): ONE start (33 s of 61, exit 0): B1's tick on its own tree (d13ae142 + keysend.ts of 7ed25e2f in the working tree), nights 14 and 27: 32.287 and 32.753 mm with the sound null and with the sound laid, 0.0000 apart on 19 ticks a night; N3 fell: no sounded row of Sal's is asked there (A10.13 alone; Donnie's F1.31, F1.32 speak), so the sound had nothing of his to lay. B1 NOT MET stands. 92424 and the records' second read NOT READ (another tree). The clip on 18920: variant NOT READ; RECKONED laugh.3 by its keys by file (11.9 deg on steps 7, 11, 15) and the night's shape; not laugh.2 by print. B1's term: the look's shoulders' yaw on the face's grid laid on the chest (26.6, 25.1 mm), section 53.5; ways A and B on paper only. Nothing called MET.

ADDED with section 121 (B7488 (6)): zero starts; laugh.1's keys by file: 5 deg or more on drawn steps 2 (16.5), 3 (7.3), 21 (11.3), 25 (10.8); step 7 0.2; step 11 no key. Three laugh clips in the glb and no more. The laugh cut at 18924 began 18876 (kept print), so 18904 and 18920 are steps 7 and 11: laugh.3 alone has keys there. MISSES OF MINE: section 107 held all this since B7344; my "NOT READ" lines of sections 119 and 120 were wrong against it; "not laugh.2 by print" withdrawn (those were head turns under a laid-over laugh), it stands by file. The clip's printed name on that tick and the picker's lines: NOT READ.

ADDED with section 122 (B7497): Way B as one trial on scratch (9041125b over d13ae142, man.ts alone, NO kept number: the puppet holds no rig to write the drawn yaw; my default, less than the grant's letter). ONE start, 37 s of 150, exit 0, 5 passed: B1's tick 32.3 to 7.1 mm (night 14) and 32.8 to 7.7 (27); the steps after grow: age 4 74.5 to 79.0 and 82.4 to 85.7, age 8 57.5 to 64.5 and 47.7 to 54.7 (not forecast). slice-keys green. body-wholestep, the faces' tests, tsc NOT RUN; ages 15 to 32 NOT READ. Not offered; MET not said; B1 NOT MET on the record.

ADDED with section 123 (B7510 (6)): zero starts, paper alone. MISSES OF MINE: the trial's ease is cut at age 28, where the action ends (two eighths, 0.53 deg, fall in one step; NOT READ); and the carrier of the growth at ages 4 and 8 is the arm's own blend (keys.ts 116, 10 ticks), not the yaw's ease. By print the trial's hold is 25.6 mm aside at age 0, 15.5 at 4, 1.9 at 8, 0.0 at 12. (i) Of the ways that keep his chest's yaw back, NONE holds ages 4 and 8 (RECKONED 78 to 79 and 64.5 to 65.4 on night 14). Way K, on paper only, keeps the hold and not the chest: RECKONED B1's tick 7.1 and 7.7, ages 4 and 8 as they stand, the 25.6 mm laid on ages 12 to 28; it answers B1's letter and leaves his chest's and head's step as they are. (ii) ONE start named, not started: 8 reads, low 60, high 130, bound 162.

ADDED with section 124 (B7517 (5), (6)): ONE start, 114 s of 162, exit 0, 8 passed; both trees in one process, ages -4 to 88, nights 14, 27, 11, 16, rough. Nights 11 and 16: the trial the same as d13ae142 on every tick (B1's tick 6.8 and 9.0). Nights 14 and 27: the hold's place the same from age 12 to 88; at age 28 the chest steps 0.54 and 0.59 deg on the trial against 0.05 and 0.07 (the ease cut where the action ends), the hold's step 26.6 and 26.0 against 26.7 and 26.1. NOT FORECAST: the elbow's step differs between the trees from age 0 to 28 (night 27, age 20: 50.4 | 35.9 mm). By paper: B1's red comes from a look's turn of the shoulders (2.1 deg, 25.6 mm at the hold) and the arm's first step (7.1, 7.7 mm) falling on the one whole step; no way in my files mends that; one way lies on the faces' side and one on the engine's, named and not chosen. B1 NOT MET, not reworded; nothing called MET.

ADDED with section 125 (B7523 (6)): zero starts, python on kept rows alone. MISSES OF MINE: my own print of Dec 11 holds that on d13ae142 the shoulders' stepped yaw goes on after B1's tick (night 14: +0.01, +2.35, -3.89, -3.17 at ages 4 to 16; night 27: +0.04, +2.45, -2.69 at ages 4 to 12), and that the look's end stands on the action's first tick before it and on its last tick from it; neither was said in section 124; the trial keeps back the first step alone. The elbow: the trial is more than 5 mm over d13ae142 at age 16 on night 14 (20.3 | 25.3) and age 4 on night 27 (68.3 | 76.6) alone. The engine's way, RECKONED: 12 and 8 ticks later straight on, 20 and 16 as the yaw ran; which UNKNOWN. The shoulders' step at age 0: -2.13, -2.15, 0.00, 0.00 deg on nights 14, 27, 11, 16. No way chosen; B1 NOT MET, not reworded; nothing called MET.
