# B6682 (2): what rides the table's MAN_HOLD point, on paper and by file

By file alone on 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 (the joined line). Nothing run, nothing built,
no line changed, nothing offered or laid, no bar moved. Counts marked "5:34 PM print" are read from the
print of my B6617 run (stills/table_builder_twenty d56c1edd, b6617/menhold.on0743e0b4.out.log.txt); no new run.

## (a) Every line of the table's that reads MAN_HOLD or holdPointOf

`MAN_HOLD` is read in ONE place, `src/scenes/table/cards.ts` line 548, inside `holdPointOf` (546 to 549).
`layout.ts` line 399 defines it: `{ fromSeatM: 0.36, aboveFeltM: 0.2 }`, "Stand-in numbers until the men's
units give their hands." `holdPointOf` is read at the six places below; `holdPoseOf` (cards.ts 551) is the
same point with a frame.

| # | line of mine | what starts at or goes to the point | hand given there today, or the stand-in |
|---|---|---|---|
| 1 | money.ts 118, `bringStacks`, called by index.ts 122 (`man_tops_up`, stamped `top_up`) | every stack of a man's top-up is made at the point and goes to his pile | Sal: his giver answers (touch +34, let go +52); his hold is 182.4 mm from the point at the touch (MEASURED 5:10 PM). Vince, Donnie: the men's giver answers null for `top_up`; THE STAND-IN, drawn on the world's way from the point |
| 2 | money.ts 118 by money.ts 152 (`pushToPot`, too few loose stacks), then `toPot` stamps it ante, bet, call or raise (`mvFromHand`) | a stack he pulls out for a push is made at the point and goes to the pot | a giver IS asked (push kinds); the from-place it is handed is the stand-in point. Whether the men's hold is at it at the touch: NOT READ. 28 such stacks in the 5:34 PM print |
| 3 | money.ts 139 and 141, `breakRoll` | the roll goes to the point (across the felt) and away; the stacks it makes come from the point to the pile, with NO stamp | THE STAND-IN, and no giver is asked: 14 stacks with no stamp from the point in the 5:34 PM print (Donnie 10, Vince 2, Sal 2); by file `breakRoll` is the one maker of a stack there that no `toPot` then stamps |
| 4 | cards.ts 509, `gatherCards` | a card not on the table comes back through Sal's point | stamped `gather`; Sal's giver answers (his row tests/scene.sal.b931-gather). The from-place is the stand-in |
| 5 | cards.ts 551 `holdPoseOf`: cards.ts 746, 762, 1259; setup.ts 58 | a man's fan in the WORLD lies at the point; a fold, a discard, a show starts from there in the world | drawn: THE MEN'S HAND, by draw.ts `carryFan` (1833 to 1901) through `src/scenes/men/holds.ts` (`heldBy`, `fanHold`). The world keeps the stand-in |
| 6 | queries.ts 917, `comeBack` | a thing put back comes from the nearest man's point to its place | THE STAND-IN; no stamp, no giver asked |

Read by others, not mine: `src/scenes/sal/puppet/pose.ts` 122 (the stand-in puppet's left hand under the
point); `tests/men.test.ts` 247.
By the 5:34 PM print: of 130 stacks that came into the world on the three nights' spans read, 130 were first
at the point: 88 `top_up`, 28 a push kind, 14 with no stamp.

## (b) What the table reads from the men's unit for a push today

The seam is mine: `src/scenes/table/handsteps.ts`, `registerHandSteps(seat, giver)` (line 120) and
`registerTouchTick(seat, namer)` (line 171). The men's file `src/scenes/men/reach.ts` (the men's builder's)
registers both at lines 1192 and 1193 (`registerReach`, called from `src/scenes/vince/built/index.ts` 85 and
`src/scenes/donnie/built/index.ts` 88). The table asks through `src/scenes/table/onmove.ts`: `stepsOnMove`
(38 to 46) asks the giver once a move; `withNamedTouch` (80 to 113) asks the namer at every drawing of a
stack; `placeOnMove` (handsteps.ts 296 to 309) says the place.

What comes over it for a push: `HandSteps` = `touch`, `letGo`, `holdAt(tick)` (the pad's place over the
stack, reach.ts `padAt`), and by the namer `touch`, `letGo`, `holdAt`, `cutAt` as drawn. The men's giver's
first line (reach.ts 1054), word for word: `if (move.seat !== seat || !PUSH_KINDS.has(move.kind)) return null;` with
`PUSH_KINDS` "ante", "bet", "call", "raise" (reach.ts 58).

What the same seam would need to give for a top-up, by the reader's own lines:
1. An answer for kind `top_up`: `touch` (the pocket step), `letGo`, `holdAt` for every tick between.
2. A from-place that is the hold. `inHold` (handsteps.ts 284), word for word:
   `const inHold = (move: Readonly<HandMove>, steps: HandSteps): Vec3 => sub(move.from, steps.holdAt(steps.touch));` "It does not jump to the
   hold." The stack rides at `holdAt(tick) + inHold`. With `from` left at the stand-in point the stack would
   ride that far off his hand the whole way: 262.0 mm (Vince) and 442.3 mm (Donnie) if the touch is the
   pocket step, by my sum of the posed holds. The seam has no word today by which a scene says where a thing
   that is not out yet begins. That is a new word in the seam (mine), or the table making the stack at the
   given hold; not opened.
