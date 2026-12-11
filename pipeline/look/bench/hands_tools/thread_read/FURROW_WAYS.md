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

## Added 22:12 MT: the read of way 1 (frw3.sh), rough at depth 0.65 and film at 0.80, the thread's share 0.15 and 0.25

Controls (MEASURED, both tiers): share 0 gives frw_build.py's picture at the same depth back, 0 texels; the same draw
twice, 0 px; this run's frame as it stands against the first run's, 0 px. Texels changed against share 0: rough 6,740
and 7,015 (greatest steps 6 and 11); film 19,678 and 20,493 (9 and 15).

### Rough, depth 0.65

| share of the thread | cuff | span over box, thread left out | lowest line by the first, second row | where, px off the row | under 0.95 over, W | on the row's line | hem's side, 2 and 3 px off | far side |
|---|---|---|---|---|---|---|---|---|
| no dark (stands, this run) | right | 0.998 | 0.90, 0.94 | +3, +1 | 0.004, 0.013 | 1.04, 0.94 | 0.94, 0.96 | 0.96, 1.06 |
| no dark (stands, this run) | left | 0.992 | 0.90, 0.91 | +5, -1 | 0.009, 0.009 | 1.08, 0.93 | 1.00, 0.99 | 1.03, 1.02 |
| share 0.15 | right | 0.942 | 0.71, 0.69 | -2, +0 | 0.031, 0.027 | 0.78, 0.69 | 0.77, 0.86 | 0.88, 0.96 |
| share 0.15 | left | 0.938 | 0.67, 0.75 | -1, -1 | 0.040, 0.036 | 0.76, 0.81 | 0.85, 0.84 | 0.88, 0.94 |
| share 0.25 | right | 0.940 | 0.70, 0.70 | -2, -1 | 0.031, 0.027 | 0.78, 0.70 | 0.77, 0.86 | 0.88, 0.95 |
| share 0.25 | left | 0.936 | 0.66, 0.75 | -1, -1 | 0.040, 0.036 | 0.75, 0.80 | 0.84, 0.84 | 0.87, 0.94 |

| share of the thread | cuff | the tool's span over box (thread and all) | (T1)'s own measure by the box | thread over cloth, thread left out: box, span | the cuff's median, steps of 255 | rim over the cuff = steps | last 3 px over the cuff = steps |
|---|---|---|---|---|---|---|---|
| no dark (stands, this run) | right | 1.033 | 1.394 | 1.476, 1.489 | 49.1 | 1.232 = 60.5 | 0.777 = 38.2 |
| no dark (stands, this run) | left | 1.025 | 1.413 | 1.505, 1.530 | 48.8 | 1.211 = 59.1 | 0.757 = 36.9 |
| share 0.15 | right | 0.981 | 1.424 | 1.471, 1.597 | 42.9 | 1.412 = 60.6 | 0.892 = 38.3 |
| share 0.15 | left | 0.956 | 1.430 | 1.483, 1.640 | 43.3 | 1.358 = 58.8 | 0.843 = 36.5 |
| share 0.25 | right | 0.975 | 1.358 | 1.395, 1.521 | 42.3 | 1.432 = 60.6 | 0.908 = 38.4 |
| share 0.25 | left | 0.974 | 1.365 | 1.380, 1.580 | 42.8 | 1.361 = 58.3 | 0.845 = 36.2 |

