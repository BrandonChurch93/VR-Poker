# The dark through the twin rows' line: the rows (RF1) to (RF4) in words, before any row is written (B6038 (3), (4))

Written 21:56 MT, Dec 10, 2026, by the hands' builder. Words first; no test file is changed by this page and nothing
is built into the hands. Labels: MEASURED (I ran it and read the number), STATED (a record says so), UNKNOWN.

## Where the bars come from (STATED, thread_read/THREAD_BAND_READ.md and FURROW_PAGE_READ.md)

The four cuffs of /tmp copies of the approved pictures (H3's two, H4's, H5's), read by one tool, cloth_rows.py, on
the parts of their hem lines kept in parts_taken.txt. Each bar is the least and the greatest that tool reads on
them. The lead's B6038 (3): they stand as the row's bars, both tiers, both cuffs, frame 400; frames 833 and 1500 are
read before any build on them is called anything.

## What is drawn

The page as it stands, from the eyes, the scripted hands of seed 1987, the take of preset hand.whole, frame 400, at
2720 by 1530 (the size the hem's lines are pinned for; a W, the sleeve's width, is 225 px there), once on each tier.

## What is read, on each cuff (cloth_rows.py's read, carried over line for line)

1. The hem's line as pinned for frame 400 (lines400.txt: eight points a cuff), and of it the part kept for that cuff
   (right 0.61 to 0.86 of its length, left 0.60 to 0.85).
2. Every px within 0.30 W of that part takes its distance square off the line, counted in whole px. The seen edge is
   the line where the three px lines above stand most over the three below.
3. The twin rows: the two highest peaks of red less blue by line, between 0.02 and 0.24 W in from the seen edge, no
   nearer each other than 0.04 W.
4. The box: from 0.031 W before the first row to 0.070 W past the second. The span: 0.020 W either side of the two.
5. A px is thread when its red less blue lies over the half way between the box's cloth (the median of all its px)
   and the box's thread (the median of its 3 in 100 px highest in red less blue). The cloth is the rest.
6. The measure of every number below: the mean luma of the cloth (thread left out) over the same of the whole box.

## The four rows

- (RF1) By each twin row, the lowest line of cloth within 0.030 W of the row reads 0.59 to 0.81.
- (RF2) That lowest line lies within 2 px of the row's own line.
- (RF3) The run of lines through it that read under 0.95 is 0.017 to 0.038 W long.
- (RF4) The span's cloth over the box's reads 0.903 to 0.952.

Eight asks for (RF1) to (RF3) a tier (two rows on two cuffs) and two for (RF4).

## Where the rows go: one line that does not fit, and my default

tests/hands.cuff-stitch.test.ts reads the cloth's colour picture out of the four hand files and opens no page; it
runs with the unit files. A row that draws the page is a browser file by rule 7. So the four rows go into a NEW file,
tests/hands.cuff-stitch-page.test.ts, named in the `browser` list of vite.config.ts (the one change B1393 (5)
allows), on scratch alone. tests/hands.cuff-stitch.test.ts is not changed; no limit of a standing row is touched.
The new file's own limit: one draw a tier; film's still takes 2 min 51 s to 2 min 53 s by tonight's feeder
(MEASURED between stills) and about 3 min 10 s with the page's opening, so its limit is 240,000 ms, which six
rows of the standing browser files I counted already use; rough's is 180,000 ms, which 31 of them use. No standing limit is lengthened.

## The page as it stands (STATED from tonight's prints on ad2d9f1e by cloth_rows.py; the test must give these back)

| | rough, right | rough, left | film, right | film, left | bar | |
|---|---|---|---|---|---|---|
| (RF1) lowest line by the first, second row | 0.90, 0.94 | 0.90, 0.91 | 0.91, 0.95 | 0.93, 0.95 | 0.59 to 0.81 | NOT MET, eight of eight |
| (RF2) its place, px off the row | +3, +1 | +5, -1 | +4, -2 | +5, +5 | within 2 | NOT MET on five of eight |
| (RF3) run under 0.95, W | 0.004, 0.013 | 0.009, 0.009 | 0.004, 0.000 | 0.009, 0.000 | 0.017 to 0.038 | NOT MET, eight of eight |
| (RF4) span over box | 0.998 | 0.992 | 1.004 | 1.000 | 0.903 to 0.952 | NOT MET, four of four |

So all four rows are red on the page as it stands, on both tiers, and they stay red by name until a build the lead
rules on. What the new file prints when it is run is added below this line, with its exit and its time.

## Added 22:16 MT: the new file run (MEASURED)

The carry first, outside the tree: the file's measure run on 10 stills kept in /tmp (20 cuffs: both tiers as they
stand and at five depths of the dark) gives cloth_rows.py and cr_sum.py back on every one: the seen edge, the rows'
places, the box's px count, the span to three places, the lowest line to two, its place and its run (t_rf_port.txt).

The run: the file and the one line in vite.config.ts are one commit on a scratch branch of mine, named to no one;
the tree was set clean at that commit, the file run alone (npx vitest run --project browser
tests/hands.cuff-stitch-page.test.ts), and the tree set back at ad2d9f1e, 0 changed (rf_run.sh, print t_rf_run.txt).
Exit 1; 8 failed of 8; 230.05 s. Rough's draw 28,682 ms of its 180,000; film's 200,665 ms of its 240,000, 39 s to
spare. What it printed is the table above to the figure:

```
rough, right: edge -4, box 1816 px, span over box 0.998; row at 22 px: lowest 0.896 at +3 px, under 0.95 over 0.004 W; row at 36 px: lowest 0.936 at +1 px, under 0.95 over 0.013 W
rough, left: edge -3, box 2827 px, span over box 0.992; row at 25 px: lowest 0.903 at +5 px, under 0.95 over 0.009 W; row at 43 px: lowest 0.914 at -1 px, under 0.95 over 0.009 W
film, right: edge -3, box 1818 px, span over box 1.004; row at 20 px: lowest 0.905 at +4 px, under 0.95 over 0.004 W; row at 34 px: lowest 0.952 at -2 px, under 0.95 over 0.000 W
film, left: edge -6, box 2705 px, span over box 1.000; row at 25 px: lowest 0.932 at +5 px, under 0.95 over 0.009 W; row at 42 px: lowest 0.950 at +5 px, under 0.95 over 0.000 W
```

So (RF1) to (RF4) are red by name on both tiers on the page as it stands, as the Python tool said. Each row stops
at its first ask that fails; the print above carries every cuff. No standing row or limit was touched; no build.
