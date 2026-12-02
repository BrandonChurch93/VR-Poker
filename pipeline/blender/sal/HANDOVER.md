# Sal's body: hand-over

Written by sal_body_two (the second builder of Sal's body), Dec 2, 2026, 8:09 AM MT. Branch `agent/blender-sal`,
pushed at the commit that holds this file (the one before it: 68845d3). Labels: MEASURED (I ran it and read the
number), STATED (a file or a person says so), UNKNOWN, SEEN (on a sheet, with no judgement). Nothing here says a body or
a pose is good or finished. The numbers are in `RESULTS.md` (written by `results.py` from the records of the last
build); this file says what is next.

## 1. What is pushed

All in `pipeline/blender/sal/`, plus one line in `package.json` (`"sal:body"`). `sal.json` is the head builder's and
was never written. The files and what each is: `README.md`. New since the first hand-over: `shares.py`.

Built, MEASURED on the last full build (film level, every step of 1/15 s of every performance):

| What | Number |
| --- | --- |
| Performances in the file | 79 (79 animations, 3239 samplers, 0 not STEP, 0 keys off the grid, 0 channels on `neck` or `head`, longest 4.8 s) |
| Layers (job 1) | 0 points through over all 8 pairs; 0 performances with a gap under -0.001 m |
| Belly and all else against the table stand-in (job 2) | 0 performances with a point 0.002 m or deeper; deepest 0.0000 m |
| Reach short (job 3) | 0 performances; no target was moved |
| Hand in the trunk (the new check) | 0 points, deepest 0.0001 m |
| Lower sleeve in the trunk (the new check) | 0 points, deepest 0.0 m |
| Triangles | film 29700, rough 10068 |
| Seated eyes, head top | 1.302 m, 1.407 m (`hipAboveSeatM` 0.023, B72, not moved) |
| Same input, same file | 3ed10d7720f6 and 3ed10d7720f6: the same |
| Rows of `parts/PARTS.json` for Sal | 43 of 90 have their performances in the file: all 23 `sal.action.*`, 20 of 34 `sal.act.*`, 0 of 33 `sal.answer.*`. Of the 43, 42 count as built and 1 (`sal.act.E5.04`) is a STAND-IN (the lead, B108). 47 are not built (section 2, point 9) |

The built files are in `out/work/sal/` (git-ignored) and are not committed: the recipe is. At the Look lock, and not
before (the lead, B91), they go to `public/assets/men/sal-body.film.glb` and `sal-body.rough.glb`.

How the three ordered jobs were closed (each MEASURED before and after; details in the commit messages):

1. Layers: the waistcoat and the shirt front are cut away round the sleeve's set-in top (`body.json` `armholeClearM`);
   the wrist bends past the cuff (`wristBendFromToM`); the sleeve ends 0.021 m before the wrist. A third measure was
   added: every hand and sleeve point against the solid of the trunk and of the thighs.
2. The rail: `rules.railHoldsBellyDeg` in `actions.json`. Leaning forward, the two lower joints of the spine stop at the
   rail and the chest takes the rest; no forward lean is over 22 degrees; the wrist is lifted until no point of the
   lower sleeve is under the table's top.
3. Reach: the shoulder comes forward (`fwd`), the trunk turns (`twist`), the lean. No place of the table moved.
4. Sleeves out of the trunk: `rules.sleeveOutOfTrunk`. The elbow swings round the line from shoulder to wrist; if no
   swing clears it, the wrist moves and the record says how far (`wristMovedByTrunkRuleM`).
5. The arms are longer and stand out from the trunk, and the trunk tapers above the belly (`body.json` `arm.upperM`,
   `arm.foreM`, `arm.upperDir`, `arm.foreDir`, `trunk.profile`), all read against the copy of P1.
6. A hand sent to the cigar or the mouth now goes to where the head is in that pose's lean (`ON_THE_HEAD` in
   `actions.py`). Before, it went to the head's place at no lean: at `puff_reach` that was 0.0639 m off (MEASURED).

