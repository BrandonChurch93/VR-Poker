# The player's hands: hand-over notes

Notes a next builder of the hands needs and cannot read off the code. The build itself is in `README.md` beside this
file; the rulings are named by their numbers in the lead's mail.

## What the join holds of this line, by blob (Dec 8, 2026, 11:45 PM MT; ruling B4707 (5))

Two things said further down do not agree with the join (`agent/whole-game-upper`). MEASURED with git on the join's
tips `e46260a882dfded2fe037667fcd564cf74b2b302` and `9f13659d972e37526e45216de751170cd8eb8b05`:

- Of the commits these notes name, the join's line holds `44b61844` (pass 46, the folds), `ff5c27d6`, `0d91cf4e` and
  `b8784816`. It holds none of `db7c3142`, `bd4a6de4`, `c54d2952`, `215f6f6a`, `89b0df38`, `4e009dd0`, `52fe1af7`:
  where a line below says one of these seven was "named to the joiner" or "merged on the join's", it was named or
  made, and it is not in the join. Why not: UNKNOWN here. The heads' chain stays out by rulings B3173 and B3187.
- The join's four hand files are pass 46's, byte for byte (blobs left film `43d84902`, right film `bed921c4`, left
  rough `4f095161`, right rough `bde27629`, the same in `44b61844`), and the join holds
  `tests/hands.sleeve-folds.test.ts`. So "The folds pass is not joined" is true of THIS line only (the mesh here is
  as before pass 46, commit `5f185465`); the join draws the folds, and none of passes 47 to 53, the turned normal
  pictures, the skin's occlusion, the button's rim or the rough button's shade.
- 119 commits of this line under `4c0354281946a5a1d3524f44db7e9a8877bda944` are not in the join (37 prints, 22
  tools, 27 tests, 32 code, 1 trial); by their added lines the join's files hold 10 of the 32 code commits.
- On the join's own line the hands stand on branch `agent/blender-hands-mend-sleevemap-join`: `8e7404ef` (the
  sleeve's cloth map laid one way, made from pass 46's files), `2d02d5f8` (the row of the sleeve's see-through end,
  an expected fail, 797 steps against 0), `57c8ea0c` (a tracked whole fist takes no card out of the fan, B3462).
  Whether passes 47 to 53 go to the join is with the readers (ruling B4707 (4)).

## The sleeve's folds and their row are not on this line (Dec 7, 2026)

`tests/hands.sleeve-folds.test.ts` left this branch together with the folds it reads, in commit
`5f185465a0c0a5e21e3b5f7f46c349c1e7067777`.

- Why: ruling B2522. Pass 46 laid the sleeve's folds into the mesh as slanting dents across the forearm. At one
  third of the size the folds are not told apart (the lead's words), and a blind reader found patches where the
  weave's ribs step under a fold. The folds pass is not joined on this line (the join itself holds it: see the
  section above). Ruling B2533 (1) put the sleeve's mesh back as it
  stood before pass 46, under the later sheets.
- The row asks for the very dents that commit takes out, so it cannot stand on a mesh without them. No row was
  loosened: the thing it reads is not on this line (ruling B2565, 1).
- Where both stand: branch `agent/blender-hands-folds46`, tip `76ebd4d7bad06cccb5fbcb4b8ef1ee6c80b098c4` (pass 46's
  proofs). The folds' own commit is `44b61844ec8e76576de76c883d5159551a7878f1`; the file is in it and passes there.
- If the folds come back, the file comes back with them unchanged.
- The next folds pass has its own bar (ruling B2522, 3): 6 or more hollows on the cloth in view from the seat (a
  joined patch more than 2.5 lum under its surround), one of them a long crease, 0 patches where the ribs step, and
  the outline no further off a straight line than it stood. First find what makes the ribs step under a fold, and
  hold it with a row at 0.
