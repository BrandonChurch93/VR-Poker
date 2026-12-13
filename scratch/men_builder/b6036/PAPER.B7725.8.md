# PAPER.B7725.8 (men_builder, 10:26 AM MT, Dec 13) — the answer to B7725 (5); reading only, nothing typed, no start

State when written: git status 0 lines, references/approved 0 lines, root 1714M free, memory 6806 MB available, pgrep 0. Parent on the holds branch: 7744199e (FORECAST.B7725.7).

## Misses first

- Six widenings, each pushed and read back before its read: FORECAST.B7725.2 357dd85e, .3 45ed021c, .4 1c9a144e, .5 ec228689, .6 edb43c1d, .7 7744199e (after .1 b4e5b145). None was in the mail that asked, since no mail of mine asked for this grant.
- Reads with NO line of their own (misses, kept as readings): sha256sum of pipeline/blender/donnie/rough_pack.json; rg --files -g onmove.ts under src; rg of row titles in tests/men.headdrawn.test.ts; sed of src/scenes/donnie/built/load.ts l.24 to 60 (my line named rg words only); rg of eachMan, mainDraws, shadowDraws, process.exit over the whole of pipeline/look/bench/whole_game_join1/drawlines.mjs (my line named l.1 to 40); tests/world.body.skin.test.ts l.60 to 66 (my line named l.70 to 100).
- C77 (the one correction line): onmove.ts in FORECAST.B7725.1 and in my papers is src/scenes/table/onmove.ts; there is no src/scenes/men/onmove.ts (sed: No such file).
- The number 38.8 mm of my working notes is in no line my rg printed from PAPER.B7721.4; I do not stand on it.
- After the push of FORECAST.B7725.7 the tool printed that it stopped background processes the command left running. I started none knowingly (git push only). pgrep after: in the state line above.
- One file written outside the tree: /dev/shm/men_builder-b6106/b7272/v.b7725.txt (the table of (v), under 5 KB).
- NOT DONE though named: tests/men.collarband.test.ts l.325 to 345; tests/scene.vince.body.test.ts l.125 to 150; tests/scene.men.holds.test.ts and holds.measured.json again; donnie load.ts rg of shadowDraw; reach.ts with 3 lines round (11 lines printed, no context); Vince's make_body.sh whole (20 lines by rg of 80); tools/sal_rough_pack.mjs past 4 rg lines; cards.ts past l.135; money.ts past l.150.

## Forecasts

