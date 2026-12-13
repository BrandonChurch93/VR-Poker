# B7753 2 (i), (ii): A PARTING OF NECK FROM CHIN BY MY OWN MESH; M BY SUM

Reads, named first: public/assets/men/donnie-head.rough.glb and .film.glb
in my tree (0743e0b4e), through the tree's pipeline/mouth/glbio.py;
pipeline/mouth/paint_tone.py l.44 to 45; src/world/lights.ts l.1388; my
kept tone lines (b7610.driver.py). Nothing started, no test run, no line
typed, no copy opened. Tool b7753.sum.py, pushed 12fb3b155 before it ran;
its output is b7753_sum.reads.json.

## What is counted

CHIN: the mouth-tone test's own chin points: 16 on rough, 77 on film.
NECK (my naming): skin (part 0) with rest y under -0.14 that the shape
jawOpen moves by under 0.001: 158 on rough, 226 on film.
JAW (my naming): other skin under y -0.10 that jawOpen does move: 413 on
rough, 997 on film.
The file holds NO bone in the head (no skin, no joints): the jaw drops by
the shape jawOpen, one of 57 shapes on rough and 67 on film. So "a bone's
weight" is, in my file, that shape's own move at each point.

## Three candidates

D, a LOWER plane in y: w from 0 at y -0.145 to 1 at -0.165.
A, a TILTED plane in y and z, searched so that no chin point has w over 0
   at rest and the most neck points have w at 0.5 or over. The search
   came back at 0 degrees on rough and 2 on film: a plane in y after all,
   its edge 0.001 under the test's lowest chin point (-0.135 rough,
   -0.140 film), 0.006 wide. The tilt buys nothing.
B, the JAW'S OWN WEIGHT: 1 where jawOpen moves the point by under 0.0005,
   0 from 0.002, times the carried band (y -0.10 to -0.14).

Counts: chin points with w over 0 (in brackets, at 0.5 or over); neck,
jaw and front-facing skin points (normal z over 0.5) with w at 0.5 or
over. "Rest" is the rest position: lights.ts l.1388 hands the shader that
(vHeadRestPos = position) at rest AND at the laugh, so a weight read
there is the same at the laugh's peak. "Dropped" is the point moved by
jawOpen at 0.5 and at 1; the laugh's own jawOpen I did not read.

  tier   cand.  positions      chin       neck         jaw    front
  rough  D      rest           0 (0)      141 of 158   113    57
  rough  D      dropped 0.5    12 (0)     141          157    82
  rough  D      dropped 1      16 (16)    141          190    127
  rough  A      rest           0 (0)      158 of 158   176    89
  rough  A      dropped 0.5    16 (15)    158          225    142
  rough  A      dropped 1      16 (16)    158          291    205
  rough  B      any            0 (0)      158 of 158   9      16
  film   D      rest           0 (0)      204 of 226   190    93
  film   D      dropped 0.5    57 (20)    204          323    194
  film   D      dropped 1      77 (76)    204          449    350
  film   A      rest           0 (0)      226 of 226   333    144
  film   A      dropped 0.5    67 (62)    226          487    329
  film   A      dropped 1      77 (77)    226          651    486
  film   B      any            0 (0)      226 of 226   12     15

## Which holds 0 chin points in both

- B holds 0 at rest and at the laugh's peak whichever position is read,
  takes every neck point, and takes least else (9 and 12 jaw points, 16
  and 15 front-facing). But the shader holds no such number per point
  today: it would have to be handed in (a new attribute, or baked into
  the glb, which is a make). I count no lines for it.
- D and A hold 0 in both ONLY IF the weight is read on the rest position
  (l.1388's vHeadRestPos). Read on the dropped position both take the
  chin at the laugh.
- A is cut to the test's own points to within 0.001. It holds 0 of them
  and darkens the chin's skin just under and beside them (89 and 144
  front-facing points). It would keep the test true to the letter and
  not to its meaning. D keeps 0.005 clear of them and misses 17 and 22
  neck points.

## (ii) By sum, for those that hold 0

THE NECK'S BOX. I hold no px of the light's builder's box (B7748 1 (iii):
outside my fit), so I cannot say what w any candidate gives it: NOT HELD.
What M = 0.554, 0.410, 0.299 makes of the carried MEANS at w = 1, taken
back through my tone, multiplied, toned again (a sum on a mean, not per
px; his numbers in, none of them cast by me):

  tier    carried                by sum                 the fall
  rough   176.7, 113.9, 83.5     126.8, 59.6, 32.0      49.9, 54.3, 51.5
  film    175.3, 114.9, 85.5     125.5, 60.4, 33.0      49.8, 54.5, 52.5

The carried OUT on rough was +41.6, +39.7, +38.5. By this sum M at full
weight falls FURTHER than that, by 8.3, 14.6 and 13.0 (by hand: the fall
less the OUT). Either w in his box is under 1, or his M is laid elsewhere
than on the whole of the px before tone, or my tone differs from his:
I do not know which.

LINES 29 AND 31. Under D and A read on the rest position, and under B,
no chin point of the test has w over 0: the chin's lum does not move, the
margins of B7748 1 (ii) stand to the place (the page and the reach
+0.010, +0.059, +0.039, +0.091), and they are then TRUE of the chin the
page draws at those points. Under A the skin 0.001 below them is not.

Nothing is chosen, named, offered or laid by this paper. No bar MET.
