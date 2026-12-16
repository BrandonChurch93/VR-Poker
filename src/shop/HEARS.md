# What the shop hears of a bare hand: the constants and the row that guards each

For the lead (B2842, 6; B2863, 4; B2896; B2911, 2). The constants stand in `src/shop/hears.ts` (`touchesHeard`,
`grabsHeard`); each is a default the shop's builder took on Dec 7, 2026, and each is the lead's to move. Labels:
MEASURED (run here and read), STATED (my own reading), UNKNOWN.

MEASURED Dec 7, 2026, 3:40 to 3:47 PM MT on the shop's af8eeb25: one constant changed at a time to the value in
the column "changed to", `npx vitest run --project unit tests/shop.by-hands.test.ts` whole after each change (61
rows: 48 pass and 13 expected failures with nothing changed), the file put back after each. A constant is GUARDED
on a side when a row fails with it changed to that side.

| Constant | Value | What it says | Changed to | Rows of tests/shop.by-hands.test.ts that fail |
| --- | --- | --- | --- | --- |
| `HAND_LENGTH_M` | 0.2 m | Fingers that close with the wrist no further than this from a man's own glass have closed on it | 0.02 | "the hand closes on Vince's / Donnie's / Sal's own glass …: hands.grab.glass.<man> once" (3) |
| `HEAD_TOUCH_M` (A STAND-IN; GONE Dec 8, 2026, B3339: see THE STAND-INS WENT OUT below) | was 0.13 m | A real wrist no further than this from the middle of a man's built head was on his head, held back or not | 0.02 | the rows are led to the head as drawn now and read `HEAD_MARGIN_M` |
| | | | 0.6 | "a hand … a hand's breadth clear over Sal's crown … nothing is heard", "a slap on Vince's cheek", "an open hand that comes fast to the cheek of the built Vince", "the hand closes on Sal's own glass" (4) |
| `FAST_HAND_MPS` | 2 m/s | At or over this speed a hand that lands is a slap (open) or a fist (closed); under it a pat | 20 | "a slap on Vince's cheek", "a fast closed fist at Vince's face", "an open hand that comes fast to the cheek of the built Vince" (3) |
| | | | 0.01 | "Donnie's hair messed up", "a hand that … rests at the height of Sal's mouth is a pat" (2) |
| `CROWN_OVER_EYES_M` | 0.05 m | A real wrist at least this far over the middle of the built head is on the crown | 0.5 | "a pat on Sal's bald head", "Donnie's hair messed up" (2) |
| | | | -0.5 | "a slap on Vince's cheek", "a pat on Donnie's shoulder", "a hand that … rests at the height of Sal's mouth is a pat", "an open hand that comes fast to the cheek of the built Vince" (4) |
| `CHEEK_BELOW_EYES_M` | 0.15 m | A fast open hand no lower than this under the middle of the built head is at the cheek | 0.01 | "a slap on Vince's cheek", "an open hand that comes fast to the cheek of the built Vince" (2) |
| `REST_HAND_MPS` | 0.1 m/s | A slow hand has come to rest at or under this speed: where it rests names the act | 50 | "Donnie's hair messed up" (1) |
| | | | 0.0001 | NONE of tests/shop.by-hands.test.ts (48 pass). GUARDED since by tests/shop.touch-again.test.ts: "a hand that comes to rest on Donnie's crown and drifts there at 0.03 m a second is heard WHILE it rests" (heard as a pat when it left, on tick 104) |
| `FOLLOW_THROUGH_SECONDS` | 1 s | A hand that let a thing go is not heard on a man for this long after | 0.01 | the thirteen "<thing>: the shop raises … once" of a bought thing thrown at Vince, "a die of the room thrown at Donnie", "the room's lighter thrown at Sal" (15) |
| `TOUCH_AGAIN_SECONDS` | 0.5 s | A hand that came off a man is not heard on a man again for this long; one closing on one glass is heard once in it | 0.001 | NONE of tests/shop.by-hands.test.ts (48 pass). GUARDED since by tests/shop.touch-again.test.ts: "… on him again inside half a second is ONE act" (the shop heard two ruffles) |
| | | | 60 | NONE of tests/shop.by-hands.test.ts (48 pass). GUARDED since by tests/shop.touch-again.test.ts: "… rests on him again two seconds later is a SECOND act" (the shop heard one ruffle) |

