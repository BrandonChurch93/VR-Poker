# Why the thread's r/g rises as the row darkens (a read on paper; kept stills, frame 400; no draw; no bar moved)

## Forecast, written 23:38 MT Dec 10 before the read is run (pushed before it is run)

The bar's own tool (thread_colour_bars.py) takes, in a fixed box by each cuff, the px whose red less blue is in the top 3 in 100, and
gives the MEDIAN of their red, green and blue, each a whole level of 255 (or a half level, where the count of px is even); r/g is the
ratio of those two.
Recorded on film's right cuff: as it stands thread 94, 69, 67 (r/g 1.362); the sixth way 82, 58, 56 (r/g 1.414).

- (F1) Control: the read gives the recorded thread levels and r/g back to the digit on every still.
- (F2) The rise is not a change of WHICH px are taken: the px taken as it stands, read on the sixth way's still, give an r/g within
  0.01 of the tool's own on that still.
- (F3) The thread falls by nearly the SAME count of levels in red, green and blue (within 2 levels of each other), not by the same
  share. An equal fall of levels raises r/g by arithmetic alone.
- (F4) One whole level of the median's green moves r/g by 0.024 at these levels (82/58 less 82/59). By the MEAN of the same px
  in place of the median, the sixth way on film reads 1.39 to 1.42: I cannot forecast which side of 1.40.
- (F5) The reddest 1 in 100 reads r/g 0.00 to 0.03 over the top 3 in 100, on every still.
- Nothing here mends anything; no bar is moved by it; the copies' numbers are not measured again.

## The read, 23:39 MT (MEASURED; rg_read.py, t_rg_read.txt; stills of frame 400 kept in /tmp; no draw)

Thread by the tool's own choice of px, right cuff then left. "Mean" is the mean of the same px in place of the tool's median.

| still | film: median levels, r/g | film: r/g by the mean | rough: median levels, r/g | rough: r/g by the mean |
|---|---|---|---|---|
| as it stands | 94, 69, 67, 1.362; 92, 67, 65, 1.373 | 1.367; 1.377 | 86, 62, 60, 1.387; 82, 60, 58, 1.367 | 1.386; 1.386 |
| fifth way, gaps' dark 0.08 | 94, 68, 66, 1.382; 92, 66, 64, 1.394 | 1.370; 1.381 | 86, 61, 60, 1.410; 82, 60, 57, 1.375 | 1.389; 1.392 |
| the cloth's dark, half 0.00232 | 83, 60, 57, 1.383; 82, 59, 56, 1.390 | 1.401; 1.407 | 85, 61, 58, 1.393; 81, 58, 57, 1.397 | 1.398; 1.401 |
| the cloth's dark, half 0.00212 | 81, 58, 56, 1.397; 81, 58, 55, 1.397 | 1.402; 1.407 | 84.5, 60.5, 58, 1.397; 80, 58, 56, 1.379 | 1.401; 1.402 |
| sixth way | 82, 58, 56, 1.414; 81, 57, 55, 1.421 | 1.405; 1.409 | 84, 60, 58, 1.400; 80, 58, 56, 1.379 | 1.402; 1.404 |

(The cloth's dark on film is depth 0.80 with the thread's own share 0.15; on rough depth 0.65 with no share on the thread.)

Against the forecast:
- (F1) HELD: every recorded level and r/g came back to the digit (20 of 20).
- (F2) HELD by the mean on all four cuffs (the px taken as it stands, read on the sixth way's still: 1.403, 1.406, 1.402, 1.400 against
  the tool's own choice's 1.405, 1.409, 1.402, 1.404). By the median it held on three and MISSED on film's left (1.397 against 1.421:
  one whole level of green). Of the px taken on the sixth way's still, 56 of 59, 70 of 80, 60 of 63 and 77 of 80 are px taken as it stands.
- (F3) HELD: the mean falls from as it stands to the sixth way by 12.0, 10.4, 11.2 levels (film right), 12.0, 10.0, 10.7 (film left),
  2.0, 2.1, 2.6 (rough right), 2.0, 2.2, 2.8 (rough left). As shares of each channel on film's right: 0.128, 0.152, 0.169. Red, the
  highest channel, loses the smallest share: that is the rise of r/g.
- (F4) HELD: by the mean the sixth way reads 1.405 and 1.409 on film. And what I did not forecast: by the mean it reads 1.402 and 1.404 on
  ROUGH too, over 1.40 on all four cuffs, where the tool's median reads 1.400 and 1.379. At these levels one whole level of the
  median's green is 0.024 of r/g, more than the 0.021 at most by which any read of the sixth way stands over or under 1.40.
- (F5) MISSED: the reddest 1 in 100 against the top 3 in 100 reads from 0.011 under to 0.059 over, not 0.00 to 0.03 over.

What the read says, and no more:
- By the mean, the gaps' dark alone moves r/g by +0.003 to +0.006. The +0.020 to +0.023 I mailed for it was ONE LEVEL of the median's
  green on three cuffs of four (69 to 68, 67 to 66, 62 to 61; the fourth read +0.008) and not a rise of that size in the px.
- Nearly all of the rise comes with the cloth's dark through the row's line: by the mean +0.034 and +0.030 on film, +0.012 and +0.015 on
  rough. The narrower half adds 0.000 to 0.003; the gaps' dark laid on top adds 0.001 to 0.003.
- The px the tool takes as thread fall by about the same count of levels in each channel when the cloth beside them darkens.
- STATED from my own records of the cleared film stills (medians only, so each within one level): depth 0.80 with no share on the
  thread read 91, 66, 63 on film's right (r/g 1.379); the share 0.15 then took it to 83, 60, 57 (1.383), shares 0.088, 0.091, 0.095 of
  each channel, which is nearly even. So by those records the uneven part came with the cloth's dark and the even part with the
  thread's own share. How much of film's +0.034 by the mean is each: UNKNOWN (those stills are cleared; not drawn again).
- UNKNOWN: what the copies' thread reads by the mean (not measured: the copies' numbers are not measured again without the lead's word);
  whether the bar's 1.34 to 1.40 was itself set from medians of whole levels (STATED by the tool's lines: it reads medians).
