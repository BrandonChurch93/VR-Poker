# Film inside (RF1) with (RF5) holding: the ways on paper, before any is read (B6038 (5))

Written 21:57 MT, Dec 10, 2026, by the hands' builder. A paper; then one read in a copy outside the tree. Nothing is
built. Labels: MEASURED, STATED, UNKNOWN.

## Where film stands after its two further depths (MEASURED, frame 400; FURROW_PAGE_READ.md has the tables)

| film | depth 0.65 | 0.80 | 0.95 | bar |
|---|---|---|---|---|
| (RF1) lowest line, right; left | 0.80, 0.83; 0.83, 0.82 | 0.72, 0.76; 0.73, 0.77 | 0.65, 0.64; 0.61, 0.72 | 0.59 to 0.81 |
| (RF2) px off the row | all within 2 | 0, 0; 0, -2 | 0, 0; 0, -2 | within 2 |
| (RF3) run under 0.95, W | 0.036, 0.031; 0.036, 0.031 | 0.036, 0.031; 0.040, 0.031 | 0.036, 0.031; 0.040, 0.031 | 0.017 to 0.038 |
| (RF4) span over box | 0.954; 0.949 | 0.941; 0.934 | 0.929; 0.920 | 0.903 to 0.952 |
| (T1) by the bar's tool, right; left | 1.520; 1.625 | 1.529; 1.657 | 1.545; 1.674 | 1.37 to 1.61 |
| (T2) | inside | inside | r/g 1.406 on the left, 0.006 over | |

So at 0.80 film is inside (RF1), (RF2) and (RF4) on both cuffs and inside (RF3) on three rows of four (one 0.002
over), and (T1) is outside on the left cuff by 0.047.

## Why (T1) rises (MEASURED)

(T1) is the thread's luma (the median of the box's 3 in 100 px highest in red less blue) over the median of ALL the
box's px. The thread is laid over the dark and stands still: film's left 72.2 steps as it stands, 70.1 at 0.80. The
box's median falls with the dark: 46.4 to 42.3. The left cuff stands at 1.554 before any dark, 0.056 under the top;
the right at 1.442.

## The ways I see

1. The thread takes a share of the dark. The thread's colour is laid times (1 - share x depth). It answers the cause
   named above directly, on both tiers, with one number. Forecast, from the numbers above and the picture's curve
   (a luma of 0.88 in the picture's own light reads 0.943 in steps): at depth 0.80 and share 0.15, film's left
   1.657 x 0.943 = 1.56 and right 1.44; at share 0.25, 1.50 and 1.38 (the right 0.01 over the bar's foot). Rough at
   0.65: share 0.15 gives 1.45 on both cuffs, share 0.25 gives 1.40. Red beside it: every thread of the cuff's
   picture darkens, the placket's two rows too; the sheet rows of tests/hands.cuff-stitch.test.ts read the thread's
   red less blue over the cloth (ROW_OVER 12) and its red over green, which a share scales: UNKNOWN until read.
   Whether the copies' thread is darker where the cloth by it is: UNKNOWN, not read.
2. The dark laid in another picture than the colour.
   (a) The bend picture (a furrow as a form). The dark then turns with the lamp: one bank shaded, one lit. Red:
   the shaded and lit banks part the median less, but what the eye's frame shows at one lamp's place is one frame's
   answer; the hem's groove built that way (35fe7a09) is closed with row 831 red, and B5791 (2) builds no stipple.
   What it gives on the row's line: UNKNOWN, no read made.
   (b) The occlusion picture: closed by B5791 (1). Not taken.
   (c) The roughness picture: the cuff's roughness reads 0.925 to 0.932 on both tiers; the shine it could take away
   is small. Not read.
   None of (a) to (c) answers the cause: (T1) reads the seen frame, and a dark as long and as low as (RF1) and
   (RF3) ask lowers the box's median whichever picture it comes from.
3. A narrower dark. The bell is exp(-(v/0.0044)^2): 2.1 mm at half depth. A narrower one darkens fewer of the box's
   px, so the median falls less; (RF3)'s run, 0.031 to 0.040 W now, would come down toward the copies' least
   (0.017). Red: narrower than the thread (1.35 mm) it shows in the gaps between stitches alone; (RF1) then needs
   more depth. One number, HANDS_FURROW_W, already in the copy.
4. Another depth on each tier (rough 0.50 to 0.65, film 0.80). Not a way by itself: it is what the reads say each
   tier needs, and it goes with whichever way is taken. Why film answers less at one depth stays UNKNOWN.

## The way I would take, and the read

Way 1, with way 4's depths: it answers the measured cause and leaves the dark's form, which reads inside the copies'
on the banks and on the line at 0.80, as it is. Way 3 is the second, if way 1's read is red.

The read (frw3.sh; frw3_build.py is frw_build.py with one line changed and two added, HANDS_FURROW_THREAD):
- Controls first: share 0 at depth 0.80 gives frw_build.py's picture back, 0 texels (film), and at 0.65 (rough);
  the same draw twice, 0 px; this run's frame as it stands against the first run's, 0 px.
- Film at depth 0.80, shares 0.15 and 0.25. Rough at depth 0.65, shares 0.15 and 0.25. Frame 400.
- Read: (RF1) to (RF4) by cloth_rows.py; (T1) and (T2) by the bar's own tool and boxes; the hem's rim and last 3 px
  in steps; the sheet's rows of tests/hands.cuff-stitch.test.ts by a read of the fed pictures (no test run).
