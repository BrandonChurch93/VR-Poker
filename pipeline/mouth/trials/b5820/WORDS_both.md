# WORDS_both.md: B5820 (2), second read's answer and the lay with the rule off. Written 5:04 AM MT, Dec 10, before the lay's tool. Root 813 MB

## What the page's own files say (read by eye, no tool; my tree at 58e9d629, main's src is not fetched here: UNKNOWN whether main differs)
- The game's page draws Vince's head on ONE side. src/scenes/vince/built/load.ts:37 loads the head by loadHead (src/faces/head.ts:84-87,
  GLTFLoader at :85); load.ts:49 hands the man to wearWorld; src/scenes/vince/built/wear.ts:35 holds "clay_head" in KEPT ("kept as the file
  has them") and wear.ts:76-79 returns a kept material as it is. The head file's material 0 "clay_head" carries no doubleSided key (read from
  VT102f's JSON; MEASURED); node_modules/three/examples/jsm/loaders/GLTFLoader.js:3610-3612 sets DoubleSide only when
  materialDef.doubleSided === true; node_modules/three/src/materials/Material.js:87 starts every material at FrontSide (three 0.185.0).
  src/world/lights.ts:486 changes the shader of the material named clay_head and sets no side (no ".side" in that file).
  So on the game's page a lining triangle turned from the eye is not drawn: the lay's rule is the game page's rule.
- The faces viewer's picture() (src/faces/viewer.page.ts:89-92) draws with the head's own materials: one side.
- The faces viewer's bench picture parts() (src/faces/viewer.page.ts:93-112) draws every mesh again with a flat material made at
  viewer.page.ts:70 and :74 with side: THREE.DoubleSide, set at :101. That picture is drawn on BOTH sides. It is the picture on which
  "a tool counts ... the pixels between the lips that are not skin" (viewer.page.ts:43).
So: one side in the game and in every lit still; both sides in the bench's parts picture. Because one of the page's pictures draws both
sides, I take B5820 (2)'s "if the page draws both sides" as holding for that picture and make the lay once (a read; nothing built).

## The lay with the rule off (both102.py, one run)
VT102f 20dd89b6 alone, the twelve eyes of BARS_t104.md, the widest speech and the laugh's peak, box x 300..980, y 130..719, 16 cells a px,
bar4s.py's own draw with ONE change: a triangle that is not skin and is turned from the eye is drawn as if turned to it (its line
"if back and not skinT[ti]: continue" taken out; skin turned from the eye still goes to the back depth alone, as before). Each eye is laid
twice, rule on and rule off: 48 lays.
Checks (not bars of a form): (K0) with the rule on, from E0 at both poses THROUGH 0 and PAST BACK 0, and from 0.20 m left of E0 at the
laugh 31 px, 138 cells, all on triangle 43156, as read104.out; (K1) no read cut by the box. A check NOT MET: nothing is said from the lay.
Printed for each eye and pose with the rule off: THROUGH px, cells and triangles; of those cells, how many have skin turned from the eye
in front of them (in parts() that skin is drawn too, so such a cell would show skin); PAST BACK px; px whose part differs from the rule on.
What comes through with the rule off and not with it on is a found fault of the carried file for the both-sided picture; it is said by
name and not mended.
No bar is written: the read is an answer. Forecast (STATED): triangle 43155 comes through from several eyes at the laugh.
