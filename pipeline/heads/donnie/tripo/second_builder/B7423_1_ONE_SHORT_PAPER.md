# B7423 (1): one short paper, by file, zero page starts

Pushed before anything else. Records: `b7423_model.reads.json`
(target 2.153, the pushed rule's) and
`b7423_model.target_2.1529.reads.json`. Tool:
`b7423_model.driver.py`. Nothing MET.

MY MISSES FIRST. (1) The model's driver ran three times where my
rule said once: its first run counted 2,203 px at red times 1
where still A has 2,144 (shown px were not rounded to whole
levels); mended, pushed, run again. (2) I gave it the target
2.1529 where my pushed rule says 2.153; the two name different
values (0.66 and 0.67), so it ran a third time with 2.153. The
pushed rule stands: 0.67. (3) Each run took 5 s; in my forecast.

## (a) The box's three means at the front cheek, one rule

Rule: mean of the px levels over the box, red, green, blue.
The last two columns: the same scaled so green is the copy's.

| what | red | green | blue | scaled red | scaled blue |
|---|---|---|---|---|---|
| F3's copy, px 640..780 x 390..500 | 174.6 | 122.4 | 109.1 | 174.6 | 109.1 |
| drawn as it stands, still A, 897 px | 226.3 | 137.9 | 108.7 | 200.9 | 96.5 |
| drawn at red times 0.8, run X, MEASURED | 212.4 | 136.4 | 107.5 | 190.6 | 96.5 |

The drawn cheek is BRIGHTER than the copy's in red and green and
level with it in blue; scaled to the copy's green it is 26.3 over
in red as it stands, 16.0 over at 0.8, and 12.6 under in blue at
both. Red times a number does not move the blue.

## (b) By my MODEL: the value within 5 percent of 2.153

Limit 2.153 x 1.05 = 2.2607. NAMED, the largest value at or under
it: **red times 0.67**, MODEL's H at the front cheek 2.2606.

| red times | H cheek | cheek's means | scaled red, blue | count | of A's stay | H A's px |
|---|---|---|---|---|---|---|
| 1 (still A) | 2.8282 | 226.3, 137.9, 108.7 | 200.9, 96.5 | 2,144 | 2,144 | 3.6808 |
| 0.8 MODEL | 2.5238 | 212.0, 136.0, 107.2 | 190.8, 96.5 | 833 | 785 | 3.0067 |
| 0.8 MEASURED | 2.5201 | 212.4, 136.4, 107.5 | 190.6, 96.5 | 721 | 673 | 2.9332 |
| 0.67 MODEL | 2.2606 | 200.0, 135.0, 106.2 | 181.3, 96.3 | 551 | 484 | 2.5166 |
| 0.66 MODEL | 2.2393 | 198.9, 134.9, 106.2 | 180.5, 96.3 | 515 | 447 | 2.4775 |
| 0.60 MODEL | 2.0971 | not printed | not printed | not printed | not printed | not printed |

At 0.67, scaled to the copy's green: red 181.3, 6.7 over the
copy's 174.6; blue 96.3, 12.8 under the copy's 109.1. By the rule
I pushed (red within 10, blue no further than 15.6) I stand behind
0.67 for ONE reading. What I do NOT stand behind: that the blue
comes right. It stays 12.8 under at any red.
The first box's means by the MODEL at 0.67: 169.8, 119.3, 90.6.

## (c) What else Donnie's grade row colours beside his skin

- The row's grade is used at ONE place, `src/world/lights.ts`
  line 1343, in a walk that takes only meshes named "head" (line
  1334) under a node whose name holds "donnie" (lines 236-244).
  READ.
- Eyeballs, hair, upper and lower teeth: their own meshes and
  materials in the join's film head; NOT coloured by the row.
  READ (the file's mesh and material names).
- Inside the head's mesh, one material (donnie_clay_face): every
  texel that is bright and red over blue is coloured, skin or not.
  The mask is level 0.14..0.26 times red less blue 0.03..0.09,
  less the mouth's keep box (line 168). Of my kept later head's
  picture (b0983c35), 4,194,304 texels: mask over 0.5 on
  3,547,603; under 0.01 on 635,832; of 633,624 dark texels none
  over 0.01. READ. So dark brows, lashes, moustache: not coloured.
- WHICH texels are lips outside the keep box, lids, ears: NOT
  READ. No map of features in texels is on paper. They would be
  coloured where bright.
- The rough tier: the same row, no tier test on the grade. READ
  by file; NOT MEASURED by any run. A change of the row changes
  the rough head too.
- His hands' and neck's skin: a separate table,
  `MEN_BODY_SKIN_GRADE` (line 1607). READ as separate; its numbers
  NOT READ. With a paler face the join at the neck is NOT READ.
- Sal's and Vince's rows: separate. READ.
- Whether the join's film head's picture is the kept later head's
  picture (the model's mask comes from the kept one): NOT READ.

## (d) What other than the grade row carries H at the front cheek

- The lamp's bounce: made grey (run G), H 2.8282 to 2.6840, times
  0.949. MEASURED.
- The film's curve and gain: by MODEL it LOWERS H at the lit
  cheek, 3.157 before it, 2.828 after, times 0.896 (it raises H
  at the dark side, 2.566 to 3.681). No run without it.
- The men's grade as a whole: off (run K), H 2.8282 to 4.9339; so
  the grade as it stands already takes H times 0.573. MEASURED.
- The skin picture's own colour: its texel red over green is
  2.4015 at the forehead and 2.5629 over A's px; no run with a
  grey skin. NOT MEASURED at the front cheek.

## (2) The condition

0.67 lies in 0.50 to 0.79 and its means stand by my pushed rule.
So ONE start is made, red times 0.67, the same run switch, no
commit. The forecast is pushed before it, in STATE.

## (3) The side, one line

No, not blind: I would stand behind a box only if a script whose
rule is pushed first sets it from the copy's own dark runs and
skin's edge (rows as shares of pupil to moustache, columns as
shares of moustache's end to the ear's front, ending a fixed
count of rows over the jaw's line) and prints the box and no mean.