3. A drawn clip that plays past his action. `placeOnMove` line 297 reads `move.cutAt` (the first tick he
   does another action); the namer's `cutAt: null` is the word that exists for "the drawn clip plays on".

## (c) Which of my tests pin the point, the stack's first step or its landing

- The point itself: `tests/table.hands.test.ts` 77, 78 (a fan at Vince's point is not grabbed) and 219
  (`expect(glass.p).toEqual(holdPointOf("Donnie"))` after `placeBack`); `tests/table.cards.test.ts` 446 (a
  card that came back starts across the felt at some man's point, to 1e-9); `tests/table.landing.test.ts` 20
  (Sal's point is the from of `landingFor`). None pins the numbers 0.36 and 0.2; all read `holdPointOf`.
- The top-up stack's first step: no test of mine names `top_up`. It is read with every other thing by
  `tests/table.loosesteps.test.ts` (60 mm a tick, the built men's own givers) and, with a made-up giver that
  answers every kind, by `tests/table.twonights.test.ts` (no stack stands drawn over 2 mm up; a `top_up`
  stack is not drawn while it stands: onmove.ts 157, `notOutYet`).
- Its landing: no test of mine pins a top-up's landing place or tick. `tests/table.dynamics.test.ts` 460 to
  476 and `tests/table.perf-and-culling.test.ts` 271 send `man_tops_up` and read no place of the stack.
- The reader's own rows (`tests/table.handsteps.test.ts` 69 to 135, 220 to 228; `tests/table.touchtick`,
  `tests/table.touchlate`) use a made-up giver on `hand.whole`; whether a top-up falls in those nights:
  NOT DONE.

## (d) Forecast, if the stack rode a hold given by the men's unit from the pocket pose to the let go

All by sum from the posed holds of 5:34 PM and the reader's lines; nothing run; each a guess.
- The clip: pocket pose Vince steps 6 to 9, Donnie step 6; grab Vince 16 to 19, Donnie 14. Touch at
  since + 24 ticks; let go at since + 64 to 76 (Vince), since + 56 (Donnie); then it goes on to its place
  31.8 to 87.5 mm away (first step 50 mm, slowing): landing about since + 58 to 60 (Donnie) and since + 66
  to 80 (Vince). The go's own tick count by `goTicksBy`: NOT DONE.
- Against the action as given: he is in "top up" 24 or 28 ticks on the four top-ups read (the lead's word is
  "steps"; by my prints they are ticks, 6 or 7 steps of 4). So the landing would fall 30 to 56 ticks AFTER
  his next action ("call", "raise") has begun, and the touch on the tick it begins (24) or 4 ticks before (28).
- By today's reader with nothing else changed: the action's cut comes at the touch or 4 ticks after it, so
  the stack would ride 1 or 5 ticks at the pocket and then go ALONE from there to the pile, 12 ticks or
  more (line 305, `aloneLeastSeconds`). Donnie's pocket hold is 579.9 mm high, 160.1 mm under the felt's top:
  a straight way from there to his pile passes the table's edge. Whether it is drawn through the rail: NOT READ.
- One grab in the clip against 16 to 19 stacks: all would leave the hand on one tick. Today the world starts
  them 4 ticks apart (money.ts 125, `delayTicks: 1 + n * 4`) and lands them over 60 to 68 ticks (e.g. 20,912
  to 20,972). The drawn landing would come BEFORE the world's for the later stacks; what the drawing shows
  between the two ticks (onmove.ts 169, `if (tick >= lands && worldDone) return null`): NOT READ.
- Checks of mine that would read differently: `tests/table.loosesteps` (the only table row with the men's own
  givers: the top-up stacks' steps become the hold's; the posed hold goes 73.0 mm (Vince) and 62.9 mm
  (Donnie) at the most between two steps of 4 ticks; a step over 60 mm of a stack with the hold over 60 mm
  is counted the hold's own, not red); the count `noSteps` for "Vince top_up" and "Donnie top_up" goes to 0
  (printed by tests/men.reach, held by no test of mine); `landingTickOf` is the sound's landing tick and would
  move. `tests/table.twonights`, `tests/table.handsteps`, `tests/table.touchtick`, `tests/table.touchlate`
  use a made-up giver and would read the same. Rows of the men's and of Sal's: not mine, NOT READ.

## Not done, by name

Whether the men's hold is at the stand-in point at the touch of a pulled-out stack (row 2); whether
`hand.whole` nights hold a top-up; the go's tick count by `goTicksBy`; whether an alone way from Donnie's
pocket is drawn through the rail; what is drawn between a drawn landing and the world's; the browser rows.
The men's builder's sum at c6161ae8 is not fetched and not read: the holds here are my own posed read of 5:34 PM.