- What makes the ribs step under a fold (trial of Dec 7, 2026, `pipeline/look/bench/hands_tools/rib_turn.py`): the
  weave is laid flat on each face, so where the cloth tilts across a dent the rib's line turns at the edge between
  two faces. Pass 46's dents (4.8 mm deep, 7 round the arm) turn it by up to 72.9 degrees at one edge on the rough
  tier's 28 strips by 14 rings (98 and 65 edges over 34 degrees) and by up to 52.9 on the same dents at 56 by 30
  (181 and 88 edges over 34). Finer faces make the patches smaller and bend their borders along the crease; they do
  not take the turn away. The files as they stood at pass 53 turn the rib by 33.1 degrees at most on the rough tier.
- The thin lens is not in it: from the seat it is off (`lensForEyes` in `src/capture/focus.ts`, ruling B2442, 5). A
  still of pass 46's film files with `lens.radiusM` at 0 is the same still, pixel for pixel.
- The row that holds it: `tests/hands.sleeve-rib-turn.test.ts`, 0 edges of the sleeve turning the rib's line by more
  than 34 degrees (rough tier v 0.21 to 1; film v 0.29 to 1, the ring that gathers in under the hem left out). It
  passes on the standing files and fails on pass 46's four files (98, 65, 197 and 110 edges). The 34 is set just over
  the standing rough files' most (33.1), not taken from an approved picture.
