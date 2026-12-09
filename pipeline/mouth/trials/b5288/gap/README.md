# Item 4 of the list: the dark gap by the last lower tooth at the laugh. Rows first (B5411 (4), B5423 (3))

Reads only, on the files and stills in hand, 3:24 to 3:34 PM MT, Dec 9. No build, no draw, no fit, no bar written, nothing laid or named.
The file read is the carried film file (sha256 e681627e...), at the laugh's peak. Every number below is MEASURED unless it says STATED.

| read | what it reads | print |
| --- | --- | --- |
| gap.py | seat 1's still (70 degrees): the px between the lower row's two ends and the skin, their luma, and which rows of the file they show | gap.out |
| gap2.py | each lower tooth: where its top stands in the still against the lower lip's edge | gap2.out |
| gap3.py | the tongue's rings: half width, place in the still, stored colour | gap3.out |
| gap4.py | the copy of F2's laughing mouth beside the close still (13.3 degrees): what lies beside the lower row's two ends | gap4.out |
| pic_gap.py | the picture stills/mouth1/b5411_gap_rows.png on branch stills/mouth1 | |

## What the rows say

1. From the seat the gap is 32 px (one px is 2.18 mm there): 18 at the picture's left (x 617..626, y 374..376; luma 32.9..168.6, middle 78.7; 3 under
   35, 8 under 70) and 14 at the stick's side (x 639..646; luma 36.7..108.2, middle 54.2; 0 under 35, 8 under 70; lit middle colour (100, 43, 33)).
2. What shows there: at the stick's side the lining 8.7 px (rows 24445..24449, stored about (38, 10, 8)) and the tongue 4.2 px; at the left the tongue
   11.4 px and the lining 5.3 px (rows 24426..24449). The tongue's rows that show there are its two rear rings, stored (51, 26, 30) at rest z -7.5 mm
   and (16, 8, 9) at -20.4 mm (gap3.out); its front rings are stored (96, 50, 56) to (137, 71, 80).
3. Four lower teeth show (40 px). The fifth each side shows 0 px: its top stands 0.3 mm under the lower lip's edge at the stick's side and 3.3 mm under
   at the left; the recipe's lowerBackSink lowers these two by 4.11 and 3.46 mm (set by VT78, which drew the row in from 0.66 to 0.54 of the upper
   row's width against the copy's 0.513 as rq3 measured it, b4603's bar (w) 0.46 to 0.56).
4. Against the copy at the close view (gap4.out), within 0.15 of the upper row's width outward from each end of the lower row, on its lines:

   | | lower row's width over the upper's | its height over the upper's width | left: share under luma 70 | left: darkest tenth | stick's side: share under 70 | stick's side: darkest tenth | px under luma 35 | between the rows, middle luma |
   | --- | --- | --- | --- | --- | --- | --- | --- | --- |
   | the copy | 0.527 | 0.103 | 0.048 | (98, 61, 52) | 0.245 | (95, 41, 37) | 1 and 0 | 18.2 |
   | the carried film file | 0.482 | 0.100 | 0.073 | (94, 46, 37) | 0.271 | (93, 24, 16) | 0 and 0 | 83.4 |

   The widths are STATED, not one rule's measure: the tooth rule's saturation limit is 0.32 on the copy and 0.26 on the film still, each chosen after
   the pieces were seen, because no one limit finds both rows on both pictures (said in gap4.py's head).
5. So by these rows the dark px beside the row's ends are within 0.03 of the copy's share on both sides. What differs: the darkest tenth at the
   stick's side is (93, 24, 16) against the copy's (95, 41, 37), green and blue lower by 17 and 21 levels at the same red; and between the two rows the
   copy is near black (middle luma 18.2) where the film file shows the tongue (83.4).
6. NOT DONE: the same read at the seat's scale (the copy drawn down four times); a read on the rough file; any forecast of a change.

## What follows, as words only

No bar is written and no trial is proposed here. The rows do not single out a change of shape: the fifth teeth could be raised (a smaller
lowerBackSink), but that widens the row that VT78 drew in to the copy's measure, and the row is already within 0.045 of the copy's width by the read
above. The difference the rows do show is one of colour (the lining at the stick's side, rows 24445..24449), and the lining's shade is the kind closed
by B5328 and B5336; no third number is tried. The readers' find stands as they wrote it (B1489); the item stays on the list by name, NOT MET.

## Slips, said

- gap.py and gap2.py were first written with wrong row ranges for the teeth and gums (22959..23762); corrected from the file's own part numbers
  (lower teeth 23121..23924) before any number was reported.
- gap4.py's rule was changed three times in the making (a cut that left the lower row out; a border rule; the saturation limit); only the last print
  is kept and its two limits are said above.
- tongue/where94.py: clearing /dev/shm/mi/lit/vt93_was at 3:16 PM broke the import of /dev/shm/mi/roof/sum4.py, so where94.py could not be run
  again; it now carries its own glbcol and its print was the same byte for byte when run again.

## B5445 (2): ONE read on stills in hand, 3:45 PM MT (gap5.py, gap5.out). No build, no draw

Between the two tooth rows on the lower row's middle column at the laugh's peak, close view. The opening on a column is the px under that column's
lowest upper-row px and over its highest lower-row px (gap4.py's 83.4 and 18.2 took the rows' outer lines over the whole row instead, so the numbers
here differ from them). The tongue's rule is reader m2's on sheet m466 (Lum 50 to 125, R over G 1.55 to 2.60), taken as he wrote it. All MEASURED.

| picture | the opening on the column, over the upper row's width | luma, middle | px under luma 35 | under 70 | the tongue's share of the opening | the tongue's px, middle colour and luma | the middle fifth of the columns: luma middle, tongue's share |
| --- | --- | --- | --- | --- | --- | --- | --- |
| the copy of F2's laughing mouth | 25 px, 0.171 | 24.1 | 0.600 | 0.760 | 0.280 (7 px, the lowest of the column) | (130, 61, 52), 75.0 | 24.0, 0.282 |
| the film tongue trial VT94f (made file 30fd4eeb) | 30 px, 0.136 | 86.5 | 0.133 | 0.267 | 0.767 (23 px) | (135, 76, 63), 88.0 | 87.1, 0.798 |
| its twin (the carried file e681627e) | 30 px, 0.136 | 88.0 | 0.133 | 0.267 | 0.767 (23 px) | (137, 77, 65), 89.1 | 89.7, 0.798 |

So the trial moves that column's middle luma by 1.5 (88.0 to 86.5) and the tongue's share by nothing; the copy stands at 24.1 and 0.280. The rows'
finding rule has S 0.32 on the copy and 0.26 on the film stills, as said above for gap4.py.
