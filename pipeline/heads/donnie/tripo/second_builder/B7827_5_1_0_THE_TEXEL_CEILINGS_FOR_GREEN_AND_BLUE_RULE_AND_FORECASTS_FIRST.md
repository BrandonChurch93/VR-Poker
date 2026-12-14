# B7827 5 (i), second of the three: the texel ceilings for green
# and blue. Rule and forecasts first

Written 12:21 PM MT, Dec 14, by Donnie's head's second builder. A sum
on the page's two head files as they stand in the tree (read
only). No start, no copy opened, nothing painted, no head file
made, no line typed.

5 (i), FIRST OF THE THREE (why the two U differ on the jaw box)
is answered already: papers 3eaee61f7 (by file, a knee) and
db9c49a8e (by sum: undone at scale 1.00 the two U agree within
0.023). Nothing more is written on it here.

WHAT IS NOT HELD (B7803_2_1; B7809_1_2). My searches pushed the
cheek's green and blue by 0.80 to 2.40 and never asked whether a
texel of the paint can carry it: a channel ends at 1.0.

MISSES, first. NOT BLIND: b7809_make.reads.json is read. At
(1.35, 1.65) the blotch's texels clip in red on 0.0204 (film)
and 0.002 (rough) and in green and blue on none; their greatest
new green and blue are 0.4257, 0.4124 (film), 0.3870, 0.3725
(rough). By hand the blotch's first clip in green lies near
factor 3.88 (film) and 4.26 (rough).

RULE, tool b7827.ceil.py, pushed and parsed before it is run. It
runs b7809.make.py's own lines up to the jaw's weight (the
blotch, the cheek patch's weight, the boxes' texels) and writes
no head. A texel of linear value L and weight w clips in a
channel when L (1 + w (f - 1)) is over 1.0: its ceiling is f =
1 + (1 / L - 1) / w. By channel and tier, on the blotch's
texels, the cheek patch's (weight over 0), the cheek box's and
the jaw box's: the LEAST ceiling (the first texel clips) and the
ceiling at which 5 in 100 clip (the bound of B7816_0). Beside:
the share clipped at the least setting (CHECK: red on the blotch
0.0204 film, 0.002 rough) and at the grid's most (2.40).

FORECASTS.
F204. Green and blue, the cheek box's texels, both tiers: the
first texel clips at a factor from 2.0 to 4.0; the ceiling at 5
in 100 is over 2.40, the grid's most.
F205. Green and blue on the whole cheek patch (weight over 0):
the first clip is UNDER 2.40 on film (the grown edge reaches
brighter skin), yet under 1 in 100 of its texels clip at 2.40.
F206. Red: on the cheek box's texels the ceiling at 5 in 100
lies from 1.35 to 1.60 on film; the first clip is under 1.35.
F207. The jaw box's texels: green and blue first clip over 2.0
on both tiers (the grid's most for the jaw was 1.10); red over
1.2.
