# The darts turned to the line of sight: the bars, as words, before the trial

Written by the table's second builder (/root/table_builder_twentyone) on Dec 9, 2026, before any code of the
trial and before any row is written or touched. The lead's B5254 (1) allows ONE trial; this file is its bars.
Nothing in this commit changes the game: it is this one file.

## What is not met today (MEASURED by me, print b5183.4.darts.print.txt, not checked)

Between the tails of neighbouring darts of one order, from the seat: 0.00 px at 13 of the 15 places of the
darts' list, with both cameras (the looked-at one and the still's), on a seat still of 2720 x 1530 px. The
three darts lie 20.00 mm middle to middle (the kind's 12 mm and SERVE.besideM 8 mm). Headset: UNKNOWN.

## The bars (the lead's words, B5254 (1))

"the order turned to the line of sight within 5 degrees with a spacing for the darts' kind alone (the dice and
every other order untouched), the darts' list of places made again alone, every row that turns printed by name
before anything is offered"

The bar they serve is the lead's of B5183 (4): 3 px between neighbour tails from the seat.

## How each bar is read (mine)

1. Turned to the line of sight within 5 degrees. For every place of the darts' list: the turn that lays the
   darts' length, seen from above, along the line from the seat's eye (0, 1.2, 0.898 m) to the order's own
   middle is -atan2(x, 0.898 - z) about +y, or that and 180 degrees (tails away from the seat or toward it).
   The place's turn in the list is within 5.0 degrees of one of the two.
2. A spacing for the darts' kind alone. The darts' step from middle to middle is a number of their own, named
   for them. SERVE.besideM stays 8 mm. For every other order the outline (orderKind) and every thing's step
   (memberStep) are the same numbers as on ab14c7dc, read by a row for each item of the menu.
3. 3 px between neighbour tails. At every place of the darts' list as made again, laid by the table's own
   rule and drawn by the shop's own drawer, each of the two pairs of neighbour tails is 3.00 px apart or more
   on a seat still of 2720 x 1530 px, with the looked-at camera and with the still's camera.
4. The dice and every other order untouched. In src/scenes/table/serve-places.json every list but the darts'
   is the same to the byte as on ab14c7dc (the file's lines of the other 17 items, compared whole).
5. The darts' list made again alone. By the table's own maker of lists (pipeline/table/make_serve_places.ts)
   for the darts and no other item; as many places as today (15) or more, none over placesTriedMost (20);
   every place holds the rows of tests/table.serve.places as they stand.
6. Every row that turns printed by name before anything is offered. The table's group
   (`NO_COLOR=1 npx vitest run --project unit --project nights tests/table.`) and the rows of other owners
   that name a dart are run on the trial's commit with 0 changes; each row that is red there and green on the
   line is printed with its file, its line and whose it is. Nothing is offered before that print.

## The forecast, before any build (MEASURED by me, not checked by the first builder)

On 562ef723 with 0 changes (the game's code is ab14c7dc's), by untracked probes taken out again
(`NO_COLOR=1 npx vitest run --project unit tests/zz_dartsight.test.ts`, 12:50:16 to 12:53:34 PM MT, exit 0,
197.42 s). The raw print is b5254.1.dartsight.562ef723.raw.txt on stills/table_builder_twentyone.

| the least spacing for 3 px, middle to middle | tails away | tails toward |
|---|---|---|
| at the turn to the line of sight itself, today's 15 places | 20.00 to 20.14 mm | 20.00 to 20.05 mm |
| at every whole degree within 5 of it, today's 15 places | 22.61 mm at most | 22.73 mm at most |
| the same on a grid of the felt (24 points, -5, 0, +5 degrees) | 22.62 mm at most | 22.77 mm at most |

The greatest is always at 5 degrees off. So the spacing that holds bar 3 wherever bar 1 holds is 22.77 mm or
more. The trial's number, unless the lead rules another: 24.00 mm middle to middle (12 mm between the darts'
outlines; today 8), the order's outline 60.00 mm broad (today 52.00). The dice stay 8 mm apart.

Not in the forecast: no list is made, so whether 15 places are found for an outline 8 mm broader is UNKNOWN.
The heads of men, glasses, chips and cards between the eye and the darts are not in the sums. The eye is one
place; a head that leans is not swept. The bar is read at 2720 x 1530 px; at half that size 3 px is 6 px
here, and that was not swept within 5 degrees.

## The rows forecast to turn, and whose (STATED from reading the files' names and lines; nothing was run)

- tests/table.serve.places, the darts' rows: the list is made again. The table's.
- tests/table.serve.promises line 290 (SERVE.besideM at least APART): holds, the number is not touched.
- tests/table.serve.arcs, tests/table.freeplace, tests/table.floor-places, tests/table.made,
  tests/table.takeoff, tests/table.bought, tests/table.bought.spread: each names the order's outline or lays
  darts in a night; any that turns is printed by name. The table's.
- tests/shop.dartsapart.browser (cloth between the flights at the first place of the darts' list; no corner
  further out of the order's outline than today), tests/shop.cap, tests/shop.takeoff-table and the shop's
  pinned nights (tests/shop.nomoney.pins.json): the shop's. I do not touch them; the shop's builder is told
  each number through the lead.
- Touches: src/scenes/table/bought.ts (the darts' own spacing in orderKind and memberStep),
  src/scenes/table/serve-places.json (the darts' list alone), pipeline/table/make_serve_places.ts only if it
  cannot make one item's list alone. All the table's, mine in this trial. src/shop is not touched.

No bar is moved. The trial is one; if a bar is not met it is printed red by name and goes on the NOT MET list.

## A note added after the bars (the lead's B5317 (1), Dec 9, 2026; no bar is reworded)

The list of files under "Touches" above is short by two. A read of the darts' list for the 60 mm outline
(print b5296.4.dartplaces.print.txt, MEASURED by me, not checked by the first builder) found that the trial
would also change:

- src/scenes/table/landing.ts: `landingFor` tries a box in the twelve turns of `LANDING.turnsDegrees`; the
  turn of the line of sight at each place is none of them.
- src/scenes/table/serve-list.ts: it makes the darts' list (`makeServePlaces`), and with it the file
  src/scenes/table/serve-places.json.

Both are the table's. Made so, the darts' list holds 9 places, not today's 15 (the other 17 lists are the
same); the forecast above had left the count UNKNOWN ("no list is made").

The lead's ruling on it, B5317 (1): "The turned-places trial is closed unbuilt on that count; the darts stay
NOT MET by 0.00 px at 13 of 15 places." Nothing of the trial is built. What the outline meets at each place
not kept is in the print b5317.1.dartlost.print.txt (MEASURED by me, not checked).
