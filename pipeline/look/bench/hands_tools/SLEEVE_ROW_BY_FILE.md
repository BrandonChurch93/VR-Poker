# A red-first row for the sleeve's line, and what each way would touch: BY FILE

The hands' builder, Dec 11, 2026, 12:05 PM MT. Paper only. Nothing run for this page, no row written, no src
line changed, nothing built. Every count below is of the standing tree ad2d9f1e by `rg`, not by head.
BY FILE is not MEASURED: no test named here was run.

## A set-right first, to my one line of 12:03

I wrote that nothing in src/hands reads the forearm's line against a thing on the felt. One place in src/hands
does read a forearm: `lensPose` (src/hands/sources/scripted.ts 403 to 422) takes the OTHER hand's forearm, where
that hand rests, as three points (a third, two thirds, the elbow) to keep the held camera off it. It is not the
taking hand's own forearm and not against a thing on the felt, so the line stands as said, with this named.

## The row, if you order one (not written)

- What it reads: the scripted night (night.later), the five orders laid as the table lays them, each hand, from
  rest to two seconds after the hold. Each tick: the line from the wrist toward `elbowFor`'s elbow, SLEEVE.endM
  long, against each standing thing not flat, not of the order, while it has not moved 0.1 mm.
- The limit: 0 starts in which that line is inside a thing's outline under its top.
- Red first today, MEASURED at 12:00 by the tool the row would be made from: right hand 41 of 50 starts on ten
  seeds (9 more had glass.You moved by the take before the line came to it); left hand 0 of 50.
