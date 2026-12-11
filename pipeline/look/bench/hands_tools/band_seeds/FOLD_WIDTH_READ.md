# How wide the folds' light and shade is on the sleeves, in W: the three copies beside ours

Written 20:18 MT, Dec 10, by hands_unit_twentyfive. A read of my /tmp copies of the three approved pictures and of
the two kept stills of the standing page (seed 1987, frame 833, rough and film, drawn at 11:45 AM; nothing drawn
anew). No build. No bar is called MET on it and no row is moved by it; B1 and F1 to F4 stay NOT MET by name on
ad2d9f1e. Tool `fold_width.py` (run by `fw.sh`), print `t_fold_width.txt`; the table below is that print set in
rows by `fw_tab.py` (`t_fw_tab.txt`).

## How it is read

The body, its W, the luma and the inner region are the fold tool's own (fold_way_b.py's read() with the Dec 9
outlines; one line put in to keep its locals, nothing else changed). The tool's field is luma smoothed at W/50 less
luma smoothed at W/7. Here that stretch is cut into four bands of one ratio (1.635): W/50 less W/30.6, less W/18.7,
less W/11.4, less W/7. They keep most of waves 0.12, 0.19, 0.31 and 0.51 W long. One finer band (0.07 W) and one
wider (0.83 W) stand outside the tool's rule and are starred. For each band: its rms in % of the luma at W/7, the
way of its bands off the arm's axis by its slopes (as the tool reads a way), and how one-wayed the slopes are (0 =
no way at all, 1 = all one way). Last column: of the tool's own field, twice the middle distance between sign
changes across its bands and along them.

Controls (MEASURED): the tool's own line comes back on all eight sleeves as recorded (63.8, 57.9, 51.9, 86.5; 6.2,
35.3, 11.9, 53.3 degrees, with their rms and shares). The four bands inside the rule, summed, differ from the tool's
own field by 0.000000 at the most on all eight.

## The table (each band: rms %, way in degrees, one-wayed)

| sleeve | W px | tool: way, rms %, one-wayed | 0.07 W* | 0.12 W | 0.19 W | 0.31 W | 0.51 W | 0.83 W* | one wave across its bands; along them |
|---|---|---|---|---|---|---|---|---|---|
| copy H3 | 313 | 63.8, 11.2, 0.59 | 2.1 %, 26.6, 0.58 | 2.6 %, 46.6, 0.53 | 3.4 %, 68.5, 0.63 | 3.7 %, 68.1, 0.66 | 3.0 %, 57.4, 0.64 | 2.4 %, 45.2, 0.34 | 0.27 W; 0.53 W |
| copy H4 | 328 | 57.9, 9.0, 0.58 | 1.8 %, 25.0, 0.61 | 2.2 %, 42.0, 0.53 | 2.7 %, 62.7, 0.62 | 2.9 %, 61.7, 0.65 | 2.4 %, 60.5, 0.62 | 1.9 %, 56.0, 0.27 | 0.24 W; 0.42 W |
| copy H5 right | 292 | 51.9, 12.2, 0.33 | 2.1 %, 39.7, 0.20 | 2.2 %, 46.9, 0.25 | 3.0 %, 52.8, 0.43 | 4.1 %, 48.8, 0.53 | 4.6 %, 38.5, 0.61 | 5.7 %, 14.9, 0.62 | 0.41 W; 0.59 W |
| copy H5 left (W set 280) | 280 | 86.5, 11.8, 0.54 | 1.7 %, 26.0, 0.12 | 2.1 %, 81.7, 0.34 | 3.1 %, 89.4, 0.57 | 4.0 %, 81.7, 0.61 | 3.8 %, 74.5, 0.54 | 3.6 %, 43.8, 0.28 | 0.35 W; 0.58 W |
| ours rough right | 211 | 6.2, 9.4, 0.50 | 1.9 %, 39.7, 0.15 | 1.4 %, 21.9, 0.23 | 1.9 %, 6.1, 0.57 | 3.0 %, 10.4, 0.74 | 4.1 %, 11.8, 0.66 | 5.6 %, 16.3, 0.48 | 0.45 W; 0.70 W |
| ours rough left | 182 | 35.3, 8.7, 0.30 | 1.4 %, 50.1, 0.15 | 1.2 %, 44.4, 0.18 | 1.9 %, 36.8, 0.27 | 2.9 %, 31.2, 0.39 | 3.5 %, 33.3, 0.39 | 4.4 %, 26.9, 0.32 | 0.42 W; 0.67 W |
| ours film right | 211 | 11.9, 10.2, 0.48 | 1.5 %, 36.0, 0.18 | 1.2 %, 12.9, 0.20 | 1.9 %, 9.0, 0.57 | 3.2 %, 13.3, 0.63 | 4.7 %, 19.3, 0.52 | 6.1 %, 27.2, 0.44 | 0.50 W; 0.72 W |
| ours film left | 182 | 53.3, 8.6, 0.20 | 0.9 %, 43.1, 0.16 | 1.0 %, 49.2, 0.19 | 1.8 %, 53.4, 0.27 | 2.9 %, 43.0, 0.20 | 3.6 %, 39.1, 0.12 | 4.4 %, 75.5, 0.04 | 0.56 W; 0.74 W |

