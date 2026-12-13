# B7431 3 and 4: one short paper, by file, zero page starts

The rule was pushed in STATE at f9c041e94 before the read; the
tool `b7431_read.driver.py` was pushed before it ran; it ran
ONCE, 3.8 s, exit 0. Record: `b7431_one_read.reads.json`. Map
of the sets: `b7431_first_box_A_beside_the_sets.3x.png`
(263083c6). Nothing MET. No start was made.

MY MISSES FIRST. (1) My forecast that BLUSH over CHEEK would be
the SAME on the three stills FELL (0.910 and 0.843 of A's).
(2) My two sets beside the patch split mostly by LEVEL: CHEEK
is the brightest skin of the box, BLUSH is darker skin. I did
not foresee that. (3) I had looked at the pairs before I set
the rule; the sets are by number on still A.

## The sets, on still A alone, inside the first box

6,591 of the box's 7,171 px carry a skin sample of the fit.
- PATCH: 2,011 px, deep red by the red line (the other 133 of
  A's 2,144 carry no skin sample). Mean column 1,014: the
  cheek's SIDE; the normal's z mean 0.173.
- BLUSH: 1,527 px, the reddest third of the rest. Mean column
  979: the middle of the cheek, where the eye sees pink.
- CHEEK: 1,527 px, the least red third. Mean column 972, mean
  row 540: under the eye and beside the nose. The brightest.

## (a) The three means, and patch over cheek, on the stills

| still | set | means, px levels | H |
|---|---|---|---|
| as it stands | PATCH | 160.9, 87.2, 61.0 | 3.6954 |
| as it stands | BLUSH | 180.9, 99.3, 73.6 | 3.5717 |
| as it stands | CHEEK | 244.5, 181.2, 150.4 | 1.9404 |
| red times 0.8 | PATCH | 144.0, 86.5, 60.2 | 2.9454 |
| red times 0.8 | BLUSH | 166.7, 98.6, 73.1 | 3.0160 |
| red times 0.8 | CHEEK | 235.4, 180.4, 149.7 | 1.8009 |
| red times 0.67 | PATCH | 131.1, 86.1, 59.6 | 2.4257 |
| red times 0.67 | BLUSH | 155.3, 98.2, 72.7 | 2.5912 |
| red times 0.67 | CHEEK | 226.8, 179.9, 149.2 | 1.6706 |

Set over CHEEK, means made linear (red, green, blue), and in H:

| still | PATCH over CHEEK | in H | BLUSH over CHEEK | in H |
|---|---|---|---|---|
| as it stands | 0.395, 0.208, 0.150 | 1.9045 | 0.573, 0.312, 0.249 | 1.8407 |
| red times 0.8 | 0.337, 0.206, 0.147 | 1.6355 | 0.521, 0.311, 0.249 | 1.6747 |
| red times 0.67 | 0.298, 0.205, 0.146 | 1.4520 | 0.483, 0.311, 0.251 | 1.5511 |

NOT THE SAME: the H ratios fall to 0.859 and 0.762 of A's
(PATCH), 0.910 and 0.843 (BLUSH). So by the ruling's test the
grade row is NOT cleared. What the numbers do say:
- In green and blue the ratios do not move: the patch is a DARK
  place, a fifth of the cheek's green, on all three stills. The
  grade row's red does not make that.
- Only the red ratio falls. The patch's linear red follows the
  row nearly one for one (0.783 at 0.8, 0.639 at 0.67); the
  bright cheek's red sits at the top of the film's curve and
  gives way less (0.919 and 0.847).

## (b) The head's own colour picture under the sets

The face picture inside the join's film head (file db9ba1f1) is
b0983c35, the SAME picture as in my kept later head. Read to
memory; no copy kept. Texels under each set's px by the fit:

| set | texel means | texel red over green | texel level | mask |
|---|---|---|---|---|
| PATCH | 209.7, 136.6, 130.8 | 2.5629 | 0.3418 | 0.943 |
| BLUSH | 200.1, 120.2, 117.5 | 3.0442 | 0.2913 | 0.861 |
| CHEEK | 219.1, 141.6, 134.2 | 2.6289 | 0.3622 | 0.991 |
| front cheek, 897 px | 219.7, 128.8, 125.5 | 3.2487 | 0.3237 | 1.000 |

- PATCH over CHEEK in the picture: 0.975 in red over green,
  0.944 in level. The red line's patch is NOT in the picture's
  own colour (forecast HELD). On the still it is 0.21 of the
  cheek's green: the dark is the light's, not the picture's.
- BLUSH over CHEEK in the picture: 1.158 in red over green, 0.804
  in level. IN THE PICTURE by my rule (forecast HELD); by logs
  0.24 of still A's ratio of 1.8407. The front cheek's texels
  are the reddest read: 3.2487, 1.236 times the CHEEK's and
  1.353 times the forehead's 2.4015. The pink the eye sees is
  painted in the picture, and is not all of what the still shows.
- By MODEL (the light's sums, the film's curve taken back): red
  over green BEFORE the curve is PATCH 2.572, CHEEK 2.562, BLUSH
  3.099; AFTER it 3.695, 1.940, 3.572. Before the curve the
  patch and the cheek stand level; the curve lifts the dark px
  (times 1.437) and lowers the bright (times 0.757). The light
  alone, sums over skin: 1.26 to 1.31 on all sets.

## (c) What moved H at the front cheek, one line each

- The lamp's bounce: made grey, times 0.949 (2.8282 to 2.6840).
  MEASURED by run G. All lights together by MODEL: 1.2552.
- The film's curve and gain: times 0.896 (3.157 before, 2.828
  after). MODEL; no run.
- The skin picture's own colour: texel red over green 3.2487
  there; the grade row takes it times 0.7742 to 2.5151. By MODEL
  a grey skin gives H 1.4786, so the skin as graded carries
  times 1.913, the largest of the three. NOT MEASURED by a run.
- Read next: the skin's own colour, by ONE run with Donnie's
  skin made grey after the grade. It is the largest and the only
  one never measured. The curve cannot be reached by the run
  switch (the switch changes one text of lights.ts); where the
  curve is applied is NOT READ.

## 4. BY PAPER: the one start I would name. This grants none.

- CHANGED by the run switch, at run time, no commit: in the
  head's skin shader text of `src/world/lights.ts`, after the
  line that applies the men's grade (found once by file; in the
  file AS SERVED: NOT TRIED), for Donnie alone one statement is
  added: the skin's colour becomes its own level in all three
  channels. No light's and no grade's number is changed. Sal and
  Vince are untouched. All of Donnie's head mesh goes grey
  (lips, brows too); eyes, hair, teeth as they are.