## 2. What is not built, not mended, or UNKNOWN. Read this first

1. THE UPPER SLEEVE IN THE TRUNK: not mended. The sleeve is set into the trunk by the build, so at rest its points lie
   up to 0.0666 m inside the trunk's solid. In the actions the deepest is 0.0751 m (sal.act.G5.04.1),
   62 points deeper than at rest by more than 0.002 m. Whether any of it shows from the player's eye: UNKNOWN.
2. THE WRIST MOVED BY THE TRUNK RULE in 2 performances: act.G5.07.1 0.065 m, act.G5.13.1 0.0184 m. In these the
   hand is that far from the place the pose asks, at the worst step.
3. HIS REACH: ONE CAUSE, FIVE THINGS (the lead, B108): the ashtray, Sal's winning draw, `sal.act.E5.04` ("he covers the pot
   with both arms"), `H2.02` and `H2.03` (the player's money). Nothing is built that he cannot reach and no target is moved.
   What plays until Brandon's word (the manager, 7:53 AM MT: "whether Sal may leave his chair is Brandon's... Until his word
   the stand-ins play"): `sal.action.pull-in-the-pot` with both hands at the pile's NEAR edge (0.1675 m from the pot's
   middle, on his side; reach short 0, MEASURED); the record gives the step where the hands meet the edge
   (`handsMeetThePile`, `RESULTS.md` section 5); the pile's own move is the engine's. `sal.act.E5.04` is built the same
   way and is a STAND-IN, not the act's performance. `H2.02` and `H2.03` are not built.
   THE MEASURE the lead asked (B108, item 1) is in `REACH.md`, written by `reach_measure.py` (no build, no target moved):
   (a) lean 22, twist 12 and shoulder forward 32 degrees are this folder's own numbers; none is a key of the kit or the
   config (STATED: searched). Lean 22 is the largest lean of a pose; the rule under it is `rules.railHoldsBellyDeg`.
   (b) hips off the chair, lean 22, both hands, hips forward with no rise: 0.32 m for the pile's far edge, 0.16 m for the
   pile's middle from above, 0.69 m for the player's money (MEASURED by moving the place toward him by that much). A rise
   costs reach: with the hips 0.10 m up, 0.355, 0.194 and 0.763 m forward (STATED: worked out from a fit of the measured
   readings). UNKNOWN: how high the hips must go for the trunk to pass over the rail; no check ran with the hips moved.
   (c) the lean alone, hips on the chair: NO lean brings both hands to any of the three. With the rail holding his belly
   the least short is 0.270 m (far edge), 0.108 m (middle), 0.511 m (player's money), each at lean 52 degrees. With the
   rail rule off (a what-if in a copy): 0.175 m at 68 degrees, 0.016 m at 68, 0.425 m at 66, with the deepest point of him 0.042,
   0.042 and 0.041 m in the table stand-in (all MEASURED). Short now, as built (lean 22, no twist, shoulders 32): 0.309, 0.149,
   0.546 m.
   THE ASHTRAY, the same cause: as built (idle 2, pose `ash_reach`: lean 22, twist 12, right shoulder forward 28 degrees)
   the hold point of his right hand stops 0.348 m from the ashtray's place on the plan (MEASURED). With more lean or a half
   rise: NOT MEASURED for the ashtray.
   NOT DONE, the first job of the next owner (the manager's word, the lead's mail of 8:00 AM MT): the ashtray as one more
   row of the table of `REACH.md` (how far short at which lean, twist and shoulder, for each road), and three stills from
   the player's seat (room.v1's eye) at the farthest reach: as built; with more lean (how many degrees, and what it does
   to the belly against the table's edge); with a half rise from the chair. Of the three, only "as built" exists, as
   pictures of the action sheets: `sal.act.E5.04.1` step 5 (`pot_reach`) and `sal.action.idle-at-the-table.2` at
   `ash_reach`. The solver has no key that moves the hips: the half rise needs one (`_spine()` in `actions.py`).
4. PUSH THE POT TO THE PLAYER has 0.0075 m of way: his hands reach the near edge (0.1675 m) and press to 0.16 m; at 0.15 m
   they are 0.006 m short (MEASURED). The game moves the pot.
5. THE ASHTRAY stays where T puts it (the lead, B87). See point 3.
6. THE HEAD AGAINST P1 (`shares.py`, `RESULTS.md` section 3b; the lead's ruling B104: the head stays built to F1, nothing is
   widened). P1 against the build: head's widest row over the standing height 0.1965 against 0.1471 (-0.0494); head width over
   head height 1.2343 against 1.0784 (-0.1559); head width over shoulder width 0.5122 against 0.3654 (-0.1468); head height over standing
   height 0.1592 against 0.1364 (-0.0228); hand over head height 0.9749 against 1.1029 (+0.1280); shoulder width over standing height
   0.3837 against 0.4024 (+0.0187); hand over standing height 0.1552 against 0.1504 (-0.0048). For the men's card the lead asked one still of Sal from
   the seat beside P1's copy at the same height: `out/work/sal/sheets/sal-seat-beside-P1.jpg` and `.png`, made by
   `make_sheets.py <out> seat_p1` (in `make_body.sh`). On the build the neck shows under
   the head (width 0.06 of the height under the neck row: 0.3678 against 0.2634 (-0.1044)); on P1 the shoulders start
   at once. Not mended: the collar and the slope of the shoulders are the body's (`body.json` `collar`, `trunk.profile` rows
   1.13 and up), the head's height is the head builder's.
