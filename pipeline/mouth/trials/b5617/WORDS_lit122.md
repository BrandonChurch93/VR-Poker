# B5617 (3), the lit half: what the tongue's film row would read at a share, by a sum on stills in hand. Words first

Written 9:27 PM MT, Dec 9 (the clock's print, laid in by the command), BEFORE lit122.py is run. No fit, no draw, no file changed, no share chosen,
no bar moved. The tongue's film row stays NOT MET by name against the floor 1.637. RESULT_t122.md left this part UNKNOWN; this sum tries it once.

## The model (ONE; no second model if its check fails)

Stills in hand: VT96f close at the widest speech (13.3 degrees) on the base tree b581e6db (lmB_f13) and on the light's tree 2b6474c1 (lmA_f13),
B5577's. The tongue by part: the mask (T1) reads with (/dev/shm/mi/b5601/tg.vt96f.npy). The page's grade run backward and forward: tintsum2.py's
own functions (ACES fit, exposure 1, gain 1.13 / 0.93 / 0.93, sRGB).
- By bar4s.py's lay of VT96f (16 cells a px), each cell of the tongue gets the green of its triangle's three rows, laid across the triangle as
  the page lays a row's colour (by the cell's place in the triangle, with depth): once with VT96f's bytes, once with the bytes of the case.
  Their quotient is the cell's share q.
- A px's linear green (the still run backward through the grade) is made over by 1 - f + f x (the mean q of the px's tongue cells), f the part
  of the px's 16 cells that are tongue. Red and blue are not touched. Forward through the grade, rounded to the byte.
- Line 1 is read as (T1) reads it: the mask's px whose red over green is 1.55 to 2.60, the middle of red over green; with it the number's
  middle (0.462 to 0.694) and line 2 by part (ceiling 0.55).
It takes ALL of a px's green light as the stored colour times light: no shine, no light from a neighbour, no blur; and it takes the grade as
laid on the px after the cells are averaged. What part is not so is UNKNOWN; that is what the check is for.

## The check, said before the run (the real bytes of x 0.96 against VT97f's stills, v97B_f13 and v97A_f13)

The case: VT97f's fit file's real bytes (2f4eb2cc). On EACH of the two trees, all three:
- (L1) line 1's middle of red over green by the sum within 0.004 of the still's (recorded 1.6355 base, 1.6306 light's; the tool reads them
  again from the stills and they must print as recorded, else STOPPED);
- (L2) the tongue's mean lit green over VT96f's by the sum within 0.003 of the stills' (recorded x 0.9865 and x 0.9850);
- (L3) line 1's count of px by the sum within 3 in 100 of the stills' (recorded 7,951 and 8,970).
Why three: doing nothing (VT96f's still as it is) would pass (L1) on the base tree (1.6364 against 1.6355) and nothing else.
If any of the six fails: NOT MET, the sum is wrong for this use, the table is NOT printed, the lit half stays UNKNOWN, and I stop there.

## The table, if and only if all six hold

The 18 shares of rows122.py. For each share two cases, since the files leave a row one of two bytes: every row at its GREATER byte (the least
change the files allow) and every row at its LESSER byte (the most). For each case and tree: line 1's px, its middle of red over green against
1.637, the number's middle, line 2 by part, and whether all three stand inside. A mix of rows between the two cases is not laid, and whether a
mix reads between the two is UNKNOWN. It is a forecast by sum and not a read; a forecast inside is no bar met, and I choose no share by it.