NOT MEASURED: `CHEEK_BELOW_EYES_M` and `FOLLOW_THROUGH_SECONDS` changed upward, `HAND_LENGTH_M` changed upward.

`TOUCH_AGAIN_SECONDS` on either side and `REST_HAND_MPS` downward had no row until Dec 7, 2026, 6:23 PM MT. The
three rows of tests/shop.touch-again.test.ts hold them (MEASURED then: 3 of 3 pass with nothing changed; with
`TOUCH_AGAIN_SECONDS` at 0.001 the first fails, at 60 the second, with `REST_HAND_MPS` at 0.0001 the third; one row
each, the file put back after each). The rows read what the shop HEARD (`ShopSystem.heardByHands`) and the sound it
then asked for (`ShopEngine.sounds`, id `hair.ruffle` from Donnie), not the events alone. MEASURED Dec 7, 2026,
6:46 PM MT, with `TOUCH_AGAIN_SECONDS` at 0.001: the hand was off him 21 ticks, the shop heard a second ruffle 64
ticks after the first and asked for the sound twice, and `hands.hair.donnie` was raised once; at 60 the second row
read one ruffle, one sound, one event. STATED by reading: the one event is the shop's own temper, not the hands
(`src/shop/temper.ts`, `resolveTemperEvent`: two acts of one event less than `talk.betweenCausesSeconds`, 1.5 s,
90 ticks, apart are one act and raise nothing, while `src/shop/engine.ts`, `handOnMan`, asks for the sound each
time). So between `TOUCH_AGAIN_SECONDS` (0.5 s) and 1.5 s a second landing sounds and no man answers it.

RULED, the lead's B3086 (2), Dec 7, 2026: it stands. Inside the shop's own lockout a second act of one event gets
its sound and no second line. The fourth row of tests/shop.touch-again.test.ts holds it: a hand on Donnie's crown
again about a second after its first landing. MEASURED 7:36 to 7:37 PM MT: `hair.ruffle` asked for twice, 74 ticks
apart (1.23 s); `hands.hair.donnie` once; one line of the shop's parts G and H (H1.13 of H1.m13). Seen failing both
ways: with `TOUCH_AGAIN_SECONDS` at 60 one sound; with the temper's lockout taken out a second `hands.hair.donnie`
and a second line (H2.06 of H2.m05, 236 ticks after the second landing). Each file put back after.

## The clippers: where a cut is heard (the lead's B2818 (2), B3301 (1) and (4))

The constants stand in `src/shop/hears.ts` (`worksHeard`, `zoneOf`). Each place is a STAND-IN and each number a
default of the shop's builder, the lead's to move.

| Constant | Value | What it says | Where it comes from | Rows of tests/shop.by-hands.test.ts that hold it |
| --- | --- | --- | --- | --- |
| `MUSTACHE_REACH_M` (A STAND-IN; GONE Dec 8, 2026, B3339) | was 0.1 m | Clippers no further than this from `world.men.Donnie.mouth` cut his mustache, else his mullet | A trial's bar (B3301 (1)(b)); old 0.1, new: none, his mustache is his own box on his head as drawn (DONNIE'S MUSTACHE IS ON HIS HEAD AS DRAWN below) | the rows of his mustache as drawn |
| `CLIPPERS_BLADE_M` | 0.06 m | The middle of the clippers to the far edge of the blade | MEASURED from `src/shop/props3d.ts`, `buildClippers`: 0.059 | the three below, through the sum |
| `CLIPPERS_CUT_REACH_M` (A STAND-IN; GONE Dec 8, 2026, B3339) | was `HEAD_TOUCH_M + CLIPPERS_BLADE_M` (0.19 m) | Running clippers cut the hair of a man whose head was not given as drawn only within this of `world.men.<man>.head` (B3301 (4)) | A sum: the ball of a head plus the blade | The rows are "running clippers brought to Donnie's / Vince's / Sal's crown as drawn cut nothing until the blade (CLIPPERS_BLADE_M) reaches the skin of his head as drawn, and then cut it once" (3). Before: the rows held a bar of their own, 0.19 m: seen failing Dec 8, 12:56 AM MT with the blade tried at 0.3 (a cut 399 to 427 mm off) and at -0.1 (no cut) |

