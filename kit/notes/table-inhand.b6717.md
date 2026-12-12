# B6717 (4): the word `inHand` on scratch, and two papers (no build): the world's ways re-timed, the payment waiting

Dec 11, 2026. The first table's builder. Scratch: agent/blender-table-trial-inhand0743, begun on the joined
line 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5. Not named, not offered, not laid. Nothing sent to the men's
builder. Headset: UNKNOWN. MEASURED = I ran it and read the number; BY FILE = read in the file at 0743e0b4,
not run; forecast = a guess.

## 1. What is built (3 commits)

- f78036f5a28c30a54f6fb8d119fbc9afdc383294: the forecast, before any run.
- 3366e198c9a3bf78121dcd516b02e471f2d9adda: the row alone, tests/table.inhand.test.ts (new file, a made-up
  giver, no scene). No existing test line is changed; vite.config.ts is not touched.
- 943759bca6990b959b5b7d26b8274f1296362c48: the code, src/scenes/table/handsteps.ts only, 14 lines in and
  2 out: `inHand?: true` in `HandSteps` with its words, and the reader's one line `inHold`
  (`steps.inHand ? [0, 0, 0] : sub(move.from, steps.holdAt(steps.touch))`). placeOnMove's lines are as they
  were. `new WeakMap` in src/scenes/table: 4. No import from src/shop.

## 2. The runs (one at a time, each from a clean commit with 0 changes, df first; MEASURED)

The new row, tests/table.inhand.test.ts:
- on 3366e198 (the row, old code): RED once, 1 failed of 1: "the stack off the hold between the touch and
  the let go: expected 0.2432 to be less than 1e-9" (243.2 mm). As forecast.
- on 943759bc (the code): green, 1 of 1. The made-up hold is 243.2 mm from where the world made the
  stack at the touch; its own largest step 47.8 mm; the stack is 0.0 mm off the hold from the touch to the
  let go; first step after the let go 40.0 mm; it lands 69 ticks after the move's first tick (5 after the
  let go at 64); largest step from the touch to the tick after the landing 47.8 mm.

My reader's five files, each on 943759bc and, as a second road, on 3366e198 (the line's code):

| file | on 943759bc | seconds | on 3366e198 | seconds | printed lines that differ |
|---|---|---|---|---|---|
| tests/table.handsteps | 16 of 16 green | 43 | 16 of 16 green | 40 | 0 of 15 |
| tests/table.touchtick | 5 of 5 green | 45 | 5 of 5 green | 44 | 0 of 16 |
| tests/table.touchlate | 6 of 6 green | 100 | 6 of 6 green | 100 | 0 of 53 |
| tests/table.turnshort | 2 of 2 green | 36 | 2 of 2 green | 34 | 0 of 262 |
| tests/table.twonights | 2 of 2 green | 198 | 2 of 2 green | 198 | 0 of 10 |

"Printed lines" are each run's lines with the times, the run's head and the tick marks taken out; the sum
of each file's lines is the same on the two commits. Typecheck: 0 errors on 3366e198 and on 943759bc
(6 seconds each; second road: the program lists 1,233 files of src, tests and tools, the row file and
handsteps.ts among them). / free: 2,121 MB before the first run, 2,109 at the last (stop 1,600; no run
started under 1,640). Nothing was red that was not forecast.

Against the forecast: the row red at b on the old code and green on the new, as forecast; the five files
read as on the line, as forecast; the forecast said the made-up hold steps "49.9 mm at the most" and the
row's hold steps 47.8 mm (my number in the forecast was the men's wrist's, not the row's: a miss in the
forecast's words, no bar).

Misses in the runs: (1) the first start of tests/table.touchlate on 943759bc had one untracked notes file
in the tree (no code, no test); stopped, begun again clean. (2) A worker of the stopped run lived
12 seconds beside the new run (8:29:34 to 8:29:46 PM MT): two test processes at once for that long.
(3) The first red read of the row was from a tree with the row file not yet committed; it was read again
from the clean commit 3366e198, the same number.

## 3. Paper A, no build: the world's ways of a top-up re-timed to end on the drawn landing

Today, BY FILE:
- index.ts 121 to 123: `man_tops_up` calls `bringStacks` on the event's tick.
- money.ts 116 to 128 (`bringStacks`): each stack is made at the stand-in point and started on a way with
  `delayTicks: 1 + n * 4`; cards.ts 131 writes `pathT0 = tick + delay`; cards.ts 171, `pathEnd` =
  `pathT0 + pathFly + pathSlide`. No giver is asked.