- The folds go into the sleeve's normal picture as slopes, the mesh untouched (ruling B2694, 1; this departs from
  B2366, 4 by the lead's word). What the trial of Dec 7, 2026 found on the way (files patched in /tmp, stills from the
  seat on the merge's tree):
  - The picture's bytes are the limit, not the look. The weave packs because a row comes back 4 rows on, 115 texels
    aside; any slope laid over it breaks that, level walls as much as rounded ones. MEASURED on the film's picture
    (346,416 bytes, bar 1,100,000): creases over 0.33 to 0.37 of the picture give 1,224,358 to 1,300,959 bytes, about
    27,000 bytes for each hundredth of the picture that is creased; the rough tier's sheet (371,177, bar 700,000)
    about 7,400. So the creased share stays under a quarter of the picture.
  - Creases 3 to 8 mm wide at 1.5 mm deep (slopes up to 0.8) show from the seat as thin lines and do not change the
    count of hollows (film 4 and 2 against 4 and 3 standing): the forearm in view is about 290 by 100 px and seen
    along its length, so a crease across it is a few px wide.
  - Occlusion alone (the roughness sheet's red channel at 0.4 in the creases, `occlusionTexture` set): the sleeves'
    mean falls by 1.2 and 1.9 lum on film and the count stands. It lands only after a blind read (ruling B2694, 2).
  - What the seat sees of the sleeve at rest (MEASURED on a still with the rough sheet's denim tile painted as a
    code, hue for u and a line each 20 mm): only u 0.33 to 0.67 round the arm and the first 65 mm up from the hem,
    0.075 of the picture. Along the arm 20 mm is about 15 px, round it about 42 px. `fold_measure.py` wears 10 px off
    the outline, so it counts on a band about 190 by 30 px; a dent further up the arm than 52 mm is not counted.
  - How much a dent darkens there (MEASURED, 3 px blur, against the standing still): soft dents 12 mm wide with slopes
    up to 0.44 by 3 to 5 lum; 11 mm wide with slopes up to 0.94 by 6 to 8, up to 1.41 by 10 to 12; occlusion 0.5 on
    the floor by 13 to 19 on a cloth of lum 67 to 86. The forearm's own shading spreads 11 lum (one deviation) round
    its 40 px surround, so a dent on a lit part must fall by more than that part stands over its surround to count.

## Carrying a change into the standing hand files

The files in `public/models/hands` are not fresh builds: the intake's two steps mended them after the build (see the
head of `swap_cloth.py`). A change of the cloth's mesh goes in by `swap_cloth.py --old <build by the script as it
stood> --new <build by the script as it is>`; a change of sheets only by `swap_sheets.py`.
`pipeline/look/bench/hands_tools/glb_diff.py` tells what differs between two hand files before a swap.

## The twill's count across the cuff (pass 51, in work Dec 7, 2026, 8:34 AM MT)

MEASURED on a /tmp copy of H5's right cuff with `pipeline/look/bench/hands_tools/rib_count.py` (box x 2025 to 2100,
y 1290 to 1420): 23.6 ribs from the wrist's edge to the hem's edge (163 px), 23.9 on a line as long laid round the
arm. Ours stood at 24.1 and 18.6 (94 ribs round the sheet, 134 along it; on the cuff the sheet's u is 241.3 mm and
the cuff's 47.7 mm are 0.1977 of it). The mend is 120 ribs round. Two things found on the way, both MEASURED:
with an odd count (121) the normal picture's PNG grows from 1.01 MB to 1.48 MB on film, and on the rough tier's
512 texel tile a rib of about 4 texels read at one place a texel brings bands back (the sheet's mottle 0.024 to
0.042 against the bar 0.027), so the rough tier's weave is read at more than one place in a texel.

### The thread's colour, as measured before its mend (pass 52, begun)

- Tool: `pipeline/look/bench/hands_tools/thread_colour.py` reads the brightest ridge of a stitch row in a box and
  gives its mean colour, its luma over the cloth's beside it, and red over green and green over blue.
- MEASURED on the approved H5 copy: the right twins 134, 97, 94 (1.62 of the cloth's luma, r/g 1.38, g/b 1.03),
  the left twins 133, 95, 94 (1.41, 1.40, 1.01), the right rim row 93, 64, 67 (1.58, 1.45, 0.96).
- MEASURED on ours from the seat at pass 51: rough 166, 83, 50 (1.32, r/g 1.99, g/b 1.66), film 158, 94, 77
  (1.12, 1.68, 1.22). On the colour sheet the thread reads 157, 81, 24 (film) and 156, 81, 29 (rough).
- The sheet's colour is `stitch_col` in `build_hands.py`. The row for it is not committed until the mend is.

### The button, as measured before its mend (pass 53, begun)

- Tools: `pipeline/look/bench/hands_tools/button_measure.py` (the brass in a box of a picture: its size along its
  own two axes, its median colour, how even it is) and `pipeline/blender/hands/swap_factors.py` (carries a material's
  own three numbers, here the film tier's `hand_brass`, from a fresh build into the standing files).
- MEASURED on the approved H5 copy (box 2040,1150,2160,1250, `--over 65`): 51 x 22 px (wide over long 0.44),
  149, 101, 70, red over green 1.48, green over blue 1.44; 0.08 of its px lighter than 1.25 of its median luma,
  0.02 darker than 0.75.
- MEASURED on ours from the seat at pass 52 (boxes R 1708,1370,1768,1430; L 955,1360,1015,1420): 34 x 24 px (0.72),
  165 to 168, 98 to 101, 29 to 31, red over green 1.66 to 1.68, green over blue 3.26 to 3.38; 0.24 to 0.27 lighter,
  0.21 to 0.24 darker.
- A change of the button's shape goes into the standing files by `swap_cloth.py --parts cloth,button`, which wants
  the same counts of points and triangles and two fresh builds that differ in nothing else: so the old build and a
  build with the new shape but the old material numbers; the material then by `swap_factors.py` (film) and
  `swap_sheets.py --names rough_sheet_colour,rough_sheet_orm` (rough) from a build with the new numbers.
  Two builds must not run at once: both write the same texture folder.
- Pass 53 in work, 9:54 AM Dec 7 (nothing of it committed yet; MEASURED on trial stills from the seat, not proofs):
  the button as a flat disc 2.6 mm high with the sheet's colour #6e5c4e, roughness 0.50, metal 0.45 reads from the
  seat 167 to 168, 115 to 116, 78 to 79, red over green 1.45 to 1.46, green over blue 1.47 (H5 149, 101, 70; 1.48;
  1.44), no px lighter than 1.25 of its median (H5 0.08), 0.22 to 0.23 darker than 0.75 (H5 0.02: our wall is in
  shade), 33 x 22 to 23 px (H5 51 x 22). OPEN: a dark mark about 4 px across on the disc's top on all four hands,
  not there on the trial before; the file's button is closed, no triangle against its points' normals
  (/tmp probe); the cause is not found yet. The proud row reads 2.83, 3.15, 2.08, 2.51 mm (bar 2 mm).
- Pass 53 (the button), Dec 7: code 8b1a6bfa, merged on the join's ff5c27d6 as db7c3142 (agent/hands-on-next21-w; not in the join, see the top),
  proofs in pipeline/look/bench/hands_pass53/. The dark mark on the first trial's top was the builder's own: the
  button's rings were set by their place in bm.verts, and bmesh.ops.create_cone (cap_ends, no cap_tris) frees two
  places that the next two new points fill. add_ellipsoid_bm now gives back its rings, top and foot.
  A probe that finds such a fault off a file: a point of the top whose normal lies under 0.9 along the button's axis.
  STILL DIFFERS from H5: the button's length from the seat (32 to 33 px against 51), the share of px darker than
  0.75 of the median (0.09 to 0.11 against 0.02), no bright rim line (H5: 0.08 of px lighter than 1.25, ours 0.00).

## The folds as slopes: dropped; the normal picture's green is turned (Dec 7, 2026, 12:30 PM MT)

- The folds as slopes in the sleeve's normal picture (ruling B2694) were tried and DROPPED: the bytes fit (film
  897,955 to 950,580 under 1,100,000; rough 517,881 to 534,997 under 700,000), the count of hollows by
  fold_measure.py did not reach 6 per sleeve (film 4 / 3 with and without them; rough 4 / 5 or 5 / 5 at five
  strengths). Occlusion in the roughness sheet's red gave 6 / 5 at most on rough and 5 / 2 on film. Nothing was built.
  Why: the seat sees u 0.33 to 0.67 of the sleeve and its first 65 mm (0.075 of the picture); a slope darkens a dent
  by 10 to 12 lum at most there, where the forearm's own shading spreads 11 lum (sd).
- The sign of the normal picture's green: PROVEN OPPOSITE. A flat square with one round hollow through three's
  GLTFLoader (no tangents, as the hand files), one light from above: with height_to_normal_png's picture (ny = -dy)
  the hollow's upper wall reads 178.6 and its lower 0.0 against the flat's 137.0, which is how a bump lights; with
  green turned over, 0.0 and 178.5. So the weave, the hem's groove and the stitches of the standing normal pictures
  are turned over along v. NOT MENDED yet: it changes both normal sheets of all four files and wants its own sheet
  by lot. A cell with green turned and nothing else, from the seat: the line under the hem's lowest lum rough left
  29 -> 42, rough right 52 -> 51, film left 59 -> 63, film right 65 -> 69.
- The thread against H5 (thread_colour.py, the same boxes): H5 thread luma 108 on cloth 75 (1.44); ours film 138 on
  97 (1.43); ours rough 111 on 78 (1.43). The film thread is paler because the film cloth beside it is; the share
  is the copy's. The lead has the choice (12:26 PM); no colour changed.
- stroke-calls falling in company (rulings B2719, B2736): no code changed. The join's vite.config.ts already reads
  it in the project `nights`, alone; `--project unit tests/hands.` puts it back in company (B1393, 5). A group is
  read as `npx vitest run --project unit --project nights tests/hands.`.

## The hem (begun Dec 7, 2026, 12:30 PM MT; ruling B2684, 3a)

- The number from the seat: hem_groove.py (the groove's lowest lum by the reader's lum; its width as a line of the
  picture cuts it, over the button's length). Pass 53's stills: film left 59, 0.23; film right 65, 0.26; rough left
  29, 0.21; rough right 52, 0.16. The bars 32 and 0.2 (the lead's). H5's own sleeve at full size: 28, 0.13.
- A cause found in the mesh, NOT YET TRIED from the seat: the cloth is shaded smooth over the hem's 2.2 mm step, so
  the normals on the edge's ring (v 0.192) tilt 40 to 41 degrees toward the sleeve and those at the step's foot
  (v 0.196) 34 to 35; their neighbours 1 to 2 and -2. In work, uncommitted: hem_flat.py (sets those two rings'
  normals to their flat neighbours', in place, same length) and tests/hands.cuff-hem-flat.test.ts. They land only
  if the stills from the seat move toward the bars.
- The hem's bars are the copy's by the same tool at the same scale (ruling B2755, 4). The scale: the sleeve's
  width at the hem, the chord between the hem's two ends, read by eye on 4x crops: H5 292 px, ours 183 px (right)
  and 190 px (left, to the frame's foot); 0.64. H5 brought to 0.64 (Lanczos) reads: lowest 32 on the middle of
  the run (18 at its darkest tenth), 5.5 px wide square across, the fall into the groove from the cuff 1.4 px, the
  rise onto the sleeve 4.9 px, its button 34 px long. Ours at pass 53: lowest 59, 65 (film), 29, 52 (rough);
  width 6.5, 6.5, 6.0, 4.0; fall 4.0, 5.2, 4.2, 2.5; rise 2.1, 2.1, 3.3, 2.0; button 32 to 33 px.
  So at one scale the groove is no darker and no wider than the copy's in the tool's numbers; what differs is the
  shape: ours falls slowly into it and rises fast (a roll), the copy's falls at once and rises slowly (a flat lip
  with a soft shade on the sleeve). And at that scale our button is as long as the copy's.
- Order from the lead (B2755): the green's sign is its own pass BEFORE the hem. In work, uncommitted at 12:46 PM:
  pipeline/blender/hands/normal_picture.py (the writer's maths, build_hands.py calls it), tests/hands.normal-sign.test.ts
  (in vite.config.ts's browser list). The hem's two files wait in /tmp (hem_flat.py, tests/hands.cuff-hem-flat.test.ts).
- 1:08 PM Dec 7 (ruling B2780): the sign is turned for all four normal pictures (GREEN_SIGN +1 in
  normal_picture.py); the four hand files carry the turned pictures by swap_sheets.py from a fresh build (meshes as
  they lay). The clay's and the strap's turn go on the sheet by lot as rows of their own; if the readers choose
  "before" for the clay, the clay's HEIGHT picture is turned, not the writer. Then the hem: the fall's bar binds
  (at most 1.8 px at scale 0.64), the width's is a guard (at most 6.9 px), the lum is not bound.
  With the sign turned, tried from the seat (not a proof): fall 2.8, 6.3 (film left, right), 4.8, 7.7 (rough);
  width 8.0, 4.5, 7.0, 3.0; fold rows as they stood (hollows 4 / 3 film, long creases 2 / 2).
- 1:45 PM Dec 7. Pass 54 (the sign): code d84eae87, merge bd4a6de4 (not in the join, see the top; the join's 0d91cf4e + d84eae87, on
  agent/hands-on-next21-w), proofs 618245a9 (hands_pass54: the seat at rest and the watch brought up, both tiers).
  The hands' group with both projects on the merge: 69 of 69 files, 475 of 475. The sheet by lot c54_sign.png and
  its key went to the lead at 1:31 PM; NOTHING is named to the joiner before the readers answer. If the readers
  choose "before" for the clay, turn the clay's HEIGHT picture, not the writer.
  The hem after the sign (film left, right, rough left, right): fall 2.8, 6.3, 4.8, 7.7 px (bar 1.8); width 8.0,
  4.5, 7.0, 3.0 (guard 6.9, the left sleeves over it).
- The hem's tool, pipeline/blender/hands/hem_flat.py (in the repo, NOT yet applied to the standing files and not
  called by build_hands.py; the block to put after add_shine_to_glb and its test wait in /tmp/wp/p56/keep/). Tried in
  memory from the seat on pass 54's files: fall 3.4, 3.1, 2.2, 2.6 px; width 5.0, 2.0, 5.5, 0.0; lowest lum 78, 81,
  43, 76. Still failing the fall's bar; on the right sleeves the dark line nearly goes. Sheet c55_hem.png went to
  the lead at 1:45 PM. What still differs: the copy has a step and one dark line; ours has a light band under the
  line because the height picture there is a groove whose rising wall now faces the lamp. Next: the height picture
  at the hem as a step, the shade's edge on the cuff's side sharper.
- 1:58 PM Dec 7, the hem, tried in memory (build_hands.py in the working tree holds TRIAL numbers read from the
  environment; none is committed). With the rings flat the LEFT sleeves' profile across the hem has the copy's shape
  (rough left: 87 to 44 in 3 px, then a slow rise; H5 at 0.64: 87 to 33). The height's groove out and a narrow fall
  at the step's foot in the normal picture (HEM_FOOT_FALL 0.5 over v 0.1958 to 0.1990) bring the left lines to
  71 (film) and 33 (rough). The RIGHT sleeves' line stays light (86, 72) whatever the pictures hold: MEASURED on the
  right film mesh, the sleeve swells back out under the hem (the foot's ring 41.0 mm from the arm's line, 42.3 at
  13 mm on, 43.1 to 46.4 at 21 mm on, the hem's own top 43.2 to 44.5), and from the seat that swell hides the
  corner at the foot where the view grazes the cloth. Next trial: the sleeve held under a rising line from the
  foot (SLEEVE_UNDER_HEM_SLOPE) for the first 30 to 60 mm; the fold rows are read again on it.

## 2:13 PM MT, Dec 7: B2816 (1), four things not held after a scripted take (in work)

MEASURED on the merge bd4a6de4 (wt2), night.later, seed 1987, a probe row that plays `{do:"take"}` then `{do:"rest"}`:
- glass.You (left hand, right hand), a bought glass, a bought camera, a bought ball: held 0 ticks, hold asked on 432 to 452 ticks,
  scripted.skipped empty. A bought lighter: held 433 ticks.
- The grip table gives all of them "fist" (glass by the wrapped grip, reach "side"; camera, ball, lighter generic, reach "over").
- At the first tick of the ask the palm point is 0.103 to 0.194 m from the thing's middle (reach 0.060 to 0.164 m against
  grabReachM 0.042) with the wrist where the script asked it: the thing is no longer where it stood. The glass had moved
  14 to 21 mm 11 to 13 ticks before the ask; at the end glass 72 to 158 mm, camera 138 mm, ball 207 mm from where it stood.
- CAUSE (MEASURED by a trial not committed): the script's way to the grasp is one straight reach with an arc of 20 mm plus
  10 to 18% of its length, so the open hand's solid sweeps into a thing that stands. With the grasp come to from 0.14 m
  over it (the `from` of scripted.ts `take`, never passed today) the same six takes hold 414 to 435 ticks and the thing has
  not moved 1 mm before the hold. Not the grip table, not the size against the span, not the table's hand-off.
- Next: the row first (tests/hands.take-standing.test.ts), then the mend in src/hands/sources/scripted.ts, the roll's,
  the keys' and the stacks' takes left as they are (the player's script's ticks).

## 8:00 PM MT, Dec 7: the heads' gate (the lead's B3099)

- The port's solids read a man's row (headDrawn, head) only on a call on which one of the two wrists, as it stands in
  the world, is within HEAD_GATE_M (0.6 m, src/hands/head-ball.ts) of his eyes of the layout; else his head's solid
  stays at its last place. Rows: tests/hands.head-gate.test.ts (seven). The reading is readHeadDrawn (head-ball.ts):
  headDrawn asked once a call, next once, p and q only where next does not carry them (Sal's second, 7:56 PM: on his
  row p, q or mouth make one sum, next its own, halfM and radiusM none; a take does not carry headDrawn, a row that
  reads a take calls his headDrawnOf(world, tick) or withSalHeadDrawn).
- The last place is the port's own memory, not the world's: on another world, or the same world at an earlier tick,
  the heads' solids go back to balls of the men's radii at the layout's eyes.
- NOT CLOSED, said to the lead: Sal's eyes of the layout are [0, 1.1218, -0.859]; his built head's middle at rest is
  0.181 m from them and world.men.Sal.head stood 0.369 m from them at tick 3000 of night.later (MEASURED), so the
  near skin of a head that leans to the table can stand nearer the seat than a hand's reach inside 0.6 m: a hand can
  come to the drawn head before the gate opens. The number that closes it is to be read on Sal's second's tip.
- The hem's trial (hA: HEM_GROOVE_IN_HEIGHT 0, HEM_FOOT_FALL 0.5, SLEEVE_UNDER_HEM_SLOPE 0.03, the rings flat), tried
  from the seat, not a proof: fall 3.0, 2.6, 2.1, 3.1 px (film left, right, rough left, right; bar 1.8), width 5.5,
  4.0, 5.0, 5.0 (guard 6.9). The standing files by the same tool on pass 58 and 59's stills: fall 2.8, 6.4, 4.8, 5.9;
  width 8.0, 5.5, 7.0, 4.5. The trial's patch: /tmp/wp/h60/trial.patch (not in the tree).


## 8:15 PM MT, Dec 7: after the gate

- The gate was mailed to the lead and named to the joiner (215f6f6a on agent/blender-hands-inhand-i, not in the join, see the top; the chain's tree 6bef9d2c, pushed as agent/hands-on-inhand-gate2).
- MEASURED on 53e7065e (the gate + Sal's second's 80f8c892): with a serve (night.later, seed 1987, Buy for the clippers on tick 30) the drawn head's skin stands up to 0.596 m from Sal's eyes of the layout; an open hand reaches 0.155 m from its wrist; sum 0.751 m against the gate's 0.6. Said to the lead; the bar is his.
- Red on a tree with Sal's second's tip and not by the gate: tests/hands.head-ball rows 1 and 2 (they hold world.men.Sal.head), tests/hands.head-egg's port row (it assigns row.headDrawn, which is a getter there). Next to mend.
- The lead's B3133: a reader says the hand reads as a mitt with the watch up and short beside H5's at rest. Asked for: finger length over the palm's width, folds and nails seen, built against the copy, at rest and with the watch up; what is the mesh's and what the shade's.

## 8:43 PM MT, Dec 7: the lead's B3142

- Done: the three rows red on Sal's second's tip (d1f3fd37; twin 89b0df38 on agent/blender-hands-inhand-i, named to the joiner, not in the join, see the top; chain on 345288ce).
- Now: the gate's reach to 0.76 m, with a serve row seen red first at 0.6 m (on a tree with 80f8c892) and a row for the lean at the take-off (forced by the shop's own field, night.set.shop.engine().takeOff.field).
- Then: folds at the fingers' joints (a row red first: 0 against the copy's 4 on three lines), with the watch's pose at the rest curl as a trial of two cells by lot (nothing committed before two readers answer); the little finger; the nails; the lumps on the curled hand (weights or normal picture: say which first); one still with the occlusion picture off.
- Not to move: the rest pose (B3142 (5)). Like for like against H5 is the built hand holding the fan from the seat: read finger over breadth there with finger_read.py.
- The hem stays NOT MET (fall 2.8, 6.4, 4.8, 5.9 px against 1.8) and keeps its place after the rows.

## 9:07 PM MT, Dec 7: the gate at 0.76 m is in; the lead's B3166 is next

- Gate: rows red 2af1d8f8, gate d21d252d (twins 52fe1af7, 4e009dd0 on agent/blender-hands-inhand-i, named to the joiner, not in the join, see the top; chain on 12378ef1; reading tree with 80f8c892: 25ead414). Mailed 9:06 PM.
- The lead's B3166 (2): the pose goes first. A pose trial at the hold H5 shows (the left hand, side grip, back and thumb to the eye, the cards deep in the hand, fingers behind), by lot against today's, a copy of H5 at the left, film and rough from the seat, sheet as PNG to the lead with the key to him alone. Uncommitted. The rest pose is not moved.
- Today's hold from the seat: node pipeline/look/bench/hands_tools/fan_page.mjs --out DIR --name N --tier film|rough [--switch 1 for the left hand]; film takes about 4 minutes. MEASURED on 9593d1ac (right hand): thumb over breadth 0.62 against H5's 0.86; the built hand shows its open palm below the cards, H5's cards sit deep in the hand.
- The fan's hold lives in src/hands/grips.ts (FAN_HOLD_WIDE, reckoned by hands_tools/hold_fit.ts --refit, --slide moves the plate in the fan's own plane) and src/hands/poses.ts (FAN_UP, lookPose); tests/hands.fan-hold.test.ts measures every row.
- After it: the watch's curl trial (B3142 (6)), then folds at the fingers' joints as a trial of their own with a row red first.
- 21:27 Dec 7: fan pose trial sheet m108 mailed (row 5 of FAN_HOLD_WIDE.left alone; nothing committed; trial row t2 is in the lead's mail and /tmp/wp/m61). The table's bottle night is written as a row in /tmp/wp/hf/hands.head-forearm.bottle.test.ts: 0 of 570 ticks on this tip (no headDrawn here); to be seen red on a tree with Sal's second's 80f8c892 before it lands. Watch curl trial stills rendering to /tmp/wp/m62.
- 21:32 Dec 7: tests/hands.head-forearm.test.ts lands red by name (B3173 (3), B3187): two rows, the table's bottle night and the crown press. On 25ead414 (with Sal's second's 80f8c892): 21 of 570 ticks and 400 of 400 ticks with the drawn forearm's middle line inside the ellipsoid. On this tip both stop on 'the solid is an ellipsoid' (no headDrawn here). The mend (the forearm kept out) is not begun.

## 21:49 MT, Monday (hands_unit_twentyfive)
- Second fan trial (B3194 (4)): cards on the palm, thumb across. Rough still t8 made in /tmp (row p [-0.04702, -0.02147, -0.02802], q [-0.770931, -0.000509, 0.634455, 0.055972], curl [0.091, 0.274, 0.138, 0.228, 0.357]); film still rendering. Seen in the rough still: four brown spots on the cards' faces where the fingers come through, though the fit reads them 0.7 to 2.4 mm behind the backs; cause UNKNOWN. Nothing committed of it.
- Forearm's mend (B3194 (2)), trial, not committed yet: src/hands/sleeve.ts clearOfHeads (the drawn line turned about the wrist clear of the heads the wrist carries), the port's headsDrawn (src/hands/table-port.ts), handed on in src/hands/system.ts, built.ts and clay-pose.ts; tests/hands.head-forearm.test.ts gets a third row (the drawn elbow's largest step a tick against the same with no head carried). On this tip (a ball, no headDrawn): rows 1 and 2 count 0 and 0 ticks inside; row 3 448.4 mm against 102.9 mm, at a tick where Sal's row.head itself steps 82 mm. To be read on a tree with headDrawn next.
- Owed: rows on Sal's second's a12e5c7c (row 7 of head-drawn), the folds at the joints (a row red first).

## 00:07 MT, Tuesday (hands_unit_twentyfive)
- The lead's B3258 (2), the sleeve on a far reach: trial on agent/blender-hands-trial-reach (edd960f3 first kind, dropped by a drawn still; 37bc5bda second kind, the upper piece turned at the elbow to the shoulder and drawn on to it; 8392a520 the gate 0.9 to 1.1 m from the shoulder; 3fdc57d1 the normals of a piece drawn longer). Rows: tests/hands.sleeve-reach.test.ts, two readings (no head drawn; his head and the wrist as the browser drew them), red on this branch (177 and 264 of 264), 0 and 0 on the trial.
- Sheet m151 (the crown, mend against trial, both tiers, H5 at the left) mailed to the lead 11:38 PM with its key. The hand's skin from the seat, film: 156 px at the crown, 2,167 px at the brow (head_press --places brow, 4e24e10d). Way: the right hand's materials hand_clay and hand_nail painted flat on an uncommitted copy, px that differ from the plain still.
- MEASURED on rough: the normals' mend moves 10,238 px and the drawn-out piece's mean luma by 0.1 (44.2 to 44.3); what makes the piece darker than the forearm (60.6) is UNKNOWN.
- Second worktree /tmp/wp/wt2 on local branch agent/blender-hands-read-sal-i (read-sal-h 3522050c + the trial's commits + head_press brow). Stills: /tmp/wp/hp/t_mend (crown, mend, ae34db4a), t_reach (crown, trial), t_brow, t_brow2 (brow, trial without and with the normals' mend).
- Owed: the mend drawn at the brow, the second sheet; then the fan.
- The fan (B3217, B3258 (5)): turnedUp landed (421cd248), fan-spots 0 and 0 on the trial row. MEASURED at the table's step 0.33: the thumb's pad lies 68.2 mm from the top card's middle on the trial row (not 25 to 30), and with the top card's middle slid under the pad the thumb goes 17 mm through the card or its root 15 to 19 mm through the cards on every thumb curl and turn tried; a search over slide, lift, two leans, spin, thumb and turn (6,000 tries, two seeds) found no row under the bars. Search files are scratch (/tmp/wp/m61, zz_mid.ts, zz_slide.ts), not committed.
