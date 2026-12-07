# The hands' intake

Rulings B1012 (6) and B1033 (3). One unrigged GLB of a hand goes in; the film and rough files of both hands come
out, bound to the built hand's own 25 bones. No Blender: Python with numpy and scipy, and meshoptimizer from
`node_modules` to take triangles down. No bone of the built skeleton is moved for a file.

```
python3 pipeline/hands_intake/intake.py --in <file.glb> --out-dir <folder> [--side left] [--mirror-ok 1] [--report r.json]
npx tsx pipeline/hands_intake/prove.mts --was public/models/hands/left-hand.film.glb --now <folder>/left-hand.film.glb [--json p.json]
python3 pipeline/hands_intake/stand_in.py --pose bind|spread [--fat-mm 0.5 --tris 60000] --out <file.glb>
bash pipeline/hands_intake/prove_stand_in.sh <folder>        # the stand-in's proof, from a clean commit
```

The tool writes into `--out-dir` only. Putting a file into `public/models/hands/` is a step of its own, after its
numbers are read.

## What the tool does

1. Reads every triangle of every mesh with its node's place. Loose shells under 0.5 in 100 of the whole area are
   dropped and counted. Normals are made where the file has none. A packed file (Draco, meshopt) is refused.
2. Scale, axes, place: the 24 turns of the axes, plain and mirrored, are tried against the built hand's clay in
   its bind pose; the best is settled by a two-way trimmed fit. A mirrored fit that is the better one means the
   file is the other hand: refused unless `--mirror-ok 1`.
3. The fingers' turn: one angle for each of the four fingers about its knuckle's joint, about the way out of the
   back of the hand. The built hand's fingers are turned onto the file's; the palm, thumb and stub carry the fit
   while the fingers are sought, then the whole is settled again. This is the pose of the spread stills
   (`pipeline/look/bench/hands_pass30/spread/`).
4. Bind: each point takes the weights of the built hand's eight nearest points that face the same way, the built
   hand standing in the pose of 3. The four largest weights are kept. (Tried and taken out: giving a point whose
   bones stand apart from its neighbours' their mean. On the fatter stand-in it left more points standing off, 84
   against 69 in the wrapped grip.)
4b. The web between the palm and the thumb's root (ruling B1088, 2; `web.py`): where the thumb's summed weight
   steps by over 0.5 across one edge, a band of 12 mm of surface on each side of the step is taken and each of its
   points is given the mean of its neighbours' weights (by one over the edge's length), the band's border keeping
   its own. A glass wrapped then pulls no edge out by over 30 mm (it was 48 to 53 mm on the built hand, and the web
   opened in dark slits). The built files were mended by the same code (`web.py --in public/models/hands --out
   public/models/hands`); `pipeline/blender/hands/build_hands.py` does not hold the mend: a rebuild by it gives the
   old weights, and `web.py` is run after it. `tests/hands.web.test.ts` holds the bars on the built files.
5. Back to the bind pose: each point is carried back by the inverse of its own blended matrix. The built skeleton,
   posed as in 3, then draws the file's shape exactly; at rest it draws it with the fingers as the bones lie.
6. Writes the film file (the built file with its clay mesh replaced; the file's own colour, normal and roughness
   pictures and UVs go with it; the mesh's and the material's names stay) and the rough file (the one-mesh hand's
   clay and the shadow hand's clay replaced, each taken down to the built one's triangles; the points and normals
   are the fine surface's own; the file's pictures are laid into the clay's place on the rough sheet). Then the
   same for the other side, mirrored in x with the winding turned. ONE SET OF SHEETS (ruling B1043, 3): the first
   side's rough file paints the three sheets; the other side's rough file is given the same bytes and its clay is
   laid on the same place of the sheet, so the page holds one set for both hands (`src/hands/built.ts`). The tool
   says PASS or MISS on it (of the pictures both files carry; the watch's dial is the left's alone).
   THE SKIN'S WEIGHTS HELD (ruling B1138, 2): the simplifier holds the skin's weights as attributes beside the UVs
   (`SKIN_ATTR` in intake.py, 3; `SKIN_ATTR=0` in the environment turns it off), so the rough hand keeps points
   where the weights change, across the fingers' joints. Without it one straight edge ran from the knuckle past the
   middle joint and a bent finger drew a tooth on the outline. The few triangles the simplifier leaves folded over
   are then taken out (`mend_against`). The BUILT rough hand's clay was cut again the same way by `recut.py`, which
   keeps the built sheets: each point takes its place on them from the old rough clay. It is run once on the built
   files; `pipeline/blender/hands/build_hands.py` does not hold it. Where a collapse leaves an edge with the thumb's
   weight stepping by over a half across it, `recut.py` runs the web's mend (`web.py`) on the cut clay (the right
   hand: 1 edge, 0 after, the most step 0.422).
