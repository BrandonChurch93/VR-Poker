# B5205 (a): the head's pose that V1 shows, by marks that do not hang on the cigar. ONE print, no build.

Tree drawn: c9dc57f9. Seat eye (the page's still "eyes": at 0, 1.2, 0.9, fov 70), 1280 by 960, night.later seed 1987,
no line said, tick 60 (the settled rest, the head's pitch 6.33 down). The picks were made on one still of each tier
at 2560 by 1920 (r8, f8) the way the marks are read on the copy of V1, carried to the head's file by a ray, followed
through the poses by projection (B5229 (2)). Pitch, turn and lean were laid in the browser alone on the turn that
applyBody gives Sal's neck and head (no file on disk changed).
MEASURED: `LINE= CROSS=1 PICKS=/tmp/k/seat/picks.rough.json PITCHES=-99,4,2,0,8,10 YAWS=0,5,-5,10,-10 ROLLS=0,2.3,-2.3
bash /tmp/k/seat/one43.sh r10 rough` (11:33:50 to 11:37:12 AM); `LINE= PICKS=/tmp/k/seat/picks.film.json POSES=...
bash /tmp/k/seat/one43.sh f10 film` (12 poses, to 11:52:43 AM); `python3 /tmp/k/seat/marks43.py ...` (the whole print:
scratch/b5205.marks.txt). Picture (own draws only, the marks as crosses, the eye line drawn):
scratch/b5205.marks.png. The copy of V1 and every picture with it stay on my machine.

## The marks
h(q) = how far q lies above the eye line, square to it. EAR = the mean of the two ear tops' h over the head's height
(crown to chin). NOSE = (nose base to chin) over (brow to nose base), brow = the middle of the two brows' middles.
EYE = the eye line's slope, degrees (under 0: the eye at the picture's right is the higher).

| | EAR | NOSE | EYE |
|---|---|---|---|
| V1, my reads (head 261.7 px, eye gap 78.1 px) | 0.0331 (L 0.0335, R 0.0327) | 1.119 | -2.57 (-2.74 by the dark px of each iris, b5164) |
| V1, every read at the worst of its width (1.5 to 2.5 px) | 0.0208 to 0.0445 | 1.029 to 1.214 | -4.76 to -0.40 |
| V1, one standard spread of the reads | 0.0039 | 0.035 | 0.91 |
| rough as it stands, pitch 6.33 (head 188.7 px) | 0.0228 | 1.112 | -0.47 |
| film as it stands, pitch 6.33 | 0.0247 | 1.147 | -0.38 |

## Against pitch (turn 0, lean 0)
| pitch down | rough EAR | rough NOSE | rough cigar 2D | film EAR | film NOSE | film cigar 2D |
|---|---|---|---|---|---|---|
| 10 | 0.0501 | 1.042 | 17.40 | 0.0518 | 1.075 | 17.17 |
| 8 | 0.0352 | 1.080 | 15.88 | 0.0369 | 1.114 | 15.65 |
| 6.33 as it is | 0.0228 | 1.112 | 14.58 | 0.0247 | 1.147 | 14.34 |
| 4 | 0.0051 | 1.157 | 12.72 | 0.0071 | 1.195 | 12.47 |
| 2 | -0.0100 | 1.198 | 11.08 | -0.0085 | 1.237 | 10.83 |
| 0 | -0.0259 | 1.240 | 9.41 | -0.0238 | 1.281 | 9.16 |

- EAR moves +0.0076 a degree down on both tiers. It equals V1's 0.0331 at pitch 7.7 (rough) and 7.5 (film); V1's
  worst width gives 6.1 to 9.2 and 5.9 to 9.0; my own picks' width is worth 0.8 degree.
- NOSE moves -0.020 a degree down. It equals V1's 1.119 at pitch 6.0 (rough) and 7.8 (film); V1's worst width gives
  1.2 to 10.6 and 3.1 to 12.1; my own picks' width is worth 4 to 5 degrees. NOSE has no power here.
- BOTH PITCH MARKS PUT V1'S HEAD AT THE SAME PITCH AS OURS OR FURTHER DOWN (EAR 1.2 to 1.4 degrees further down;
  NOSE 0.3 up to 1.4 down), not further up. At pitch 4, 2 and 0 EAR falls outside V1's worst width on both tiers.
  So the settled head is NOT more than 2 degrees further down than V1's: B5205 (c): THE HEAD'S LINE IS CLOSED UNMADE.

## Turn and lean (pitch 6.33)
| | rough EYE | rough cigar 2D | film EYE | film cigar 2D |
|---|---|---|---|---|
| as it stands | -0.47 | 14.58 | -0.38 | 14.34 |
| turn -10 / -5 (the tool's sign) | -1.14 / -0.84 | 17.50 / 15.86 | -1.08 / -0.67 | 17.23 / 15.60 |
| turn +5 / +10 | -0.09 / +0.19 | 13.58 / 12.80 | -0.10 / +0.29 | 13.35 / 12.58 |
| lean +2.3 (the eye at the picture's right rises) | -2.79 | 12.27 | -2.77 | 12.03 |
| lean -2.3 | +1.86 | 16.89 | +2.01 | 16.65 |

- A LEAN of 2.3 degrees brings the eye line (-2.79 / -2.77 against V1's -2.57 to -2.74); a TURN does not (10 degrees
  move it 0.67 at most, and the turn that moves it the right way raises the cigar's slope). EAR and NOSE do not move
  with turn or lean (0.001 and 0.003 at most).
- Nearest pose on all three by the worst miss over V1's half width: rough pitch 8, lean +2.3 (0.43); film pitch
  6.33, lean +2.3 (0.73; pitch 8 with a lean was not drawn on film). As it stands: 0.96 (rough), 1.00 (film).
- The cigar's slope is 14.58 / 14.34 against V1's 8.17. The lean that brings the eye line takes 2.3 off it (12.27 /
  12.03); no pitch that EAR allows brings the rest: the 3.9 to 4.1 left hang on the cigar's seat in his mouth, or on
  something this print does not read.

## What flatters these numbers, said plainly
- V1 is another shape of head with an open mouth; NOSE's lower span grows with the jaw. The ears' place on V1's
  skull is the painter's; 2 mm of that is 1 degree of EAR.
- V1's eye is UNKNOWN. My draws are from the seat eye; an eye 1 degree higher reads as 1 degree of pitch.
- The widths are wide: by the worst width the pose as it stands is inside V1's on all three marks on rough (EYE by
  0.07 of a degree) and misses EYE by 0.02 on film. The marks tell a pitch of 0 to 4 from V1; they do not tell 6.33
  from 8.
- The chin shows no edge on rough's still; rough takes the px of film's edge (file y -148.4 against -147.9).
- The crown and the ear picks sit 1 to 3 px (of 2560) inside the read edge so that the ray meets the head.
- The first rough run (r9, 90 poses) lost the crown (its ray met no head); r10 is the run printed.
