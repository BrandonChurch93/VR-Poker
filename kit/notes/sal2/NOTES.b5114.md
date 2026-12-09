# NOTES b5114 (Sal's scene, second): the cap trial's pair, the run of the other sal files, the ONE print in part colours

Scratch only; nothing here is in src and nothing is placed. Every number is MEASURED on my machine by the command
named, unless marked STATED or UNKNOWN. The sheet's key is not here and is in no commit. Files named `b5114.*` lie in
`scratch/` (= /tmp/k/cap36 and /tmp/k/print). Times are Mountain Time, Dec 9, 2026.

## Rulings (STATED: the lead's B5101, B5114, B5116, B5142)
- B5101 (1): the trial as two commits on a branch of its own over 157bd7d3: TEST (CAP_RAYS_MOST 2 to 0 alone, seen
  red at 34 mm), MEND (the body at 36 mm, rough.cap.json, rough.cloth.json). The bar's move to 0 is the lead's.
- B5114 (1), B5116 (1): row 4's step and the larger dark opening at 36 mm are no fault in the sense of B5101 (3).
- B5114 (2): the pair is named to the joiner once (a) the other sal files on the MEND have no red row that is not red
  on 157bd7d3, (b) one more commit, words only, tells the bar as 0, (c) the mail carries the readers' numbers.
- B5114 (4): ONE print, no src line changed: the close cut at rest and at tick 124 in flat part colours.
- B5116 (2): a row shown twice on a sheet of mine is drawn anew from now, never cut from another row of the sheet.

## The branch agent/sal2-cap-36-trial (over 157bd7d3)
- TEST ce172cc0fc32cc0a8eccab1827a52d73fb589d36: one line of src/scenes/sal/built/cap.ts. On it
  tests/scene.sal.collar-cap.test.ts: 2 failed, 2 passed: "rough tick 124: rays landing first on a level face of the
  shirt's top (2 at 1.011 m): expected 2 to be less than or equal to 0" and "the made file's bar is the row's:
  expected 2 to be +0". tsc exit 0.