- Where: a new node test file under tests/ (it draws nothing, so not in vite.config.ts's `browser` list).
  The standing limit is 30,000 ms a test (vite.config.ts 313, 326, 339). My tool took 50.8 s for 100 starts
  with three things read: a row on the script's four seeds (1987, 2, 5, 9), the right hand, five orders is 20
  starts; its time is UNKNOWN until run, and it is cut to fit, the limit is not raised.
- What the row does NOT read: the drawn (eased) sleeve, the sleeve's width, a tracked hand, any place but the
  first. A row on the middle line can pass with cloth still in the glass.

## Who names the elbow's solve today

| name (src/hands/sleeve.ts) | test files | test lines | src files |
|---|---|---|---|
| elbowFor | 6 | 17 | 4 |
| elbowOf | 1 | 4 | 2 |
| armAim | 4 | 8 | 4 |
| armAimDrawn | 1 | 6 | 3 |
| sleeveAim | 5 | 20 | 4 |
| shoulderFor | 3 | 10 | 3 |
| shoulderOf | 11 | 40 | 7 |
| any of the first six and sleeveAimDrawn | 10 | 59 | |

- The six test files that call `elbowFor`: hands.arm, hands.camera-press, hands.fan-hold, hands.lean,
  hands.sleeve-end, hands.upper-arm. hands.arm (line 85) reads every tick of hand.whole on seeds 1987, 2, 5, 9:
  no point of a sleeve above the eyes, each elbow 0.20 m or more below them on its own side.
- `elbowFor` is called in src by: sleeve.ts itself (306, 312, 422: the sleeve's aim and its lift), scripted.ts
  (420 and 450 the camera's pose, 633 and 671 the wrist's bend when a held thing is turned), mouse.ts (474 the
  wrist's bend). The drawn arm takes it through armAim in src/ui/system.ts 300 and sleeveAim in watch-seat.ts.
- 31 test files name glass.You; 1 of them (hands.mouse-press) also names the arm (its two lengths, for a
  reach). By these names no standing test reads a sleeve against a thing on the felt.

## What each way would touch (BY FILE; cost in rows UNKNOWN until run)

1. The take's way reads the forearm too (scripted.ts, `wayClear` and the take step 189 to 196). One file. The
   player's script changes wherever the right hand passes a standing thing: line_ticks is named by 3 test files,
   the scripted source by 35. `elbowFor` stays, so the 10 files above are not touched. It cannot help where no
   way has the forearm clear (the hand standing at place 1 with glass.You between it and the elbow): whether
   such a way exists there is UNKNOWN, see the read asked below.
2. The elbow is solved with regard to what stands (sleeve.ts, `elbowFor` or a step after it). It needs the
   things, which `elbowFor(side, wrist, c)` is not given: its callers in three src files and six test files
   call it with a wrist alone. It moves the sleeve wherever a thing is near and so the standing rows of
   hands.arm, hands.upper-arm, hands.sleeve-end and the wrist's bend rows (hands.camera-press). The mouse's and
   a tracked hand's sleeve would change with it: tracked UNKNOWN.
3. Where glass.You stands or where the table lays an order: the table's files, read only for me. Named, not
   asked of anyone.

No way is offered. The trial 1708c54c stays as it is; the 14 mm line stays.

## A read I ask for (forecast SLEEVE_TURN_FORECAST.md and tool sleeve_line/turn.print.ts pushed, NOT RUN)

BY SUM the wrist at place 1 is past the two bones' reach of the shoulder (the shoulder stands 900 mm from the
middle, place 1 at 90 to 160 mm), so the line runs to the elbow by the seat and there is no circle to turn the
elbow on. The read asked is therefore: for the 41 starts, at the tick of the deepest read, the least turn of the
line about the wrist (to its own side, to the middle, upward) that takes the middle line out of glass.You, and
the wrist's bend before and after, against the bend's bars of 75 and 25 degrees. One process, about 30 s, no
src line, standing tree. It says what ways 1 and 2 would have to find. YES or NO; I hold on nothing.

## Added 12:19 PM MT (B6399, 5 and B6404, 4): BY FILE, nothing run

### The standing rows that play a right-hand take of a bought thing from where the table lays it

By `rg` over tests/ for a take step: 16 test files name one; 5 of them also press shop.buy. In those 5 the
right hand takes a bought thing in these places (file and line of the take step):

| test file | line | what the right hand takes |
|---|---|---|
| shop.by-hands | 1061 | the bought clippers (the row of Donnie's mullet) |
| shop.by-hands | 1336 | firecrackers, bottle_rocket, hairspray (the row "a thing held to the lit lighter", line 1322, one case each) |
| hands.camera-tips | 320 | the bought camera (SIDE is right, line 50) |
| hands.camera-turn | 109, 219 | the bought camera (line 109 by the case's side; line 219 the right hand) |
| hands.hold-source | 221 | the bought camera |

- Of the five orders of my reads (bottle rocket, dice, darts, quarters, flare) the standing rows play ONE with
  the right hand: the bottle rocket, in shop.by-hands line 1336. The others are taken with the left there
  (17 of the file's 20 take lines name the left hand) or not at all.
- shop.by-hands line 1536 is the right hand taking a peanut from the bowl: not a bought order at a place.
- hands.take-standing (line 71) takes glass.You with each hand and four bought things with the left.
- In src no script takes a bought order: player-script.ts (the fan; his own on the felt; the keys) and
  shop/cardhands.ts (the left hand, lines 328, 347).
- Whether any of these rows moves on the trial 1708c54c or on any way of this paper: UNKNOWN, none run for
  this page. BY RECORD the bottle rocket with the right hand at place 1 kept today's way on the trial in 10 of
  10 starts with the same printed line as the standing tree, so that one case is forecast unmoved; forecast,
  not MEASURED.

### The mouse's hand at place 1 (src/hands/sources/mouse.ts)

- Lines 144 to 160: with HOVER.onArm (on unless asked otherwise, lines 231 to 240) a press sends a hand to a
  thing only when its grasp lies within the arm's length, 560 mm from the shoulder; past it the hand "stays on
  its arm, toward the pointer". The bound of 710 mm with a leaned shoulder is behind BOUND.on, which is off
  unless asked (src/hands/reach.ts 61).
- Lines 221 to 229 (`pressReachesAsNow`): with the bound off, the things a press reaches however far are his
  fan, his cards, his own glass by the hand of its side, the keys, the house's card, the ranking card and his
  money. A bought order is not among them.
- MEASURED today for the scripted take (turn read): the right wrist stands 699.07 to 757.20 mm from shoulderOf
  on the way to place 1. So BY FILE AND BY THAT NUMBER a mouse's right hand, flags off, is not sent to a bought
  order at place 1: it stays within 560 mm, and from there the forearm lies behind the wrist, away from
  glass.You (which stands 328 mm from the middle; the shoulder 900 mm). NOT MEASURED: no mouse take was run,
  and the grasp's own distance for a mouse's press was not read. How a mouse's player takes a bought order
  laid at place 1 is UNKNOWN to me by file.
- tests/hands.mouse-press.test.ts holds the rule (its head: the press that sent the right wrist 1.2327 m).
- So the three sources stand so: the scripted take the tool adds: line through glass.You in 41 of 50; the
  made-up player's own night: 0 ticks in 4 of 4 nights; the mouse: BY FILE likely not reached, UNKNOWN; a
  tracked hand in a headset: UNKNOWN.