## What it says (MEASURED; ours at frame 833 alone)

1. Narrow light and shade is thin on ours. At 0.12 W the copies hold 2.1 to 2.6 % rms, ours 1.0 to 1.4 (0.48 to
   0.67 of the least copy). At 0.19 W the copies hold 2.7 to 3.4, ours 1.8 to 1.9 (0.67 to 0.70 of the least copy).
   At 0.31 W ours stands inside the copies (2.9 to 3.2 against 2.9 to 4.1). At 0.51 W ours runs from inside the copies
   to 0.1 over their most (3.5 to 4.7 against 2.4 to 4.6), and at 0.83 W (outside the rule) 4.4 to 6.1 against 1.9 to 5.7.
2. The copies' way holds over the widths. From 0.19 to 0.51 W: H3 57.4 to 68.5 degrees, H4 60.5 to 62.7, H5 right
   38.5 to 52.8, H5 left 74.5 to 89.4; one-wayed 0.43 to 0.66.
3. Ours on the right is as one-wayed as the copies but along the arm. From 0.19 to 0.51 W: rough 6.1 to 11.8
   degrees, one-wayed 0.57 to 0.74; film 9.0 to 19.3 degrees, one-wayed 0.52 to 0.63. No band of the right sleeve
   reads inside the bar, on either tier.
4. Ours on the left has little way at all. From 0.19 to 0.51 W one-wayed 0.27 to 0.39 on rough and 0.12 to 0.27 on
   film, under the copies' least (0.43). The film's left way of 53.3 degrees, which lies inside (F1), stands on
   slopes one-wayed 0.20 for the tool's whole field, against the copies' 0.33 to 0.59. (At frame 833 the left
   outline is mostly far piece on rough; on film its split is UNKNOWN.)
5. One whole wave of the tool's field across its bands: copies 0.24 to 0.41 W, ours 0.42 to 0.56 W. Along its
   bands: copies 0.42 to 0.59 W, ours 0.67 to 0.74 W.
6. Set beside the sums of FOLD_SCALE_READ.md (not proven as cause): the two mesh folds the builder lays near the
   bar's way on the right body are 0.83 and 1.18 W across. The copies carry their way from 0.19 to 0.51 W. On ours
   those widths are held by light and shade that lies along the arm; by the sums the colour field's change round
   the arm sits at about 0.34 W.
7. Beside (outside the rule): at 0.07 W the copies H3 and H4 are one-wayed 0.58 and 0.61 at 26.6 and 25.0 degrees;
   H5's two sleeves 0.20 and 0.12; ours 0.15 to 0.18. What that fine one-wayed thing on H3 and H4 is: UNKNOWN.

## UNKNOWN

- The copies' sleeves in mm (they are pictures); so every width here is in each sleeve's own W.
- Ours at any frame but 833, and any seed but 1987.
- Whether more narrow light and shade at the bar's way would bring (F1) to (F4) inside: not tried; no form is
  offered here.
- A tracked hand.

## Added 20:24 MT: the same widths with the broad colour field out (one page read, rough, frame 833)

