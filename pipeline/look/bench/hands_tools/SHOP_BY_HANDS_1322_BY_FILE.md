# The one standing right-hand take of my five orders: tests/shop.by-hands.test.ts, the row at 1322. 12:22 MT Dec 11

The hands' builder, by the lead's B6399 (5). BY FILE and BY RECORD: nothing run for this paper, no src line and no
test changed, nothing named, offered or laid. Tree on ad2d9f1ee8b7127a2991735405909344eecc3fc0, 0 changed.
ONE SEED IS ONE SEED: the row's night is night.later, seed 1987, with nothing bought before its one order.

## Misses first
1. My mail of 12:19 said of the standing rows that take a bought thing with the right hand: "Whether any of these
   moves on the trial: UNKNOWN, none run". WRONG for shop.by-hands: BY RECORD (FROM_OVER_TRIAL_READ.md, bar 5,
   the read of 11:10) the whole file was run on ad2d9f1e and on the trial 1708c54c with 0 changed: 104 rows in three
   files, 100 passed and 4 expected fails both times, the sorted lists differing in 0 lines. The three rows at
   1322 and the clippers row at 1049 are among them and passed both times (a.rows and b.rows, lines 86 to 88).
   Still true: the three camera files (hands.camera-tips, hands.camera-turn, hands.hold-source) were not run on
   the trial, and no row's wrist was read tick by tick on either tree.
2. What the shop hears for the three events is read here from src/shop/hears.ts by file only (read only, not
   mine); I asked no one.

## What the row does (BY FILE, lines 1316 to 1354)
- Three rows: firecrackers (use.firecrackers.string), bottle_rocket (use.bottle_rocket.launch), hairspray
  (use.hairspray.fire, worked).
- nightByHands("shop.buy:<item>"): night.later, seed 1987 (line 49). Up to 2,400 ticks until a thing whose id
  begins "bought" lies asleep; 120 ticks more.
- The left hand takes the room's lighter (150 ticks); the right hand takes the bought thing (150 ticks); the
  left flicks the lighter (80 ticks); the right wrist is led for 40 + 90 ticks so that the thing it holds comes
  50 mm over the lighter, reckoned from where the thing is in the hand at that tick; 300 ticks are played.
- The one expect: the event is among what was heard in the flick and the 300 ticks exactly once.

## What the row holds the right hand's take to (BY FILE)
- Held: that the right hand holds the thing when it is led (hears.ts 471 to 475: the event needs the thing held,
  the lighter held in the other hand and lit, and the thing within FLAME_REACH_M 0.15 m of the lighter).
- NOT held: the way in (level or from over), the ticks the take lasts inside its 150, where on the thing the
  grip sits (the lead is reckoned from the thing as held), what the wrist or the sleeve's line passes on the way,
  whether a standing thing is moved. "held N of 150" stands in the failure's words only, under no limit.

## Where each of the three lies and whether the trial's branch can be entered (BY FILE)
| item          | kind's grip | first place (mm, deg) | in the trial's five kinds | trial's branch |
|---------------|-------------|-----------------------|---------------------------|----------------|
| firecrackers  | pinch       | (210, 150) 0          | no                        | not entered    |
| bottle_rocket | pinch       | (180, 150) 90         | yes                       | entered        |
| hairspray     | fist        | (220, 130) 0          | no (from over today)      | not entered    |
First places from src/scenes/table/serve-places.json (read only); grips from src/scenes/table/kinds.ts 82 to 89.
The clippers (1049) and the camera (three files) are fist kinds: taken from over today, not among the five.

## The bottle rocket's row on the trial
- BY RECORD: passed on both trees (above). BY RECORD: the right hand's take of the bottle rocket at place 1,
  both hands empty, kept today's way in 10 of 10 seeds with the same printed line as the standing tree.
- UNKNOWN: whether it keeps today's way in THIS row, where the left hand holds the lighter at the time.
  BY FILE the trial's wayClear reads only things lying on the table (where === "table"), so a lighter in the
  hand is not read; the lighter gone from its place can only add clearance. Forecast, not measured: unmoved.
- If way 1, 2 or 3 of SLEEVE_ROW_BY_FILE.md were ever built (none is offered), this row would tell a change only
  if the right hand no longer held the bottle rocket when led, or the event came twice or not at all.

## What stays UNKNOWN
The wrist's path and the sleeve's middle line inside this row on either tree; the three camera files on the
trial; a mouse's take and a tracked hand's take of any of these.