```
rough as_it_stands left: thread [82, 60, 58] luma 64.5 | cloth [42, 45, 57] luma 45.2 | T1 1.427 hue 5.0 sat 0.293 r/g 1.367 g/b 1.034 | outside: none
rough as_it_stands right: thread [86, 62, 60] luma 67.0 | cloth [44, 48, 61] luma 48.1 | T1 1.392 hue 4.6 sat 0.302 r/g 1.387 g/b 1.033 | outside: none
rough t015 left: thread [75, 54, 52] luma 58.3 | cloth [38, 40, 52] luma 40.4 | T1 1.442 hue 5.2 sat 0.307 r/g 1.389 g/b 1.038 | outside: none
rough t015 right: thread [79, 56, 54] luma 60.7 | cloth [41, 43, 55] luma 43.4 | T1 1.398 hue 4.8 sat 0.316 r/g 1.411 g/b 1.037 | outside: ['r/g']
rough t025 left: thread [71, 50, 49] luma 54.4 | cloth [38, 40, 51] luma 40.4 | T1 1.347 hue 2.7 sat 0.310 r/g 1.420 g/b 1.020 | outside: ['T1', 'r/g']
rough t025 right: thread [75, 53, 51] luma 57.5 | cloth [40, 42, 54] luma 42.4 | T1 1.356 hue 5.0 sat 0.320 r/g 1.415 g/b 1.039 | outside: ['T1', 'r/g']
```

### Film, depth 0.80

| share of the thread | cuff | span over box, thread left out | lowest line by the first, second row | where, px off the row | under 0.95 over, W | on the row's line | hem's side, 2 and 3 px off | far side |
|---|---|---|---|---|---|---|---|---|
| no dark (stands, this run) | right | 1.004 | 0.91, 0.95 | +4, -2 | 0.004, 0.000 | 1.15, 1.10 | 0.99, 0.97 | 1.01, 1.01 |
| no dark (stands, this run) | left | 1.000 | 0.93, 0.95 | +5, +5 | 0.009, 0.000 | 1.16, 1.00 | 1.00, 0.99 | 1.02, 1.01 |
| share 0.15 | right | 0.937 | 0.70, 0.73 | +0, +0 | 0.036, 0.031 | 0.70, 0.73 | 0.83, 0.85 | 0.86, 0.87 |
| share 0.15 | left | 0.931 | 0.69, 0.75 | +0, -2 | 0.040, 0.031 | 0.69, 0.82 | 0.77, 0.80 | 0.82, 0.85 |
| share 0.25 | right | 0.934 | 0.70, 0.74 | +0, -1 | 0.036, 0.031 | 0.70, 0.75 | 0.82, 0.84 | 0.86, 0.87 |
| share 0.25 | left | 0.928 | 0.70, 0.74 | +0, -2 | 0.040, 0.031 | 0.70, 0.79 | 0.76, 0.79 | 0.82, 0.86 |

| share of the thread | cuff | the tool's span over box (thread and all) | (T1)'s own measure by the box | thread over cloth, thread left out: box, span | the cuff's median, steps of 255 | rim over the cuff = steps | last 3 px over the cuff = steps |
|---|---|---|---|---|---|---|---|
| no dark (stands, this run) | right | 1.043 | 1.442 | 1.499, 1.496 | 50.8 | 1.154 = 58.6 | 0.707 = 35.9 |
| no dark (stands, this run) | left | 1.045 | 1.530 | 1.594, 1.596 | 49.7 | 1.137 = 56.5 | 0.709 = 35.2 |
| share 0.15 | right | 0.962 | 1.421 | 1.460, 1.574 | 43.7 | 1.348 = 58.9 | 0.859 = 37.5 |
| share 0.15 | left | 0.941 | 1.498 | 1.535, 1.729 | 44.0 | 1.283 = 56.5 | 0.814 = 35.8 |
| share 0.25 | right | 0.940 | 1.325 | 1.359, 1.500 | 43.1 | 1.364 = 58.8 | 0.870 = 37.5 |
| share 0.25 | left | 0.952 | 1.423 | 1.459, 1.611 | 43.1 | 1.307 = 56.3 | 0.801 = 34.5 |