7. Measures against the bars of B1033 (3e) and prints PASS or MISS with each number. `prove.mts` poses the old and
   the new file by the page's own loader and poser (the bones as they lie, the fan of five, a glass wrapped, a chip
   pinched) and prints how far the new skin is from the old and how far each grip's gap moved.

## What the tool needs of the files

The hand
- One GLB, unpacked, one hand, nothing else in it (no arm past the stub, no ground, no second hand).
- Fingers straight, in the palm's plane, SPREAD: the gap between neighbours 8 mm or more past the web, as in the
  spread stills. The thumb as in the stills. The tool finds the spread itself (one angle a finger).
- Cut at the wrist across the arm, anywhere from the wrist's crease to 57 mm up the arm (the built stub's end).
  The cuff covers it: the cut may be open or capped. The stub must be thinner than the cuff's inside (29 to 33 mm
  radius at its narrowest).
- UVs within 0..1 and one material (the largest is taken if there are more).
- Any scale, any axes, any place. A left hand for `--side left`.

The sleeve
- A closed solid is expected (four side views cannot show an opening). The tool cuts both ends open by planes and
  makes the cuff's turned-in lip itself. NOT BUILT YET: the hand comes first.

The watch
- Its own object; the dial's needs are the words' builder's. NOT BUILT YET.

## What can go wrong

- Fingers too close. Under about twice the fit's own error between two skins, a point takes the other finger's
  bones and tears off in a grip. The gap bar (2 mm) and the spread pose are for this.
- Jumps in the built hand's own weights. The built film hand's weights are not smooth everywhere: 692 of its
  401,730 triangle sides (an edge counted from each of its two triangles: about 346 of its 204,554 edges) carry a
  jump over 0.3 between their two ends, most at the thumb's root, where the wrist's points and the thumb's
  lie an edge apart. A grip stretches those edges on the built hand itself (prove.mts prints them, was and now:
  edges longer by over 2 mm, and the longest). A file's point that blended both sides stood in the middle of the
  stretch: on the fatter stand-in (0.5 mm out along the normals, 60,000 triangles, spread) 69 of 33,244 points
  stood over 1.5 mm off the built skin in the wrapped grip, the farthest 8.6 mm. Now a point takes one side (the
  donors whose weights lie within 0.3 of its nearest same-facing donor's), so the file carries the same jump the
  built hand has, no wider. The bar for a hand that is not the built surface (ruling B1052, 2): no point over
  2 mm off at any of the four poses. Smoothing the built hand's jump itself is not this tool's work.
- A right hand, or a mirrored picture. A flat hand fits nearly as well mirrored; the two numbers are printed and the
  worse-by-little case is said.
- Joints off the middle of a finger. A longer, shorter or thicker finger bends beside its joint. The tool prints
  each joint's distance from its finger's middle line; it does not move the bone.
- A fused web, a hollow palm, a nail as a loose shell, a second skin inside: counted as shells or seen in the fit's
  far end, not mended.
- Pictures with the light painted in. The rough sheet takes them as they are.
- Nails. The built nails are a mesh of their own and stay as they are: on a hand with its own nails they sit on
  top of them. Dropping them is a flag still to be written.
- Size. A film hand over 133,910 triangles is taken down; a film file over 10 MB is said, not mended yet.

## The sleeve's intake (`sleeve.py`, rulings B1033 3b and B1043 2)

One unrigged GLB of a cuff goes in (a closed solid, as a file made from side views is); the four hand files come out
in `--out-dir` with their sleeve replaced. No bone is moved, no Blender.

    python3 pipeline/hands_intake/sleeve.py --in <cuff.glb> --way colour|denim --out-dir <folder>
    python3 pipeline/hands_intake/stand_in_sleeve.py --out /tmp/x.glb      # a stand-in until a real file comes

1. The file is laid onto the built left cuff (scale, axes, place, the turn round the arm); the right is its mirror.
2. Both ends are cut open by planes, 3 mm in, and farther in by 1 mm steps until each cut is one outline round the arm.
3. The cuff's turned-in lip is made by the tool: the band's surface set inward by the cloth's thickness (`--cloth-mm`,
   2.5), `--lip-mm` deep (30), joined at the rim.
