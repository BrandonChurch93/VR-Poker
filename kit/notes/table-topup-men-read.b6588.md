# The read: Vince's and Donnie's top-ups as drawn, Sal's hold at his, the ways on paper, and a cast of the looks (B6588)

Table's first builder, Dec 11, 2026. Scratch only. Nothing built, offered, laid; no bar moved; no line of any
tree changed. Forecasts: `table-topup-men.b6588.md` (df8871b8) and `table-cast-looks.b6588.md` (c7db83fb),
both pushed before their runs. One process at a time; disk 2,124 MB throughout, floor 700. Headset: UNKNOWN
against every seconds number. Logs and tools: `stills/table_builder_twenty/b6588/`.

## Misses first

- Forecast (a) 5, a guess: "the nearer hold's least distance while the stacks move, over 60 mm for each of
  the four". MISSED on all four: 7.9 mm (Donnie, seed 4), 44.4 mm (Vince, seed 4), 45.6 mm (Donnie, seed 10),
  5.3 mm (Vince, seed 20). 31 of the 69 stacks have a hold of their man's within 60 mm on some tick of their
  way. No hand is stated at any of them; the hold is in his next action's push (call or raise) by then.
- Forecast (4) 3, a guess: "some look of Sal's stands under 4 ticks". MISSED: 0 of 824 looks on seed 2 and 0 of
  1,450 on seed 1987 stand under 4 ticks.
- No other line missed.

## (a) Vince's and Donnie's top-ups as drawn, 0743e0b4, night.first, silent lengths (MEASURED)

| | Donnie, seed 4, not late | Vince, seed 20, not late | Vince, seed 4, late | Donnie, seed 10, late |
|---|---|---|---|---|
| stacks | 16 | 19 | 18 | 16 |
| first tick, stamp written, his "top up" cut | 20,864, 20,864, 20,888 | 30,736, 30,736, 30,760 | 23,925, 23,928, 23,956 | 22,429, 22,432, 22,460 |
| a hand's steps stated | none | none | none (goes alone) | none (goes alone) |
| first drawn | 20,865 all | 30,737 all | 23,929 all | 22,433 all |
| first moves | 20,883 to 20,943, one stack every 4 ticks | 30,743 to 30,815, one every 4 ticks | 23,930 all | 22,434 all |
| stacks that first move at or after the cut | 14 of 16 | 14 of 19 | 0 | 0 |
| largest step | 23.1 to 26.3 mm | 22.2 to 27.8 mm | 32.5 to 37.8 mm, on the first move | 34.2 to 36.7 mm, on the first move |
| nearer hold while they move, least | 7.9 to 160.6 mm | 5.3 to 121.2 mm | 44.4 to 139.6 mm | 45.6 to 165.4 mm |
| stacks with a hold within 60 mm | 8 | 10 | 9 | 4 |
| still moving at the window's end (first tick + 100) | 3 | 3 | 1 | 1 |
| run | 75.0 s | 87.5 s | (same run as seed 4) | 84.8 s |

Forecast beside: lines 1, 2, 3, 4 and 6 held (steps "none" / "goes alone"; late first drawn written + 1, first
moves written + 2; not late first drawn first + 1; no step over 60 mm, largest 37.8; runs under 110 s). Line 5
missed, above. The probe's own last line red on all three, as forecast.

Second road for first moves and largest step (awk on the raw lines, not the reader): the same numbers on all
four. The hold numbers have one road only.

Limits: one top-up of each sort for each man; the window ends 100 ticks after the first tick with 8 stacks
still on their way, so "least" is least inside the window. At a not-late top-up the man's "top up" as first
written was to last 84 ticks (Donnie) and 104 (Vince); it is cut at 24.

## (b) Sal's drawn arm at his squeezed top-up, seed 10

By file (STATED by the code of 0743e0b4):
- `src/scenes/sal/built/played.ts`, `performanceAt`: the drawn clip is named by the action in his slice. From
  28,868 his slice says "ante", so the top-up's clip is CUT there; it does not play on.