- cards.ts 354 to 375 (`stepPaths`): on the world's last tick the stack is laid and `landed` is written
  (line 368): the landing the sound hears is the world's, not the drawn one.
- handsteps.ts 406 on (`stampMen`, called at index.ts 357): the man's action for the move is written on
  the stamp up to `waitTicks` after the stamp's first tick. Only then is the move whole, and only then can
  a giver be asked for it.
- onmove.ts 167 to 169: the drawing ends at `landingTickOf(move, steps)` and only when the world's way is
  done too; until both, the drawn place is the stamp's.

What a re-timing would touch (lines, no build):
1. src/scenes/table/handsteps.ts or a new file beside it: one function, called once a tick after
   `stampMen` (index.ts 357, one new line there): for each stack with `mvKind === "top_up"`, its action
   written on this tick (`mvKnown === tick`), its way not ended, and steps from its giver: set
   `t.data.pathT0 = landingTickOf(move, steps, tickHz) - pathFly - pathSlide`, so that `pathEnd(t)` is the
   drawn landing. The precedent is queries.ts 927 (`comeBack` writes `pathT0` after `startPath`).
   If that `pathT0` would be before the tick it is written on, the way's place would jump: then either
   the fly is shortened (`pathFly`, cards.ts 132) or the way is left as it is. Which: a ruling, not mine.
2. No line of money.ts need change for the timing alone. `delayTicks: 1 + n * 4` (line 125) would no longer
   say when a stack lands at a seat with a giver; at a seat with none it still would.
3. The world's place between the two (the stand-in point, then the arc to the pile) stays the world's
   own: what reads it is section 4's third point and the NOT DONE list.
4. A cut (`mvCut`, his action ended early): the drawn landing moves when the cut is written
   (`landingTickOf` reads `cutAt`); the world's way would be re-timed again on that tick, or left. A ruling.

Tests that move (BY FILE, not run):
- tests/table.dynamics.test.ts 460 to 476 (Sal tops up, 3 stacks, steps 90 ticks; reads no place): with
  no giver at the seat in that test nothing moves. forecast: green.
- tests/table.perf-and-culling.test.ts 271 (Sal, 4 stacks; reads no place): forecast green.
- tests/table.twonights.test.ts: reads the drawn lines of two nights; the drawn lines do not change by a
  re-timed world's end unless the world's end was after the drawn landing (then the drawing ends sooner,
  onmove.ts 169). Its two nights each hold a top-up (MEASURED by its print on 943759bc, both tiers: night
  one Donnie, 18 stacks stamped top_up and 2 taken by a call; night two Vince, 15 and 5). Vince and Donnie
  are under the file's own made-up giver there (lines 34 and 131), which answers a top-up too, without
  the word: the top-up's stacks have steps and are drawn by them, not by the world's timing. forecast:
  its row "night two after night one reads as night two alone" stays green (both sides move alike); the
  printed counts stay; a drawn line moves only where the world's end was after the drawn landing.
- Kept ticks of whole nights (any file that keeps the tick of a `landed` of a top-up stack, or a sum over
  `happened`): they move by the difference of the two landings. By my 8:01 PM print the world lands
  36 to 108 ticks after the event and the given let go is at 56 or 64: every stack's `landed` moves.
  Which files keep such a tick: NOT DONE by name.
- tests/shop.heldback.test.ts 118 and tests/shop.takeoff-table.test.ts 198 count the stacks made by
  `man_tops_up` (the shop's files): a count, not a tick. forecast: not moved.
- The sound: one `landed` a stack, on a new tick. Whether 20 stacks landing inside a few ticks is asked of
  the sound's side: UNKNOWN, theirs.

## 4. Paper B, no build: the payment's stacks wait for the act

Today, BY FILE:
- game.ts 1202 to 1208 emits `man_tops_up` inside `pay`: the top-up and the payment are on one tick.
- index.ts 108 (`pushToPot`) runs on that tick, after the top-up's `bringStacks`: money.ts 149 to 158
  takes the highest loose stacks by `p[1]`, then by id. The new stacks are all at the stand-in point,
  0.19 m over the felt, so the first-made new stacks are taken (11 in the 8:01 PM print). money.ts 252 to
  259 (`toPot`) restamps each as the payment's (`stampMove`, cards.ts 111) and starts it from where it is.
- So a stack of the top-up that is taken never has a top-up's drawn way: it leaves the stand-in point as
  a push's stack (`mvFromHand`, hidden until the push's touch, onmove.ts 157 and 184).