A page fed from /tmp (B5780 (2): a read; no bar is called MET on it and no row is moved by it). Named to the lead
in the 8:19 PM mail before it was drawn. `ow.sh` draws four stills on the standing tree (ad2d9f1e, 0 changed before
and after): as it stands; the colour picture built outside Blender as it stands; the same with the builder's broad
field at gain 0 (the weave's own picture kept); all put back. `fw2.sh` reads them; prints `t_ow_rough.txt`,
`t_fold_width_g0.txt`. The stills are whole frames and stay in /tmp.

Controls (MEASURED):
- the same draw twice: 0 px differ; this draw against the 11:45 AM still: 0 px differ.
- the picture built outside as it stands, against the page's own: 5,235 px differ (2,025 by a step over 8 of 255,
  the greatest step 22), all in the box x 1201 to 1672, y 736 to 1174. So the outside build is NOT the page's
  picture to the px there. On the two bodies the tool's line and all six bands come back the same as the page's
  own to the last figure printed (right 6.2 degrees, 9.4 %; left 35.3 degrees, 8.7 %).
- the four bands summed against the tool's field: 0.000000 at the most on all six reads.

With the broad field out (MEASURED): 177,017 px differ from the page as it stands.

| sleeve | tool: way, rms %, one-wayed | 0.12 W | 0.19 W | 0.31 W | 0.51 W | 0.83 W* |
|---|---|---|---|---|---|---|
| right, as it stands | 6.2, 9.4, 0.50 | 1.4 %, 21.9, 0.23 | 1.9 %, 6.1, 0.57 | 3.0 %, 10.4, 0.74 | 4.1 %, 11.8, 0.66 | 5.6 %, 16.3, 0.48 |
| right, broad field out | 24.9, 3.7, 0.15 | 1.1 %, 32.4, 0.17 | 0.9 %, 12.6, 0.17 | 1.2 %, 3.5, 0.23 | 1.7 %, 12.7, 0.55 | 2.8 %, 12.3, 0.65 |
| left, as it stands | 35.3, 8.7, 0.30 | 1.2 %, 44.4, 0.18 | 1.9 %, 36.8, 0.27 | 2.9 %, 31.2, 0.39 | 3.5 %, 33.3, 0.39 | 4.4 %, 26.9, 0.32 |
| left, broad field out | 50.8, 2.8, 0.18 | 0.9 %, 41.4, 0.13 | 0.7 %, 57.5, 0.17 | 0.8 %, 52.2, 0.39 | 1.2 %, 23.4, 0.41 | 2.4 %, 16.6, 0.61 |

What it says (MEASURED, rough, frame 833 alone):
- From 0.19 to 0.51 W the light and shade left without the broad field is 0.40 to 0.47 of what stands with it on
  the right (0.9, 1.2, 1.7 % against 1.9, 3.0, 4.1) and 0.28 to 0.37 on the left (0.7, 0.8, 1.2 against 1.9, 2.9,
  3.5). The broad colour field holds the greater part of ours at the widths where the copies carry their folds.
- What is left (the mesh, the normal picture, the light, the weave) stands at 0.33 to 0.71 of the least copy on the
  right over those three widths, and 0.26 to 0.50 on the left (the copies: 2.7 to 3.4, 2.9 to 4.1, 2.4 to 4.6).
- What is left on the right still lies along the arm: 12.6, 3.5 and 12.7 degrees, one-wayed 0.17, 0.23 and 0.55.
  At 0.83 W (outside the rule), where the builder's two folds near the bar's way are by the sums, it reads 12.3
  degrees, one-wayed 0.65: no way near the bar shows there with the broad field out.
- The tool's own line with the broad field out: right 24.9 degrees at 3.7 % rms, left 50.8 at 2.8 %; one-wayed
  0.15 and 0.18 (the copies 0.33 to 0.59). (F3)'s bar is 9.0 to 12.2 % rms.
- The Dec 9 record's "colour picture out, as drawn" (right 16.4 degrees, 3.2 %; left 43.8, 2.1 %; STATED) was
  another draw than this one; the two are not set against each other here.

UNKNOWN: film; any frame but 833; which of the mesh, the normal picture and the light holds what is left; why the
outside build differs from the page's picture in that box (not gone through).

