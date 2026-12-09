# Sal's second builder: notes of B4342 and B4324 (2), Dec 8, 2026 (scratch; nothing here is in src)

Every number is MEASURED on this machine unless it says STATED or UNKNOWN.

## The collar's wing beside the jaw in depth (B4246, B4342 (2))

- The form is a scratch bench's (scratch/b4342.zz.wingbench.test.ts.txt; put it at tests/zz.wingbench.test.ts to
  run it, it has two type errors and must be out of the tree before tsc). Forms: scratch/b4342.forms.p4n12.json
  (p4 on rough: the cloth split before, edge 0.008 twice over file height 0.985, deep 0.008; n12 on film: no
  split, deep 0.012). scratch/b4342.forms.s12.json: the same with the wing 12 mm before the rest (not on a sheet).
- Run: FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men FORMS="$(cat forms.json)" TIERS=rough,film
  EYES=close,seat [WALK='[{"preset":"night.later","seed":1987,"line":"D2.10","from":0,"to":124,"every":4,"name":"later.D210"}]']
  npx vitest run tests/zz.wingbench.test.ts --project unit
- Other ticks (the walk's prints are scratch/b4342.walk.*.txt): at tick 124 of night.later seed 1987 line D2.10
  the form's count is 0.0028 to 0.0081; at the laughs' peaks every kind read is over the 0.02 count bar (the
  tree as it stands 0.13 to 0.19, the form 0.09 to 0.12).
- Rough's triangles: sal_body 2,646 to 4,228; the skinned meshes 5,717 to 7,299 (B373's bar 10,000).
- The sheet sal_collar_wing_b4246 was built by scratch/b4342.sheet4.py from draws made by scratch/b4342.chain*.sh
  (draw19.mjs: draw18 and GEOM=<json>). The key is with the lead alone and is not in this tree.

## b931-gather's seconds (B4324 (2))

- A profile of the film row (node:inspector in a scratch copy; 25.7 s): 94.8% is the engine's step. Of the whole:
  the table's things step 50.2%; inside it `carry` (src/scenes/table/queries.ts) 39.4%, which reads the men's
  drawn heads on every tick (src/scenes/sal/puppet/drawnhead.ts `get p`, the table's headSolidsOf / keepOut /
  poseFan, src/scenes/men/headsum.ts `at` 30.8%, faceAt 22.0%, Vince's headDrawnAt 15.5%, Donnie's 15.3%, Sal's
  7.5%). The hands' script 12.0%. The row's own reading 0.25 s. None of that is the test's to change.
- The hold tracks of the film man and the rough man (bakeSalHoldTracks) are the same number for number in 2,628
  of 2,650 points; the 22 that differ are all sal.action.fold.1, the left hold, steps 10 to 31, by 0.18 to 9.98 mm.
  UNKNOWN: why the two tiers' left hold differs in that one clip.