What a waiting payment would touch (lines, no build):
1. src/scenes/table/index.ts: at 108 and 113 (`ante_paid`, `move`, `keys_matched` for a man), when the
   seat has a top-up under way (a stack of his with `mvKind === "top_up"` not landed), keep the payment in
   a new field of the things slice (seat, stacks, kind, since) and do not call `pushToPot`. The precedent
   is `things.waitingDeal` (index.ts 126 to 135, read by `dealWaiting` 221 to 234, called at 349; cleared
   in warm.ts 62).
2. A new function beside `dealWaiting`, called at index.ts 349: when his top-up's stacks have landed (or
   after a most of ticks, as `DEAL_WAITS_AT_MOST_STEPS` does), call `pushToPot` with the kept payment.
3. src/core/world.ts holds the type of the things slice (`waitingDeal` is there): a new field is a line
   in src/core, which is not mine to edit. Without it the wait would live in a module map in
   src/scenes/table (a fifth store; `new WeakMap` stays 4 only if it is a plain Map keyed by seat, and a
   module store is not carried by a kept world). A ruling.
4. money.ts 153: no change if the payment waits until the top-up's stacks lie on his piles; then the
   highest loose stacks are pile stacks and the push is a push from the pile, with a touch within reach.
   If instead the payment may take a stack still in the hold, line 153's order must leave out stacks with
   `where === "man"`: one line.
