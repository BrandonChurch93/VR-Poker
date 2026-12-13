# B7748 1 (iii): THE NECK UNDER THE CHIN, BY FILE; THE MULTIPLIER, BY SUM

Reads, named first: public/assets/men/donnie-head.rough.glb and .film.glb
in my tree (0743e0b4e), through the tree's pipeline/mouth/glbio.py;
pipeline/mouth/paint_tone.py; src/world/lights.ts l.157 to 169 and l.1337
to 1400; tests/scene.donnie.mouth-tone.test.ts l.20 to 50;
tests/world.skin.grade.test.ts l.20 to 60 and l.94 to 128; my fit
/dev/shm/s1/b7328/fit.npz (the head's rest x, y, z at each px, film at
rest, from the seat); my kept masks and four kept stills of film at rest.
Nothing started, no test run, no line typed, no copy opened. Tools
b7748.neck.py (pushed 8572e7c0a before it ran; output
b7748_neck.reads.json) and b7748.table.py (8e1b502f9;
b7748_table.reads.json).

The multiplier is the light's builder's, as carried: M = 0.55, 0.41, 0.30
at weight w, a smoothstep from 0 at y = -0.10 to 1 at y = -0.14 in the
head's local y. I cast none of his numbers. His box [1090, 315, 1126, 328]
lies outside my fit's box in my seat stills (x 860 to 1130, y 380 to 720):
I hold no px of it. NOT HELD.

## 1. Which mesh and material draw that neck

By file, each head glb holds these nodes with a mesh: eyeball_L,
eyeball_R, head, teeth_upper, teeth_lower, and on film hair as well. The
node head is one draw; its material is donnie_clay_face. It has 6785
points on rough and 12499 on film, and its rest y runs from -0.220 up to
0.177 (rough) and 0.171 (film). Its skin (part 0) goes on under y = -0.14:
324 points on rough, 596 on film. So skin under the chin IS in the head's
own draw, on donnie_clay_face. That agrees with what was carried. From the
seat, film at rest, my fit holds 19720 px of that skin: 2876 with rest y
from -0.10 to -0.14, and 2771 under -0.14. Whether donnie_painted (the
body) also draws skin there I did not read this turn.

## 2. Does y from -0.10 to -0.14 part neck from chin and jaw? NO.

AT REST. His mouth's centre is y = -0.084 (mouthBox, l.168). The mouth-
tone test's own CHIN SKIN (paint_tone.py l.44 to 45: part 0, |x| under
0.02, y from -0.140 to -0.118, the front-most 0.012 in z) lies wholly
INSIDE the band:

  tier    chin points   their y             w: least, median, most
  rough   16            -0.134 to -0.120    0.507, 0.830, 0.938
  film    77            -0.140 to -0.118    0.431, 0.936, 1.000

The head's skin points by rest y, and where they face (front: normal z
over 0.5; down: normal y under -0.5; a point may be both):

  tier    band                   points   front   down   neither
  rough   -0.10 to -0.14         317      153     27     150
  rough   under -0.14            324      84      105    160
  film    -0.10 to -0.14         794      474     71     284
  film    under -0.14            596      176     189    275

About half the band (rough) to six in ten (film) faces FRONT: it is the
chin's face and the jaw's edge, not the neck. Under -0.14, a quarter to
three in ten still face front. A line in y alone parts nothing here.

AT THE LAUGH. The head has no bones; the jaw drops by the shape jawOpen on
the node head. At jawOpen 1 the test's chin points drop by 0.0325 to
0.0385 (median 0.0358) on rough and by 0.0348 to 0.0405 (median 0.0383)
on film. Of the
skin points under -0.14 at rest, 166 of 324 (rough) and 370 of 596 (film)
move by over 0.001 with jawOpen: what lies under -0.14 is half jaw.
lights.ts l.1388 sets vHeadRestPos = position, the REST position, before
any shape; tests/world.skin.grade.test.ts l.101 pins those words.
 - If w is read on that REST y, it rides the skin: the same points are
   darkened at rest and at the laugh. The chin's front stays darkened (w
   median 0.83 rough, 0.94 film) as it drops; neck and jaw are no better
   parted than at rest.
 - If w is read on the DROPPED y, at jawOpen 1 every chin point of the
   test stands at w = 1.000, and 317 (rough) and 395 (film) skin points
   that are over -0.10 at rest fall under -0.10.