- MEND 7fe0150844637ee2b224e876fc7482a4bc80bd3e: public/assets/men/sal-body.rough.glb at 36 mm (sha256 0b7ed72fffc0),
  src/scenes/sal/built/rough.cap.json (depth 36, raysMost 0), rough.cloth.json (the body's sha256 line), all written
  by `npm run sal:cap`. collar-cap 4 passed. tsc exit 0.
- WORDS cf9ae73a5a8b5e612d4f71c40509de299bf50874: the comment over CAP_RAYS_MOST and the head of
  tests/scene.sal.collar-cap.test.ts tell the bar as 0; 2 files, 6 lines in, 5 out, no other line. On it
  (`bash b5114.words.sh`, then `bash browser.sh words`): tsc exit 0 (9:04:03 AM); collar-cap 4, rough-cull 1,
  collar 3 passed (9:04:12 AM); collar browser 8 passed, 1 expected fail, 107.66 s (9:06:20 AM). The other sal files
  were run on 7fe01508, not on cf9ae73a.

## The other scene.sal.* and world.sal.* files (B5101 (2)); per file in `b5114.perfile.txt`
MEND 7fe01508 (`bash b5114.all.sh mend`, 8:01:12 AM to 9:00:50 AM; FACES_BODY_DIR and FACES_HEAD_DIR =
public/assets/men):
- unit: 82 files, 78 passed, 4 with red rows; 419 rows: 411 passed, 5 red, 3 expected fail; 866.35 s.
- browser: 19 files (17 named .browser. and world.sal.bodymask, world.sal.sockets, which vite.config.ts lists as
  browser files), 15 passed, 4 with red rows; 59 rows: 45 passed, 5 red, 9 expected fail; 2,699.80 s.
- 157bd7d3 (`bash b5114.base8.sh`, 9:07:58 AM to 9:18:23 AM): ONLY the eight files that have a red row on the MEND:
  unit 4 files, 28 rows, 23 passed, 5 red (87.81 s); browser 4 files, 5 rows, 5 red (525.27 s). Every other file on
  157bd7d3: not run, UNKNOWN.

The 10 red rows; each is red on 157bd7d3 with the same message down to the stack:
| file | red of rows | message |
|---|---|---|
| scene.sal.b2518-brow-fold-nostril | 1 of 3 | film browL_sd: expected 6.098 to be less than or equal to 0.75 |
| scene.sal.rough-lid-dots-and-crease | 2 of 3 | rough R outer upper lid dark dot px (dip > 6 lum): expected 1 to be +0; rough R rim p10 lum: expected 129.6586 to be less than or equal to 98 |
| scene.sal.b707-sip-look | 1 of 16 | seed 3: the longest list, Donnie at tick 52120: expected 16 to be less than 16 |
| scene.sal.lip-rim | 1 of 6 | expected 3.19 to be less than or equal to 3 (film, lower lip at jawOpen 1) |
| scene.sal.b2701-iris-lower-arc (browser) | 2 of 2 | film: expected [ …(2) ] to deeply equal []; rough: expected [ Array(1) ] to deeply equal [] |
| scene.sal.laugh-flap (browser) | 1 of 1 | film flapPx: expected 27 to be +0 |
| scene.sal.lid-rim (browser) | 1 of 1 | expected [ Array(1) ] to deeply equal [] (rough lower-lid rim lightest px over film) |
| scene.sal.lower-lip-step (browser) | 1 of 1 | F1.03 f124 film steepest 8-col fall: expected 12 to be less than or equal to 7.9 |

No row of the cap, the cull or the collar is red on the MEND: collar-cap 4 of 4, rough-cull 1 of 1, collar 3 of 3,
collar browser 8 passed and 1 expected fail, collar-fold-dark 2 of 2, world.sal.bodymask 4 of 4, world.sal.sockets
13 of 13.

Whose file each reads (by the row's own words; no hunt made, which change moved each is UNKNOWN to me): b2518,
rough-lid-dots, lip-rim, b2701, laugh-flap, lid-rim, lower-lip-step read Sal's head files
(public/assets/men/sal-head.film.glb, sal-head.rough.glb: the head's line); b707-sip-look's red row reads the length of
the men's `befores` lists over three nights (the men's puppet system). None reads the body's cap.

## The readers of sheet m421 (STATED by the readers tz4 and ty8; no cell is named here)
- Neither names a gap, a free piece or a notch that one depth has and the other lacks.
- At close rest the collar's tip is 2 px less full at 36 mm (4 px differ in all); the edge trace has one step of 3 px
  against 2 in one column (x 328/329 of the cell).
- At tick 124 the dark opening under the band is larger at 36 mm: 302 against 300 and 73 against 71 px from the seat,
  915 against 910 and 414 against 408 px close (the two readers' own thresholds).
- At tick 124 the pale tooth on the collar's outer edge is larger at 34 mm: by 12 px close, by 2 px from the seat.
- Both readers found alike in both depths: at rest a cream piece free of the collar beside the jaw; at tick 124 a
  cream bar from the collar's corner to the coat with a dark opening under it and a red-brown upright strip in it;
  the pale tooth.
- MEASURED by me (`python3 diff.py`): 42 px differ by more than 2 over the six stills (4, 0, 31, 1, 0, 6).

## The sheet's limits (for the cap's NOT MET lines, B5101 (4), B5116 (2))
- Three rows were null in effect: the row shown twice and the two tick 58 rows (0 px differ).
- The 3 times rows were boxes cut from the tick 124 rows of the same sheet, centred on the px that differ; one reader
  matched them px for px and told the row shown twice as a repeat. The reading rests on rows 1 to 6.
- Two rows carried the same label.
- The rays are counted at three ticks only, in the box of the collar browser file's 512 x 384 still.

## THE ONE PRINT (B5114 (4)): what each px beside the jaw is
`bash b5114.one40.sh <name> <tick>` (print40.mjs = the sheet's draw39 to the still, then: every mesh with its paint
alone and no light; then, to a target with no smoothing, each mesh's number, for sal_body and sal_jacket the island's
number (islands = faces joined by a shared place), sal_body's vertex colour alone, and the surface's place in its own
file). `python3 b5114.analyze.py <dir> 380 440 540 590 w 3` names each px of the window x 380..539, y 440..589 of the
768 x 768 close still. No src line changed, no point moved. 34 mm = the tree of 157bd7d3 (drawn 9:20 AM), 36 mm = the
tree of 7fe01508 (drawn 9:01 AM); the stills of these draws are byte for byte the sheet's stills (sha256 fa694b90,
a51c1f9b at 34 mm; 0a666105, 9fa932f8 at 36 mm). Pictures: `b5114.print.close.rest.34mm.png`,
`b5114.print.close.t124.34mm.png`, `b5114.print.close.t124.36mm.png` (the still, the paint alone, the kinds; 6 times).

How a kind is named: COLLAR WING by the draw's own rule (an island of over 200 points, y 0.939 to 1.078); CAP by
cap.ts's rule (paint 0.71/0.60/0.37, x > 0.085, a face level at the height that holds the 182 points); FACING, a kept
end, by the rule of B4724 (an island of 20 points or more at y 1.060 to 1.078 that reaches past |x| 0.15); TIE by the
paint of rough.cloth.json; every other piece by its island, its box in the file and its paint (no rule of the tree
names it).

At rest, close (34 mm; 36 mm has the same counts):
- The free cream piece beside the jaw is the FACING's kept end at his left: sal_body island 1024, 30 points, file x
  0.092..0.196, y 1.0635..1.0726, z 0.0735..0.1146, paint 0.70/0.45/0.31 (the paint of the wings). 68 px, x 467..472,
  y 467..480. It is joined to no other point of the mesh.
- The collar's tip where the two depths differ at rest is the CAP: 8 px, x 457..458, y 507..513, at both depths.
- Between the wing and the coat: sal_body island 784, 110 points, file x -0.004..0.201, y 0.590..1.083, z 0.154..0.262,
  paint 0.13/0.09/0.16: 1,237 px. No rule names it (by place and paint the vest's left front: UNKNOWN).

At tick 124, close:
- The cream bar from the collar's corner to the coat is the same FACING end, island 1024: 265 px, x 449..474,
  y 469..485, at both depths.
- The dark opening under it, with the red-brown upright strip, is the HEAD's mesh (mesh "head" on sal_head_mount),
  front faces (0 back faces; every material of Sal's is one-sided): 153 px at 34 mm (x 450..458, y 482..506), 163 px
  at 36 mm (x 450..459, y 482..508). Its middle lies at 0.073, -0.189, -0.118 in the head's file (the file's box: y
  -0.69..0.54, z -0.51..0.38). Its own paint is dark there: with no light 80..106, 51..68, 51..67 by column (the
  face's skin in the same window 186, 126, 116); the columns x 454..457 are the redder and lighter ones (102..104 red
  with no light; lit 123..128, 66..69, 50..53), the columns x 450..453 the darker (80..89 red). No px of the window
  is without a mesh: nothing of the room shows through. Which part of the head's file that is by name: UNKNOWN (the
  head's line).
- The pale tooth on the collar's outer edge is the CAP: level faces of sal_body island 262 at the cap's height, paint
  0.71/0.60/0.37 (lit 253, 223, 199 against the wing's 236, 188, 152). 80 px at 34 mm (x 455..461, y 503..522), 69 px
  at 36 mm (x 455..461, y 505..522).
- Of the 31 px that differ between the depths at tick 124: 9 are cap at 34 mm and head at 36 mm, 9 cap at both,
  5 coat at both, 3 head at both, 2 cap then coat, 1 head then cap, 1 wing at both, 1 island 784 at both.
- A thin upright piece left of the bar's root: sal_body island 310, 89 points, file x 0.100..0.109, y 1.045..1.077,
  z 0.070..0.083 (paints 0.70/0.45/0.31 and 0.39/0.31/0.18): 15 px, lit 95, 59, 38. No rule names it.

What this tells against the trial's own bar: CAP_RAYS_MOST 0 is read in the collar browser file's box at that file's
eye. From the close eye the cap is seen at both depths: 8 px at rest, and at tick 124 80 px at 34 mm, 69 px at 36 mm.
The row does not read that eye.

## NOT MET (the cap, by name)
- The cap is seen from the close eye at tick 124 (69 px at 36 mm, 80 px at 34 mm) and at rest (8 px); 36 mm takes 11
  px of 80 away.
- The facing's kept end stands free beside the jaw at rest (68 px close; the readers: 65 and 74 px close, 18 and 22 px
  from the seat) and as a bar to the coat at tick 124 (265 px).
- The head's dark-painted part shows under that bar at tick 124 (153 px at 34 mm, 163 px at 36 mm).
- The sheet's limits above.
- The before run covered eight files only.
