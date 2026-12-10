# B5601 (5): ONE film fit on tongueTint's green, VT97f (LIST_B5545.md's row 3, the tongue's FILM row). Its bars, written 8:36 PM MT, Dec 9, before the fit

The row: the tongue's FILM row at the widest speech, close (13.3 degrees): line 1 (the tongue's px by part with R over G from 1.55 to 2.60), the
middle of R over G, floor 1.637. It reads 1.6364 on 6,662 px on the base tree b581e6db and 1.6161 on 8,408 px on the light's tree 2b6474c1
(the scratch film trial VT96f fa3640d3 on both). NOT MET on both. No bar is moved.

## The sums, both printed before the choice (tintsum2.out; no fit, no draw)

Sum 1, the LIT green of the tongue's px times a share (tintsum.py's own sum), and sum 2, the STORED green times a share, by the page's own grade
run backward and forward (it gives both stills back on the tongue's px to 0 of 255). Grid: steps of 0.005 from 1 to 0.95, then coarser to 0.80.

| share | sum 1 base | sum 1 light's | sum 2 base | sum 2 light's |
|---|---|---|---|---|
| 1.000 | 1.6364 | 1.6161 | 1.6364 | 1.6161 |
| 0.990 | 1.6306 | 1.6195 | 1.6306 | 1.6195 |
| 0.985 | 1.6429 | 1.6339 | 1.6415 | 1.6273 |
| 0.980 | 1.6429 | 1.6306 | 1.6415 | 1.6273 |
| 0.975 | 1.6512 | 1.6422 | 1.6444 | 1.6339 |
| 0.970 | 1.6509 | 1.6455 | 1.6453 | 1.6339 |
| 0.965 | 1.6667 | 1.6577 | 1.6455 | 1.6339 |
| 0.960 | 1.6729 | 1.6696 | 1.6596 | 1.6455 |
| 0.950 | 1.6818 | 1.6847 | 1.6636 | 1.6486 |
| 0.940 | 1.6970 | 1.7037 | 1.6730 | 1.6606 |
| 0.920 | 1.7238 | 1.7358 | 1.6842 | 1.6818 |
| 0.900 | 1.7561 (the number 0.4595, under 0.462) | 1.7745 | 1.7128 | 1.7103 |

The share nearest 1 that reads 1.637 or more with the number inside its band on both trees: 0.975 by sum 1, 0.96 by sum 2. The fit changes the
STORED green, so sum 2 chooses: **x 0.96** (it is inside by sum 1 as well: 1.6729 and 1.6696). By sum 2 the number's middle is 0.4762 (base) and
0.4696 (light's), band 0.462 to 0.694; line 2 by part 0.4590 and 0.4696, ceiling 0.55.
UNKNOWN, said before the fit: sum 2 takes all of a tongue px's light as stored colour times light. If a part of it is shine or a neighbour's
light through the lens, less of the change arrives: were it 4/5, x 0.96 would act as x 0.968, which sum 2 reads as 1.6339 on the light's tree,
NOT MET. The order is the share nearest 1; it is taken as ordered.

## The ONE change and the ONE fit

- The recipe `vince.VT97f.json` = `b5547/vince.VT96f.json` with ONE number changed: `tongueTint.film` green 2.389 -> 2.29344 (x 0.96), and
  the line `trial`. Rough's entry is as it was.
- ONE film fit with VT94f's tool (/dev/shm/vtool2, fit_mouth.py blob 0ed946db) over /tmp/vinB/inn at 5c7a3ad2, into /dev/shm; then
  `carry_piece.py` takes the piece's rows from the new fit and every other row from 30fd4eeb, as for VT96f.
- No rough file is built. No tool is changed. No sheet on the tongue's colour (B5499 (3)); the key's ramp is not touched (B5457). The made file
  stays in /dev/shm; nothing is laid, carried, placed or named. No second fit on a miss.

## The bars (none is moved or written after a read)

- (c0) Before the fit: 30fd4eeb's piece carried into 30fd4eeb gives 30fd4eeb byte for byte. If not, no fit.
- (k1) The recipe differs from vince.VT96f.json in `tongueTint` (film's green alone) and `trial` alone.
- (g1) By files against VT96f fa3640d3: the same rows, triangles and index list; POSITION, NORMAL and every shape's steps differ on 0 rows;
  COLOR_0 differs on rows of the tongue (part 3) alone, in green alone, and on no row is the green higher than it was.
- (T1) The lead's first bar. Line 1 of the tongue's FILM row on the made file's close still at the widest speech, by tintsum2.py's mask and
  line: the middle of R over G 1.637 or more ON BOTH TREES (b581e6db and 2b6474c1), with the number's middle inside 0.462 to 0.694 and line 2
  by part at 0.55 or under on both. 1.6369 against 1.637 is red. Forecast by sum 2: 1.6596 and 1.6455.
- (T2) The lead's second bar. tests/faces.head.vince.test.ts alone, project unit, in the scratch clone on each of the two trees with the made
  film file and the scratch rough trial VT95r 27ea6640 in the heads' places: 47 rows, and no row's state differs from B5577's read on the same
  tree with VT96f in the film place (rows.B.json, rows.A.json: 36 passed, 11 failed on each).
- (T3) The lead's third bar. The rough file's bytes the same: no rough file is built; VT95r reads sha256 27ea6640... before the fit and after
  the last read.
- (b4) B5522 (1)'s line. bar4s.py on the made file at the widest speech and at the laugh's peak: THROUGH 0 and PAST BACK 0 at both sizes, as
  on VT96f.
- (L1) Lit film draws of the made file against VT96f's stills on the same tree (B5577's: lmB_f13, lmA_f13, close, the widest speech and the
  laugh's peak; a film file drawn twice differs on 0 px): the px that differ by more than 2 of 255 lie inside the mouth's box x 300..980,
  y 330..719; 0 outside, on both trees.
- (r) Root 350 MB or more before the fit and before each draw; /dev/shm 900 MB or more; load 4 or less; memory 1,500 MB or more.

Read and printed with no bar (they are not this trial's bars; said so before the read): the tongue's rough row; the opening's three numbers
from the seat on both trees; the tongue's colour at the laugh's peak close; the tongue against the upper teeth's luma; the count of px
that differ inside the box. Owed before any carrying or naming and NOT read here: `npx tsc --noEmit`, W1's six lines against the placed file,
the other faces.

## How it is run

One job at a time; before each the clock and the four numbers of (r). fit97.sh ((c0), the ONE fit, the carry); then run97.sh: the read by
files, bar4s.py twice, then on each tree in the scratch clone /dev/shm/c79 the 47 rows and the lit film draws (close: the widest speech, the
laugh's peak; from the seat: the widest speech, the laugh's peak), then the read on both trees. If the browser is lost I stop and mail.

## Added 8:42 PM MT, after the fit and BEFORE any read of a bar: the carry stopped; my slip; one control added, no bar moved

MEASURED: fit97.sh's (c0) MET; the ONE fit ran (205 s; the fit's own file sha256 2f4eb2cc..., 8,458,108 B). Then `carry_piece.py` STOPPED, nothing
written: "COLOR_0 differs on 61 rows of the piece". That tool carries places alone and stops on any colour change by its own words; I named it
for this trial without reading its stops. The slip is mine. No made file exists yet; no still is drawn; no bar is read.
MEASURED by files, the fit VT97f against the fit VT96f (195951c9): POSITION, NORMAL, uv, _PART differ on 0 rows; COLOR_0 on 61 rows, all of the
tongue (part 3), green alone. The film tongue has 122 rows and its colours are stored in 8 bits: its green stands at 1 to 43 of 255, so x 0.96
arrives as ONE STEP of 255 down on the 61 rows whose green is 13 of 255 or more (ratios 0.9375 to 0.977 a row) and as nothing on the other 61.
The sums took x 0.96 on every px; they did not know the 8 bits. The forecast of (T1) stands as it was written; it is not rewritten.
What is done, the cheapest to undo (everything stays in /dev/shm; no second fit; carry_piece.py is not changed):
- A trial's tool `carry_colour.py` (this folder): the out file is the first file with COLOR_0 on the piece's rows taken from the second; it STOPS
  unless the second file's piece is the first's but for colour. The made file = VT96f fa3640d3 with the piece's colours of the fit VT97f.
- (c1) ADDED, written before the tool is run: the colours of the fit VT96f 195951c9 carried into fa3640d3 give fa3640d3 byte for byte. If not,
  no made file and no read.
- Every bar above stands as written. (g1) reads the made file against fa3640d3 as written.
