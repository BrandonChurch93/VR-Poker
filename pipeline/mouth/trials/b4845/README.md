# B4845 (2) / B4877 (1): the ONE trial on Sal's film laugh strip (the jaw's ride read outside the head's corner box) and the print of the miss

Run 3:19 to 3:23 AM MT, Dec 9, on scratch. Not on the fit branch, not named, not placed. The trial FALLS: (j1) NOT MET.

The one change: `jawRead.patch` on the fit branch's `fit_mouth_first.py` (c48b27190) and the recipe key `"jawReadSkipsBoxMm": {"film": {"x": [30.6, 43.6],
"y": [-91.5, -78.2]}}` (`sal.jaw.json`): the tool's jaw reading leaves out the skin whose rest point lies in the box that the head's 3fe18e02b changed
(179 skin points; 23,676 read). No skin point is moved by it; a fit without the key writes the same bytes. `trial.sh`, `trial.out`.

MEASURED:
- (j1) NOT MET. `laughstrip.trial.txt` and `stripcols.txt`, the four numbers on the three trees (bars: width 0.50 to 0.70, greatest 0.25 to 0.40):

  | tree | level width | level greatest | seat width | seat greatest |
  |---|---|---|---|---|
  | 1b57c7d04 (the fit over 7396dda57) | 0.514 | 0.261 | 0.543 | 0.285 |
  | c48b27190 (the one fit over 3fe18e02b) | 0.343 | 0.231 | 0.471 | 0.253 |
  | the trial (over 3fe18e02b) | 0.314 | 0.225 | 0.450 | 0.248 |

  The trial's jaw reads 525 points riding and 1.38 degrees (c48b27190: 547 and 1.46; 1b57c7d04: 634 and 2.32), `sal.film.report.json`.
- (j2) MET on the trial: `liprim.trial.txt` 2.83 mm, 0 edges over 3.0 (its own no-turn control 3.31 mm, 2 over); `glbsame.ctl.trial.film.txt` 1 accessor
  of 177 differs (the head's index list).
- (j3) MET: the trial's tool and recipe write rough sha256 564f87070b9e1fb7..., 3,353,792 B, byte for byte.
- (j4) NOT RUN (the trial falls on (j1); no draw of it, no sheet).
- The trial's film: sha256 f284ba3b941f7c03..., 5,377,820 B (kept in /tmp/salB/jaw/pair until the lead rules; it is rebuilt by `trial.sh` from the head's
  3fe18e02b, the patch and the recipe).

THE PRINT (`stripcols.txt`, by `stripcols.py`, lowstrip.py's own lines at the laugh's peak; no draw): which points carry the miss.
- The lower lip's crest (the head's skin) stands where it stood in every column of the strip: it moved 0.00 mm in all 72 columns of 1b57c7d04's strip, level
  and from the seat. The upper row's seen columns are 140 on all three trees.
- The lower row's tops (the mouth's piece, _PART 2, 804 points) stand lower: on c48b27190 the row is 0.33 mm lower in the mean in the laugh's pose
  (0.16 to 0.57), its highest point y -85.74 to -86.07 mm; the tops fell 0.17 to 0.49 mm in the 24 lost columns (level; x -16.2 to +26.2 mm), which
  before stood 0.20 to 0.61 mm over the crest (the bar for a seen column is 0.2 mm). 24 of 24 lost columns are lost by the tops' fall, 0 by the crest.
  On the trial the row is 0.39 mm lower (0.18 to 0.69) and 28 columns are lost.
- The skin: 185 points stand elsewhere in the pose (168 of them in the corner box, 17 beside it; rest x 30.6 to 43.6, y -91.9 to -78.2 mm), up to
  19.95 mm higher, none of them in the strip's columns (3,494 skin points in those columns did not move).
So the miss is carried by the 804 points of the lower row, which are the fit's; the head's change is not in the strip's columns. It reaches the row
through the fit's reading of the jaw: in 7396dda57 the box's own points rode the jaw (98 of the 634) and gave the reading its 2.32 degrees; in
3fe18e02b they do not, and outside the box both heads read alike (1.50 and 1.38 degrees, `../b4829/onefit/jawread.tool.txt`).