- `stepTicksOf`: the top-up's clip is squeezed to the span given, (24 − 2)/24 of a tick a step, and the pose
  changes on whole puppet steps only. In 24 ticks the last step drawn is step 21. The clip's steps by
  `handsteps.ts` line 170: wallet_out at 16, chips_grab at 24. So as drawn he reaches the wallet step from
  tick 16 of the action (28,860) and never reaches the chips step. tests/scene.sal.ended-pace row 1 says the
  same: "the top up of 24 ticks stands at step 21".
- `src/scenes/sal/built/handsteps.ts` line 282: the giver squeezes the same clip to 52 ticks whatever span is
  given: touch at + 34, let-go at + 52. Its comment says "in lockstep with `performanceAt`"; they are in step
  for a span of 54 ticks, not for 24 or 28.

As drawn (MEASURED, the print of this run; his 20 things move as before, forecast 7 held):

| tick | what | his R hold (x, y, z) mm | R hold to the 19 stacks |
|---|---|---|---|
| 28,860 | drawn clip at the wallet step | (−191.7, 878.3, −475.2) | not drawn |
| 28,867 | last tick of the drawn top-up | (−209.4, 858.4, −402.9) | not drawn; 127.7 to 186.6 mm from where they land |
| 28,868 | "ante" begins, the cut | (−208.9, 869.4, −401.7) | not drawn |
| 28,870 | the 19 first move | (−208.7, 871.8, −400.9) | 156.0 to 162.5 mm |
| 28,873 / 28,874 | nearest | | 68.4 to 103.2 mm |
| 28,878 | the stated touch | (−213.1, 876.6, −398.3) | 118.4 to 150.4 mm; 135.6 to 194.6 mm from where they land |
| 28,896 | the stated let-go | (−224.0, 896.2, −346.6) | 150.8 to 177.1 mm |

His R hold moves 77.0 mm from 28,860 to 28,867, 6.1 mm from 28,864 to 28,867 and 19.1 mm from 28,867 to
28,878. Forecast 8 (a guess) held: the hold is nearer the landing place on 28,867 than on 28,878 on 19 of 19,
by about 8 mm. The 19 are first drawn on 28,869 at (−27.5 to −33.8, 916.1, −469.6 to −478.1), 196.4 to 199.1 mm from his hold.

## (c) On paper only: the ways the top-up could be set right. No way is named as mine.

Owners by the kit's list: kit/05-ARCHITECTURE.md line 29 gives one folder a unit; parts/PARTS.json rows
`sal.action.top-up-his-money`, `vince.action.top-up-his-money`, `donnie.action.top-up-his-money` are units sal,
vince, donnie, state stand-in, by rules_builder, files none. No row names `src/scenes/sal/puppet`,
`sal/built/handsteps.ts` or `src/scenes/men/reach.ts`, so each builder's name is UNKNOWN by the list.