## Added 20:38 MT: the same page read on film (frame 833)

Named to the lead in the 8:25 PM mail before it was drawn. `owf.sh` (as `ow.sh`, on film), `fw2f.sh`; prints
`t_ow_film.txt`, `t_fold_width_g0_film.txt`; `fw_tab2.py` sets a print in rows. A read (B5780 (2)); no bar is
called MET on it and no row is moved by it.

Controls (MEASURED): the same draw twice 0 px; this draw against the 11:45 AM film still 0 px; the tree at
ad2d9f1e, 0 changed before and after. The colour picture built outside as it stands against the page's own: 6,151
px differ (2,469 by a step over 8 of 255, the greatest step 28), all in the box x 1207 to 1672, y 736 to 1177 (the
same place as on rough); on the two bodies the tool's line and all six bands come back the same as the page's own
(right 11.9 degrees, 10.2 %; left 53.3 degrees, 8.6 %). The four bands summed against the tool's field: 0.000000.

With the broad field out 199,816 px differ from the page as it stands.

| sleeve, film | tool: way, rms %, one-wayed | 0.12 W | 0.19 W | 0.31 W | 0.51 W | 0.83 W* |
|---|---|---|---|---|---|---|
| right, as it stands | 11.9, 10.2, 0.48 | 1.2 %, 12.9, 0.20 | 1.9 %, 9.0, 0.57 | 3.2 %, 13.3, 0.63 | 4.7 %, 19.3, 0.52 | 6.1 %, 27.2, 0.44 |
| left, as it stands | 53.3, 8.6, 0.20 | 1.0 %, 49.2, 0.19 | 1.8 %, 53.4, 0.27 | 2.9 %, 43.0, 0.20 | 3.6 %, 39.1, 0.12 | 4.4 %, 75.5, 0.04 |
| right, broad field out | 65.3, 5.3, 0.05 | 0.8 %, 38.9, 0.28 | 0.9 %, 31.4, 0.15 | 1.6 %, 48.5, 0.21 | 2.8 %, 42.1, 0.40 | 3.8 %, 33.9, 0.40 |
| left, broad field out | 69.0, 6.2, 0.39 | 0.8 %, 57.4, 0.28 | 1.3 %, 69.7, 0.43 | 2.1 %, 66.8, 0.35 | 2.7 %, 55.5, 0.20 | 2.9 %, 32.4, 0.19 |

What it says (MEASURED, frame 833 alone):
- The two tiers do not agree on what lies under the broad field. From 0.19 to 0.51 W what is left of the standing
  light and shade is 0.47, 0.50, 0.60 on film's right (rough 0.47, 0.40, 0.41) and 0.72, 0.72, 0.75 on film's left
  (rough 0.37, 0.28, 0.34).
- Against the least copy at those widths what is left on film is 0.33, 0.55, 1.17 on the right and 0.48, 0.72,
  1.13 on the left (rough: 0.33, 0.41, 0.71 and 0.26, 0.28, 0.50).
- On film the right's rest does not lie along the arm: 31.4, 48.5 and 42.1 degrees from 0.19 to 0.51 W (rough 12.6,
  3.5, 12.7), but weakly one-wayed: 0.15, 0.21, 0.40 (the copies 0.43 to 0.66). The left's rest: 69.7, 66.8, 55.5
  degrees, one-wayed 0.43, 0.35, 0.20.
- The tool's own line with the broad field out on film: right 65.3 degrees at 5.3 % rms, one-wayed 0.05; left 69.0
  degrees at 6.2 %, one-wayed 0.39. Both ways lie over (F1)'s top of 63.8 and both rms under (F3)'s floor of 9.0;
  no bar is called on a page read.
- So on film a way near the bar's stands under the colour field at 0.31 and 0.51 W on the right, and the colour
  field's way along the arm stands over it (as it stands: 13.3 and 19.3 degrees, one-wayed 0.63 and 0.52). On rough
  nothing near the bar's way stands under it on the right.

UNKNOWN: why the tiers differ under the field (the mesh's rings and the normal picture on each tier: next, by file
read); any frame but 833; a tracked hand.
