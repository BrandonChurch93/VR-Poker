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
