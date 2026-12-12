# WORDS_D_b6803: the page run of B6803 (2), laid out before it runs

Written at 10:53 PM MT (clock read), before any run. Pushed with its drawer, chain and result tool. Nothing here has been run.
Labels: MEASURED (a number read from a file or a print), STATED (said, not read), UNKNOWN.

## What is asked (B6803 (2), 10:38 PM)

The page run, once: the 68 weights by name, number for number, and the four triangles' corners as the page holds them at the draw.
If frame 46 can be the frame, with the refusal lifted for this one call and nothing else changed, the four counts come from the same run and
stand as the drawer's control beside 0, 9, 12, 3. R-c closes with it.

## Can frame 46 be the frame

STATED: yes, by the drawer's lines. `ctrldraw_b6803.mjs` is `countdraw_b6777.mjs` with one clause of its refusal lifted by the flag
`--withinstant`. The scan is 0 to 52 as before, the aim and the paints are made at the instant as before, frame 46 is asked again as any named
frame is, change 6 stands (each paint is given the head's own weights array before every still), and the 24 stills are made by the same lines.
UNKNOWN until the run: whether its stills are byte for byte b6374's own. The result tool sets each sha256 beside b6374's.

## The one run (ONE process, ONE page, ONE start)

`chain_b6803d.sh draw`, on the tip in the scratch clone (`chain_b6232.sh tip` before, `back` after), every write under `/dev/shm/mi/b6803/draw2`:

1. Frames 0 to 52 asked one by one (frame 0 timed first; a line every 25 frames).
2. Frame 46 asked again; c1 to c4, six stills a cell (plain, parts 1 to 5 painted): 24 stills. This is the control.
3. AFTER every control still: one more plain still at c2 and one at c3. While the page draws the head in it, the head's `onAfterRender` reads
   and sets nothing (read K's way; the hook is put back and that is printed):
   - the head's own 68 weights by name, as numbers;
   - the bound program's `morphTargetInfluences[0..67]`, `morphTargetBaseInfluence`, `modelViewMatrix`, `projectionMatrix` (getUniform);
   - the head's `matrixWorld` and `modelViewMatrix`, the camera's matrices, the viewport;
   - for triangles 9462, 8765, 8772 and 11358: their three rows from the page's own index, the rows' places in the page's own position
     attribute, moved by the page's own shapes and weights, carried through the page's own matrices to px and to metres before the eye.
   The read still's sha256 is set beside the control's plain of the same cell.
4. Frame 20 asked; one read still at c1 with no triangle: the head's `matrixWorld` and 68 weights at frame 20. This is the read (1) lacked
   (RESULT_PX20_b6803.md: the lay's check did not hold at frame 20).

No weight, action, tick or look is set by hand. No src line is changed, no head file is changed, nothing is placed, offered, laid or deleted.

Then, by file, one call each: `chain_b6803d.sh read` (b6374's own reader, as pushed), `chain_b6803d.sh result` (`result_d_b6803.py`),
the paper, `chain_b6803d.sh paper`.

## Cost and forecast (written before the run)

From item 2's log (MEASURED, b6777/out/c/log.txt): frame 0 12.25 s; the scan of 0 to 52 ended at 228 s; the first frame ask printed at 236 s;
17.2 s a cell of six stills; about 3 s a frame ask.

| part | forecast |
| --- | --- |
| open, take, scan 0 to 52 | 228 s |
| the instant asked, the setup, frame 46 asked again | 8 s |
| four cells of six stills | 69 s |
| two read stills | 6 s |
| frame 20 asked, one read still | 6 s |
| close, print | 1 s |
| the whole run | **318 s, band 305 to 335 s** |

- STATED: this is OVER the 300 s under which B6803 lets the run start without a word. So it does not start without the lead's word.
- Without frame 20: about 312 s. Without the control (frame 15 in its place, one cell): about 250 s. Neither is laid out here.
- The stops as first written (380 s and 420 s, mine) are replaced by the amendment below, before any run.

## Amended at 10:55 PM MT (clock read), on B6813 (10:54 PM), before any run

The lead's word is given for the run WITH the control: frame 46, c1 to c4, six stills each, the refusal lifted and nothing else changed; the
scan to frame 52 in b6374's own order; a bound of 330 s by the wall, at which the run is ended from outside.

- The one clause lifted, by file and line (MEASURED by search): `pipeline/mouth/trials/b6777/countdraw_b6777.mjs` line 90, the clause
  `F === best.f` of the refusal. In `pipeline/mouth/trials/b6803/ctrldraw_b6803.mjs` it stands at line 108 as `(F === best.f && !WITHINSTANT)`,
  and the chain gives `--withinstant`. No other clause of that line is changed.
- The outside stop: the chain's `timeout` ends the run at 330 s (TERM; KILL 15 s after). There is no second start.
- My forecast of 318 s has a band of 305 to 335 s: its upper 5 s lie OVER the bound. STATED before the run: the run may be ended from
  outside. So that what was taken is not lost, the drawer has its own stops under the bound and writes its print if it is ended:
  - no cell is begun past 310 s (forecast: the fourth cell begins at 288 s);
  - no read still is begun past 324 s (forecast: they begin at 305 s and 308 s); one left out is printed as LEFT OUT, the run is not failed;
  - frame 20 is not asked past 320 s (forecast: asked at 311 s); left out it is printed as LEFT OUT;
  - ended from outside (SIGTERM) the drawer writes `print.json` with what was taken to then, prints one line, exit 8; the chain prints 124.
- Forecast, seconds: 318 s (band 305 to 335 s) against the bound of 330 s.
- Forecast, MB: 40 MB in shared memory (band 30 to 55 MB), 27 stills; 0 MB on root from the run; text alone on root after it (under 1 MB).
- Forecast, what the 68 weights will read against the lay: the lay took its weights from b6537's probe at frame 46 (22 not 0, printed to nine
  figures). Forecast: the head's own array at its draw holds 22 not 0 and is the probe's to nine figures at 68 of 68 names; the bound program's
  `morphTargetInfluences` are those numbers as 32-bit floats at 68 of 68. This is (G5).
- Forecast, what the four triangles' corners will read against the lay: each of the 12 corners within 0.05 px and 0.05 mm of depth of the lay's
  (b6788/out/ra.out: triangle 9462 at c2; 8765, 8772, 11358 at c3), and the page's index gives the file's own three rows for each. This is (G6).
- Root and shared memory are read before the start (the chain's first printed line); no start under 1,640 MB on root.
- Disk: about 27 stills, forecast 40 MB (band 30 to 55 MB) in shared memory; nothing in the root tree but text after the run.
- Guards at the start: root 1,640 MB or more, /dev/shm 1,000 MB or more, memory 1,500 MB or more, load 4 or under, no browser of the shell running.
- The by-file stages: reader forecast under 30 s; result tool forecast under 10 s.

## Forecasts of what is read (written before the run; `result_d_b6803.py` says HELD or FELL for each)

- (G1) The scan is read K's at 53 of 53 frames and the instant is frame 46.
- (G2) Frame 46's four counts by this drawer are 0, 9, 12, 3 (c1, c2, c3, c4), b6374's own.
- (G3) Its 24 stills are byte for byte b6374's own (sha256).
- (G4) Both reads: the head is drawn, the hook is put back, no error, and the read still's bytes are the control's plain's.
- (G5) The 68 weights at the head's draw are the probe's (b6537) to nine figures at 68 of 68, and the bound program's as 32-bit floats at 68 of 68.
- (G6) The page's corners are within 0.05 px and 0.05 mm of depth of the lay's (b6788/out/ra.out) at 12 of 12 corners.
- (G7) The head's matrixWorld at frame 20 differs from frame 46's by more than 0.001 in one or more of its 16 numbers.

What each would say, STATED before the run, no cause named:
- If (G2) and (G3) hold, this drawer's counts stand beside b6374's at frame 46, and item 2's counts at frames 15, 9, 20 are the same drawer's.
  If (G2) falls, they do not stand beside b6374's, and the difference is the number printed.
- If (G5) and (G6) hold, the page holds the four triangles where the lay holds them: L1 is not met by these numbers. If (G6) falls, L1 is met
  by the px and mm printed. Neither says anything of L2 (row 10 stays open).
- (G7) gives the frame-20 matrix the by-sum tool of (1) lacked; the verdict on (472, 535) stays NOT READ until that tool is run with it.

## What this run does not do

- No still is pushed or sent. The stills stay in shared memory, as ruled.
- No second run of K. No second run of this.
- (D6) in c2, c3, c4 and (D7) in c1 to c4 stay NOT MET by name. The four px stay.
- R-b stays as ruled.