- The still: tick 190, the seat's view, film, night.later, seed
  3, as still A. Tool as before, the ruling's name given at run
  time.
- FORECAST by MODEL, HELD ranges beside: H at the front cheek
  1.4786 (1.40 to 1.56); H over the PATCH's px 1.6048 (1.50 to
  1.72); over the CHEEK's 1.3723 (1.30 to 1.45); deep red px in
  the first box 133 (0 to 200); front cheek's means 182.0,
  151.8, 130.1 and the first box's 160.1, 130.5, 109.0 (each
  within 6).
- WHAT MAKES IT FALL: any number outside its range; or the text
  not found exactly once as served: then no still is drawn and
  the start is spent. The model's known weakness: it takes the
  skin's shine as if it were skin-coloured.
- WHAT IT WOULD SHOW: with H near 1.48 the lights and the curve
  alone stand UNDER F3's copy (2.153) and the drawn 2.828 stands
  over it: the front cheek's excess is in the skin's colour as
  graded, not in the lights. If the PATCH's px stay over the
  CHEEK's with a grey skin (MODEL 1.169 times), that much of the
  patch is light and curve.
- SECONDS: low 105, high 130; bound 162. Memory's least 2,100 to
  2,450 MB; the tool stops under 1,600 MB.

## One number beside, on paper already

P3's copy at the side (the box with its two marks): means 208.6,
162.5, 137.8. The drawn PATCH: 160.9, 87.2, 61.0. The drawn side
is first of all DARKER than the approved side, green 87 beside
162. A reading across two different views; no proof.