4. The built tube goes on from the far rim to the built end; its first 60 mm pass from the file's rim to its own
   outline. The whole 520 mm is not drawn.
5. BOTH WAYS. `--way colour` keeps the file's UVs and its colour picture, laid under the built denim's pictures on
   one sheet, so the sleeve stays one draw. `--way denim` lays the built denim over the file's shape by new UVs and
   keeps every picture's bytes.
6. The film file is held at 10,000,000 bytes: a dense sleeve is taken down, its place on the sheet held, never under
   the built sleeve's count; if the pictures of way colour are what is over, the colour sheet is written as a JPEG at
   quality 92 and the sleeve is tried again from the whole. The rough cuff and the shadow hand's cuff are taken down
   to the built cuffs' counts (the pieces' rim points are made one first: before that the simplifier stopped at 2,177).
7. It prints MB, draws and triangles for every file it makes, how many points of the hand and the watch stand
   through the cloth at rest (beside the same reading on the built sleeve), and PASS or MISS for: the far rim 50 mm or
   more up the arm; no more draws; no more rough triangles; the film file 10,000,000 bytes or under; the built tube's
   cut one outline round the arm; and for way denim every picture's bytes as they were, for way colour one set of
   sheets for both rough hands.

Not yet read by any test. Tried on the stand-in only; no real file has come.

## The watch's intake (`watch.py`, ruling B1033 3c)

One unrigged GLB of a watch goes in; `watch.film.glb` and `watch.rough.glb` come out in `--out-dir`, the watch as its
own object in its own frame. No hand file is written, no bone is moved, no Blender.

    python3 pipeline/hands_intake/watch.py --in <watch.glb> --out-dir <folder> [--turn-deg 180] [--report r.json]
    python3 pipeline/hands_intake/stand_in_watch.py --out /tmp/x.glb       # a stand-in until a real file comes

1. The file is laid onto the built left watch (case, dial, strap): scale, axes, place.
2. The bezel's rim is found on the file itself: 72 slices round the axis, the highest of the file between 13.6 and
   19.1 mm out in each. The face's plane is laid through that rim.
3. THE FRAME: the origin is the middle of the made face; +z out of the face; +x toward the fingers (3 o'clock); +y
   across the wrist (12 o'clock). This is the page's own watch (`src/ui/watch3d.ts`) and the built dial's picture. On
   the left arm the thumb then lies on −y: the tool prints the thumb's tip in the frame so this is read, not taken on
   trust. A file whose crown lies on −x is a MISS that names `--turn-deg 180`.
4. The file's own face is cut away wherever it stands over the made face, and the made face is laid in: a flat disc
   27.2 mm across, 0.32 mm under the lowest of the rim, carrying the built `watch_dial` picture at the built scale.
5. The film body is held at 12,000 triangles, the rough at 1,500.
6. It prints MB, draws and triangles for each file, and PASS or MISS for: the face 27.2 mm across; flat to 0.1 mm;
   0.3 mm or more under the rim in all 72 slices; its normal +z; 3 along +x and 12 along +y; nothing of the file over
   the face; no more draws than the built watch's 3.

Not yet read by any test and not yet hung on the arm by the page. Tried on the stand-in only; no real file has come.