SAL'S HAIR IS ON HIS HEAD AS DRAWN (the lead's B3370, Dec 8, 2026). Where a man's head is given as drawn
(`world.men.<man>.headDrawn`; Sal's then, all three since the men's 8ff99f92) running clippers are at his hair inside the ellipsoid of that head grown
by `CLIPPERS_BLADE_M` (0.06 m) on every axis, asked for under the gate of `DRAWN_HEAD_ASK_M`. Not the middle of his
head as drawn with the 0.19 m of the stand-in (`CLIPPERS_CUT_REACH_M`, gone): his half sizes are 164.3, 242.9 and 182.1 mm, so 0.19 m from the middle is
53 mm under the top of his head. MEASURED Dec 8, 1:23 to 1:42 AM MT (tests/shop.drawnhead-asks.test.ts, his staged
serve and take-off, 888 ticks): with the stand-in, clippers 0.15 m over the middle of his head as drawn were not at
his hair on 417 ticks and cut six times; clippers 30 mm past the top of his head as drawn were at his hair on no
tick with the stand-in and on no tick with the middle and 0.19 m; with the ellipsoid on all 888, one cut; clippers
150 mm past the top on none (and on all 888 with `CLIPPERS_BLADE_M` tried at 0.2). By the hands
(tests/shop.by-hands.test.ts): led to the top of his head as drawn, one cut, the clippers 56 mm from the skin of his
head as drawn on the way in; at the nearest they stood 72 mm INSIDE it (the hands keep the hand out of the built
head, not out of the drawn one: not the shop's).

THE STAND-INS (Vince and Donnie). Donnie's mouth is `world.men.Donnie.mouth`, his own system's loose place. A man's
hair is the middle of his built head, `world.men.<man>.head` (the layout's eyes for a man with no body). Both go when a place of the
head AS DRAWN is in the world for Vince and Donnie (`headDrawn`, ruled B2943, B2948, B3017 (4); STATED by the men's
builder Dec 8, 12:38 AM MT: not built) and the head's builder gives the mullet's box and the mustache's place in the
head's frame (asked Dec 8, 12:18 AM MT; UNKNOWN).

DONNIE'S HEAD'S NUMBERS (given Dec 8, 2026, 1:54 AM MT by his head's builder; agent/head-donnie 5dc71b84,
`pipeline/heads/donnie/tripo/hair_box_and_nose_to_lip.json`; the frame of the node `donnie_head`, metres, +x his
left, +y up, +z out of the face; the root 0, 0, 0.072 from its parent). The nose's underside to the upper lip:
17.7 mm (film), 14.3 mm (rough); to the mouth's line 26.3 and 24.5 mm. The mustache (paint, no mesh), film: box
(-0.0552, -0.1000, 0.0078) to (0.0565, -0.0612, 0.0398), middle (0.0006, -0.0806, 0.0238). The hair's box, film:
(-0.1285, -0.1626, -0.2564) to (0.1280, 0.1768, 0.0201); the hair under y -0.040 (his cut, not a rule): middle
(-0.0003, -0.1013, -0.1916), half sizes 0.1282, 0.0613, 0.0607. UNKNOWN from him: the head's place in the room.
`MUSTACHE_REACH_M` (gone since, B3339) did NOT follow the nose-to-lip measure (old 0.1, new 0.1): that measure is the height of
the band on his skin, the number is the reach of the clippers' middle from a loose stand-in mouth. MEASURED 2:09 AM
MT with it tried at 0.0177 and at 0.0263: both rows of the clippers under his nose fail (the hands bring them to
98 mm from his mouth at the cut). What follows the head is the rule: the two boxes above grown by the blade, read
through his head as drawn in the world, in the stand-ins' own commit (B3339 (2)).

DONNIE'S MUSTACHE IS ON HIS HEAD AS DRAWN (the lead's B3339 and B3452, Dec 8, 2026; the men's builder's 8ff99f92
writes `world.men.Donnie.headDrawn` and `world.men.Vince.headDrawn`). `zoneOf` reads the place of the clippers in
the node `donnie_head`: the turn `q` undone from the middle `p`, `middleOwn` of `src/scenes/donnie/built/head.json`
put back, `DONNIE_HEAD_NODE_Z_M` (0.072 m, the node's own translation in both files) taken off. Inside
`DONNIE_MUSTACHE_BOX_M` (the box above) grown by `CLIPPERS_BLADE_M` on every side it is his mustache, else his
mullet. Whether a cut is heard at all is every man's rule: the clippers inside the ellipsoid of his head as drawn
grown by the blade, or at Donnie's mustache. The hair's box above is NOT read by the shop yet. STATED, a sum from
his numbers and not a run: on the middle of his back the mullet's box ends 53 mm outside the ellipsoid at its
lowest, and clippers 30 mm behind that tip stand 4 mm outside the ellipsoid grown by the blade, so they would cut
nothing; UNKNOWN until a row plays it (the row is the next one written, red first if the run agrees).
MEASURED Dec 8, 2026, night.later seed 1987:
- 2:51 AM MT, 6,000 ticks: the stand-in mouth (`world.men.Donnie.mouth`) stands 27.9 to 337.5 mm from the middle of
  his mustache as drawn (111.9 mm on tick 30); the middle of his head as drawn stands at most 113.4 mm from his eyes
  of the layout (Vince's 166.1 mm, Sal's 253.2 mm in those ticks; `DRAWN_HEAD_LEAN_M` is 0.45 m).
- 2:55 AM MT, red before the mend: the clippers led to 0.03 m before his upper lip as drawn were held by the hands
  50 mm before the box of his mustache, 187 mm from the stand-in mouth; the shop heard `use.clippers.mullet.donnie`.
  After: `use.clippers.mustache.donnie`, once. Running clippers brought there: the mustache, 59 mm outside the box.
- 2:56 AM MT, the growth of the box tried at 0.03 (the first row red) and at 0.12 (the forehead's row, 97 mm
  outside the box, and the brought-in row red).
- 2:33 AM MT, red with the men's branch under the shop's and no change of the shop: the two rows that led running
  clippers to 0.15 m over `world.men.<man>.head` for Vince and Donnie (their hair is read at the skin of the head as
  drawn once it is given, B3404 (2)(a)); they are led to the crown as drawn now, as Sal's is.
Where Donnie's head is not given as drawn nothing of his is cut (the stand-in, `MUSTACHE_REACH_M` of
`world.men.Donnie.mouth`, went out in the stand-ins' own commit: THE STAND-INS WENT OUT below). UNKNOWN: the
mustache's box of the rough head (his head's builder gave the film's).

MEASURED Dec 8, 2026, 12:44 AM MT, before the reach (a cut was heard when running clippers came within
`HEAD_REACH_M`, 0.4 m, of a man's eyes of the layout): 442 mm (Donnie), 416 mm (Vince), 399 mm (Sal) from the middle
of his built head, on the way in. After: 183, 180 and 183 mm, one cut each. `HEAD_REACH_M` still says which man a
held thing is at; the shop has no event for clippers that only run near a man, so nothing is heard of them there.

`OVER_RAIL_M` (0.1 m; one of the eight the lead accepted in B2842, 6) is gone with b9c66550: the man of a hand
that is held back is the hands' own word (`world.hands.more.<side>.blockedBy.man`), not the shop's guess by his
seat, and the hands give no man for a hand on the felt or the rail.

## Sal's head is read AS DRAWN (the lead's B2949, 2; B3005)

`world.men.Sal.head` is the stand-in puppet's head: MEASURED, night.later seed 1987, tick 30, it stands 195 mm
(rough) and 194 mm (film) from the middle of Sal's head as drawn. A man whose system writes
`world.men.<man>.headDrawn = { p, q, halfM, radiusM }` (Sal, by Sal's second) is read by that instead: a real wrist
inside the ellipsoid of half sizes `halfM` about `p`, turned by `q`, grown by `HEAD_MARGIN_M` on every axis, is on
his head; crown, cheek and pat are parted along the drawn head's own up (`CROWN_OVER_EYES_M`, `CHEEK_BELOW_EYES_M`
from `p`). Vince and Donnie wrote no `headDrawn` then and were read by `HEAD_TOUCH_M` of `world.men.<man>.head`;
they write one since the men's 8ff99f92 and are read as Sal is (THE STAND-INS WENT OUT below).

| Constant | Value | What it says | Changed to | Rough rows of tests/shop.drawnhead.test.ts that fail | Film rows that fail |
| --- | --- | --- | --- | --- | --- |
| `HEAD_MARGIN_M` | 0.085 m | How far the touch zone stands out of the drawn head's ellipsoid | 0 | "the crown / the temple: … 20 mm off the drawn skin is said on Sal, once" (2) | the same two (2) |
| | | | 0.03 | NONE of the seven | NONE of the seven |
| | | | 0.14 | NONE of the seven | NONE of the seven |
| | | | 0.2 | "the crown / the temple / the nape: … 150 mm off the drawn skin is not said" and "the crown: … 20 mm …, once" (4) | the three at 150 mm and "the crown / the temple: … 20 mm …, once" (5) |

MEASURED Dec 7, 2026, rough 6:19 to 6:20 PM MT and film 6:51 to 6:58 PM MT, on the shop's cd110e06 merged with
Sal's second's 23c4796a (`halfM` 164.3, 242.9, 182.1 mm), `npx vitest run --project unit
tests/shop.drawnhead.test.ts -t "rough files"` (and `-t "film files"`) after each change, the file put back after
each. The number's reason is by the lead's bars (B2948: the slice within 15 mm, the
ellipsoid within 20 mm of the skin): over 55 mm and under 115 mm, 85 mm the middle. The rows hold it less tightly
than the bars do, between 0 and 30 mm below and between 140 and 200 mm above: the slice and the ellipsoid stand
nearer the drawn skin on these rows than the bars allow them to. UNKNOWN: the true edges, between 0 and 30 mm
below and between 140 and 200 mm above, on either tier.

The fourteen rows of tests/shop.drawnhead.test.ts read Sal as drawn (the head file's skin, laid on tick by tick),
not the slice: at the crown, a temple and the nape, on both tiers, a real wrist resting 20 mm off the drawn skin is
said once and one resting 150 mm off it is not.

The first table above is of af8eeb25, before this. Its rows of Sal ("a pat on Sal's bald head", "a hand … clear
over Sal's crown", "… at the height of Sal's mouth is a pat") are led to his head as drawn now and no longer read
`HEAD_TOUCH_M`; that table is NOT MEASURED again with the zones on the drawn head.

A HELD thing is at Sal by the same head (`manAt`): within `HEAD_REACH_M` (0.4 m) of `headDrawn.p`, the middle of
his head as drawn, where it was the table's stand-in eyes (`eyesOf`). MEASURED Dec 7, 2026, 6:49 to 6:50 PM MT, on
cd110e06 + 23c4796a, the row "the clippers … worked 0.19 m in front of Sal's face as drawn" of
tests/shop.by-hands.test.ts: the clippers stood 312 mm from the middle of his head as drawn and 457 mm from the
stand-in eyes; before, the shop heard nothing; after, `use.clippers.sides.sal`. Since Dec 8 (the cut rule, B3301 (4);
B3370) clippers at that place cut nothing, it is not in his hair: the clippers' row is led to the top of his head as
drawn (164 mm from its middle at the nearest, 323 mm from the stand-in eyes, MEASURED 1:42 AM MT), and the old place
keeps its witness by the hairspray, worked 0.19 m in front of his face as drawn (326 mm from the middle, 467 mm from
the stand-in eyes): `use.hairspray.spray.sal`; SEEN FAILING 1:43 AM MT with `manAt` tried at the stand-in eyes, where
the clippers' row passed. Sal's stand-in eyes stand 180 mm
from `headDrawn.p` on tick 30. STATED: the middle of the head, not his eyes as drawn (no slice gives those); for
Vince and Donnie `eyesOf` stays, 149 and 121 mm under the middle of their built heads on that tick.

## The shop asks for Sal's head as drawn only near him (`DRAWN_HEAD_ASK_M`; the lead's B3143, B3179, B3240)

The shop's first look at `world.men.Sal.headDrawn` is open only when a wrist or a held thing is within
`DRAWN_HEAD_ASK_M` of his eyes of the layout (`eyesOf`) OR of `world.men.Sal.head`; a night at rest asks 0 times.
The number is a sum, not a bare number (B3240 (1)):

| Constant | Value | What it says | Its measure |
| --- | --- | --- | --- |
| `HEAD_REACH_M` | 0.4 m | A held thing is at a man within this of the middle of his head (`manAt`) | (the first table above) |
| `DRAWN_HEAD_LEAN_M` | 0.45 m (0.42 until Dec 16, 2026: Sal's serve leans 433.1 mm on lead/gameplay 581f0651) | The furthest the middle of his head as drawn is taken to lean from his eyes of the layout | 405.5 mm at the most, Sal's take-off of a bought thing, tick 704 (the same middle 434.7 mm from `world.men.Sal.head` there, 289.3 mm in his serve) |
| `DRAWN_HEAD_ASK_M` | `HEAD_REACH_M + DRAWN_HEAD_LEAN_M` (0.85 m) | How near his eyes of the layout, or his stand-in head, a place must be before the shop looks | never smaller than the hands' gate (0.76 m, `HEAD_GATE_M` of src/hands/head-ball.ts where that file is on the tree) |

MEASURED Dec 7, 2026, night.later seed 1987, on Sal's second's a12e5c7c, tests/shop.drawnhead-asks.test.ts
(`npx vitest run --project unit tests/shop.drawnhead-asks.test.ts`, 7 rows):
- At 0.75 the row "never smaller than the hands' gate" failed (0.75 against 0.76; 9:30 PM MT), and a wrist 755 mm
  from his eyes of the layout and 930 mm from `world.men.Sal.head` asked 0 times (8 after).
- At 0.76 a thing 0.39 m from the middle of his head as drawn, on the side away from his eyes of the layout, was
  not at Sal on 58 ticks of his take-off (642 to 699), the thing up to 795.5 mm from his eyes of the layout (10:12
  PM MT). At the sum it is at Sal on all 888 ticks.
- THE LEAN'S BOUND: the row reads the greatest lean over the staged serve and take-off and fails by name over
  0.42 m. Seen failing 10:27 PM MT with the row's bar tried at 0.40 (405.5 mm against 0.4 m): a red by a lowered
  bar, not by a move. It prints the measured lean on every run.

UNKNOWN: any other move of his that leans his head further than the take-off does; only the staged serve and
take-off are read. The named fallback if a third move breaks the bound (B3240 (3)): a held thing asks with no
first look (the gate-free road), not taken today.

## DONNIE'S MULLET HANGS BEHIND HIS HEAD AS DRAWN (the lead's B3452 and B3482, 5; Dec 8, 2026)

`headDrawn.halfM` is the box of the head's SKIN; his hair reaches further back. His head's builder's measure
(agent/head-donnie cceda017, the film head at rest, in the node `donnie_head`): the hair under y -0.040 has its
middle at (-0.0003, -0.1013, -0.1916) and half sizes 0.1282, 0.0613, 0.0607, so its back stands at z -0.2523,
157 mm behind the middle of his head as drawn, where the skin's box is 142.1 mm deep. Running clippers are at
Donnie's hair inside the ellipsoid of his head as drawn grown by `CLIPPERS_BLADE_M`, OR inside that box
(`DONNIE_MULLET_BOX_M`) grown by `CLIPPERS_BLADE_M` on every side. No new bar: the box is his head's builder's, the
growth is the blade. The part is his mullet there (the box of his mustache is on the other side of his head).

| Row (tests/shop.by-hands.test.ts) | Seen failing | After |
|---|---|---|
| "running clippers brought behind Donnie's neck, 45 mm behind the back of his mullet … cut his mullet once, when the blade reaches it" | 3:14 AM MT: the blade reached his mullet (the clippers within 0.06 m of its box) on the lead's tick 118; the cut was heard on tick 141, when his head had come back to them. 3:15 AM MT with the back of the box tried at -0.2223 (the cut on tick 141) and at -0.3123 (the cut on tick 106, the clippers 116 mm from the box) | the cut on tick 118, the clippers 55 mm from the box |

STATED: the hands brought the clippers to 25 mm behind the box where 45 mm was asked (the held clippers stand off
the wrist and the hand turns a little on the way); the clay hand was held back on 0 of 60 ticks.

BOTH TIERS, ONE BOX (the lead's B3505 (6): "if they differ by more than 10 mm on any side, the rule reads the tier's
own box"). MEASURED Dec 8, 2026, 3:43 AM MT from the two files of the tree (tests/shop.by-hands.test.ts, "the box of
his hair under y -0.040"; the film's node `hair`, the rough's points of `_PART` 6), in the node `donnie_head`:

| Hair under y -0.040 | min | max | points |
|---|---|---|---|
| film | (-0.1285, -0.1626, -0.2523) | (0.1280, -0.0400, -0.1309) | 2,415 |
| rough | (-0.1272, -0.1645, -0.2511) | (0.1288, -0.0403, -0.1304) | 577 |
| apart, mm (min x, y, z; max x, y, z) | 1.3, 1.9, 1.2 | 0.9, 0.3, 0.5 | |

The most is 1.9 mm, under 10 mm: the rule reads one box, the film's. Seen failing 3:44 AM MT, both rows, with the back
of the shop's box tried at -0.2633. STATED: the rough file names no part; 6 is taken as his hair by its bounds.
UNKNOWN still: the box of his mustache on the rough head (paint on the skin; no mesh or part of its own).

WHETHER AN ARM GETS THERE (the hands' builder's print, MEASURED by him 3:41 AM MT, src/hands/sleeve.ts and reach.ts;
no change): toward (1.073, 1.188, 0.021) the right shoulder over the seat is 1.248 m off and the left 1.554 m; by
the model's own body (0.56 m of arm, 0.35 m of lean at the most) the right hand is 0.34 m short and the left 0.64 m.
The hands' code holds no hand back by arm length ("the hand is where its source says, always"), so a source that
goes there is heard. UNKNOWN: a real seated player's arm and lean; he would have to stand or lean about 0.7 m.
A HAND THAT SHAKES ON THE EDGE between his mustache and his mullet (B3482): six crossings in 27 ticks raised
`clip.buzz` from Donnie 5 times, the gaps 3, 7, 3, 7 ticks, and `use.clippers.skin.donnie` once (the temper takes
the rest as one act). The page holds no rule for raising `clip.buzz` again (kit/12-SOUND.md, kit/13-SHOP.md,
sound/sounds.json: a row of kind `loop`, "while the clippers run"), so the count holds no bar.

## THE STAND-INS WENT OUT (the lead's B3339, Dec 8, 2026)

All three men write `world.men.<man>.headDrawn` since the men's builder's 8ff99f92 (Vince's and Donnie's `p` within
15 mm of the drawn head's middle on three nights since his b7923ddb, STATED by him). In a commit of their own the
shop's rules stopped reading `world.men.<man>.head` and `world.men.Donnie.mouth`:

| Gone | Was | Now |
|---|---|---|
| `HEAD_TOUCH_M` 0.13 m | a real wrist within it of `world.men.<man>.head` was on his head | inside the ellipsoid of his head as drawn grown by `HEAD_MARGIN_M` (0.085 m), as Sal's |
| `CLIPPERS_CUT_REACH_M` 0.19 m | running clippers within it of `world.men.<man>.head` cut his hair | inside the ellipsoid of his head as drawn grown by `CLIPPERS_BLADE_M` (0.06 m), as Sal's (B3404: no new number) |
| `MUSTACHE_REACH_M` 0.1 m | clippers within it of `world.men.Donnie.mouth` were at his mustache | inside his mustache's own box in the node `donnie_head`, grown by `CLIPPERS_BLADE_M` |
| crown and cheek by the room's height over `world.men.<man>.head` | | along the drawn head's own up from `headDrawn.p` |

A man whose system writes no `headDrawn`: no touch on his head and no cut is heard by the shop's own measure; the
hands' witness (`blockedBy.man`) still names a pat on him. KEPT, each the lead's to turn: `manAt` falls to his eyes
of the layout (the table's, not the puppet's); and the second side of the first look's gate still reads
`world.men.<man>.head` within `DRAWN_HEAD_ASK_M` (a guard's side with a row of its own, not a rule that places
anything). UNKNOWN: no row plays a night whose man writes no `headDrawn`.

MEASURED Dec 8, 2026, 2:51 AM MT (night.later seed 1987): on tick 30 the stand-in head stood 54.6 mm (Vince) and
46.8 mm (Donnie) from `headDrawn.p`; over 6,000 ticks `world.men.Donnie.mouth` stood 27.9 to 337.5 mm from the
middle of his mustache as drawn. tests/shop.touch-again.test.ts is led to Donnie's crown as drawn and counts "on him"
by the ellipsoid grown by `HEAD_MARGIN_M`; MEASURED 3:07 AM MT, its guards still fail when the shop's numbers are
changed: `TOUCH_AGAIN_SECONDS` at 0.001 (1 of 4 red) and at 60 (2 red), `REST_HAND_MPS` at 0.0001 (1 red).

## `HEAD_TOUCH_M` was a stand-in (the lead's B2911, 2), for Vince and Donnie alone (GONE: the section above)

The hands' ball of a man's head stood at the table's stand-in eyes (`eyesOf`, the layout), 0.12 to 0.17 m under
the middle of the built head (MEASURED, night.later seed 1987, tick 60: Sal 1.1218 against 1.2912, Vince 1.2000
against 1.3493, Donnie 1.1770 against 1.2941), so a hand on the built crown is held back by nothing and
`blockedBy` names no man there. Until the hands' ball stands at the built head (the hands' bdb61808, not on the
join as of this note), `HEAD_TOUCH_M` hears that hand by the shop's own measure. Its 0.13 m is the hands' old
radius. It is struck in the commit that takes the hands' head ball under the shop's branch: `blockedBy.man` alone
is the witness again, and the guard is that the two crown rows pass with it out.

## THE NEAR SIDE OF HIS MULLET, FROM A SEATED ARM (the lead's B3517 (6), Dec 8, 2026)

MEASURED 4:05 to 4:07 AM MT by the row of tests/shop.by-hands.test.ts ("by a seated arm of the hands' model"): the
right shoulder over the seat is (0.200, 1.040, 0.900) (src/hands/sleeve.ts, shoulderOf); the place of his mullet's
box nearest it is (0.892, 1.129, 0.130) in the room, (0.128, -0.163, -0.131) in his head's own file (its lower
front corner on his left), 1.039 m from the shoulder. The clippers stand 82 mm off the wrist. The model's arm is
0.56 m of bones and 0.35 m of lean, 0.91 m; the wrist was wanted 0.986 m out. Led to the end of that arm, the middle
of the clippers comes within 76 mm of the box and 88 mm of the skin of his head as drawn: the blade (60 mm) ends
16 mm short of the box.

SEEN FAILING first: the shop said `use.clippers.mullet.donnie` with the clippers 83 mm from the box and 97 mm from
his skin. The box was grown by the blade on each axis by itself, which lets in a place off a corner up to 104 mm
from it. Now the blade reaches a box when the place is no further than the blade from it, measured straight (both
boxes: his mullet's and his mustache's). After: the shop says nothing on that lead.

UNKNOWN: a real player's arm and lean. The corner of the box is a corner of a box, not of the hair: whether hair is
there is not read.

