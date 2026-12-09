# B5076: trial (d), VT86, the two rows' light as one pair: read against BARS_d.md; B5094 (2)'s print

Bars: `BARS_d.md` (commit 4677b42f, before the fit). Fit: `vt86fit.sh` (`vt86fit.out.txt`): film sha256 0a4bd264…, blob 31f132a9, 8,458,108 B; rough
sha256 dd5fb499…, blob 3ae290e1, 3,142,148 B (scratch /tmp/vinB/VT86; carried, not placed, not named; made again from `../vince.VT86.json`). Draws:
`vt86draw.sh` (`vt86draw.out.txt`), film first, then rough; stills /tmp/mouth-proof/vparts/vt86 (`vt86.stills.sha256`). Read: `vt86read.sh`.

THE ORDER, said plainly: B5094 asked ONE print before VT86 is read. VT86's numbers below were printed at 7:42 AM MT, before B5094 was in my view; the
print of B5094 (2) (`ring.py`, `ring.vt82n_vt86.txt`) was made after, on VT86's own draw (VT85's stills were cleared by name before the fit).

MEASURED (laugh, 13.3 degrees unless said):

| bar | the refit VT82n | VT86 | |
|---|---|---|---|
| (D1) film, upper row's median Lum within 151.4 to 167.4 (`finds.vt86.film.seat6.txt`) | 175.7 | 155.6 | MET |
| (D2) film, lower row's median Lum within 167.0 to 184.6 | 161.7 | 179.7 | MET |
| (D3) lower over upper 1.10 or more, film | 0.920 | 1.155 | MET |
| (D3) rough (`finds.vt86.rough.seat6.txt`) | 0.871 (155.7 / 178.7) | 1.150 (179.4 / 156.0) | MET |
| (C2) film, x 479, 480, 481: Lum over the neighbours (`lines.vt86.film_rough.seat6.txt`) | 0.845, 0.850, 0.913 | 0.874, 0.878, 0.931 | MET |
| (C2) film, their Lum step | 25, 24, 14 | 23, 22, 12 | MET |
| (C2) film, x 440, 441: Lum over the neighbours; step | 0.926, 0.918; 12, 13 | 0.940, 0.934; 11, 12 | MET |
| (C2) rough, x 479, 480, 481: Lum over the neighbours; step | 0.949, 0.860, 0.911; 7, 20, 13 | 0.962, 0.900, 0.936; 6, 17, 11 | MET |
| (C2) rough, x 439, 440: Lum over the neighbours; step | 0.901, 0.916; 14, 12 | 0.927, 0.941; 12, 10 | MET |
| (C3) in the file (`colrows.vt82n_vt86.*.txt`, `glbsame.vt82n_vt86.*.txt`) | | COLOR_0 alone differs: film 1,608 rows = 804 of _PART 1 and 804 of _PART 2; rough 308 = 154 and 154; 0 rows of another part; shapes differing 0 | MET |
| (C3) the parts' stills | | 0 px differ (film 13.3 and 26.3, rough 13.3) | MET |
| (C3) lit stills, px of another part's pure paint that differ at all (`anypx.vt82n_vt86.txt`) | | film 13.3: 527 (tongue 133, skin 213, hollow 181); film 26.3: 155 (37, 78, 40); rough 13.3: 151 (tongue 45, hollow 106) | NOT MET by its letter |
| (P) lower row px, film, 2,698 or more | 2,698 | 2,698 | MET |
| (R) the fit's reports field by field (`reports.vt82n_vt86.txt`) | | 4 of 1,031 (film) and 4 of 637 (rough) differ, all the two knobs' own; triangles as the refit's (film 4,112, rough 802) | MET |

By B5094 (2), (d) is not closed on (C3) by its letter alone; no sheet before the lead's word on the level (B5094 (3)).

## B5094 (2): how far each px that fails (C3) by its letter lies from the rows' own edge (`ring.py`, `ring.vt82n_vt86.txt`)

