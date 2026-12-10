# The skin's fine stipple, at rest and at the look: the read, then bars as words

hands_unit_twentyfive, Dec 10, 2026, 02:38 MT. Mine, not in force: no bar here is a bar of the build until the lead
says so. Scripted hands alone. Reads of pages and of the files; copies of the approved pictures under /tmp alone; no
picture kept, pushed or sent. Rulings B5741, B5746 (the read of the hands at rest and at the look against copies of
H3, H4 and H5, for the worst difference that lies in the hands' files alone and is not a hold; bars in words after
it) and B5677 (3), (4) (words, push, then ONE build on scratch in the hands' files alone).

## What was read (all MEASURED by me)

The measure (`grain_measure.py` beside this file): in a disc a tenth of the hand's width, each px's light over the
middle light of the square a 60th of the hand's width round it; the grain is 1.4826 times the middle distance of
that from its own middle (for an even grain, its spread).

| where | hand's width, px | grain |
|---|---|---|
| copy of H3, the open palm: the thumb's mound (400, 880); under the fingers (300, 760); the heel (290, 890) | 360 | 0.027; 0.018; 0.017 |
| copy of H4: the first hand's back (350, 760) and (400, 800); the fourth hand (1990, 720) | 360, 330 | 0.014; 0.015; 0.024 |
| the copies' grey ground, H3 (620, 700), H4 (500, 300): the pictures' own noise | | 0.006; 0.006 |
| ours as it stands (ad2d9f1e), frame 400, the backs at rest (1105, 1030) and (1620, 1030), film and rough | 220 | 0.000; 0.000; 0.000; 0.000 |
| ours as it stands, frame 1500, the fan's hand: the palm (2150, 980); the heel (2190, 1040); the mound (2230, 950), film and rough | 300 | 0.000 at all six |
| ours, the felt beside the hands (1360, 700), frame 400, film | | 0.031 |

- 9 in 10 px of our skin stand within 0.000 to 0.011 of the light round them; of the copies' skin within 0.025 to
  0.048.
- The copies' grain is fine: against a square of 3 px it reads 0.011 to 0.020 already, and px side by side are alike
  by 0.46 to 0.90 at 1 px, 0.15 to 0.82 at 2 px, 0.05 to 0.62 at 4 px. Against a 20th of the hand's width it is 1.14
  to 1.54 of what it is against a 60th.
- The kit (kit/03-METHOD.md, the clay): "with a fine stipple, small dents, tool marks and soft seams as real surface
  detail at the size the sheets show (sculpted where it is large, a height and normal layer where it is fine), never
  a noise pattern laid evenly over everything".
- The cause, read in the files: `build_hands.py` writes a stipple into the clay's height (220 cells across the
  picture, 0.12 of the height) and from it the normal picture; the film file's `clay_normal` holds a fine lean of
  0.0086 (spread, each way), one step of the picture's 8 bits; the material takes 0.20 of it: 0.0017. The colour
  picture holds none (0.0002). On the page that is under one step of the light. The page draws a grain where a
  material holds one (the felt 0.031).
- Not a hold, not the light: it lies in `build_hands.py` and the two tiers' normal pictures.

## The bars, as words

Where: stills from the seat's eyes, 2720 wide, seed 1987, both tiers; frame 400 the two backs at rest, discs at
(1105, 1030) and (1620, 1030), hand's width 220 px; frame 1500 the fan's hand, discs at (2150, 980), (2190, 1040)
and (2230, 950), hand's width 300 px.

- (G1) the grain at each of the five discs, each tier: 0.010 to 0.030.
- (G2) not laid evenly: over a tier's five discs the largest grain is 1.25 or more of the least (copies 1.63 over
  H3's three, 1.75 over H4's three).
- (G3) fine, no blotch: at each disc the grain against a 20th of the hand's width is no more than 1.6 of the grain
  against a 60th.
- (G4) the skin's light and colour stay: each disc's middle light within 2 in 100 of what stands, its middle
  saturation within 0.01.
- (G5) no line made: in the palm's disc of the palm's bars ((2145, 972), a fourth of the hand's width) the share of
  px a 14th darker than the skin round them stays within 0.005 of what stands (0.007), and the count of lines a 12th
  of the hand's width or longer does not rise.
- (G6) the page elsewhere: at both frames every px that differs from what stands by more than 8 of 255 lies on the
  two hands' skin.
- (G7) the files: film `clay_normal` alone, rough `rough_sheet_normal` alone and inside the skin's place of the
  sheet alone; every other picture and every mesh byte for byte; carried by the committed `swap_sheets.py`.
- (G8) tsc 0; the hands' group with the same five red rows and no other; the skin test 2 of 2; every file under
  10 MB.

## The one build, and its forecast before it

In `build_hands.py` alone, carried into the four files by `swap_sheets.py`: beside the height the normal picture is
made from, a second stipple of 160 cells across the clay's picture (1.2 mm on the skin, 3 px of the page at rest, 4
at the look), its share of the height 4.5 at the film tier's 1024 px (half that at the rough tier's 512, the same
lean on the skin), 0.65 to 1.31 of that by place (the clay's own broad field). By a sum that gives the film
picture a fine lean of 0.25 (spread) and the material 0.05. The colour, the roughness, the material's 0.20, every
mesh and the shade pictures are not touched.

Forecast, each a guess: what share of a lean the page shows as light is UNKNOWN until read (the light's own mix and
the page's smoothing of a picture drawn small); I reckon 0.15 to 0.65, so the grain 0.008 to 0.033. Film at the
look likely inside (G1); at rest lower by the smoothing, 0.005 to 0.020, and may be NOT MET; rough lower still and
likely NOT MET. (G2) UNKNOWN. (G3) to (G8) forecast MET.

If any bar is NOT MET it stays on scratch and I report; no second build without the lead's word.
