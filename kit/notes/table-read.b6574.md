# Read of B6574: Sal's top-up of seed 10 as drawn, the other two men's top-ups by file, and a cast of the roads print

Table's first builder, Dec 11, 2026. Scratch only: nothing built, offered, laid or called turned. No line of
any tree changed. Forecasts pushed first: table-topup-seed10.b6574.md (11f69572) and
table-cast-roads.b6574.md (4d81b448). Logs and tools: stills/table_builder_twenty, b6574/.
Headset: UNKNOWN against every time.

## (3) Sal's top-up of seed 10, first tick 28,842, as drawn (MEASURED)

night.first, silent lengths, ticks 28,832 to 28,925, the ante stack.Sal.20 and the 19 stacks of the top-up
(stack.Sal.21 to 39), on 0743e0b4 and on fe5aba7b.

- The 3,360 lines of the 20 things are the same to the letter on the two trees (md5 equal).
- Sal does "top up" from 28,844 until 28,868, then "ante" until 28,892.

| | the 19 stacks of the top-up | the ante, stack.Sal.20 |
|---|---|---|
| stamp carries | "top up" since 28,844, cut 28,868 | "top up" since 28,844, cut 28,868 |
| giver's steps | touch 28,878, let-go 28,896, each of the 19 | stated: it goes alone |
| first drawn | 28,869, each of the 19 | 28,845 |
| first moves as drawn | 28,870, each of the 19 | 28,846 |
| last moves | 28,884 to 28,922 | 28,865 |
| largest step | 42.9 to 44.2 mm | 45.0 mm |
| his nearer hold while it moves, least | 68.4 to 103.2 mm | 267.6 mm |

- So on the base 0743e0b4 each of the 19 stacks first moves 8 ticks before its stated touch, as on the scratch.
  The seed 15 print of the scratch is what this top-up does on the base.
- No step of the 20 over 60 mm.
- The ante is at rest from 28,866, two ticks before his "ante" begins.

Against the forecast: all six lines held. The runs took 87 s and 86 s; the probe's own last line is red on both
("the night was played to its end"), as forecast: the probe stops at its last tick. No row of the repo was read.

## (4) By file, no run (STATED by the code of 0743e0b4; the counts MEASURED from the stamp dumps held)

### Vince's and Donnie's giving hands at a top-up

- Their giver is one function for both: src/scenes/men/reach.ts line 1053, registered by `registerReach`
  (line 1191) from src/scenes/vince/built/index.ts line 85 and src/scenes/donnie/built/index.ts line 88.
- Its first line (1054) gives null for every kind but an ante, a bet, a call and a raise (`PUSH_KINDS`,
  line 58). So for a top-up it states no touch and no let-go. Their namer (line 1101) gives null the same way.
- What the table then does (src/scenes/table/onmove.ts, `stepsOnMove`): at a seat with a giver and no steps,
  a stamp written after the move's first tick goes alone from the tick it was written; a stamp written on the
  first tick is drawn where the world has it.
- From the dumps (silent read, 0743e0b4): Vince's 14 top-ups: 12 written 1 to 3 ticks late, 2 on the first
  tick. Donnie's 30: 24 late, 6 on the first tick.
- So no hand is stated at any stack of Vince's or Donnie's top-ups. As drawn: NOT READ.

### Where the puppet's 24 and 28 ticks come from