Distance in whole px on the parts' still, the 8 neighbours being 1. Two measures, both printed, neither chosen: (i) to the nearest px of a row's PURE
paint; (ii) to the nearest px that is a row's pure paint or a MIXED px (the parts' still's own blended edge: no part's pure paint within 14 of 255).

| still | failing px | (i) at 1 px | (i) at 2 px | (i) at 3 px | (i) further | (ii) at 1 px | (ii) further |
|---|---|---|---|---|---|---|---|
| rough, 13.3 | 151 | 151 (greatest change on a channel 19) | 0 | 0 | 0 | 151 | 0 |
| film, 13.3 | 527 | 185 (17) | 339 (15) | 2 (2) | 1 at 5 px (1) | 527 | 0 |
| film, 26.3 | 155 | 135 (17) | 19 (9) | 1 (1) | 0 | 155 | 0 |

Where the change stops: of all px of another part's pure paint at 1, 2, 3 px from a row's pure paint, those that differ: rough 151 of 650, 0 of 1,338, 0
of 1,352; film 13.3: 185 of 191, 339 of 1,310, 2 of 1,357; film 26.3: 135 of 192, 19 of 663, 1 of 677.

So on rough every failing px lies within 1 px of a row's pure paint. On film it does not by measure (i): 342 px (13.3) and 20 px (26.3) lie 2 px or more
from a row's pure paint (three of them at 3 and 5 px, change 1 or 2 of 255); by measure (ii) every one lies within 1 px of the row's edge as the parts'
still draws it.

The cause as far as the files show:
- MEASURED in the file (`rowtris.py`, `rowtris.vt86.txt`): of the head draw's triangles, film 2,904 and rough 460 have all three corners in one row; 0
  have a corner of a row and a corner of another part; 0 join the two rows. The stored colour that changed lies on the rows' corners alone (colrows). So
  in the file the rows' light is already held to the rows' own triangles: no triangle carries it onto another part's paint.
- STATED from the tree's source (/tmp/wt231, `src/capture/api.ts` lines 362 and 363, `config/showcase.json` lines 1316 to 1324, `src/capture/focus.ts`):
  a rough still is 1 sample with the tier's MSAA; a film still is the mean of 16 samples, drawn through the focus model. The reach of that mean in px is
  NOT MEASURED by me. It fits what is MEASURED: rough's change stops dead at 1 px (0 of 1,338 at 2 px), film's reaches 2 px with smaller steps and ends
  at 3 (2 of 1,357). The parts' still is drawn through the same call, and a px blended under 14 of 255 reads as pure paint on it.

## The spread of each row's Lum beside its median (`rowspread.py`, `rowspread.txt`), a fact for the level's ruling

| | 10th | 25th | median | 75th | 90th percentile |
|---|---|---|---|---|---|
| copy of F2, upper row (1,558 px) | 122.0 | 138.0 | 159.4 | 182.2 | 193.4 |
| the refit, film, upper row | 146.4 | 163.7 | 175.7 | 181.4 | 183.7 |
| VT86, film, upper row | 122.2 | 140.4 | 155.6 | 163.6 | 166.7 |
| the refit, rough, upper row | 121.0 | 159.7 | 178.7 | 190.8 | 197.9 |
| VT86, rough, upper row | 93.6 | 133.4 | 156.0 | 169.7 | 177.0 |
| copy of F2, lower row (427 px) | 147.1 | 166.0 | 175.8 | 185.8 | 190.0 |
| the refit, film, lower row | 155.7 | 159.4 | 161.7 | 164.4 | 169.7 |
| VT86, film, lower row | 174.7 | 177.7 | 179.7 | 181.7 | 185.5 |

The copy's upper row spans 71 Lum between its 10th and 90th percentile; the refit's on film 37. VT86 meets the copy's median and lower quarter (140.4
against 138.0) and stands 26.7 Lum under the copy's 90th percentile (166.7 against 193.4), where the refit stood 9.7 under it (183.7).

Picture: stills/mouth1, `b5076_vt86_two_rows_light_refit_above_vt86_below.png`.