7. THE STANDING OUTLINE (`outline.py`): front, the body's largest gap +0.055 of the height at twentieth
   14, mean 0.0162 (at the start of Dec 2: +0.060 and 0.016). Side: -0.137 at twentieth
   19; SEEN cause: P1's side figure draws the far shoe higher than the near one.
8. A HAND AGAINST THE HEAD: no check sees it. UNKNOWN for `sal.act.G5.04` (wiping his eyes), `G5.07`, `G5.13`, `H1.15`,
   the three sips and every puff. Nor a finger against a finger, nor a hand through what it holds (the held things are
   the table's; the cigar is the head's).
9. NOT BUILT, 47 rows. 14 `sal.act.*`: A11.07, C2.09, C6.02, C8.02, C11.01, C11.04, C11.05, D1.58, G3.14, G4.08, G4.22,
   H1.10 (these 12 name no move of the body) and H2.02, H2.03 (he takes the player's money: point 3). All 33
   `sal.answer.*`: the list with each row's words is in `RESULTS.md` section 5 (every row marked NOT BUILT). Rows that
   ask one performance have one; only the rows that say "at least 3" have three.
10. THE DEALT CARD (Decision B97): the record gives the step and the node (`cardLeaves`), but no code reads it yet. Today
   the table starts a dealt card at the deck's place on the felt (STATED by `/root/engine_owner_three`). The change is in
   the table's folder, the engine's owner's (the lead, B100). A man who is out gets no card: the performance still plays
   his beat; cutting it is not built.
11. SEEN on the sheets, with the frames, no judgement. `sal.act.C6.20.1` step 39 (`glass_grab`) and `sal.act.E8.06.1`
   steps 5, 10 and 19 (`puff_reach`, `puff_hold`), and so every step where his right hand is at the cigar: from the
   player's eye the right hand stands before his mouth, his nose and the lower half of his glasses. `sal.act.E5.04.1`
   step 5: both hands at the pile's near edge, not over the pile. No look materials: plain preview colours.
12. THE SIZE IN THE FRAME against V1 (`RESULTS.md` section 4b): nothing is scaled to V1 (the lead, B79). The eye line is
   not chased (B72 stands).

## 3. Every command, with its minutes (MEASURED on this machine, Dec 2)

From the repo's root.

| Command | What | Time |
| --- | --- | --- |
| `bash pipeline/blender/install.sh` | Blender with no window, once | not timed again here |
| `bash pipeline/blender/look/fetch_templates.sh` | the head's starting file, once on a fresh clone; step 0 of `make_body.sh` runs it when it is missing and stops with exit 1 if the head cannot be built | not timed here |
| `rm -rf out/work/look/ict_facekit` | before the first build, and whenever the head's scripts change on `main`: step 0 builds the head only when its file is missing | at once |
| `bash pipeline/blender/sal/make_body.sh` (or `npm run sal:body`) | everything from text: head if missing, copies of the pictures, standing and seated stills, both levels, 117 pose pictures, the other seat number's stills, outline, shares, V1 measures, sheets, the film file a second time for the sha256, `RESULTS.md` | 5 min 52 s |
| `bash pipeline/blender/sal/make_body.sh quick` | the two files and the checks, no pictures; then `python3 pipeline/blender/sal/results.py out/work/sal` for `RESULTS.md` | about 1 min 10 s |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/sal/build_body.py -- config/showcase.json pipeline/blender/sal/body.json out/work/sal_dbg --pose=seated --level=film --export --actions=pipeline/blender/sal/actions.json --poses --only=sal.act` | a trial into a side folder: `--poses` prints one line of checks for every pose (`grep "^POSE"`), `--only=` builds only the performances whose id holds that text (`--only=zzzz`: none, poses only) | 8 s for the poses alone; about 4 s more for each ten performances |
| the same with `--pose=standing --level=film --stills`, then `python3 pipeline/blender/sal/outline.py out/work/sal` and `python3 pipeline/blender/sal/shares.py out/work/sal` | the standing stills, the outline and the shares against P1 | 25 s |
| `python3 pipeline/blender/sal/reach_measure.py` | the measure of his reach (B108): two runs of Blender, poses only; writes `REACH.md` | under 50 s |
| `python3 pipeline/blender/sal/make_sheets.py out/work/sal seat_p1` | Sal from the seat beside the copy of P1 (it also runs in `make_body.sh`) | 2 s |
| `npx tsc --noEmit` | printed nothing | about 20 s |
| `npx vitest run` | the whole suite, once, alone on the machine: 110 files passed of 110; 1,260 tests passed, 2 skipped, of 1,262; 6 min 27 s (run 8:00 to 8:07 AM MT, nothing heavy beside it; after it only reach_measure.py changed, which no test reads) | see the line |

## 4. Rulings that hold

- B72: `hipAboveSeatM` 0.023. The eye line is not chased. B79: nothing of Sal is scaled to V1; his proportions are held
  against P1. B87: the ashtray stays where T puts it; nothing on the table moves for his reach.
- The lead, 7:00 AM MT: a place the game or the picture T fixes does not move to suit his arm (the pot, the bet line, each
  seat's card places, the deck's place, the ashtray). The body comes to the thing. Where he is still short: the
  performance, the target's name, how short, what was tried, to the lead.
- B97: the deal stands; the card leaves his hand over his own side of the felt and the game moves it. The record gives
  the step and the node; no place is written in two files. For push-the-pot the hands stand at the pile's edge on the
  side away from the man it goes to. B100: the table's folder is the engine's owner's.
- B104: the head stays built to F1; nothing is widened to meet P1's 1.148 (a number the first rule of `shares.py` read
  off P1's collar line).
- B108 (7:51 AM MT) and the manager's word (7:53 AM MT): whether Sal may leave his chair is Brandon's. Until his word
  the stand-ins play. `sal.act.E5.04` is a stand-in, with H2.02 and H2.03 not built; no target moves.
- B91: the body's files go to `public/assets/men/` at the Look lock and not before.
- `sal.json` and the head's file are read at build time; their numbers are never copied into `body.json`. The cigar's
  place is read from the head's file, never from a number.

## 5. For the face player and the browser (src/faces/CONTRACT.md on `agent/faces`, request 10)

MEASURED, read back from the glb at every build (`RESULTS.md` section 5, the last table):

- `sal_head_mount` hangs under the bone `head`, at the head file's own origin, with the head file's axes (+x his left,
  +y up, +z the way he faces): axes off by 0.0.
- `sal_hold_L` and `sal_hold_R` hang under `hand_L` and `hand_R`. The node is the middle of the grip: 0.07 m from the
  wrist along the fingers, 0.03 m off the palm. For the cigar at the frame the fingers close (`puff_reach`) the node is
  0.0649 m from the cigar's mouth end and 0.0412 m from its middle. So the cigar keeps its place and turn when
  the hand takes it; with `atTheHold` its mouth end would jump that far.
- No action carries a key on `neck` or `head` (0 channels), so the action cannot "write neck and head every frame":
  `applyBody` keeps the pose it is given. In the strips the head leans with the chest.
- The step at which the fingers close on the cigar and open again: the first held step of `puff_reach` and of
  `glass_grab` in each performance (`heldNames` in the record). A list like `cardLeaves` for the cigar is NOT BUILT.

## 6. Exact next steps for a fresh owner, in order

0. FIRST (the lead, 8:00 AM MT): the reach table for Brandon. Add the ashtray as a row of `reach_measure.py` (place: room
   x -0.15, z 0.188, one hand, with twist 12), and make the three stills from the player's seat at the farthest reach:
   as built, more lean, a half rise (section 2, point 3). For "more lean": a pose with the lean of `REACH.md` in a copy
   of `actions.json` and `--stills`; say the belly's depth in the table with it. For the half rise: give `_spine()` a
   move of the hips (forward, up), then measure the trunk against the table with it. Build no performance from either.
0b. `rm -rf out/work/look/ict_facekit` if the head's scripts changed on `main`, then `bash pipeline/blender/sal/make_body.sh`.
   Read the Counts line of `RESULTS.md` section 5: every count but "wrist moved" must be 0.
1. The upper sleeve (section 2, point 1). First find whether it shows: draw the armpit from the player's eye in the three
   worst performances. If it shows, the smallest try is the elbow's swing weighing the upper rings as it does the lower
   (`solve()` in `actions.py`, where `sleeveOutOfTrunk` picks the swing).
2. The wrists moved (point 2): change the pose's `elbow` or `dir` in `actions.json` until `moved` is 0 in the POSE
   line and in the performance. For G5.07 and G5.13 the move is in the steps between two poses: add a pose between.
3. A check for a hand against the head (point 8): the head's meshes are loaded at build time (`HEAD_OBJS`); measure the
   hand's points against them as `_solid_depth` does against the trunk.
4. Sal's winning draw, E5.04, H2.02, H2.03 and the ashtray (point 3): wait for Brandon's word; do not move a target.
5. The 33 `sal.answer.*` rows, in the order of `RESULTS.md` section 5, then the 12 act rows if the lead wants a body move
   for them. Each new performance: write the poses, run the trial command of section 3 with `--poses --only=<id>`, and
   count it only when through is 0, the table is under 0.002 m, reach short is 0 and no hand or lower-sleeve point is in
   the trunk.
6. The neck under the head against P1 (point 6): only after the head's builder says the head's height is final.
7. A list of the steps at which the cigar leaves the mouth and comes back, in the form of `cardLeaves`, if the faces'
   owner asks for it.
8. After the Look lock: commit the built files to `public/assets/men/`, then ask the lead to change the states in
   `parts/PARTS.json`.

## 7. Rules I kept

No paid service, no credential, nothing bought. No file I did not make is used, other than the repo's own and the head
builder's output. `references/approved/` was only read: copies are in `out/work/sal/ref/`.
`git status --short references/approved` printed nothing before every commit. Merge only, no rebase, no force. No number
of the kit or the config was relaxed and no test weakened: the 0.002 m line of the trunk measure and of the table are as
the lead set them. Only `pipeline/blender/sal/` was written, never `sal.json`.
