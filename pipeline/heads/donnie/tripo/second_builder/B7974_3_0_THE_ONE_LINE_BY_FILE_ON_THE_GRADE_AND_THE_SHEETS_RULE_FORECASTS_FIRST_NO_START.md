# B7974 3 (a) and (c): the one line by file on the grade, and the sheet's rule: forecasts FIRST for the sheet

Written 4:55 PM MT Dec 14. No start, no make, nothing typed in a
file of record. The sheet's tool b7974.sheet.py is pushed with
this paper, parsed, NOT yet run.

## MISSES, first

1. (a) was read by file BEFORE any forecast of it was pushed.
   What I expected is on record only in my 4:46 PM mail ("the
   tree's grade mixes each channel with a lightness, green 0.72
   of it; whether this page runs it is unread"). It FELL in its
   point: see (a).
2. That mail's line pointed at the WRONG LINES as the likely
   cause. The lightness mix does nothing at these settings.

## (a) THE ONE LINE

YES, the page runs the grade on the rough tier at my stills'
settings, BUT its mix with a lightness does NOTHING there
(saturation is 1); what crosses the channels is the TONE CURVE
ITSELF, which multiplies by a matrix before the curve and by
another after it.

File and lines, tree /tmp/w/j3 at 0743e0b4e, read, not typed in:
- src/capture/api.ts 341 to 344: the grade's numbers come from
  gradeNumbers(); 366 and 381 (and 452, 463): on rough the
  frame is drawn with 1 sample and "grade: grade()", as film.
- src/core/sampler.ts 100 to 106: the grade's main(): the curve
  (line 102), "c * gain + lift" (103), the lightness of weights
  0.2126, 0.7152, 0.0722 (104), "mix(vec3(luma), c,
  saturation)" (105). Lines 375 to 383 set its numbers.
- config/look.json 3, 4: exposure 1.0, toneCurve "aces"; 181 to
  192: gain 1.13, 0.93, 0.93; lift 0, 0, 0; "saturation": 1.
  A mix at 1 gives c back: NO crossing by it.
- src/core/sampler.ts 88 to 96, aces(): "color = inputMat *
  color" (92), the curve by channel (93), "color = outputMat *
  color" (94). THESE cross the channels.
- src/core/headsetgrade.ts (my N5 paper's lines 39 to 49) is
  NOT what the page runs: it is set at a headset session's
  start alone (src/capture/api.ts 906, 907).
NOT TOLD by file: that no diagnostic was on in my starts (the
start's tool b7764_one_start_a_scratch_head.tool.mjs names
none and names no look.json; I did not trace the page's
default); HOW MUCH the two matrices move the cheek's red and
blue (no sum made; a sum would tell, by file).

## (c) THE SHEET: the rule

ONE picture, two rows, rough: REST (tick 190) and LAUGH (tick
3671). Each row, left to right: the head as it is in the game
today (the twin; my kept still) at drawn size; its cheek at
three times; scratch M (trial copy, NOT placed) at drawn size;
its cheek at three times. At the right, over both rows: a cut
of a COPY of the approved side picture (R4 P3), at its own px.
- Stills in hand alone; nothing drawn anew; no start.
  REST: /dev/shm/s1/b7709/SR.SR.rough.night.later.s3.t190.png
  and /dev/shm/s1/b7827/MR.MR.rough.night.later.s3.t190.png.
  LAUGH: /dev/shm/s1/b7709/SRL.SRL...t3671.png and
  /dev/shm/s1/b7827/MRL.MRL...t3671.png.
- NO box, rim or mark over any px. The names are written in
  bands ABOVE each cell. Three times is by nearest px.
- The crops are fixed px, set before the run: the head 220 by
  240 px as B7930's sheet cut it on rough (rest x 845 to 1065,
  y 431 to 671; laugh x 871 to 1091, y 416 to 656); the cheek
  115 by 80 px round the middle of B7930's patch crop (rest x
  920 to 1035, y 503 to 583; laugh x 944 to 1059, y 488 to
  568): the patch with about 24 px of skin round it.
- The side picture: a copy made by cp into /dev/shm/s1/b7974,
  its sum checked against the manifest's c88eacf0; the approved
  file is not opened for writing and not handed to the tool.
  Its cut is the window of B7827_5_2_1 (x 970 to 1350, y 37 to
  526 of the copy), its own px, not resized. NO cheek at three
  times is cut from it: where its cheek lies is by no fit I
  hold.
- Guard: B7974 3 (c) says "Pushed to your branch". B7649 4
  holds B5986 2 and B6164 3: no px of an approved picture go
  into a commit, and no word of the lead's lifts them. So TWO
  files, as at B7659: PUSHED, b7974/b7974.eye.sheet.pushed.png,
  the right cell left empty and named so; WHOLE, with the
  copy's cut, /dev/shm/s1/b7974/b7974.eye.sheet.WHOLE.png, in
  no commit, riding the mail.
- I open the WHOLE sheet ONCE to check it drew what it says
  (names readable, crops on the face, cells in order). I judge
  nothing by it. The eye is the lead's and Brandon's.

## Forecasts

F409. WHOLE: 1,520 to 1,560 px wide, 535 to 560 high, 700 to
      1,300 KB. PUSHED: the same px, 450 to 800 KB.
F410. The copy's sum is c88eacf0; the 15 sums OK before the cp
      and after the run; tree status 0, diff 0.
F411. On my one look: all four head cells show the face with
      the cheek inside the cheek cell; no name clipped.

No bar MET. Nothing named, offered or laid.