- src/scenes/sal/puppet/system.ts lines 734 to 739: two orders of the game on one step are a run; each is
  given its seconds times (the last one's seconds / the sum). `runMostSeconds` is
  src/scenes/sal/puppet/actions.ts line 82.
- The seconds: actions.ts line 386 ("top up", 0.9 s), line 379 (ante, 0.9 s), lines 380 and 381 (bet and
  call, 0.9 s), line 382 (raise, 0.95 s); the pace they are made from is src/game/gaps.ts lines 20 and 27.
- system.ts line 525: the ticks are cut down to whole puppet steps (4 ticks at 15 steps a second);
  line 530 writes the action's end.
- Reckoned: with an ante, a bet or a call after it, 0.9 x 0.9 / 1.8 = 0.45 s = 27 ticks, cut down to 24.
  With a raise after it, 0.9 x 0.95 / 1.85 = 0.462 s = 28 ticks.
- Second road, from the dumps: of the 63 top-ups, the 48 of 24 ticks have an ante (12), a bet (11) or a call
  (25) of the same man after them; the 15 of 28 ticks have a raise. Every top-up of the 24 nights is in a run
  of two.

### Whose file, by the kit's list

- kit/05-ARCHITECTURE.md line 29: "src/scenes/<unit>/ one folder per unit". By that the folder
  src/scenes/sal is the unit Sal's. The file's own head calls itself "the system of one stand-in man (slot
  men)"; src/core/CONTRACT.md line 273 calls it "the men's system". It writes all three men's slices.
- parts/PARTS.json names no row that holds a file of src/scenes/sal/puppet (0 rows), nor
  src/scenes/sal/built/handsteps.ts, nor src/scenes/men/reach.ts. So by the register the builder's name is
  UNKNOWN.

## (5) The cast of the second table's roads print (MEASURED on ab14c7dc, my machine)

His probe (sha256 e1add6e1...292b) with 21 lines added and none of his changed (sha256 f2a18e81...ee6c).

By file: his drawn hold is read off the real night standing on T - 1 after the scene's own draw, with no call
by the probe. So W at 0.000 mm is not one call read twice. What his print alone did not shut out: the five are
posed one after the other by one body, W straight after S1. The cast poses the five once more in the other
order, each after a pose of the cut's own tick.

| | his print | mine, his order | mine, the other order |
|---|---|---|---|
| seed 2, cuts | 41 | 41 | 41 |
| seed 2, the look begins on the cut | 24 | 24 | 24 |
| seed 2, S1 farthest, cuts over 0.01 mm | 15.739 mm, 7 | 15.739 mm, 7 | 15.739 mm, 7 |
| seed 2, W | 0.000 mm, 0 | 0.000 mm, 0 | 0.000 mm, 0 |
| seed 2, WT, WX, F | 0.000 mm, 0 each | 0.000 mm, 0 each | 0.000 mm, 0 each |
| seed 1987, cuts | 62 | 62 | 62 |
| seed 1987, the look begins on the cut | 37 | 37 | 37 |
| seed 1987, S1 | 24.011 mm, 7 | 24.011 mm, 7 | 24.011 mm, 7 |
| seed 1987, W | 0.000 mm, 0 | 0.000 mm, 0 | 0.000 mm, 0 |
| seed 1987, WT, WX, F | 0.000 mm, 0 each | 0.000 mm, 0 each | 0.000 mm, 0 each |

- His out file came again to the byte on my machine, both nights (42 and 63 lines; cmp).
- The two orders are apart 0.000 mm at the most at every cut of both nights.
- W's place against the drawn place, by my own subtraction of the two places printed to 0.0001 mm:
  0.0000 mm at the most, at 103 of 103 cuts.
- The 7 cuts where S1 is over 0.01 mm are his 7 on each night, tick for tick and mm for mm.
- Times: 68 s and 134 s; exit 0 both.

Against the forecast: all four lines held.

What the cast says: his numbers stand, by his road run again and by the other order.
What it does not say, as his own mail has it: it reads Sal's left hold alone, on the one tick before the cut;
the cards' places are not read; the nine fields are taken from a copy of the world of T - 1, not from a field
written by the puppet, so that a written field would hold them rightly is NOT READ; Vince's and Donnie's
holds are not read; older ticks than T - 1 are not read.

## Not read

Any top-up of Vince's or Donnie's as drawn; any top-up of Sal's as drawn but those of seed 10 (20 things) and
seed 15 (2 things); whether Sal's drawn arm is cut at the action's end too or plays on; a played take; the
headset.

## Named, not asked for

No mend is named. No owner is mailed.
