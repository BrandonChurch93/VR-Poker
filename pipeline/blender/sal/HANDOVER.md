# Sal's body: hand-over

Written by sal_body_three (the third builder of Sal's body), Dec 2, 2026, 9:37 AM MT. Branch `agent/blender-sal`,
pushed at the commit that holds this file (the one before it: 750a09e5). Labels: MEASURED (I ran it and read the
number), STATED (a file or a person says so), UNKNOWN, SEEN (on a sheet, with no judgement). Nothing here says a body or
a pose is good or finished. The numbers are in `RESULTS.md` (written by `results.py` from the records of the last
build); this file says what is next. The second builder's hand-over is in git at 68845d3 and after; what still holds of
it is carried here.

## 1. What is pushed

All in `pipeline/blender/sal/`, plus one line in `package.json` (`"sal:body"`, not changed by me). `sal.json` is the
head builder's and was never written. The files and what each is: `README.md`.

MEASURED on the last full build (9:22 to 9:28 AM MT, film level, every step of 1/15 s of every performance; the head
is the one on `main` at 3b25ed4c):

| What | Number |
| --- | --- |
| Performances in the file | 126 (126 animations, 5166 samplers, 0 not STEP, 0 keys off the grid, 0 channels on `neck` or `head`, longest 4.8 s) |
| Layers | 0 points through over all 8 pairs; 0 performances with a layer fault |
| Belly and all else against the table stand-in | 0 performances with a point 0.002 m or deeper; deepest 0.0000 m |
| Reach short | 0 performances; no target was moved |
| Hand in the trunk, lower sleeve in the trunk | 0 points and 0 points; deepest 0.0001 m (hand, sal.answer.hands.grab.glass.sal.1) and 0.0 m |
| Wrist moved by the trunk rule | 0 performances (before B134: G5.07 0.0662 m, G5.13 0.0191 m) |
| A hand before his face from the player's eye | 11 of 126 performances have such a step, all kept by B134: idle 2, G5.04, the three sips, look-at-his-cards 1 and 3, ask-for-cards 1, show-his-cards 1, swap-cards 1, A9.13. Most: G5.04 right hand 0.2612 m over the chin's line, 17 of 30 steps |
| Upper sleeve in the trunk | deepest 0.0752 m (sal.act.G5.04.1, step 4), 62 points deeper than at rest by more than 0.002 m; at rest 0.0666 m. Not mended |
| Triangles | film 29700, rough 10068 |
| Seated eyes, head top, standing height | 1.302 m, 1.407 m, 1.494 m (`hipAboveSeatM` 0.023, B72, not moved) |
| Same input, same file | b65ede25f253 and b65ede25f253: the same |
| Rows of `parts/PARTS.json` for Sal | 86 of 90 have the performances they ask: all 23 `sal.action.*`, 31 of 34 `sal.act.*`, 32 of 33 `sal.answer.*` (see section 2, point 1, before counting the answers). Counted apart (B143): actions and acts 54 built, 51 with a move and 3 holds; answers 32 built, 31 with a move and 1 hold. Before the answers: 54 of 90. 4 are STAND-INS (`sal.act.E5.04`, `H2.02`, `H2.03`, `sal.answer.temper.sal.3`: built, not the act's performance) |

The built files are in `out/work/sal/` (git-ignored) and are not committed: the recipe is. At the Look lock, and not
before (the lead, B91), they go to `public/assets/men/sal-body.film.glb` and `sal-body.rough.glb`.

What I did, in the order of the lead's brief (each MEASURED before and after):

0. HIS REACH (the manager's call M43; commit 1b2b78d): `reach_roads.py` writes `REACH-ROADS.md` and `reach/`: four
   roads (as built; more lean; a half rise; standing at his place), each with how far short his hands stop of the pile's
   far edge, the pile's middle, the player's money and the ashtray, the belly's depth in the table stand-in, and stills
   from the player's eye. Nothing is built into the game for any road. The solver has a key that moves the hips for these
   stills only (`hips` in a pose; no pose of `actions.json` uses it).
1. A HAND BEFORE HIS FACE, C6.20 and E8.06 (commit 0885c72). A new measure (README, "A hand before his face").
   `sal.act.C6.20.1`: right hand 0.1822 m over the chin's line for 13 of 57 steps, now 0: the left hand lifts and turns
   the glass. `sal.act.E8.06.1`: 0.2016 m for 18 of 32 steps, now 0: the chest and shoulders rise and fall.
2. THE WRISTS AND THE SLEEVE (commit 3348f73): `wristMovedSteps` and `upperSleeveDeepestStep` in the record,
   `--stepStills`, the stills in `job2/`. G5.07 and G5.13 were then mended under B134 (below) and the trunk rule moves
   no wrist in any performance now. G5.04's upper sleeve: read, not mended (the lead, 9:01 AM MT: "not mended, as you
   read my rule; the still goes to a reviewer with the body").
3. B134 (the lead, 9:01 AM MT), the seven rows with a hand before his face: `RESULTS.md` section 5 has the table with
   each row's own words word for word, whether they ask a hand at his face, and the number before and now. Mended, same
   step count, every other check 0: idle 1 (44 steps), G5.07 (26), G5.13 (32), H1.15 (31), G3.04 (27). Kept because the
   words ask it: idle 2 ("takes the cigar out", "puts it back": right hand 0.2044 m, 16 of 68 steps) and G5.04 ("wiping
   his eyes": right hand 0.2612 m, 17 of 30 steps). Kept by the ruling's part (a): the three sips and the card rows
   (0.013 to 0.044 m).
4. THE 14 ACT ROWS that were not built, in the kit's order: A11.07, C2.09, C6.02, C8.02, C11.01, C11.04, C11.05, D1.58,
   G3.14, G4.08, G4.22, H1.10, and H2.02 and H2.03 as named STAND-INS (he reaches toward the player's money as far as he
   can from his chair and draws his hand back; nothing is built beyond his reach, B108). Twelve of these rows name no
   move of the body in their words: the smallest move that fits the words was built, and G4.08, G4.22 and H1.10 are a
   hold at home (the act is the face's). Which is which: `actions.json` `notBuilt` and `RESULTS.md` section 5.
5. THE DEAL'S ROUND (the lead, B112 and B133): the key `round` in the record of the three `sal.action.deal`
   performances, beside `cardLeaves` (shape not changed). deal.1: steps 12 to 42 (30 steps, 2.0 s); deal.2: 12 to 53
   (41, 2.7333 s); deal.3: 10 to 31 (21, 1.4 s); `times` 5. Five rounds with the ways in and out once: 183, 237 and 141
   steps (12.2, 15.8, 9.4 s). The game's code that plays the round five times is not built (the engine's owner's).
   `cardLeaves` rows exist for all three `sal.action.deal` and all three `sal.action.deal-the-draw` performances (card,
   step, seconds, node `sal_hold_R`, to, pose); `handsMeetThePile` exists for the three pull-in-the-pot, the three
   push-the-pot and E5.04. No deal performance lacks its rows (MEASURED on the record).
6. THE 33 ANSWERS (`sal.answer.*`, `script/shop_events.json`; built 9:21 AM MT, after heartbeat 3), one performance
   each, in the file's order, every check 0 on the first trial. READ SECTION 2, POINT 1, BEFORE COUNTING THEM: 23 of them
   are my reading of `kit/13-SHOP.md`, section 6, and many share one move.

## 2. What is not built, not mended, or UNKNOWN. Read this first

1. THE 33 `sal.answer.*` ROWS WERE MADE IN ONE PASS, AND NO REVIEWER HAS SEEN THEM. Built 9:21 AM MT, 36 minutes before
   my limit. The lead, 9:27 AM MT: they stay in, and they are still the next owner's first job (B143). What each is, with the kit's words it rests on, is its `what` in `actions.json` and in
   `RESULTS.md` section 5.
   - 10 take the move of the act of their moment's line of Sal's (`kit/13-SHOP.md`, section 6: "An act that both name is
     done once"): lighter.flame (C9.03), darts.hit (G3.04), camera.shot (G3.14), clippers.sides (G5.07), tonic.grow
     (G5.13), hands.fist (H1.04), hands.drink (H1.10: a hold, "he has not moved"), hands.hair (H1.15), grab.cigar (H1.16),
     temper.sal.3 (H2.02: a STAND-IN, B108).
   - 23 have no act in words. Built is what `kit/13-SHOP.md`, section 6, says of the man: "The man flinches at once";
     "The gentlest; often only a look"; "He holds on, pulls back or covers them"; "he pulls back or pushes it away";
     "Then he warns"; "Money the player throws at a man is the man's to keep". Four new poses carry them: `ans_flinch`
     (lean back 7 degrees, shoulders up), `ans_flinch_big` (11), `ans_flinch_side` (5, with 4 to one side), `ans_duck`
     (lean forward 7, shoulders up).
   - THE SAME MOVE UNDER SEVERAL NAMES: 5 rows share the flinch back (ball.hit, quarters.hit, hands.peanut, hands.cards,
     hands.throw), 5 the duck (ball.head, clippers.bald, clippers.newhair, tonic.nothing, hands.head), 3 the larger flinch
     (hairspray.fire, firecrackers.single, extinguisher.blast), 3 the flinch to one side (hairspray.spray, clippers.skin,
     hands.slap). 21 different lists of beats for 33 rows; and hands.cutter and grab.cards hold the pose of grab.cigar
     (`lean_back`) for other lengths, hands.pat and temper.sal.2 one pose (`toward_player`) for other lengths. Whether one
     move may serve several rows is the lead's to say.
   - UNKNOWN: which way the thing comes from. Every flinch is the same whichever side the player throws from; the side
     flinch goes one way only. UNKNOWN: which performance the game plays for an event, and whether an answer and its
     line's act are one animation or two (no code names `sal.answer` yet: MEASURED by a search of `src/` and `tests/`).
   - I did not read `kit/13-SHOP.md` sections 1 to 4, 7 and 9, nor `kit/11-TALK.md`, nor most of
     `kit/addenda/001-shop-lines.md`.
   - SEEN on action sheets 9 to 11 at sheet size, no judgement: `ans_flinch`, `ans_flinch_side` and `ans_duck` stand
     close to the home pose (his head a little higher or lower in the frame, the hands where they were); the larger
     flinch and `lean_back` show his head higher and smaller. In grab.glass his left hand stands at the glass's place
     on the felt, thumb up; there is no glass in this file to see it against.
   The table at the end of this file (section 8) sets each row beside its moment and its line.
2. THE UPPER SLEEVE IN THE TRUNK: not mended. The sleeve is set into the trunk by the build, so at rest its points lie
   up to 0.0666 m inside the trunk's solid. In the actions the deepest is 0.0752 m (sal.act.G5.04.1, step 4), 62 points deeper than at rest by more than 0.002 m. The still at that step from the
   player's eye: `job2/G5.04-step004-near.jpg` and `job2/G5.04-step004-v1.jpg`. Whether it reads as a fault is a
   reviewer's to say.
   The lead, B143 (9:24 AM MT): it "stays as it is".
3. SEEN on `job2/G5.04-step004-near.jpg`, not hunted (the lead, 9:01 AM MT), cause UNKNOWN, one line each:
   - a saw-toothed edge at his left shoulder;
   - a notch on the lapel over the pocket square;
   - a ragged edge at the left thumb.
4. HIS REACH (B108 and M43). Nothing on the table moves for his reach and nothing is built beyond it. What plays until
   Brandon's word: `sal.action.pull-in-the-pot` with his hands at the pile's NEAR edge when he wins; `sal.act.E5.04`,
   `H2.02` and `H2.03` are named stand-ins. The four roads and their numbers: `REACH-ROADS.md`; the first measure:
   `REACH.md`. From the manager (8:55 AM MT), by way of the lead (9:01 AM MT), for the record, nothing to build: Sal's
   reach is with Brandon as one question ("Keep Sal seated?") with reach-01, 04, 06, 08 and the table; until his word
   the stand-ins play and nothing is built for any road. "One thing meanwhile, when it costs nothing: once Vince's body
   exists, the yardstick made exact (his hand to the player's money and to Sal's side of the pile), so that the answer
   can be acted on the hour it comes. Vince's body and acts are not shaped for it before then." That yardstick is NOT
   MADE: Vince's body is not mine and I did not measure it.
5. THE HEAD AGAINST P1 (`shares.py`, `RESULTS.md` section 3b), on the head now on `main`. Like for like, P1's copy
   against the build: head height over standing height 0.1592 against 0.1591 (-0.0001); hand over head height 0.9749
   against 0.9454 (-0.0295); shoulder width over standing height 0.3837 against 0.4024 (+0.0187); hand over standing
   height 0.1552 against 0.1504 (-0.0048); the neck row and the row under the neck within 0.001. More than 0.05 off: head
   width over shoulder width 0.5122 against 0.3654 (-0.1468), and head width over head height 1.2343 against 0.9244
   (-0.3099). Both are set by the head's width, which is the head builder's (B104: the head stays built to F1): no part
   of `body.json` sets it and nothing was mended. The lead, B143: B104 stands, `body.json` is not touched, and the number
   goes to the head's builder as a measure to make on the head with hair and ears on: on the build the head's widest row
   is 110 px against shoulders 301 px; P1's share gives 154 px, 1.40 times; width over height 1.2343 on P1 against 0.9244.
   THE RULE, for the head's builder to run on F1 (`shares.py`, `measure()`; the same rule reads P1's copy and the build):
   - The figure is every pixel that differs from the plain ground. A row counts when more than 1 in 100 of its pixels are
     figure. The standing height is the top such row to the lowest. A row's width is its leftmost figure pixel to its
     rightmost (so the ears, the hair and the glasses' arms count, and so would a cigar that sticks out sideways).
   - The neck row is the narrowest row between 0.10 and 0.30 of the height. The head's height is the top row to the neck
     row. The head's width is the widest row from the top to the neck row.
   - The shoulder width is the figure's width at 0.24 of the standing height. On P1 no line is drawn between head and
     collar: the head's edge is the figure's own edge on the widest row over the neck row, nothing else.
6. THE STANDING OUTLINE (`outline.py`): the numbers of the last build are in `RESULTS.md` section 3. Not worked on by me.
7. A HAND AGAINST THE HEAD in depth: still no check. The new measure is on the picture's plane from the player's eye; it
   does not say whether a hand passes through the head. UNKNOWN for G5.04, G5.07, G5.13, H1.15, the sips and idle 2.
   Nor a finger against a finger, nor a hand through what it holds.
8. PUSH THE POT TO THE PLAYER has 0.0075 m of way (the second builder's number, not measured again by me: STATED).
9. THE DEALT CARD (B97): the record gives the step and the node (`cardLeaves`) and now the round; no code reads either
   yet (STATED by the engine's owner). A man who is out gets no card: the performance still plays his beat.
10. A MERGE WITHOUT THE TRAILER: e114c8f (the merge of `main` 3d90552 into this branch) was pushed with git's own
   message and no trailer line. The lead, 9:01 AM MT: it "stands as it is (nothing is rewritten)". Every merge after it
   carries both `-m` lines.
11. NOT READ by me: `kit/03-METHOD.md`, `kit/06`, `kit/07`, `kit/shared/quality-bar.md`, most of `kit/02-SUBJECT.md`
   (I read line 54) and of `kit/14-FACES.md` (I read lines 40 and 51), and the `sal.` rows of `parts/PARTS.json` other
   than through `results.py`. So "the kit's order" for the act rows is the order of `script/lines.json` (STATED), and
   the smallest body move for the twelve rows is my reading of each row's `detail` and `how`, not a kit rule.
12. THE NEW POSES were looked at by me only on the strips at sheet size; I do not judge them. The sheets go to the
    lead's reviewers.

## 3. Every command, with its minutes (MEASURED on this machine, Dec 2, 4 cores)

From the repo's root.

| Command | What | Time |
| --- | --- | --- |
| `bash pipeline/blender/install.sh` | Blender with no window, once | not timed by me (it was on the machine) |
| `bash pipeline/blender/look/fetch_templates.sh` | the head's starting file, once on a fresh clone; step 0 of `make_body.sh` runs it when it is missing | not timed by me |
| `rm -rf out/work/look/ict_facekit` | before the first build, and whenever the head's scripts change on `main` (`pipeline/blender/look/`): step 0 builds the head only when its file is missing | at once |
| `bash pipeline/blender/sal/make_body.sh` (or `npm run sal:body`) | everything from text: head if missing, copies of the pictures, standing and seated stills, both levels, the pose pictures, the other seat number's stills, outline, shares, V1 measures, sheets, the film file a second time for the sha256, `RESULTS.md` | 6 min 47 s with 79 performances (8:47 AM MT); 5 min 39 s with 93 (9:05 AM MT); 5 min 49 s with 126 (9:22 AM MT, the last build) |
| `bash pipeline/blender/sal/make_body.sh quick` | the two files and the checks, no pictures; then `python3 pipeline/blender/sal/results.py out/work/sal` for `RESULTS.md` | 1 min 18 s |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/sal/build_body.py -- config/showcase.json pipeline/blender/sal/body.json out/work/sal_dbg --pose=seated --level=film --actions=pipeline/blender/sal/actions.json` | a trial into a side folder: every performance measured, no file, no picture; read `out/work/sal_dbg/record.seated.film.json` | 31 to 36 s |
| the same with `--poses` | one line of checks for every pose (`grep "^POSE"`) | 10 to 36 s more |
| the same with `--only=<part of an id> --stills --strips --samples=12` | one row with its pose pictures | about 1 min 30 s |
| the same with `--stepStills=<performance>:<step, deep or moved>` | one step from the player's eye, room.v1's frame and a near one | inside the 1 min 30 s |
| `python3 pipeline/blender/sal/reach_roads.py` | the four roads of his reach: `REACH-ROADS.md` and the stills in `reach/` | about 4 min; with `nostills` 1 min 45 s |
| `python3 pipeline/blender/sal/reach_measure.py` | the first measure of his reach: `REACH.md` | not run by me (the second builder: under 50 s) |
| `python3 pipeline/blender/sal/make_sheets.py out/work/sal seat_p1` | Sal from the seat beside the copy of P1 (it also runs in `make_body.sh`) | not timed alone by me (the second builder: 2 s) |
| `npx tsc --noEmit` | printed nothing | about 2 s |
| `npx vitest run` | the whole suite, once, alone on the machine | run twice, each time the whole suite, alone (beside it only text edits and a few seconds of Python; no Blender). Last, on commit 750a09e5 (the 33 answers in): 126 files passed of 126; 1,402 tests passed, 2 skipped, of 1,404; 6 min 30 s (9:29:18 to 9:35:48 AM MT). Before, on 70d99c44: the same counts, 6 min 46 s (9:11:28 to 9:18:13 AM MT). After the last run only this file and `README.md` changed, which no test reads |

Run Blender in the foreground of the command. A job sent to the background and left is killed when the command ends.
Two Blender runs side by side (`&` and `wait`) are fine on 4 cores.

How a row is built and checked (what I did for each row I touched):

1. Write the poses and the beats into a copy of `actions.json` in `out/work/` (a beat is `[pose, steps of change, steps
   held]`; the length is 2 lead steps, plus for each beat the change, 1 more if the change is over 0, and the hold).
2. Run the trial command on the copy. Read the row in the record (`actions.performances[]`): `layerPointsThrough`,
   `throughPoints`, `tableWorstM` (under 0.002), `reachShortM`, `wristMovedByTrunkRuleM`, `inTrunkPoints` and
   `inThighPoints` (hand and lower sleeve), `handBeforeFaceSteps`.
3. Only when every one is 0 does the row go into `actions.json`. No row is half mended.
4. A hand that must go up beside or over his head goes by a pose that holds it outside the head's half width first
   (`act_hands_out`, `act_head_side_out`): one step of it on the way up and one on the way down.

## 4. Rulings that hold

- B72: `hipAboveSeatM` 0.023. The eye line is not chased. B79: nothing of Sal is scaled to V1; his proportions are held
  against P1. B104: the head stays built to F1.
- B108, M43: the ashtray stays where T puts it; nothing on the table moves for his reach; nothing is built into the game
  beyond his reach; the stand-ins play until Brandon's word; the roads are stills and numbers only. "The half rise stays
  a picture only" (the lead, 8:20 AM MT).
- B97, B100: the deal stands; the card leaves his hand over his own side of the felt and the game moves it; the table's
  folder is the engine's owner's. B112, B133: the round (section 1, point 5).
- B134 (the lead, 9:01 AM MT): a row whose own words ask a hand or a thing at his face keeps it; where they do not, the
  hand passes outside the head's half width or under the chin's line, same step count, every other check kept.
- B143 (the lead, 9:24 AM MT): the readings of B134 stand (G5.04 and idle 2 ask a hand at his face; the five mends
  stand); the measure keeps the line of the top of his head; a hold at home counts as built and is counted and named
  apart; B104 stands and the head's width goes to the head's builder as a measure; the 33 answers are the next owner's
  first job; the upper sleeve in the trunk stays as it is.
- B130: close only the browser you started, by its own handle or process id. I started no browser.
- B91: the body's files go to `public/assets/men/` at the Look lock and not before.
- `sal.json` and the head's file are read at build time; their numbers are never copied into `body.json`.
- `cardLeaves` and `handsMeetThePile` keep their shape; tell the lead before any change to it.

## 5. For the face player and the browser

Not changed by me; the second builder's notes hold (STATED, read back from the glb at every build, `RESULTS.md` section
5, the last table): `sal_head_mount` hangs under the bone `head` at the head file's own origin; `sal_hold_L` and
`sal_hold_R` hang under `hand_L` and `hand_R`, 0.07 m from the wrist along the fingers and 0.03 m off the palm; no
action carries a key on `neck` or `head`. New from me: in idle 1 and in E8.06 the cigar stays in his mouth for the whole
performance (no hand takes it), and in C6.20 the glass is in his LEFT hand (`sal_hold_L`). In H2.02 and H2.03 his right
hand is empty for the whole performance: the money's move is the game's and is not built.

WHAT A HOLD IS IN THE FILE (the lead, B143; for the scene's owner). The holds: `sal.act.G4.08.1`, `sal.act.G4.22.1`,
`sal.act.H1.10.1` and `sal.answer.hands.drink.sal.1`. MEASURED on the film file of the last build: each has 41 channels, all `rotation`, one for each bone the actions pose; every sampler is STEP and has two keys, at 0 s and on the last step (1.7333 s for G4.08 and G4.22, 2.1333 s for H1.10, 1.2 s for hands.drink); the two keys of every channel are the same numbers, and they are the home pose, the same numbers as the first key of a performance that starts at home (read against `sal.act.C11.01.1`). No translation, no scale, no key on `neck` or `head`.
Read in `actions.py`, `write_actions`: every animation has one rotation channel for each bone the actions pose, with a
key on step 0, a key on each step where the pose changes and a key on the last step, so that the animation has the
performance's length. In a hold no step changes, so each channel has two keys, both the home pose (forearms on the rail,
the cards up in his left hand). It is not empty and it carries no move.

DOES HIS BREATH GO ON UNDER AN ACT?
- In the built file: no animation carries a breath of its own, other than idle 1 and E8.06, where the chest's rise IS the
  act. No action keys `neck` or `head`. So if the game plays one animation of this file alone, his body does not breathe
  during it, and during a hold nothing of the body moves at all.
- The code that plays the built file: NOT THERE TO READ. No file under `src/` names `sal-body` or loads this glb
  (MEASURED by a search, 9:24 AM MT). So for the built body the answer is UNKNOWN.
- The puppet that plays him today (`src/scenes/sal/puppet/pose.ts`, `poseOf`, lines 420 to 446 at 346d8fb4; read, not
  run: STATED): the idle life is "laid on top" of what the action tells at every step. The breath is
  `idle.breathM` times a sine of the tick (0.007 m every 3.6 s in `src/scenes/sal/character.ts`) and goes into the trunk
  with no test of which action plays. So there the breath goes on under every act and under a hold.
- `src/faces/CONTRACT.md` says "the scene turns its shoulders by face.shoulders and its chest by face.breath": the faces'
  breath is for the scene to lay on the chest. Whether it will be laid on this file's bones: UNKNOWN, not built.

## 6. Exact next steps for a fresh owner, in order

0. `git fetch origin && git merge origin/main -m "Merge origin/main into agent/blender-sal" -m "Co-authored-by:
   Perplexity <noreply@perplexity.ai>"`. If `pipeline/blender/look/` changed: `rm -rf out/work/look/ict_facekit`. Then
   `bash pipeline/blender/sal/make_body.sh` and read the Counts line of `RESULTS.md` section 5: every count must be 0
   (the wrist count too, now).
1. The 33 answers (the lead, B143: the next owner's first job). They exist in one pass (section 2, point 1). Give their
   sheets (action sheets 9 to 11, and the last three rows of sheet 8) to a reviewer first, then make each row its own, in this order:
   a. The 7 rows with words of their own and one move each already: hands.grab.glass, hands.grab.cards, hands.grab.money,
      hands.cutter, hands.cash, hands.pat, temper.sal.2. Mend what the reviewer names.
   b. The 16 rows that share four moves, by the part of him and the side the thing comes from: the head (ball.head,
      hands.head, clippers.bald, clippers.newhair, tonic.nothing); a thrown thing from the front (ball.hit, quarters.hit,
      hands.peanut, hands.cards, hands.throw); the large ones (hairspray.fire, firecrackers.single, extinguisher.blast);
      the side (hairspray.spray, clippers.skin, hands.slap: the player sits in front of him, so say which side with the
      engine's owner).
   c. The 10 that take a line's act (lighter.flame, darts.hit, camera.shot, clippers.sides, tonic.grow, hands.fist,
      hands.drink, hands.hair, grab.cigar, temper.sal.3) last: they change only when the act of their line changes.
   HOW ONE ANSWER ROW IS MADE, start to finish, with its minutes:
   - Read its words: `when` in `script/shop_events.json`; its moment in `script/moments.json` and the line's `detail` in
     `script/lines.json`; what the man does in `kit/13-SHOP.md`, sections 5 and 6. About 2 minutes (STATED).
   - Copy `actions.json` to `out/work/<folder>/trial.json`. Write the pose (a `base`, then `lean`, `side`, `twist`,
     `shrug`, and for a hand `hold` or `at`, `dir`, `palm`, `elbow`, `grip`) and the performance (`id` the row's id in
     `parts/PARTS.json`, `what` in plain words with the kit's words it rests on, `beats`). About 2 minutes (STATED).
   - Run the trial command of section 3 on the copy with `--poses`: 39 s for all 126 performances (MEASURED, 9:21:27 to
     9:22:06 AM MT); read the POSE line and the row in the record. Every number must be 0, the face steps too unless the
     row's own words ask a hand at his face (B134). Each new try is another 39 s.
   - Draw the row: the trial command with `--only=<id> --stills --strips --samples=12`, about 1 min 30 s; look at the
     strip; send it, do not judge it.
   - Put the row into `actions.json`; `bash pipeline/blender/sal/make_body.sh` (5 min 49 s); the sheets and `RESULTS.md`
     to the lead. One row alone, with one try: about 12 minutes, 6 of them the full build (STATED: a sum of the
     numbers above). My 33 rows took one pass of writing and one trial, because 26 of them use poses that were already
     measured and the 4 new poses move no hand.
2. The reviewers' word on the sheets of this build (the lead has them): the five rows mended under B134, the 14 act rows,
   the 33 answers, G5.04's sleeve still. Mend what they name, one row at a time, whole.
3. His reach: wait for Brandon's word ("Keep Sal seated?"). Do not move a target and build no road before it. When
   Vince's body exists: the yardstick (section 2, point 4), with Vince's builder.
4. The three lines seen on G5.04's still (section 2, point 3) and the upper sleeve (point 2), if a reviewer names them.
   The smallest try for the sleeve: the elbow's swing weighing the upper rings as it does the lower (`solve()` in
   `actions.py`, where `sleeveOutOfTrunk` picks the swing).
5. A check of a hand against the head in depth (section 2, point 7): the head's meshes are loaded at build time
   (`HEAD_OBJS`); measure the hand's points against them as `_solid_depth` does against the trunk.
6. The game's side of the round and of `cardLeaves`: the engine's owner's, not this folder's.
7. After the Look lock: commit the built files to `public/assets/men/`, then ask the lead to change the states in
   `parts/PARTS.json`.

## 7. Rules I kept, and the one I broke

No paid service, no credential, nothing bought. No browser started. `references/approved/` was only read: copies are in
`out/work/sal/ref/`. `git status --short references/approved` printed nothing before every commit. Merge only, no
rebase, no force. No number of the kit or the config was relaxed and no test weakened. Only `pipeline/blender/sal/` was
written, never `sal.json`, never `package.json`. Disk free at the end: 14G. Broken once: the trailer on the merge
e114c8f (section 2, point 10).

## 8. The 33 answers beside their moments and lines (made before the answers were built; read from `script/shop_events.json`, `script/moments.json` and the record)

| Row | When (script/shop_events.json, word for word) | Moment | Sal's lines in that moment, each with its act in its own words | Performance of that line's act in the file |
| --- | --- | --- | --- | --- |
| `sal.answer.use.lighter.flame.sal` | The player holds the lighter's flame out to Sal's cigar | C9.m02 | C9.03 "he leans in" | `sal.act.C9.03` |
| `sal.answer.use.darts.hit.sal` | A dart the player threw reaches Sal | G3.m03 | G3.04 "he catches it" | `sal.act.G3.04` |
| `sal.answer.use.ball.head.sal` | The ball bounces off Sal's head | G3.m08 | G3.09 "" | G3.09: none |
| `sal.answer.use.ball.hit.sal` | The ball bounces off Sal and he does not catch it (off Sal's head it is use.ball.head.sal) | none: "no line answers, only what the man does" | | none |
| `sal.answer.use.quarters.hit.sal` | Quarters the player threw reach Sal | none: "no line answers, only what the man does" | | none |
| `sal.answer.use.camera.shot.sal` | The camera flashes with Sal nearest the middle of the picture | G3.m13 | G3.14 "he turns his head the other way" | `sal.act.G3.14` |
| `sal.answer.use.hairspray.spray.sal` | Hairspray lands on Sal | G4.m03 | G4.04 "" | G4.04: none |
| `sal.answer.use.hairspray.fire.sal` | The ball of fire reaches Sal. Raised after use.hairspray.fire | G4.m05 | G4.08 "sooty, his cigar burning brighter" | `sal.act.G4.08` |
| `sal.answer.use.firecrackers.single.sal` | A single firecracker the player threw goes off at Sal | none: "no line answers, only what the man does" | | none |
| `sal.answer.use.extinguisher.blast.sal` | The extinguisher's blast reaches Sal | G4.m14 | G4.22 "frosted white, his cigar is out" | `sal.act.G4.22` |
| `sal.answer.use.clippers.sides.sal` | The clippers cut the grey at the sides of Sal's head, before the tonic has grown his new hair | G5.m05 | G5.07 "a hand goes to the side of his head" | `sal.act.G5.07` |
| `sal.answer.use.clippers.bald.sal` | The running clippers pass over the bald top of Sal's head, before the tonic has grown his new hair | G5.m06 | G5.08 "" | G5.08: none |
| `sal.answer.use.clippers.newhair.sal` | The clippers cut a strip of the hair the tonic grew on Sal | G5.m07 | G5.09 "" | G5.09: none |
| `sal.answer.use.clippers.skin.sal` | The running clippers touch Sal where he has no hair to cut, and slide off (the bald top of Sal's head is use.clippers.bald.sal) | none: "no line answers, only what the man does" | | none |
| `sal.answer.use.tonic.grow.sal` | The tonic lands on Sal's head and hair grows: his full head of hair the first time tonight, and after that whatever the clippers have cut from it | G5.m11 | G5.13 "both hands go up to it" | `sal.act.G5.13` |
| `sal.answer.use.tonic.nothing.sal` | The tonic lands on Sal's head while his new hair is whole | none: "no line answers, only what the man does" | | none |
| `sal.answer.hands.slap.sal` | The player's open hand slaps Sal's cheek | H1.m01 | H1.01 "" | H1.01: none |
| `sal.answer.hands.fist.sal` | The player swings a fast closed fist at Sal. It does not land | H1.m04 | H1.04 "he leans back out of reach" | `sal.act.H1.04` |
| `sal.answer.hands.pat.sal` | The player pokes or pats Sal's shoulder, chest or arm | H1.m07 | H1.07 "" | H1.07: none |
| `sal.answer.hands.drink.sal` | A drink the player poured or threw lands in Sal's face | H1.m10 | H1.10 "dripping, he has not moved" | `sal.act.H1.10` |
| `sal.answer.hands.hair.sal` | The player's hand touches the hair the tonic grew on Sal | H1.m15 | H1.15 "both hands shielding it" | `sal.act.H1.15` |
| `sal.answer.hands.head.sal` | The player's hand pats or rubs Sal's bald head, before the tonic has grown his new hair | C14.m01 | C14.01 ""; C14.04 "" | C14.01: none, C14.04: none |
| `sal.answer.hands.peanut.sal` | A peanut the player threw hits Sal | C6.m02 | C6.03 "1st time" | C6.03: none |
| `sal.answer.hands.cards.sal` | Cards the player threw hit Sal, and the throw is not a fold | C10.m03 | C10.07 "" | C10.07: none |
| `sal.answer.hands.cash.sal` | Money the player threw reaches Sal | C10.m01 | C10.01 "" | C10.01: none |
| `sal.answer.hands.throw.sal` | Any other thing the player threw reaches Sal | none: "no line answers, only what the man does" | | none |
| `sal.answer.hands.cutter.sal` | The player holds the cigar cutter to Sal's finger, cigar or toothpick | none: "no line answers, only what the man does" | | none |
| `sal.answer.hands.grab.cigar.sal` | The player takes hold of Sal's cigar | H1.m16 | H1.16 "he pulls his head back, the cigar in his teeth" | `sal.act.H1.16` |
| `sal.answer.hands.grab.glass.sal` | The player takes hold of Sal's glass | none: "no line answers, only what the man does" | | none |
| `sal.answer.hands.grab.cards.sal` | The player takes hold of Sal's cards | none: "no line answers, only what the man does" | | none |
| `sal.answer.hands.grab.money.sal` | The player takes hold of money in Sal's pile | B9.m03 | B9.09 "" | B9.09: none |
| `sal.answer.temper.sal.2` | Sal ends on step 2 of his temper, and the act that took him there got no line of its own | H2.m01 | H2.01 "" | H2.01: none |
| `sal.answer.temper.sal.3` | Sal, at the last step, has taken his fine from the money in front of the player | H2.m02 | H2.02 "1st time; he takes the money himself"; H2.03 "2nd time; he takes the money himself" | `sal.act.H2.02`, `sal.act.H2.03` |

Counts, MEASURED on the files: 33 rows; 9 with no moment; 24 with a moment, of which 12 have a performance in the file for every line of Sal's in that moment.
