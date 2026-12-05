# The player's hands: the fixed test views beside the approved pictures

Rendered from commit `70d77c0695a35eab97565731bf41b22e1d2174b8` with nothing changed (each picture's `.record.json` names it).
Made by `pipeline/look/bench/hands_tools/run_views.ts` (the views), `make_sheets.py` (the sheets) and `measure.py` (`metrics.json`).
Every sheet exists on the film tier (`_film`) and the rough tier (`_rough`). Build left, approved right, one scale.

| Sheet | What it shows |
| --- | --- |
| `hands_h3_*` | the five hands of H3 (open, pinch, fan, glass, cigar) beside H3 |
| `hands_h4_*` | the five hands of H4 (stack pushed, roll, lighter, peanut, beer bottle) beside H4 |
| `hands_seat_*` | the seat's view beside H5 |
| `hands_x3_fingers_*`, `_nails_`, `_knuckles_`, `_palm_`, `_pinch_`, `_cuff_`, `_cuff_button_` | 3x crops beside the same crop of the approved picture |
| `hands_seat_x3_right_*` | 3x from the seat at the right hand beside the same third of H5 |
| `hands_grips1..3_*` | each grip of `hands.coreGrips` holding its thing: top row palm to the viewer, middle row from the thumb's side, bottom row the approved picture of that grip where one exists |
| `hands_fan_*`, `hands_fan_close_*` | the view `hands.fan` and 3x of it (no approved picture beside it) |
| `raw/` | each whole frame as rendered (JPEG quality 92) with its record |
| `metrics.json` | the numbers below and the rest |
| `checks.json` | the merge, the type check, the build and the test run |

## The five largest differences from the approved pictures, worst first

All numbers MEASURED by `measure.py` or by the runner unless marked.

1. Whole-hand grips do not hold the thing as the approved pictures do. In the palm view the long axis of the roll, the
   glass and both bottles points at the viewer (90 degrees from the picture's plane); the approved pictures have them in
   the plane, leaning from upright by 10.6 degrees (glass), 16.1 (beer bottle), 59.1 (roll). Clay lies inside the held
   thing, deepest: whiskey bottle 45.7 mm, beer bottle 29.7, glass 15.9, roll 9.8, cigar 8.9, lighter 6.5, keys 4.0,
   lamp chain 3.9, die 3.3, banded stack 3.0, cigar cutter 3.0, bottle opener 2.0 (film tier; the rough tier is within
   0.6 mm of each). Fan and single card: 0.
2. The hand and the sleeve are one stiff piece: there is no bend at the wrist, so the sleeve cannot stand under a hand
   that is turned to a thing, and the thumb does not come across the palm to meet the fingers round a thing.
3. The clay's surface carries far less detail than the approved clay. Detail between 0.3 and 1.5 mm: palm 0.27 against
   0.81, finger 0.39 against 3.56. Detail between 1.5 and 6 mm (creases): palm 0.77 against 1.38, finger 0.60 against
   3.94. The approved hand has creases across each finger joint and across the palm, and a lip round each nail.
4. Shape of the open hand and of the sleeve. Tip to wrist 152.5 mm against 153.9. Width 110 mm below the tip 100.1
   against 110.6; width 140 mm below the tip 75.7 against 81.2; span across 124.5 against 134.7. The cuff button reads
   dark red where the approved one is brass (STATED from the pictures; no number yet). The sleeve's width is UNKNOWN:
   the measure gives 65.2 mm on the rough tier and 87.6 on the film tier for the same model, so it does not hold in
   this light.
5. The seat's view: each hand is far smaller in the frame than in H5 and the left hand stands dark (STATED from the
   sheet `hands_seat_*`; no number yet). The game itself still draws ball-and-stick stand-ins for the hands
   (`parts/PARTS.json`: all 27 `hands` rows are "stand-in"); the clay hands are drawn only on the bench pages.

Not a difference of the hands but in every studio sheet: the bench's light is dim and warm (backdrop 68 to 156 against
the approved 207; palm colour differs by 44 delta E, sleeve by 36.7), and a lamp shade shows at the top left of the
frame. Colour cannot be judged from these sheets until the open hand stands in the middle of the bench's card.