5. The game does not wait (game.ts 1202 to 1208 is not the table's): the pot's count in the game is ahead
   of the table's stacks by the wait. What reads the table's pot stacks against the game's count on the
   same tick: NOT DONE by name.

Tests that move (BY FILE, not run):
- tests/table.twonights.test.ts 82: counts stacks with `mvFromHand` by action. MEASURED by its print on
  943759bc (both tiers): 25 a night; night one "Donnie call by top up" 2 and "Donnie top_up" 18; night two
  "Vince call by top up" 5 and "Vince top_up" 15. Under a waiting payment the 2 and the 5 are pile stacks,
  not stacks from the hand, and the top-up keeps its 20: forecast 25 a night still if the count is by
  stack, with the names changed (top_up 20, the call's by-top-up line gone). The row asks 0 stacks drawn
  standing in the air and that night two reads the same alone: forecast green; the print moves.
- tests/table.handsteps.test.ts "every push by Vince or Donnie with stacks of its own has its stacks
  stamped at the end of the game's own tick, and the stamp's first tick is the tick after" (night.first,
  seed 2, 14,000 ticks): a waited payment is stamped later than the game's tick. forecast: red if that
  night holds a top-up beside a payment; whether it does: NOT DONE. Its three hand.whole nights (seeds 2,
  5, 9) hold no top-up (MEASURED by its print on 943759bc: 0 of 41, 45 and 49 moves).
- tests/men.reach.test.ts 117 (the men's file): it lets a move with no steps be only one whose action is
  "top up" or none; and line 218 holds that the men's giver answers null for a `top_up`. BY FILE the
  second goes red when the men's giver answers top_up under B6717 (2). Their row, their part: numbers
  only, nothing sent.
- tests/table.dynamics 460 to 476 and tests/table.perf-and-culling 271: no payment beside the top-up in
  them. forecast: not moved.
- Kept ticks of whole nights after a top-up: every later tick of that payment's stacks moves by the wait.

## 5. B6728 (4), on paper, no build

(a) What decides the tick a payment's stacks start, BY FILE:
- In the world: index.ts 108 and 113 call `pushToPot` on the tick the table shows the game's happening
  (index.ts 348); money.ts 154 gives stack n a delay of 3n ticks; cards.ts 131 writes `pathT0`; cards.ts
  354 to 375 (`stepPaths`) moves it. No line of a man's scene is read or written there. So the world's
  way of a payment's stack starts on the game's tick plus 3n, on the world's own way: this agrees with
  his third bullet.
- As drawn: a stamped stack is drawn by its stamp and its seat's giver (onmove.ts 157 to 184): it stands
  (a stack made at his hand: not drawn) until the giver's touch, rides his hold, and is let go. That
  happens only when the giver gives steps for the move. The stamp takes the action he is doing on the
  move's first tick or begins within 4 ticks (handsteps.ts 432, `stampMen`); beside a top-up that action
  is "top up", not the paying one (MEASURED by the print of tests/table.twonights: "Donnie call by top
  up" 2 stacks, "Vince call by top up" 5). BY FILE the men's giver reads its clip from the move's action
  (src/scenes/men/reach.ts 1054 to 1056); whether it has a track for a call under "top up": NOT READ; his
  own row (tests/men.reach.test.ts 117) lets a move with no steps be one whose action is "top up". With
  no steps the stack is drawn where the world has it, or goes alone (onmove.ts 38 to 46). So for a payment
  beside a top-up his third bullet agrees with the file; for a payment under his own paying action the
  drawn stack does wait for his touch and ride.

(b) The least change on the table's side that lets a payment's stacks start, as drawn, on a tick the
puppet gives, with no tick of the game or of the world moved. Name: "the payment's stamp waits out the
top-up". Lines: src/scenes/table/handsteps.ts, `stampMen`, the one condition at line 432 and its words at
399 to 404: a stamp of an ante, bet, call or raise does not take the action "top up"; it waits for his
next action, to a most of ticks (a number to be ruled; today `waitTicks` is 4), and is written alone
(`mvAlone`, as 417 to 428 do for a gather) if none comes. The precedent is `NAMED` (389 to 392): a
gather and a pot are written by the move's own name, not by what he is doing. While it waits the stack is
drawn standing where it lay, not drawn at all if it was made at his hand (onmove.ts 161 to 162).
Forecast of what the reader's rides line would then read, for the stacks of a payment beside a top-up:
"stands" from the game's tick to the touch of his paying action, "rides" from that touch to its let go
(the giver's own count of ticks), then "goes" and "landed". The distance to the hold while it rides is
what the reader carries from the touch: for a stack made at the stand-in point, the point's distance from
his hold at that touch (of the size of his 243.2 and 437.6 mm) unless his giver says `inHand` for it
(then 0.0 mm); for a stack from his pile, what his giver's touch leaves (his rows hold it under 30 mm).
What it costs, BY FILE: the world has the stack in the pot from the game's tick (at the most 43 ticks
on, his number) while it is drawn not yet out or in his hand: the drawn pot and the world's pot differ for
the length of the top-up and the paying action's reach. What reads the world's place of a pot stack in
that time (the player's hand, the heap's free places in money.ts, `freePotPlace`, the shop): NOT READ. The
stamp is kept 20 seconds (`STAMP_KEPT_SECONDS`): a wait near that would lose it. Tests that move:
tests/table.handsteps "stamped at the end of the game's own tick, and the stamp's first tick is the tick
after" by its words reads the stamp's first tick, which does not move (only the writing of his action waits); not run; the prints of
tests/table.twonights ("call by top up" becomes "call by call"); tests/men.reach 117. Not built.

(c) What the reader's rides line tests, BY FILE: handsteps.ts 300 on 0743e0b4 says `part: "rides"` on
every tick from the giver's touch to its let go (or the cut). It is said by the ticks alone. It tests no
distance. The place it gives on those ticks is the hold's place plus how far the thing lay from the hold
at the touch (line 284), so a stack 243.2 mm from the hold at the touch rides 243.2 mm from it, and the
line still reads "rides". The reader takes any answer whose ticks are in order and whose hold is a place
(line 225); that the hold is within 30 mm of the thing at the touch (`STEPS.touchMostM`) stands in the
words of `HandSteps.touch` and in rows (tests/table.handsteps "within 30 mm of the hold at the touch";
the scenes' own rows), not in the reader. Named as a weakness of the reader: it does not refuse, count
or mark a touch that is far from the thing; "rides" 103 of 103 says his giver now answers, not that the
stack is in the hand. On scratch 943759bc with the word said, rides is at the hold by the line itself
(0.0 mm in the row). A count of far touches (as `noSteps` counts moves with no steps) would be a new
line in `handStepsOf`; not built, not asked.

## Found beside, BY FILE, not changed

- onmove.ts 99 and 109 (`withNamedTouch`) build new steps from `touch, letGo, holdAt` (and `arriveBy`)
  when a scene names a touch tick for a stack: `inHand` would not be carried through those two lines. A
  top-up's stack goes through `withNamedTouch` (onmove.ts 163, any stamped stack). At a seat whose scene
  names a tick for a top-up the word would be lost as drawn. BY FILE today no scene does: the only namer
  is the men's (src/scenes/men/reach.ts 1100 to 1120, registered at 1193), and it answers null for a move
  that is not an ante, bet, call or raise (line 1101, `PUSH_KINDS` line 58); Sal's scene registers none.
  So today the word would reach the drawing whole. Two lines, not built (B6717 (4) names the reader's one
  line).
- handsteps.ts 299: before the touch the reader says the thing stands where it lay; with `inHand` its
  first drawn tick is the touch (hidden before it by onmove.ts 184 for a top-up and a `mvFromHand` stack).
  For a thing of another kind the word would draw a jump at the touch. Left as it is.
- handsteps.ts 303 and 315: a cut before the touch still goes alone from where it lay (the stand-in
  point), word or no word.
