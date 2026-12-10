# B5794 (4b): a tip read from the ember ring. Words and bars, written before any read on such a tip

sal2 (Sal's scene, second builder), Dec 10 2026, written 4:11 AM MT. Named to no one. No file of the scene is changed by this note;
`src/scenes/sal/built/measure.ts` and `src/scenes/sal/built/places.json` stay as they are until the lead's word (B5794 (5)).

Every number under "AS IT STANDS" is MEASURED on the tree at ff16c96a (the head and body files are the same blobs on 47016648d,
3216b9ca and ff16c96a). Every number under "BARS" is a limit set before any read of a tip taken from the ember ring: no clearance,
no fit and no row has been read on such a tip.

## AS IT STANDS (MEASURED)

Command: `FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx tsx /tmp/k/b5794/ember.mts`
(kit/notes/sal2/scratch/b5794.ember.mts.txt; a script outside the tree; he is seated at the home pose with the still face, as
`npm run sal:places` poses him). Print: kit/notes/sal2/prints/b5794.ember.txt. Room axes, mm (x, y up, z). Film and rough read the same.

| point | place in the room, mm | from the measure's tip |
|---|---|---|
| the measure's tip (`cigarTipOf`, the middle of the cigar's box at its far end) | 155.81, 1132.31, -544.69 | 0 (places.json: 0.016 mm off) |
| the ember points' mean (129 points, material clay_ember) | 146.15, 1114.16, -500.02 | 49.17 mm |
| the middle of the ember points' box | 144.72, 1114.51, -501.04 | 48.42 mm |
| the ember's outer ring (its 33 points within 0.5 mm of its far end along the cigar's own long line), mean | 147.43, 1113.86, -499.08 | 49.91 mm |
| the ember's inner ring (its 14 points within 0.5 mm of its near end), mean | rough 145.44, 1116.60, -502.04; film 144.38, 1114.45, -501.28 | rough 46.62, film 48.31 mm |

- The measure's tip minus the outer ring: +8.37 mm in x, +18.45 mm up, -45.61 mm in z. The tip the scene uses stands 18.45 mm above
  the ember's ring and 45.61 mm back from it toward his face.
- Why: `cigarEndsOf` takes the box of the cigar's points in the cigar's own axes and puts the tip at the far face of the longest
  axis, at the middle of the other two. The cigar's own long line stands 38.4 degrees off the line from the measure's root to the
  measure's tip, so the middle of the box's far face is beside the cigar, not on it.
