# B4829 (1): Sal's ONE fit over the head's mended pair 3fe18e02b, with the turn of the two lower-gum diagonals (film alone)

Fit branch `agent/mouth-inside-fit-b3852` at c48b27190 (a merge of 1b57c7d04 with the head's 3fe18e02b805c511ad6d35b2af43ce0afccdede9). Built 2:45 to 2:52 AM MT,
Dec 9, by `bash pipeline/mouth/build.sh sal 3fe18e02b805c511ad6d35b2af43ce0afccdede9` (`onefit.sh`); the tool is `fit_mouth_first.py` with
`../../b4787/turnEdges.patch` applied, the recipe `pipeline/mouth/fit/sal.json` + `"turnEdges": {"film": [[1832, 1839], [1844, 1851]]}`.
NOT named to the joiner (B4845 (3)).

MEASURED, from files:
- Film sha256 c2a9f322b8ac7ce1..., 5,377,808 B; rough 564f87070b9e1fb7..., 3,353,792 B. `bytes_record.py` says landed true (`rec.sh`).
- (r1) `liprim.onefit.txt`: the lip-rim block's greatest edge on film 2.83 mm, 0 over 3.0; rough 2.75 mm, 0. The same fit without the turn
  (`ctl.sh`, sha256 f424835e...): 3.29 mm, 2 over. MET.
- (r2) `glbsame.ctl.onefit.film.txt`: against the fit without the turn, 1 accessor of 177 differs (the head's index list). MET.
- `pairdiff.onefit.{film,rough}.txt`: against his pair the pictures are the same bytes on both tiers and the skin outside the mouth's box is the same.
- `fitmove.before.onefit.{film,rough}.txt`: rough's piece is the same bytes as 1b57c7d04's; FILM's piece moved, because his film jawOpen (164 points,
  up to 16.0 mm) and mouthSmileLeft (194 points, up to 21.97 mm) at the man's left corner differ from 7396dda57's: the jaw's ride reads 547 points and
  1.46 degrees against 634 and 2.32.
- `laughstrip.read.txt`: the film laugh's lower strip reads width 0.343 / greatest 0.231 level and 0.471 / 0.253 from the seat (bars 0.50 to 0.70 and
  0.25 to 0.40; 1b57c7d04's pair 0.514 / 0.261 and 0.543 / 0.285). The fit without the turn reads the same, so it is the head's change, not the turn.
  NOT MET.
- (r4) `rows.summary.txt` (vitest project unit, no browser file, no test file touched; `rows.sh` and four reruns after lists the sparse tree lacked
  were laid): 80 rows, 75 passed, 5 failed. Failed: the 4 rows of `head.sal-b4038-laugh-lower-row` (2 film, new on this pair; 2 rough, standing) and
  `head.sal-b2814-l75-lid-split` "film R F1.03 archPx -1.669 against -1". `b2814.unfitted_3fe18e02b.txt` and `b2814.before_1b57c7d04.txt`: that row
  fails with the same number on his unfitted pair and on the pair of before, so it is not the fit's.
- `jawread.tool.txt` (the tool's own jaw reading run alone, no file written; B4845 (2)'s read before its trial): 7396dda57's film, all the skin,
  634 points riding and 2.32 degrees; skin outside his corner box (rest x 30.6 to 43.6, y -91.5 to -78.2 mm) 536 and 1.50. 3fe18e02b's film: 547 and
  1.46; outside the box 525 and 1.38.

(r3), drawn (`draw.sh`, film, the laugh F1.03 f124 and the widest spoken shape at 13.3 and 26.3 degrees, the fit against the fit without the turn):
see `r3read.txt` (by `r3read.py`).
MEASURED 3:19 AM MT: in all four stills 0 px differ at all between the two fits (lit and parts), so (r3)'s bar (20 px or fewer over 8, all in the
lower gum) reads MET at 0. The gums' paint holds 0 px in each of the four parts stills (the laugh: upper row 7,138 px, lower row 338, hollow 14,926 at
13.3 degrees; the spoken shape: lower row 7,911, tongue 5,331, upper row 202, hollow 22,136), so the place of the turn is not in sight in these draws.
`jawread.approx.py` is a first reading of mine that does NOT read as the tool does (it counts skin the tool has already taken out); `jawread.tool.txt`
is the tool's own reading and is the one to use.