- F1 (path's first tick = tick + delay): STOOD BY FILE, src/scenes/table/cards.ts l.135.
- F2 (Donnie's stand-in head leaves once the built head is on, both tiers): STOOD BY FILE.
- F3 (the share of 2 is a number in config/showcase.json: STOOD, l.1369; a test row holds it: FELL, rg of eachMan under tests prints 0 lines).
- F4 (one clock, 5 to 77 and 17 to 77, 5 of 19 and 2 of 16 stand): STOOD in every number.
- F5 (K3's clip is the idle at the table: STOOD as the pose home; move of 30 mm or more: UNKNOWN, not FELL and not STOOD; the row tests/men.resthands.test.ts l.115: STOOD; nearest pad as drawn today UNKNOWN in part: FELL to the better side, counts 1 to 23 are in the kept print for both men).
- B7725.2 (kept record's sha256 is not today's, no seconds): STOOD. Record to-file 624a69d1…f29d84, 1,644,264 bytes; today's 7244158f…b6f62c, the same bytes. The record's planSha256 9b1f6531…fbfda1 equals today's plan by sha256sum (MEASURED): the plan has not changed since that pack.
- G1 (the game gives Donnie a head on both tiers): STOOD. G2 (a row of tests/join.drawlines.test.ts holds mainDraws 2): FELL; its l.9 says the shares are NOT held there. G3 (the pack exits other than 0 on the triangles' limit, not on the draws): STOOD, pipeline/blender/rough_pack.mjs l.33, 452, 466 (l.33 and l.115: also when a part of the file is in no mesh of the plan); draws are counted as meshes at l.456 with no exit.
- H1 (donnie_painted under src in two files, one of the light's): STOOD: src/scenes/donnie/built/wear.ts l.37 and src/world/lights.ts l.190, 233, 877.
- J1 (the hand at home is the rest): STOOD in substance; the print's words are "hand held on posed step 0" of vince.action.top-up-his-money.1, and tests/men.resthands.test.ts l.7 STATES the rest is every clip's first step. The 38.8 half: UNKNOWN.
- L1 (home is a list of bone turns): FELL; it is hand targets (at, dir, palm, elbow, grip) with lean and twist. L2 (more than five test files name the idle or the rest): STOOD, 31 by rg -l, most of them Sal's.
- M1 (5 to 77 and 17 to 77 after the making; 1 to 73 and 1 to 61 only with no payment's stack before): STOOD in number; the cause is RECKONED, see (iv). M2 (table's files equal on 0743e0b4 and de06a74e; reach.ts differs): STOOD, git diff --name-only prints 2 names: src/scenes/men/reach.ts, tests/men.topuprise.test.ts.

## (i) The files READ, and what stands BY FILE now

My forecast b4e5b145 counts seven and an eighth. All but reach.ts are as 0743e0b4 has them (M2). reach.ts is read on de06a74e, the CLOSED scratch: what the joined line's reach.ts says is NOT READ.

1. src/scenes/table/cards.ts l.100 to 135. l.111 stamps the move when a by is given; l.121 the way starts at options.from or the thing's place; l.131 slide = the lesser of PATH.slideM and 0.4 of the way; l.135 pathT0 = tick + delay. For (iii) of B7721: no line here reads a hand. BY FILE now: the path's first tick.
2. src/scenes/table/index.ts l.121 to 122. man_tops_up calls bringStacks(things, man, man, round(dollars / stackValue), tick, clock, kind top_up). BY FILE now: the table makes the top up's stacks on the event's tick, all in one call.
3. src/scenes/men/reach.ts (scratch): l.788 the top up's rise begins from the risen wrist; l.819 topUnder; l.857, 944 use it at a pad; l.958 risenInTopUp only when RISES and the clip is a top up; l.1008 with no track it returns the rise as posed. It says nothing of a hand at home against a landing stack. Nothing of it stands BY FILE for the joined line.
4. src/scenes/table/onmove.ts l.150 to 185. l.157 notOutYet: a top up's stack or one pulled from hand; l.161 to 162 a thing waiting for his action is given where it lay, part "stands", hidden if notOutYet, and only at a seat with a giver; l.184 hidden only while it stands. For (iii): by these lines a top up's stack is not drawn while it stands and is drawn from its first step of riding. My finding of the waiting stack stays as worded; these lines are what the file says, the stills are what was seen. The line at 161, 162 stays NOT TYPED.
5. tools/sal_rough_pack.mjs. rg of sheen: 0 lines. Materials at l.374, 661, 664, 724. BY FILE now: Sal's pack writes no sheen (for (i) of B7721, "Sal none" on rough). What the list at l.664 holds: NOT READ.
6. pipeline/blender/vince/rough_pack.json, whole by python3. Limit 10,000 both passes; keep vince_standin_head; vince_jacket in vince_leather_jacket, casts none; vince_body painted, material vince_painted, roughness 0.82, metalness 0, NO sheen extension, parts body, turtleneck, trousers, belt, buckle, buttons, shoes; shadow set vince_body 900, vince_jacket 600. BY FILE now: Vince's rough hands are in a kept painted material with no sheen. So the mend (ii)(a) of B7721 (a tint line and three numbers) is Donnie's alone.
7. pipeline/blender/vince/make_body.sh (80 lines, by rg). l.12 quick by default; l.18 lips' file src/scenes/men/lips.measured.json, l.21 stops without it; l.33 to 34 two Blender builds; l.43 the pack with its record; l.46 to 48 a third build and two sha256 of the film file; l.62 the record; l.75 to 77 stills only under "all". rg of "cp " prints 0 lines. BY FILE now, as far as rg reads: three Blender builds and no copy into public, as Donnie's.
8. src/world/materials.ts l.225 to 249. l.231 the indirect light is the sum times the diffuse colour; l.233 the shine is the specular colour times uRelight.z times (tight × 0.04) times the sum; l.234 to 237 and l.242 a flagged material is the flag's colour. No word of sheen in these lines. The rest: NOT READ.

RECKONED lines that now stand BY FILE: the path's first tick; the top up made in one call on the event's tick; delay 1 + 4n with n from 0 in a call (money.ts l.119, 125); Vince's painted has no sheen; Sal's pack writes none; Vince's script has no copy line; the pack exits on the triangles' limit or a part in no mesh, never on the draws; Donnie's stand-in leaves the scene with a head on.

## (ii) Stand-in head, the rows, the light's rows

- donnie_clay_standin_head, drawn or not. BY FILE: src/scenes/donnie/built/man.ts l.174 finds the node donnie_standin_head; l.176 to 179 with a head it is removed from its parent ("leaves the scene, it is not hidden") and the built head is mounted. src/scenes/donnie/built/load.ts l.32 throws with no head file named, l.35 to 37 throws if it does not load, l.45 to 52 gives the head; no tier is asked in those lines. So in the game it is drawn on NEITHER tier. It is drawn where a man is joined with no head: tests/scene.donnie.body.test.ts l.226 to 227 (visible, on donnie_head_mount), src/scenes/men/glassnight.tool.ts l.228. It stays in both files (pipeline/blender/donnie/rough_pack.json keep; 146 corners rough, 422 film, from my paper df74a1ce): bytes, no draw. Seen drawn in a picture: NOT READ.
- Rows that read src/scenes/men/sipyaw.rows.json (first 24 lines of the rg; more: UNKNOWN): tests/men.siprelease.test.ts l.664, 668 ("the wrists' steps after back at every turn of the look"); tests/men.sipcuthome.test.ts l.159, 162 ("the wrists at every turn of the look, whole sips and sips cut after each step"); tests/men.farwrists.test.ts l.52, 53 ("Donnie's right wrist at every turn of the look…").
- Rows that read src/scenes/donnie/built/head.json: tests/shop.by-hands.test.ts l.37, l.1136 ("Donnie's %s head file: the node donnie_head stands DONNIE_HEAD_NODE_Z_M before the root, head.json's eyes are its eyeballs carried by that…", film and rough); tests/men.headdrawn.test.ts l.445 ("each man's head.json is what the tool gives from his body's and his head's files"), l.455 ("head.json's late steps' table is the rough body's reach's own…"), l.87 the blobs by git hash-object. A new body file turns l.445 red until the table's tool is run again (RECKONED, not run).
- The light's rows that read his painted material: tests/world.body.skin.test.ts l.68 ("B1332 (3) men's hands and necks skin grade"), l.69 ("injects MEN_BODY_SKIN_GRADE on painted rough and film clay body mats, never on clothing mats"; l.81 vince_painted, l.83 donnie_painted, by NAME on a mesh the test makes, not on the file), l.105 ("pins all 7 V1-visible boxes within 10/255 per channel of V1 on both rough and film"). The name is held in src/world/lights.ts l.226 to 233 (MEN_BODY_SKIN_MATS, painted true), l.871 to 877, read by name at l.1603. Mine: tests/scene.donnie.body.test.ts l.236. Kept records that name it: five under pipeline/look/bench/men_ring/proofs (donnie-head.rough.laugh, sal, you, cards, rest .png.record.json; l.140 in rest) and pipeline/look/bench/rough_bodies/donnie (record l.35, README l.43). What lights.ts does at l.1603 on: NOT READ.

## (iii) A THIRD draw: hands and neck as a material of their own

- Where the share of 2 is held, BY FILE: config/showcase.json l.1368 to 1372 (budgets.rough.shares.eachMan.body: mainDraws 2, shadowDraws 1, triangles 10000), inside eachMan l.1359 to 1362 (draws 12, triangles 25000; the note: head group 4, body 2 and 1, held cards 1 and 1, glass 1, the rest cut by my print). It is read by ONE tool: pipeline/look/bench/whole_game_join1/drawlines.mjs l.169 to 170 (prints "over" by the draws), l.178; its head l.19 to 21: it exits 1 only when an owner or the whole frame is over; the limits inside a man's share "do not change the exit code by themselves"; "no part of npm test". The pack names it in a comment only (rough_pack.mjs l.6) and counts (l.456). NO test reads it (rg eachMan under tests: 0 lines; tests/join.drawlines.test.ts l.9).
- The sum of a third draw (SUM on the kept record, pipeline/look/bench/rough_bodies/donnie/rough_pack.record.json): today 2 meshes, 2 draws main, 1 shadow, 8,408 + 1,398 = 9,806 of 10,000. donnie_skin is 1,032 triangles of donnie_body and 700 of its shadow set. As a third mesh: 3 draws main (1 over the 2); triangles unchanged at 9,806 if the shadow set stays one draw on donnie_body; a man whole goes from his count to one more of 12 (Vince's whole was 8 of 12 at commit 59df977a, STATED by pipeline/look/bench/rough_bodies/vince/README.md l.34; Donnie's today UNKNOWN). Vince's record: 8,428 + 1,500 = 9,928.
- What turns red or stale, BY FILE and RECKONED, nothing run:
  1. No test by the share itself. The tool prints "1 draw in the main pass" over; its exit does not change by that.
  2. tests/scene.donnie.body.test.ts l.231 (wear.neither equals []): a new material name that is neither WORN nor KEPT lands in neither: RED, until src/scenes/donnie/built/wear.ts l.17 to 43 names it (my folder; a named builder's change under B6419).
  3. src/world/lights.ts l.226 to 233, 871 to 877: a new name gets no skin grade until the light's builder adds it; tests/world.body.skin.test.ts l.69 stays GREEN by itself (it makes its own meshes) and then no longer reads what is drawn: stale, not red. That is a line in a file of the light's: B6323, paper, to you.
  4. The rough body file changes: every holder of it turns red as in my papers c88601c6 and C76 (sipyaw.rows.json l.7, sipcuts.rows.json l.7, holds.measured.json l.8, head.json l.4 to 5 with tests/men.headdrawn.test.ts l.445, tests/scene.men.holds.test.ts l.22, sip_aim.record.json).
  5. The plan pipeline/blender/donnie/rough_pack.json gets a third mesh; the kept record's planSha256 no longer matches; the README's "two draws" (B373, B412) is against it. That ruling is yours.
  6. tests/scene.donnie.body.test.ts l.101 (meshes at most budgets.rough.drawCalls, 100 at showcase.json l.1345) stays GREEN: 4 meshes.
- Cost on the glasses: UNKNOWN. Seconds and memory of the pack and the three builds: UNKNOWN for Donnie. Not chosen, not typed.

## (iv) One clock for the first table's guard

- Count 0 in mine is tick 68312 for Vince and 38868 for Donnie: the tick his action "top up" begins (my TP lines, "top up since 68312") AND the tick the 19 and the 16 are first in the world, each at the hold point with a path (MEASURED, N3 and NG lines: "first seen on count 0", "stamp's first count 0", "waiting 19").
- MEASURED path first ticks: Vince .21 to .39 are 68317 to 68389, every 4: counts 5 to 77. Donnie .24 to .39 are 38885 to 38945: counts 17 to 77.
- BY FILE money.ts l.119 to 125: n from 0 in one call, delay 1 + 4n. SUM: on my clock n = 1 to 19 (Vince) and 4 to 19 (Donnie). The first table's 1 to 73 and 1 to 61 are n = 0 to 18 and 0 to 15: they would put the making on count 4 (68316) and count 16 (38884), and my print sees every one of them 4 and 16 ticks before that.
- The difference is 4 × 1 and 4 × 4, and 1 and 4 are the new stacks with lower numbers that his payment has on count 0: stack.Vince.20 (path first tick 68312, "a payment's") and stack.Donnie.20 to .23 (38868, 38871, 38874, 38877). RECKONED: the top up's call made 20 and his payment of the same tick took the first 1 and 4 of them. Which call made .20 and .20 to .23: NOT READ (pushToPot past money.ts l.152; the order of the tick's events). "0 of 19" and "0 of 16" in my N3 lines: whether the stamp's own or my print's count is UNKNOWN.
- I STAND BY 5 of 19 and 2 of 16 inside the 24 drawn counts, on both readings of "begun": by the path's first tick Vince 5, 9, 13, 17, 21 and Donnie 17, 21; by the count its place first changes (2 later in my print) Vince 7, 11, 15, 19, 23 and Donnie 19, 23. None has landed inside the 24 (first landings on counts 36 and 48). On a clock of 1 to 73 and 1 to 61 from count 0 the sums would be 6 of 19 and 6 of 16: that is not what my print reads.
- So for Brandon: 5 of 19 and 2 of 16 stay MEASURED on scratch de06a74e, seed and row as in my paper e1aaf9ec; "1 to 73 and 1 to 61 after their making" holds for a top up whose payment takes none of its new stacks, which neither of my two rows is.

## (v) K3, on paper

- The clip: the pose "home" of pipeline/blender/vince/actions.json l.41 on (lean −5.0, twist −3.0; L at [0.14, −0.28, 0.86] grip cards; R at [−0.19, −0.225, 0.81], its other lines not printed) and of pipeline/blender/donnie/actions.json (lean −0.06; L at [0.195, −0.299, 0.835] grip cards; R at [−0.147, −0.260, 0.812] grip rest, roll 0.15). It is step 0 of the three idle clips (vince l.799 to 801, donnie l.245 to 247), HOME_PERFORMANCE (src/scenes/vince/built/played.ts l.57), and every other clip's first step (STATED, tests/men.resthands.test.ts l.7).
- The bones: none is written. The pose is hand targets; the arm's bones are solved by the build. Which bones turn: UNKNOWN without the build's code. The hand is the RIGHT of both men (my prints name index_3_R, little_3_R, hold_R).
- How far his rest hand would move off pile 0. MEASURED in my kept print, Vince, hand held on posed step 0: nearest pad point 102.3 mm from pile 0's top, 94.8 flat (N4); stacks .22, .24, .26 at rest 8.5, 8.3, 8.7 mm flat from a pad; one pad point of 229 inside each on its way on counts 21, 29, 37, the stack then at (−0.446, 0.790, 0.013). At rest the stacks stand 8.3 mm clear of his pads, and the row (it reads the pile's spot, not the stacks) is not read red by this: for the stacks at rest no move is needed. For the stack on its way the print holds the count of points inside (1), not how deep: the move that clears it is UNKNOWN; more than 0. Donnie held so: no pad point inside on any count, least 98.7 mm flat on count 56: his move is 0.
- K3 answers only a hand held at home. That is not what is drawn today.
- The rows it turns red: both body files of the man are made again ("both bodies rebuilt, every clip leaving from the new rest", STATED, resthands l.4 to 5), so every holder of a body file as in (iii) 4, on both tiers; tests/men.resthands.test.ts l.115 to 124 reads the new rest against both bars (0 under the top, 0 pads over 2 mm inside a pile); of the 31 test files that name the idle clip, HOME_PERFORMANCE or B1027, the men's are tests/men.outsidesip, men.wriststeps, men.lean, men.sipcuthome, men.resthands, scene.vince.body, scene.vince.actions, scene.donnie.body, scene.donnie.loading, tools.checks: which of their rows turn red is UNKNOWN without a build. The wrist steps over 60 mm (donnie actions.json l.4, B1051 (3)) are at risk: UNKNOWN.
- The nearest pad to a stack on each of the 24 drawn counts AS DRAWN TODAY (my kept print wide.b7712.txt, DR and NG lines; scratch de06a74e; MEASURED there). Two measures, as the print has them: to the FACE of the nearest stack on a move; to the PLACE of the nearest stack at rest. No pad point is inside any stack on a move on counts 1 to 23, either man. Count 0: no DR line (the 20 are hidden); to the face UNKNOWN.

Vince (count | drawn step | nearest stack on a move, pad point to its FACE, mm | which | pad points inside any stack on a move | nearest stack at rest, pad point to its PLACE, mm, flat)
- 0 | 0 | no line (20 hidden on count 0); to the PLACE of the nearest one waiting 174.6 | UNKNOWN | UNKNOWN | .14 167.6, 166.2
- 1 | 0 | 153.5 | .20 payment's, in the air | 0 | .14 167.6, 166.2
- 2 | 0 | 153.5 | .21 top up's, hold point | 0 | .14 167.6, 166.2
- 3 | 0 | 153.5 | .21 top up's, hold point | 0 | .14 167.6, 166.2
- 4 | 1 | 136.0 | .21 top up's, hold point | 0 | .14 238.8, 237.8
- 5 | 1 | 136.0 | .21 top up's, hold point | 0 | .14 238.8, 237.8
- 6 | 1 | 136.0 | .21 top up's, hold point | 0 | .14 238.8, 237.8
- 7 | 1 | 133.3 | .21 top up's, in the air | 0 | .14 238.8, 237.8
- 8 | 2 | 123.6 | .21 top up's, in the air | 0 | .14 318.8, 318.0
- 9 | 2 | 122.3 | .21 top up's, in the air | 0 | .14 318.8, 318.0
- 10 | 2 | 119.1 | .21 top up's, in the air | 0 | .14 318.8, 318.0
- 11 | 2 | 115.6 | .21 top up's, in the air | 0 | .14 318.8, 318.0
- 12 | 3 | 141.6 | .23 top up's, hold point | 0 | .14 400.9, 400.1
- 13 | 3 | 141.6 | .23 top up's, hold point | 0 | .14 400.9, 400.1
- 14 | 3 | 136.3 | .22 top up's, in the air | 0 | .14 400.9, 400.1
- 15 | 3 | 129.1 | .22 top up's, in the air | 0 | .14 400.9, 400.1
- 16 | 4 | 175.1 | .22 top up's, in the air | 0 | .14 479.3, 478.8
- 17 | 4 | 175.4 | .22 top up's, in the air | 0 | .14 479.3, 478.8
- 18 | 4 | 176.3 | .22 top up's, in the air | 0 | .14 479.3, 478.8
- 19 | 4 | 176.8 | .22 top up's, in the air | 0 | .14 479.3, 478.8
- 20 | 5 | 208.8 | .25 top up's, hold point | 0 | .14 542.0, 541.9
- 21 | 5 | 208.8 | .25 top up's, hold point | 0 | .14 542.0, 541.9
- 22 | 5 | 208.8 | .25 top up's, hold point | 0 | .14 542.0, 541.9
- 23 | 5 | 208.8 | .26 top up's, hold point | 0 | .14 542.0, 541.9

Donnie (count | drawn step | nearest stack on a move, pad point to its FACE, mm | which | pad points inside any stack on a move | nearest stack at rest, pad point to its PLACE, mm, flat)
- 0 | 0 | no line (20 hidden on count 0); to the PLACE of the nearest one waiting 155.8 | UNKNOWN | UNKNOWN | .16 146.7, 143.9
- 1 | 0 | 145.5 | .20 payment's, in the air | 0 | .16 146.7, 143.9
- 2 | 0 | 145.5 | .21 payment's, hold point | 0 | .16 146.7, 143.9
- 3 | 0 | 145.5 | .21 payment's, hold point | 0 | .16 146.7, 143.9
- 4 | 1 | 168.5 | .21 payment's, hold point | 0 | .16 158.6, 158.5
- 5 | 1 | 168.5 | .22 payment's, hold point | 0 | .16 158.6, 158.5
- 6 | 1 | 168.5 | .22 payment's, hold point | 0 | .16 158.6, 158.5
- 7 | 1 | 168.5 | .22 payment's, hold point | 0 | .16 158.6, 158.5
- 8 | 2 | 216.6 | .23 payment's, hold point | 0 | .16 194.6, 189.1
- 9 | 2 | 216.6 | .23 payment's, hold point | 0 | .16 194.6, 189.1
- 10 | 2 | 216.6 | .23 payment's, hold point | 0 | .16 194.6, 189.1
- 11 | 2 | 216.6 | .24 top up's, hold point | 0 | .16 194.6, 189.1
- 12 | 3 | 267.6 | .24 top up's, hold point | 0 | .16 239.9, 222.0
- 13 | 3 | 267.6 | .24 top up's, hold point | 0 | .16 239.9, 222.0
- 14 | 3 | 267.6 | .24 top up's, hold point | 0 | .16 239.9, 222.0
- 15 | 3 | 267.6 | .24 top up's, hold point | 0 | .16 239.9, 222.0
- 16 | 4 | 319.8 | .24 top up's, hold point | 0 | .16 292.9, 256.5
- 17 | 4 | 319.8 | .24 top up's, hold point | 0 | .16 292.9, 256.5
- 18 | 4 | 319.8 | .24 top up's, hold point | 0 | .16 292.9, 256.5
- 19 | 4 | 318.0 | .24 top up's, in the air | 0 | .16 292.9, 256.5
- 20 | 5 | 368.1 | .24 top up's, in the air | 0 | .16 350.8, 292.6
- 21 | 5 | 364.0 | .24 top up's, in the air | 0 | .16 350.8, 292.6
- 22 | 5 | 356.8 | .24 top up's, in the air | 0 | .16 350.8, 292.6
- 23 | 5 | 347.8 | .24 top up's, in the air | 0 | .16 350.8, 292.6
- Least over the 24: Vince 115.6 mm on count 11 (.21 on its way); Donnie 145.5 mm on counts 1 to 3 (a payment's .20, .21), and 146.7 to his own .16 at rest on counts 0 to 3. Vince's drawn hand goes from 167.6 to 542.0 mm off his nearest stack at rest over the clip.

## Processes and standing lines

- Processes: python3 (five, each printing only, one writing v.b7725.txt), rg, sed, nl, cut, sort, uniq, head, wc, sha256sum, git (ls-remote, read-tree, hash-object, update-index, write-tree, commit-tree, push, status, diff --name-only), df, free, pgrep, date. No start, no build, no Blender, no browser, no fetch, no throwaway copy under tests. Root's lowest read: in the state line.
- Nothing named, offered, laid or joined. Nothing called MET; a read on scratch calls nothing MET. No way chosen; K1 to K3, the third draw and every other way stay on paper. Headset: UNKNOWN by name; the emulator is not a headset.
