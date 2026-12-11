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
