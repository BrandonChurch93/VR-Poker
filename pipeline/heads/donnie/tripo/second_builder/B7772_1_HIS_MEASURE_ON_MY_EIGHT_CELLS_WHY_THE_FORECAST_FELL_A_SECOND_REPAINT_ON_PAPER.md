# B7772 3: his measure on my eight cells; why my forecast fell; a
# second repaint on paper (12:22 PM MT, Dec 13)

On paper. No start, no test run, no line typed, nothing chosen, named
or placed. No bar MET. Rules at 1c5538028 (before the sum). Tool
b7772.sum.py, mended once at 5069c7d84 before its second run; output
b7772_sum.reads.json. The copy was NOT opened.

MISSES, first.
- The tool's first run stopped at its first hop (I left out "import
  math"); no json was written; one line mended and pushed, run again.
- Box C's rule was NOT met at any row: at the best row 31 px of 1,150
  broke it (not skin by the mask, or on a repainted texel). Those 31
  are left out; C is 1,119 px.
- Box C lies at the jaw (rest y -0.132), lower than "lower cheek", and
  its paint is pale: 0.83 of the face's K. That alone sets his measure
  at about 1.2 for a cheek that sits AT K.
- My forecast was wrong at the laugh and on rough for reasons I could
  have reckoned before the start (below). The repaint did what the
  paint says.

Guard: the ruling's "copy of F3" I take to be the approved picture I
hold a copy of as P3; its numbers here are carried, not read again.
His "today 1.3157 on film" is on his boxes and stills; on mine the
same cell reads 1.1965 (drawn) and 1.4613 (linear).

## (i) His measure on my eight cells

B, on the blotch, on film at rest: cols 960-1005, rows 538-568, 1,234
px (946 of them in the blotch's box). C, clean, at the jaw: the same
cols, rows 589-613, 1,119 px. Ridden to the laugh by my hop: B cols
981-1027, rows 531-564; C cols 977-1023, rows 581-608 (film; rough's
C rows 580-607). At rest on rough: the same px as film.

His measure = (B's mean R over mean G) over (C's), drawn 8 bit values;
linear beside it. His bars (1.16 rest, 1.20 laugh) are HIS, NOT RULED,
and were set on his boxes; I say no bar is met or missed.

| cell | as it stood | with the repaint | px of B, C | clip in B |
|---|---|---|---|---|
| film rest, drawn | 1.1965 | 1.1129 | 1,234, 1,119 | 0 |
| film rest, linear | 1.4613 | 1.2547 | | |
| film laugh, drawn | 1.1464 | 1.1081 | 1,185, 1,071 | 45 |
| film laugh, linear | 1.2437 | 1.1617 | | |
| rough laugh, drawn | 1.1561 | 1.1309 | 1,153, 1,050 | 57 |
| rough laugh, linear | 1.2540 | 1.2001 | | |
| rough rest, drawn | 1.1969 | 1.1329 | 1,234, 1,119 | 0 |
| rough rest, linear | 1.4611 | 1.3016 | | |

C does not move with the repaint (drawn means the same in each pair).
Weak: rough laugh rides 12 marks moving as one; film laugh 49.

## (ii) Why the laugh and rough fell short: by the numbers

Px by px, q = the new still's red over green over the old's, in the
blotch's box. Px the repaint did not reach read q = 1.000 exactly.

| cell | px reached (q under 0.97) | share | q, the reached | forecast took |
|---|---|---|---|---|
| film rest | 1,367 of 1,472 | 0.929 | 0.832 | px by px |
| film laugh | 814 of 1,412 | 0.576 | 0.847 | all at 0.893 |
| rough laugh | 580 of 1,383 | 0.419 | 0.865 | all at 0.893 |
| rough rest | 1,185 of 1,472 | 0.805 | 0.859 | all at 0.893 |

AT THE LAUGH: four px in ten of the ridden box (six in ten on rough)
show skin the repaint never touched. The box rides ONE similarity of
the whole head; the cheek's skin slides under it as he grins. My
forecast multiplied every px of the box by film rest's mean ratio, as
if the whole box were still blotch. That is what it left out. The px
not reached are LESS red than the repainted ones (film laugh, linear
red over green, medians: 2.894 against 3.269), so they are clean skin
and no repaint would move them.

ON ROUGH, AT REST: PROVEN BY SUM. The forecast laid FILM'S paint on
rough's still. Summed again with ROUGH'S OWN paint (each px to the
nearest place on rough's mesh, median miss 0.0005): red 1.565; the
start measured 1.562. Film's paint laid the same way gives 1.490 (my
forecast said 1.480). Rough's repaint is weaker on the same px: new
over old 0.929, 1.066, 1.066 against film's 0.897, 1.093, 1.094; 1,329
of the 1,472 px sit on a moved texel against film's 1,422. By the
paints: rough's texels at 1.10 K or over are 23,095, which is 92,380
at film's scale (by hand) against film's 178,385: the 1024 picture
blurs the blotch's rim under the rule's line.

NOT the reason: the clip. Without the px that clip the reds read
higher in both stills of each pair, and the gap stays.

The check of the way: film rest summed by the mesh gives 1.494; by
the fit 1.487; measured 1.497.

## (iii) A second repaint, on paper alone

NO second repaint brings all four cells to my forecast, and I say the
forecast, not the repaint, is what should give:
- one paint serves a tier's rest AND laugh. Film rest sits at its
  forecast now (factor wanted 0.997); film laugh wants 0.942 on the
  box, which is about 0.90 on the blotch's texels, since only 0.576
  of the box answers (by hand). At 0.90 K film rest would fall to
  about 1.36, UNDER its forecast of 1.487 (by hand).
- widening does not do it at the laugh: with every px not reached
  capped at the reached px's own red, the box reads 1.340 (film
  laugh; forecast 1.262) and 1.393 (rough laugh; 1.283).

