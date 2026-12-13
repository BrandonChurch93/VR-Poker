# B7718 5: the two tests by file; who else; forecast; the runner

Pushed BEFORE the ONE start of B7718 6. Reading only; no file
changed; the copy NOT opened. Nothing chosen. No bar MET.

## MISSES FIRST

1. NO RUN OF EITHER TEST IS KEPT, by my grep of the tree, of my
   folder and of /dev/shm: each number AS IT STANDS is UNKNOWN. The
   start of 6 runs them ONCE under X1 and so does not give it. It
   would take one more run of the two with no hook.
2. My paper aa2e62b0c called the forehead row "most at risk" on the
   cheek's fall alone. I had not reckoned that the reach lowers his
   forehead too. The forecast below is the other way.
3. The runner's way of carrying X1 (a preload that hands X1's texts
   to whoever READS lights.ts) is trialled on plain node only: four
   ways of reading, all handed X1. That vite and vitest read through
   it is by vite's own line (dist/node/chunks/node.js 19085,
   fsp.readFile) and NOT trialled. The preload's log will say; if it
   shows no read handed X1, the numbers are the page AS IT STANDS
   and I say so.
4. The bound is not from kept times alone (below).
5. The forecast bands are reasoned, not reckoned from px.

## (ii) Who else is lit through l.158 and l.890

THE GRADE AT l.158 IS DONNIE'S ALONE. src/world/lights.ts l.127
MEN_SKIN_GRADE holds sal, vince and donnie apart; l.157 opens
donnie, l.158 is his grade. It is read at l.1343 for the materials
of the mesh named head of the man it belongs to (l.1336, 1337). The
men's hands and bodies take MEN_BODY_SKIN_GRADE (l.1607, 1610 to
1612), another table: l.158 does not reach them.
l.890 is Donnie's alone: HEAD_WRAP_BY_MAT holds donnie_clay_face
only (l.889 to 891) and is read at l.1346 only where the man is
donnie. Both tiers' heads carry that material. It is scaled by the
lamp (l.1528; 0 with the lamp off, l.1532) and off with the page's
own switch donniewrap=0 (l.857).
Tests that read either, by grep of tests:
- l.158's value: tests/scene.donnie.mouth-tone.test.ts 29 to 31
  (below). No other row reads Donnie's grade's numbers.
- MEN_SKIN_GRADE by name, other keys: tests/world.skin.grade.test.ts
  (105, 108 crownSoftCap; shader words; its boxes are TYPED, it
  draws nothing); tests/world.vince.sockets.test.ts (vince);
  tests/scene.sal.under-eye-color.browser.test.ts (sal).
- l.890: no row names it. Rows that DRAW his face are moved by it:
  tests/world.donnie.forehead-r240.browser.test.ts (below). Other
  browser rows that name donnie (table.far, ui.words.pass5,
  livesound, sal.eye-glint): whether they read HIS face's px is NOT
  READ.

## (i) The two tests by file

tests/world.donnie.forehead-r240.browser.test.ts
- Draws (14 to 16, 84, 94 to 114): rough and film, each once; 960
  x 540; preset hand.before-draw, seed 1987; every man set idle and
  looking at the seat's eye (0, 1.25, 0.898); tick set to 1200; the
  still "eyes". Not a night of mine, not my seat's side view.
- Boxes (18 to 25), px of that still that pass a skin test and its
  mask: forehead 370-595 by 145-195; mid face 370-595 by 270-330;
  cheeks 355-440 and 525-610 by 330-410.
- Reads and limits (27 to 29, 219 to 221): forehead px with R at
  240 or over, 2.0% or less; mid face over forehead (medians of
  drawn lum), 0.80 or more; cheek over forehead, 0.65 or more.
- As it stands, from a kept run: NOT KEPT. UNKNOWN.

tests/scene.donnie.mouth-tone.test.ts
- Draws NOTHING. For rough and film, upper and lower row (36 to
  38), it runs pipeline/mouth/paint_tone.py on the tier's head with
  the tree's grade and mouth box (29 to 31): the paint before any
  lamp, as a picture holds it.
- Reads and limits (42, 45 to 48): chin's skin points over 8; teeth
  points over 20; the grade's share on the chin over 0.9; the row's
  front over the chin's skin (drawnPictureLum), 0.96 or more.
- As it stands, from a kept run: NOT KEPT. UNKNOWN.

## (iii) FORECAST under X1, with bands

Forehead test, each tier (the reach 5.0 lays each lamp nearly flat
over his face, so the parts draw nearer each other and his forehead
falls):
- F15 forehead R at 240 or over: 0.0 to 0.5%. PASS.
- F16 mid face over forehead: 0.85 to 1.05. PASS.
- F17 cheek over forehead: 0.75 to 1.05. PASS.
Mouth-tone test, each tier and row (X1's grade is red 0.90, green
1.08, blue 1.08 of the old; the chin's lum rises 0 to 5%; the teeth
do not move):
- F18 the grade's share and the two point counts: as they stand,
  over their limits. PASS.
- F19 teeth over chin: 0.90 to 1.12; it falls 0 to 5% from what it
  is, which this start cannot show. PASS or FAIL NOT FORECAST: if it
  stands under 1.01 now it can fall under 0.96.
- F20 the preload's log shows lights.ts read and handed X1 by
  vitest's own process and by the test's vite; none not replaced.
- F21 seconds 60 to 240; least memory not under 1,800 MB.

## (iv) The runner for 6

- No copy of the tree and no file changed. In /tmp/w/j3:
  NODE_OPTIONS="--require b7718_x1_on_read.hook.cjs" vitest run
  tests/scene.donnie.mouth-tone.test.ts
  tests/world.donnie.forehead-r240.browser.test.ts
  ONE command; by the tree's vite.config.ts the first runs in the
  project unit, then the second in the project browser, one file at
  a time. The forehead test starts its own vite and browser; both
  node children take the preload from the environment.
- The preload hands X1's two texts (l.158, l.890) in place of the
  tree's to any node read of that one file; each read is logged.
  Each text is counted in the file first: not ONCE, no start.
- Seconds: my kept pictures are 23.1 s (rough) and 110.9 s (film)
  at 1920 x 1080 by my own tool: 134.0 s and a tenth, 147.4 s. For
  vitest's start, the test's vite and paint_tone.py four times I
  keep NO time. THE BOUND IS 300 s, under the ruling's 330: not
  from kept times alone. The test's own limits (60 s to start, 120
  s a tier) stand as they are.
- Memory: kept least 2,174 to 2,211 MB with one film page at 1920 x
  1080. Here a smaller picture, and vitest and a second vite beside
  it. Gates: pgrep 0; memory 4,900 MB or more; root 1,640 MB or
  more. A watch ends the run under 1,600 MB.
- After: anything left running is named and ended; the file's sum
  before and after and the home tree's status are printed.
- Run as: BOUND=300 bash b7718_start.sh