| way | files, owner | what changes on a night | checks forecast to turn | what it leaves |
|---|---|---|---|---|
| 1. Sal's giver reckons the top-up by the span given, as his drawn clip does | `src/scenes/sal/built/handsteps.ts` line 282; unit sal | Sal's 19 top-ups of seeds 1 to 24: the stated touch falls at + 16 (28,860 on seed 10), inside the 24 ticks, where his drawn hold is at the wallet step | the found fault "8 ticks before their stated touch" would not be found; tests/scene.sal.b720-hand-rule's rule "0 touch > cutAt" would hold on seed 10, which it does not read today (28,878 > 28,868); tests/scene.sal.handsteps line 186 UNKNOWN | the chips step (24) is never drawn in 24 ticks, so a let-go must be said on step 21 or the stacks go alone from the cut; his hold on 28,867 is 127.7 mm at least from where they land |
| 2. As 1, and the drawn clip reaches its chips step inside the span | as 1, and `src/scenes/sal/built/played.ts` `stepTicksOf`; unit sal | as 1, and his hand is drawn at the chips step on the last puppet step | as 1; tests/scene.sal.ended-pace rows 1 and 2 red by their letter ("step 21") | whether the hold at step 24 is within 60 mm of the pile: NOT READ |
| 3. The men's system gives a top-up its whole length before the next order | `src/scenes/sal/puppet/system.ts` lines 734 to 739; folder sal, owner UNKNOWN (B6397) | all 63 top-ups of seeds 1 to 24 (Sal 19, Donnie 30, Vince 14): the top-up lasts 54 ticks for Sal (84 and 104 as first written for Donnie and Vince), the order behind it begins 26 ticks or more later | tests/men.squeeze, tests/men.reach-aftertopup, and every check pinned to a tick after the first top-up of a night: UNKNOWN which, none read | whether the game waits for the man: NOT READ; the money's sound moves with it |
| 4. The men's giver states a hand at Vince's and Donnie's top-ups | `src/scenes/men/reach.ts` lines 58 and 1053 to 1054; folder men, owner UNKNOWN by the list | their 44 top-ups: the stacks wait for a touch and ride a hold | tests/men.reach (4 red by name today), tests/men.moneyhand, tests/scene.men.holds: UNKNOWN | at 24 ticks the same squeeze as Sal's unless reckoned by the span given; whether their top-up clips hold a touch step: NOT READ |
| 5. The table keeps a top-up stack waiting for the stated touch though the action is cut | `src/scenes/table/onmove.ts` lines 157 to 184; unit table | Sal's 19: the stacks appear at + 34 and ride the giver's track | none of the table's forecast to turn green by it | not a way that sets it right alone: from 28,868 his drawn arm plays the ante, and his hold stands 118.4 mm or more from them as drawn on 28,878 |
| 6. The ante beside a top-up waits for his "ante" | `src/scenes/table/landing.ts` (the stamp); unit table; no mend before the lead's word | the ante's stack (stamped under "top up", goes alone at + 2 with no hold within 267.6 mm) would go in his ante | this is the found "stamp taking an action not the kind's own"; the checks of the stamp trial, scratch only | Sal's ante's own giver at a 24-tick ante: NOT READ |

Ways 1 and 4 touch one file each; way 3 touches every night's ticks. Which way: the lead's.

## (4) A cast by another road of the second table's "4 ticks between two looks" (his mail of 4:12 PM)

My road: a probe of my own on his line ab14c7dc that reads Sal's lookSince off the live world on every tick
of the night (no copy of the world, no cut rule, none of his printed lines), then meets his 61 cut ticks.

| | seed 2 | seed 1987 |
|---|---|---|
| ticks of the night, his print and mine | 71,492 and 71,492 | 122,309 and 122,309 |
| his cuts where the look begins on the cut | 24 | 37 |
| of those, a look of mine begins on the tick | 24 | 37 |
| the look before and its first tick the same as his line | 24 | 37 |
| least stood before a cut | 4 at 12,716 | 4 at 70,716 and at 115,248 |
| next | 8 at 20,272 | 8 at six cuts: 26,892, 36,200, 42,716, 66,040, 98,116, 101,568 |
| all looks of the night: number, under 4 ticks, of 4 ticks | 824, 0, 18 | 1,450, 0, 22 |
| run | 18.8 s | 32.7 s |

Forecast 1 and 2 held (24 of 24, 37 of 37; 4 at the three ticks he names, 8 at the two he names, none under
4). Forecast 3, a guess, missed, above. Forecast 4 held. His mail names 101,568 for the 8 of seed 1987; five
more cuts of that night stood 8 by his own lines and by mine. Whether his paper names them: NOT READ, I hold
his mail and his out prints, not his paper. Limit: both roads read the same field of the same world, so the
cast shows his reading of his print, not that the field is what the page draws.