The laugh's own jawOpen (under 1) I did not read this turn.

## 3. What M would do, by sum

THE MOUTH (the test's reading: each teeth row's picture lum over the
chin's). M laid on the chin's drawn paint at each point's own w, rest y;
the teeth are other nodes and other material and do not move. The lamps
and the sheen are not in this sum.

  row            tier    chin lum         upper over chin   lower over chin
                         now     with M   now     with M    now     with M
  the page       rough   232.5   181.6    0.970   1.242     1.019   1.305
  the page       film    232.5   173.7    0.999   1.337     1.051   1.406
  X2             rough   233.8   180.2    0.965   1.252     1.014   1.315
  X2             film    233.8   172.4    0.993   1.347     1.045   1.417
  X1 (CLOSED)    rough   238.7   183.9    0.945   1.227     0.993   1.289
  X1 (CLOSED)    film    238.7   175.9    0.973   1.320     1.023   1.389
  red at 1.401   rough   232.5   175.0    0.970   1.289     1.019   1.354
  red at 1.401   film    232.3   167.3    1.000   1.388     1.052   1.460

The reach's row is the page's. The chin's front would fall by 51 to 65 of
255, and the teeth would read 1.23 to 1.46 of the chin. The test's own
title names F3's band, 0.96 to 1.08 by both readers: every row with M
stands over 1.08. The test asserts only the 0.96.

LINES 29 AND 31. Line 31 hands paint_tone.py the grade and the mouthBox
and no more; paint_tone.py knows no M. With M in the shader, lines 29 and
31 bring back the numbers they bring now, and the test stays GREEN on the
margins of B7748 1 (ii), to the place. It would then no longer read the
chin as the page draws it: its GREEN would be of a chin 51 to 65 brighter
than the one drawn. GREEN, and blind to M.

MY CHEEK AND PATCH (film at rest; M laid on each px before tone at the w
of its fitted rest y). PATCH: 279 of 2011 px have w over 0, none at 0.5 or
over; its lowest rest y is -0.120. CHEEK: 177 of 1527, none at 0.5 or
over; lowest -0.117.

  row           level            red              P/C
                now     with M   now     with M   now     with M
  the page      1.412   1.402    1.066   1.071    0.242   0.241
  the reach     0.998   0.987    1.247   1.257    0.709   0.710
  X2            0.972   0.960    1.172   1.180    0.705   0.707
  X1 (CLOSED)   1.005   0.993    1.113   1.121    0.707   0.710

Level falls by 0.010 to 0.012, red rises by 0.005 to 0.010, P/C moves by
0.003 or less. (P/C here is from the three printed places; the reach's
0.709 is the table's 0.708.) Rough and both laughs: I hold no fit there.
NOT RECKONED.

## 4. Where my reading by file differs from what was carried

 a. tests/world.skin.grade.test.ts names MEN_SKIN_GRADE at l.105 and
    l.108 for crownSoftCap alone, and at l.123 sets typed numbers against
    typed numbers. By file a lowered grade cannot turn it RED; it draws
    nothing. It would turn RED if the words of l.94 (headSkinV3) or l.101
    to 103 left the shader.
 b. The mouth-tone test turns RED under a lowered grade only through the
    chin's lum (1 (ii)); it stays GREEN under M because it does not see M.
 c. So "the four head tests GREEN" under M is true of these two by file,
    and says nothing of the chin: M as carried darkens the chin's front
    that the test of record reads.
I did not open the other head tests line by line this turn.

Nothing is chosen, named, offered or laid by this paper. No bar MET.
