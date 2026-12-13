# B7756, first on the list: THE PINK BLOTCH ON HIS CHEEK

Reads, named first in B7756_0 (f6d67c2fa): R1 my kept stills of the page,
film at rest and at the laugh, his head at twice its size, by my own
look; R2 the head's paint through the tool b7756.paint.py (5e20e6d9b,
pushed before it ran; output b7756_paint.reads.json) and src/world/
lights.ts l.1355 to 1478 by sed -n; R3 the tests' lines below. No start,
no test run, no line typed, the copy not opened. Nothing chosen.

## FOUND (by my look first, then by the read)

BY MY LOOK, the plainest thing from the seat: a pink blotch on the cheek
he turns to the seat, between the moustache and the ear. It stands at
rest and it is larger and redder at the laugh. It is the first thing
the eye goes to on both stills.

BY THE READ: it is IN THE HEAD'S OWN PAINT (the picture inside
donnie-head.film.glb, material donnie_clay_face, 2048 by 2048). The
paint's red over green, median, on the fit's px of film at rest: under
my CHEEK box 2.660; under PATCH 2.464; on his other skin 2.490. CHEEK
over other is 1.068: by the rule pushed with the tool (1.05 or more) IN
THE PAINT. And by my look at the paint drawn beside the still: its
reddest patch lies on the cheek where the blotch stands, and on the
lips, nowhere else.

The grade does not make it and cannot take it: the grade's mask (l.1463)
is 1.000 on the cheek and 1.000 on his other skin (medians), so the
grade multiplies blotch and skin alike. That is what the still of B7753
showed: red down from 1.92 to 1.2, the skin olive, the blotch still pink.

## MY MISS, corrected here

Paper B7753_4 (2b81ec4d8) and my mail on B7753 say my cheek box SITS ON
the blotch. It does not. The paint's reddest tenth (1,841 px) lies at
rest y -0.092 to -0.034 (median -0.049); my CHEEK box's median rest y is
-0.023, on the cheekbone above it. Only 0.045 of the reddest tenth lies
in the box, which holds 0.083 of the skin's px. The box takes the
blotch's upper rim. So my readings of "the cheek's red" in every paper
are of the cheekbone and the rim, NOT of the blotch; no reading I hold
is of the blotch itself.

Also: the paint's red over green goes with the still's red over green
only weakly over the face (r 0.319). On the page's still at rest the
picture's red over green is 1.353 under CHEEK (it clips there), 1.768
under PATCH, 1.504 on other skin: the light and the tone move the
picture's red more than the paint does. The paint puts the blotch
there; it does not alone set how red the cheek reads.

Not laid on the px: the points' colour (0.308, 0.198, 0.193 at least;
1, 1, 1 at most over the skin's points).

## THE LEAST MEND BY FILE (counted by pattern; NOT written, NOT chosen)

(a) ONE file, src/world/lights.ts, 13 lines: a block of the kind that
    stands for Vince at l.1466 to 1478 (13 lines; it caps the paint's
    red at 1.05 of its green inside a box on rest x, y, z, before the
    light), for Donnie without its "dark" line: 12 lines; and one tag
    in the key on l.1364: 1 line. The box by the read: rest x 0.004 to
    0.093, y -0.092 to -0.034, z -0.027 to 0.038 (the reddest tenth's
    tenth to nine tenths; it takes the lips too unless sgMouthKeep
    holds them out, as Vince's block does). The cap's number is NOT
    RECKONED: no sum of mine lays it on px.
(b) Or the paint itself, repainted: no line under src; a make of both
    heads of record. NOT COUNTED: I have not read what makes the paint.

## FORECAST BY TEST, for (a)

- tests/scene.donnie.mouth-tone.test.ts (l.29, 31, 45 to 48): GREEN and
  BLIND: l.31 hands paint_tone.py the grade and the mouth's box alone.
- tests/world.skin.grade.test.ts (l.94 to 123): GREEN and BLIND: it
  asks the key to hold "headSkinV3:donnie:" and the shader to hold
  three words; its boxes are typed numbers against typed numbers.
- tests/world.donnie.forehead-r240.browser.test.ts (l.219 to 221): it
  draws. ck/fh must stay 0.65 or over (l.29); a cap on the cheek's red
  lowers ck a little. UNKNOWN: I hold no run of it and no margin.
- So no test of record would SEE the blotch mended or come back.

No bar MET.