```
film as_it_stands left: thread [92, 67, 65] luma 72.2 | cloth [43, 46, 61] luma 46.4 | T1 1.554 hue 4.4 sat 0.293 r/g 1.373 g/b 1.031 | outside: none
film as_it_stands right: thread [94, 69, 67] luma 74.2 | cloth [48, 51, 66] luma 51.4 | T1 1.442 hue 4.4 sat 0.287 r/g 1.362 g/b 1.030 | outside: none
film t015 left: thread [82, 59, 56] luma 63.7 | cloth [39, 42, 54] luma 42.2 | T1 1.508 hue 6.9 sat 0.317 r/g 1.390 g/b 1.054 | outside: none
film t015 right: thread [83, 60, 57] luma 64.7 | cloth [43, 46, 58] luma 46.2 | T1 1.399 hue 6.9 sat 0.313 r/g 1.383 g/b 1.053 | outside: none
film t025 left: thread [76, 54, 52] luma 58.5 | cloth [38, 41, 53] luma 41.3 | T1 1.416 hue 5.0 sat 0.316 r/g 1.407 g/b 1.038 | outside: ['r/g']
film t025 right: thread [79, 56, 53] luma 60.7 | cloth [43, 45, 57] luma 45.4 | T1 1.335 hue 6.9 sat 0.329 r/g 1.411 g/b 1.057 | outside: ['T1', 'r/g']
```

### What it says (the bars' own tool for (T1) and (T2); share 0 at these depths is in FURROW_PAGE_READ.md)

Red first:
- My forecast missed. The thread fell further than I wrote: at share 0.15 film's left thread reads 63.7 steps against
  70.1 at share 0 (9 in 100, forecast 6), rough's left 58.3 against 62.8 (7 in 100, forecast 5). So (T1) lies 0.04 to
  0.05 under the forecast on film (left 1.508 for 1.56, right 1.399 for 1.44) and 0.01 to 0.05 under on rough
  (left 1.442, right 1.398, for 1.45).
- Share 0.25 is outside on both tiers: (T1) reads 1.347 and 1.356 on rough and 1.335 on film's right, under the bar's
  foot (1.37); film's left reads 1.416, inside. r/g reads 1.407 to 1.420 on all four cuffs, over the bar's top (1.40).
- Share 0.15 on rough puts r/g outside on the right cuff, 1.411 against 1.40. The thread reads 79 over 56 there; one
  step of 255 in green moves r/g by 0.025 at these levels and the bar is 0.06 wide.
- (RF3): the left cuff's first row reads 0.040 W, 0.002 over, on both tiers and at both shares; the share does not
  touch it.
- The hem's rim and last 3 px rise as numbers (rim 1.283 to 1.432) and stand in steps (56.3 to 60.6; last 3 px 34.5
  to 38.4): no hem line is called MET by it.

What holds at share 0.15:
| | rough, depth 0.65, share 0 | rough, share 0.15 | film, depth 0.80, share 0 | film, share 0.15 |
|---|---|---|---|---|
| (RF1) 0.59 to 0.81 | inside (0.68 to 0.77) | inside (0.67 to 0.75) | inside (0.72 to 0.77) | inside (0.69 to 0.75) |
| (RF2) within 2 px | inside | inside | inside | inside |
| (RF3) 0.017 to 0.038 W | three of four (0.040) | three of four (0.040) | three of four (0.040) | three of four (0.040) |
| (RF4) 0.903 to 0.952 | inside (0.945, 0.941) | inside (0.942, 0.938) | inside (0.941, 0.934) | inside (0.937, 0.931) |
| (T1) 1.37 to 1.61, right; left | inside (1.515; 1.516) | inside (1.398; 1.442) | left OUTSIDE (1.529; 1.657) | inside (1.399; 1.508) |
| (T2) | inside | r/g 1.411 on the right, 0.011 over | inside | inside |

So by these reads the share is wanted on film and not on rough: rough at depth 0.65 with no share, and film at depth
0.80 with share 0.15, each read inside every row but (RF3) on one row of four, by 0.002 W (9 px lines where 8 fit).
What a slightly narrower bell does to that one row is not read.
