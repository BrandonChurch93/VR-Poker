# Row 6 of LIST_B5545.md (the rough hollow): the roof sum's check, once more, with ONE thing changed. Words first; no fit, no draw

Written 9:07 PM MT, Dec 9 (clock read first), BEFORE sum5.py is run. Nothing is laid, nothing is named, no head file and no material is touched,
hollowShade stays closed (B5328, B5336), and no bar of BARS_o.md is moved.

## Why

Row 6 stands NOT MET by VT93r's three bars as `../../b5288/BARS_o.md` holds them: (W1) the laugh's middle luma no lower than the placed file's same
still (40.1548 read against 41.4488), (h3) no more than 19 (20 read), (d1) D no greater than 0.8682 (0.8754 read). `../../b5288/roof/README.md`
found the one free row (6207, the back's centre) and could give no forecast for a key on it, because the sum failed its own check (row 7 of the
list): sum3.py took the still back to linear light and forward again by sRGB's curve alone, and missed by -5.05 and -6.24 levels.

MEASURED since (b5601/tintsum2.py, from src/core/sampler.ts and config/look.json): the page's still is not sRGB of linear light. It is three.js's
ACES fit at exposure 1, then gain 1.13, 0.93, 0.93, lift 0, saturation 1, then sRGB. That curve has a toe, so a dark px rises faster than its
stored colour, which is the very thing roof/README.md printed as UNKNOWN ("the page's lit value rises faster than the stored colour").

## The one thing changed

sum5.py is sum3.py with the two curves (still to linear light, linear light to still) replaced by the page's own grade run backward and forward,
tintsum2.py's functions word for word. Everything else is sum3.py's: cells.py's read of which rows paint each sub-px, the stored colours taken as
linear (glTF's rule), a px's linear light times (its unlit colour with the new rows) / (its unlit colour with ad91a0d7's rows), a channel each, and
reads() as it stands. NO number in the model is fitted on any still: every constant is the page's code's.

## Said plainly before the run

- This check is NOT blind. The drawn reads of VT93r and VT92r are known to me (they are printed in roof/sum3.linear.out, and the drawn stills
  themselves are no longer in shared memory, so sum5.py takes the drawn reads from that print by a pattern, not by hand). What makes it a check and
  not a fit is that the model has no free number. A blind check would want a file not yet drawn; none is asked here and none is built.
- One model, one run. If the check is NOT MET there is no second model, no power, no other curve: row 7 stays NOT MET with both prints beside it.
- The base still is /dev/shm/mi/lit/vt95w_was (ad91a0d7 from the seat, both poses, drawn for VT95r). Which tree it was drawn on I do not write
  from memory; (S0) settles whether it is the same picture by its reads.

## The bars of the check (each MET or NOT MET with its number; 0.0501 against 0.05 is red)

- (S0) the base: reads() on the base still gives the line "ad91a0d7 itself ... the drawn still reads" of roof/sum3.linear.out number for number
  (the laugh 29.5354, 157, 189, (h3) 19; the widest speech 35.9199, 388, 586, D 0.7363). If not, STOP: no sum, and no draw is made to mend it.
- (S1) the grade backward then forward gives the base still back within 1 level of 255 in every channel on every px of the opening, both poses.
  If not, the count and the greatest are printed and the check goes on, but (S1) is NOT MET by name.
- (S2) the limits BARS_o.md set for the sum's check, not moved, on VT93r (23a5219e) and on VT92r (6331d24e), each: the laugh's middle luma within
  0.5 of a level of the drawn; (h3) off by 0 px; D within 0.01. Six numbers; all six inside is MET; any one outside is NOT MET and the sum gives NO
  FORECAST.
- Printed beside, no bar: under 35 and under 70 at both poses and the widest speech's middle luma, summed against drawn.

## If, and only if, (S0) and (S2) are MET: one table, said now so that no number is chosen after a read

By the same sum, on ad91a0d7's colours with row 6207 alone (the head's row, all three channels, 8-bit, held at 255) times k, for
k = 1.25, 1.5, 2, 3, 4, 6, 8: (g1)'s count of the hollow's rows at the full value; (W1)'s six numbers; (h3); (d1); the lining's and the tongue's
middle luma for (h1). Each is a FORECAST, labelled so, against the limits as roof/sum3.py prints them. No k is named as a key, no key is written
into the tool, no recipe is written and no fit is made: the table goes to the lead, and a fit of any kind waits on a bars file pushed first and on
his word (B5411 (3), B5522).

What the table cannot say, UNKNOWN by name before it is made: anything on the light's tree 2b6474c1 (the base still is one tree's); VT95r's wall
(the cells are ad91a0d7's lay; VT95r moves three lining rows in the laugh's shape); film (rough alone).