What a second repaint COULD change, by the paints:

a. ROUGH ALONE, WIDER, to match film's reach. Texels beyond the first
   repaint's, and mean 8 bit steps of red to bring them to K:

| line | film texels | steps | rough texels | steps |
|---|---|---|---|---|
| 1.08 K | 15,495 | -9.4 | 4,337 | -8.6 |
| 1.06 K | 23,609 | -7.4 | 5,458 | -7.6 |
| 1.04 K | 42,770 | -5.3 | 6,854 | -6.6 |
| 1.02 K | 73,723 | -3.7 | 10,646 | -4.8 |
| 1.00 K | 108,475 | -3.0 | 13,675 | -4.3 |

   Rough's first repaint moved 26,484 texels of the region; film's
   188,740. Forecast if rough's repaint reached as film's does: rough
   rest's box about 1.49 (film's paint laid on rough's still), from
   1.562. Which line does that is NOT RECKONED.

b. THE BLOTCH UNDER K (both tiers), further steps on the first
   repaint's texels, mean red:

| target | film | rough |
|---|---|---|
| 0.98 K | -1.4 | -1.6 |
| 0.94 K | -3.5 | -3.9 |
| 0.90 K | -5.8 | -6.2 |
| 0.85 K | -9.0 | -9.3 |

   Wanted on the box to meet the forecast: film laugh 0.942, rough
   laugh 0.921, rough rest 0.958, film rest 0.997.

His measure, forecast by sum (LINEAR; the drawn reads lower):

| cell | with the repaint | others capped | at my forecast |
|---|---|---|---|
| film rest | 1.2547 | 1.2504 | 1.2462 |
| film laugh | 1.1617 | 1.1505 | 1.0833 |
| rough laugh | 1.2001 | 1.1756 | 1.0829 |
| rough rest | 1.3016 | 1.2883 | 1.2336 |

THE COST beside the copy, by carried numbers only:
- after the first repaint the blotch's texels sit at 1.001 K (film)
  and 1.005 K (rough); the region's other texels at 0.974 and 0.955.
  The cheek is already no redder than his face's median.
- taken to 0.90 K the cheek's paint would be LESS red than the skin
  round it: a pale patch where the red one was.
- the copy's own cheek IS redder than the rest of its face: its
  blotch place reads 1.890 against 1.8205 on its cheekbone (1.04, by
  hand, coarse), and the light's builder reads cheek over forehead
  1.1092 at rest and 1.1611 at the laugh. A second repaint under K
  moves AWAY from the copy; the first has already taken off blush
  the copy carries.
- what is left of the red over the copy's in the box (1.35 to 1.56)
  is not the blotch's: it is the whole face's, the light's and the
  grade's.

NOT HELD: his measure on the copy with my two boxes (C's place on
the copy was never read); the px-to-texel map at the laugh (no fit at
the laugh), so every laugh number here is by stills, not by paint.