- The head's builder's 49.17 mm (STATED, 3:51 AM) is the distance to the ember points' mean as read here.
- In the head files as they lie (python3 /tmp/k/b5794/cig.py, print b5794.cig.txt) the same two points are 31.37 mm apart (to the
  ember box's middle) and the cigar is 98.8 mm long; on the joined man it is 153.2 mm long (1.55 times) and the two are 48.42 mm apart.
- The same two distances are rigid: the tip and the ring are both fixed in the cigar's own axes, so on every pose, in the mouth or in
  the hand, the scene's tip stands 49.91 mm from the ember's outer ring. A clearance measured from the tip is within 49.91 mm of
  the same clearance measured from the ring; on which side, pose by pose, is UNKNOWN (not read).

## WHAT HANGS ON THE TIP (by files)

On the page:
1. The smoke's start. `builtCigarTip()` (src/scenes/sal/built/index.ts lines 44, 82-87) is handed to the room's smoke when it is built
   and on every draw (src/scenes/room/shapes.ts lines 575, 736); thread 0's foot is set to it (src/world/smoke.ts lines 230, 293-300).
   Against the ember ring: the foot stands 49.91 mm from the ring's middle on every pose (at home 18.45 mm above, 45.61 mm back).
2. Two fits of his arms (src/scenes/sal/built/headfit.ts), solved once at load from the tip:
   - tap-ash, `sal.action.idle-at-the-table.2` (lines 109-175): his right upper arm is turned so that the tip's x meets the ashtray's x
     where it is more than 12 mm off at the step nearest the ashtray.
   - the lifted `look-at-his-cards.1/.3` (lines 179-248): where the five-card fan comes under 106 mm from the tip, his left upper arm
     is turned until it is 114 mm.
   Against the ember ring: both are solved to a point 49.91 mm from the ember. What the ember's own distance to the ashtray's x and
   to the cards is on those steps: UNKNOWN (not read).

In the rows (23 test files name the tip; these are the ones with a limit measured from it):
3. tests/scene.sal.actions-props.test.ts: eye smoke clearance over 0.14 m and 0.13 m, nose over 0.08 m (the thread's rise from the
   tip); cigar above felt and rail by over 0.09 m; cigar to glass over 0.25 m; card to cigar over 0.12, 0.10 and 0.11 m.
4. The rest pins against places.json, under 1.0 mm: tests/scene.sal.all-clips.test.ts lines 162 and 288, actions-props lines 349-350,
   smoke-track lines 165-166.
5. Smoke lag under 0.0001 mm and "tip vs mesh" under 0.0001 mm (they follow whatever the tip is).
Not on the tip: no file of src reads places.json's cigarTip (grep); `cigarRootOf` (cigar-drawn, headsteps.tool) is the other end.

## WORDS for a tip read from the ember ring

The cigar's tip is the middle of the ember's outer ring: of the cigar's meshes, the one whose material's name begins `clay_ember`;
of its points, those within 0.5 mm of its far end along the line from the cigar's root (as `cigarRootOf` gives it now) to the ember
points' mean; the tip is their mean. Read once, in the cigar's own axes, with the cigar in the mouth at rest, as now; `cigarTipNow`
is not changed. Where a head's own thing has no such mesh, the tip is the box's as now. The root is not changed.

## BARS (set now; none is moved after a read)

- E1 the tip is on the ember: at the home pose, on film and on rough, the new tip is 0.00 mm outside the box of the ember's points and
  1.0 mm or less from the ember's far end along the cigar's own long line.
- E2 one tip on both tiers: film against rough 0.05 mm or less at the home pose. (As it stands the ring's mean reads the same on both
  to 0.01 mm; this is a guard, not a forecast.)
- E3 the smoke's foot at the ember, every drawn step of every clip in the all-clips sweep, both tiers: thread 0's start 0.0001 mm or
  less from the new tip (the row's limit as it is), and 1.0 mm or less from the outer ring's mean taken anew from the live points.
- E4 places.json made again by `npm run sal:places` and by nothing else; the three rest pins of (4) pass at their limit of 1.0 mm,
  not changed.
- E5 no limit of (3) is changed. Each is read once on the new tip and written as it reads; one that reads red is red by name and is
  mended in the motion or ruled by the lead, not re-limited. Forecast, before the read: each moves by 49.91 mm at most; card to
  cigar in `look-at-his-cards.1/.3` is solved anew to 114 mm by the fit; the others are UNKNOWN.
- E6 the two fits: after the change, tap-ash: the new tip's x within 12 mm of the ashtray's x at the nearest step (the fit's own
  number); cards: the fan 106 mm or more from the new tip on every step the fit covers. The turn each fit ends on is printed
  beside the turn it ends on now.
- E7 his hands: no wrist or hold moves more in a drawn step than now by over 5.0 mm, on any step of `idle-at-the-table.2` and
  `look-at-his-cards.1/.2/.3`, both tiers; the idle sip-cut probe reads 0 of 4,620 cuts over on rough and on film.
- E8 null row: of the 4,620 cuts, the 4,368 that do not follow "look at his cards" have every wrist and hold place on every drawn
  step within 0.001 mm of ff16c96a's, on both tiers.
- E9 the whole unit group of Sal's files and the browser files of Sal's two sets: each file's count written beside ff16c96a's
  (85 files, 432 rows, 429 passed; 19 files, 59 rows, 54 passed); no row red that is not red now, other than rows of (3) under E5.
- E10 the look: nothing lands without a sheet by lot; one strip from the seat on both tiers, the smoke's foot and the ember in each
  cell, before above and after below. No word of the look from me.

## WHAT IS NOT KNOWN

- Each clearance of (3) and each fit of (2) as read from the ember ring: not read.
- Whether the head's builder's scratch build 9e1936a9 moves the ember's points: his commit is not in my clone.
- How the smoke's foot looks at either place.
