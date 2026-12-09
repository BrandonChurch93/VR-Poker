# B5076: Vince's two rows' light as one pair, ONE trial (d), VT86. Bars, written before the fit and before any draw

THE CHANGE (one pair, as B5076 orders it). `pipeline/mouth/trials/vince.VT86.json` = VT82's recipe (the refit's) with, on film, `teethLight` 0.66 to 0.47
and `lowerRowLight` 1.86; on rough, `teethLight` 0.66 to 0.44 and `lowerRowLight` 2.25. No shape, no height, no other light; the piece is the refit's.
Fitted over pair n (5c7a3ad2, /tmp/vinB/inn) as the refit VT82n was. teethLight multiplies both rows' stored colours; lowerRowLight then multiplies the
lower row's alone; so the upper row's colours stand at 0.47 (film) and 0.44 (rough) of their own, the lower row's at 0.8742 and 0.99.

BEFORE THE FIT: THE SHEET ON WHICH THE READERS LAST TOOK A LEVEL OF THE TEETH'S LIGHT (B5076 asks it).
- STATED from this branch's record (`pipeline/mouth/trials/README.md`, "VT52, VT53", commit 15efd36c9; Report 119, 12:05 AM MT, Dec 8): the sheet is
  `b3261_level_sheet.png` (the lead's m173), by lot, its key with the lead alone. The levels drawn for it, upper row's median Lum by teethrow.py at 13.3
  degrees (rough / film): teethLight 0.74 (VT51) 182 / 181; 0.71 (VT52) 180 / 179; 0.66 (VT53) 176 / 175. Every trial from VT54 on stands on 0.66, the
  darkest of the three. The record names three levels, not two; which two stood on the sheet, and what the readers said of each, is UNKNOWN to me: their
  words are not in this branch's record nor in the lines of kit/PROGRESS.md on main that I could find, and the key was never mine.
- MEASURED now: the copy's 159.4 (finds.py's rule; teethrow.py read the copy at 168, the readers' means of the copy 155.5 to 163) lies under EVERY level
  of that sheet: 16 Lum under its darkest (175 on film, 175.7 by finds.py on the refit), 22 under 0.74. So if the readers refused the darker of the two
  levels, the copy's 159.4 lies under the level they refused; if they refused the lighter, it lies under both. Written here as B5076 orders, and mailed
  to the lead before the fit.
- STATED from kit/PROGRESS.md on main (the lead's own note of 5:52 AM MT, Dec 6, seen, not measured, on six stills of mine of that day's trees): on film
  at teethLight 1.00 the teeth "stand cream and bright", at 0.60 "grey-beige", at 0.36 "grey-green and darker than the lip"; B1448 (3) names "grey or
  dirty teeth" among the readers' words that stop a naming. This trial's 0.47 and 0.44 lie between that 0.60 and that 0.36.

THE ARITHMETIC (from MEASURED readings; the stills' Lum follows the stored colour to a power that rises as the level falls).
- Upper row, film: 1.00 read 194, 0.74 read 181, 0.66 read 175 (teethrow.py; 175.7 by finds.py on the refit). The power: 0.23 from 1.00 to 0.74, 0.295
  from 0.74 to 0.66, about 0.36 if it goes on rising to 0.47. At 0.47 that is 161.5, 158.9 or 155.5 (powers 0.248, 0.295, 0.36): all three inside the
  bar's 151.4 to 167.4.
- Lower row, film: the stored level 0.66 read 161.7 (the refit), 0.792 read 173.6 (VT83), 0.99 read 186.8 (VT85): the power 0.39, then 0.33. At 0.8742
  that is 179.4 to 180.5: inside 167.0 to 184.6. Lower over upper 1.115 to 1.158.
- Rough: the lower row at 0.99 read 179.4 (VT85; over that the tool stops), so rough's 1.10 is reached only with the upper row at 163.1 or under. The
  upper row read 178.7 at 0.66; at 0.44 that is 161.5, 158.6 or 154.4 by the same three powers: lower over upper 1.111 to 1.162. The same 0.47 on rough
  would give 1.093 to 1.135; so rough takes 0.44.
- Aimed at the middle of what the three film bars allow together (upper about 159, lower about 180, ratio about 1.13), not at their edges.

MEASURED before the trial (laugh, 13.3 degrees; `b4918/finds.py` (1); `b4932/vt83/lines.py`; files in `../b5057/`):

| | upper row median Lum | lower row median Lum | lower over upper | line at x 479, 480, 481: Lum over the neighbours | its Lum step | line at x 440, 441 (rough 439, 440): Lum over the neighbours | its Lum step |
|---|---|---|---|---|---|---|---|
| copy of F2 | 159.4 | 175.8 | 1.103 (the readers' 1.10 to 1.13) | | | | |
| the refit, film | 175.7 | 161.7 | 0.920 | 0.845, 0.850, 0.913 | 25, 24, 14 | 0.926, 0.918 | 12, 13 |
| the refit, rough | 178.7 | 155.7 | 0.871 | 0.949, 0.860, 0.911 | 7, 20, 13 | 0.901, 0.916 | 14, 12 |

BARS. No bar is moved after this file's commit. Film first, then rough; one draw at a time; disk cleared to 900 MB or more AFTER the fit, before the draw.

- (D1) film, laugh, 13.3 degrees: the upper row's median Lum within 5 percent of 159.4: 151.4 to 167.4.
- (D2) film, the same still: the lower row's median Lum within 5 percent of 175.8: 167.0 to 184.6.
- (D3) lower over upper median Lum 1.10 or more, on film AND on rough.
- (C2) the lines at x 479 AND at x 440 no stronger than on the refit, on film AND on rough, by both measures: at each column of the table above the Lum
  over the neighbours' median no lower than the refit's, AND the Lum step under the neighbours' median (lines.py's whole Lum) no greater than the refit's.
- (C3) by its letter: no other part's px changed. In the file (`b4932/vt83/colrows.py`, each tier against the refit's): the rows of COLOR_0 that differ
  are all of _PART 1 or _PART 2 (the two rows), 0 rows of another part, and no other accessor differs (glbsame). On the parts' stills: 0 px differ. On
  the lit stills (`b4932/vt83/anypx.py`): px of another part's paint (tongue, skin, gums, hollow) that differ at all are counted; any is NOT MET by its
  letter.
- (P) the lower row's px, film laugh 13.3 degrees, by finds.py: no fewer than the refit's 2,698.
- (R) every standing row of the piece as it reads on the refit: the fit's two reports field by field against the refit's; a field other than the two
  knobs' own (`teethLight`, `lowerRowLight`, the file's bytes and hashes, the recipe's name) that differs is NOT MET by name. Triangles film 6,000 or
  fewer, rough 900 or fewer. No point's colour over 1 (the tool's own stop).

IF all hold: ONE sheet through the clerk, the refit against (d) by lot with a row shown twice, a copy of F2's laughing mouth at the left, film and rough,
close and from the seat; the readers are asked which row of teeth is the lighter in each cell and which cell stands nearer the copy; the key to the lead
alone. IF NOT: (d) is closed by name, the numbers to the lead with one line on the lower row's end step; no sheet.

EXPECTED (STATED, not drawn): (D1), (D2), (D3) as the arithmetic above. (C2): the lower row's stored level rises on both tiers, as on VT83 and VT85
where the lines stood less deep by both measures; expected met. (C3): in the file and on the parts' stills expected met; on the lit stills expected NOT
MET by its letter, as on VT83 (173 and 50 px) and VT85 (174, 52 and 46 px): px of the tongue's and the skin's paint beside the rows changed with the
rows' light there, and here both rows change. If that alone is NOT MET, (d) is closed by this file's own word unless the lead rules otherwise.
