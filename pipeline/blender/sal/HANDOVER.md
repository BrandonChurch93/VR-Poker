# Sal's body: hand-over

Brought up to date by sal_body_four (the fourth builder of Sal's body), Dec 2, 2026, 12:07 PM MT, on the file
sal_body_three wrote at 9:37 AM MT. Branch `agent/blender-sal`, pushed at the commit that holds this file (the one
before it: ed027e27; the third builder's last: 750a09e5). Labels: MEASURED (I ran it and read the number), STATED (a file or a person says so), UNKNOWN,
SEEN (on a picture, with no judgement). Nothing here says a body or a pose is good or finished. The numbers are in
`RESULTS.md` (written by `results.py` from the records of the last build); this file says what is next. Section 0 is
today's. Sections 1 to 8 are the third builder's, kept where they still hold; where today changed a thing, the line
says so in capitals (TODAY).

## 0. Today, by sal_body_four (10:37 AM MT on). Read this before the older sections

Commits of mine on this branch: 69725caa (the draw tools and the first strips), 91fb20ae (16 answers with a move of
their own; a hand against the head in depth), d7c51154 (today's mends; pushed with the merge ed027e27), and the
commit that holds this file (this file only; no built thing changed after ed027e27). Where a line of sections 1 to 8
gives a number of the 9:22 AM build, the number of today is here and in `RESULTS.md`.

### 0.0 The open table, first (the lead, B209, 11:56 AM MT). All MEASURED on the last build unless marked

| Open | Number | Where |
| --- | --- | --- |
| The upper sleeve in the trunk at the six deal rows, deeper than at rest | 0.0723 to 0.0740 m; it was 0.0655 to 0.0723 m at 91fb20ae. It went UP when the hands were moved apart | deal 1 to 3, deal-the-draw 1 to 3. B143: the upper sleeve stays; not a count of the Counts line |
| The forearm's turn | 172.0 degrees (use.ball.head, right); 170.3 (use.clippers.newhair, right and left); 168.3 (use.tonic.grow and G5.13, right and left) | the rows with the hands over his head. No number is ruled |
| The wrist's bend | 81.8 degrees (deal.1, right); 81.4 (use.hairspray.spray, right); 79.5 (deal.3 and deal-the-draw.3, right); 74.5 (call-the-ante.3, right); 71.4 (lean-back.3, right) | no number is ruled |
| The close wrist pictures (five largest turns, five largest bends) | NOT MADE | |
| Collar band against the head's neck | 93 pairs of faces cross, with no point of either inside the other | the back and sides of the neck, 0.12 to 0.167 m behind the chin's lowest point, 0.021 to 0.026 m under it |
| Rows with a step where a hand is before his face | 11 of 126, all kept by B134: idle 2, look-at-his-cards 1 and 3, ask-for-cards 1, sips 1 to 3, show-his-cards 1, swap-cards 1, A9.13, G5.04 | `handBeforeFaceSteps` |
| The colours of the 8 materials | screen values written into the linear field: a FAULT of the file (the lead, B209). Not mended: section 6, step 1 | `build_body.py`, line 878 |
| The collar with `jawOpen` at 1 | NOT MEASURED | |
| Idle 2, the take of the cigar | `sal_hold_R` moves 31.68 mm from step 4 to step 5 (the step past the pose, then the pose). The return was mended (0.00 mm from step 48 to 49); the take was not | read on the built glb |

### 0.1 The last full build

MEASURED on the full build of 11:40 to 11:54 AM MT (film level, every step of 1/15 s of every performance):

| What | Number |
| --- | --- |
| Performances in the file | 126; longest 4.867 s |
| The Counts line of `RESULTS.md`, section 5, word for word | Counts, MEASURED, of 126 performances: 0 with a layer fault; 0 with a point 0.002 m or deeper in the table stand-in; 0 with a reach that stops short; 0 where the rule that keeps the sleeves out of the trunk moved a wrist off the place the pose asks (most 0.0000 m); 0 with a hand point deeper than 0.002 m in the trunk; 0 with a lower-sleeve point deeper than 0.002 m in the trunk; 0 with a hand or sleeve point in a thigh. |
| A hand before his face from the player's eye | 11 of 126 performances have such a step, all kept by B134: idle-at-the-table.2, look-at-his-cards.1, look-at-his-cards.3, ask-for-cards.1, sip.1, sip.2, sip.3, show-his-cards.1, swap-cards.1, A9.13.1, G5.04.1 |
| A hand inside his head, in depth | 0 performances over 0.002 m; deepest 0.0000 m |
| A hand inside the other hand, in depth | 0 performances over 0.002 m; deepest 0.0008 m (sal.action.shuffle.1) |
| The shirt inside the head, in depth | 0 performances with a point over 0.002 m; deepest 0.0000 m; most crossing face pairs at one step 93 |
| The measures' own trials | `touchTried` 6 of 6 true; `handInHeadTried` 2 of 2 true |
| Upper sleeve in the trunk (B143: stays) | deepest 0.0752 m (sal.act.G5.04.1, step 4) |
| Different moves by `moveSha` | 116 among the 126; 33 among the 33 answers |
| Triangles, points, meshes, materials | film 29700, 15280, 10, 8 |
| Seated eyes, head top | 1.302 m, 1.407 m |
| Same input, same file | {"first": "36ddc6814cc4cd3ca0613f43ab53b3a0693ce77eb3ca3eef8de46957dc159c81", "second": "36ddc6814cc4cd3ca0613f43ab53b3a0693ce77eb3ca3eef8de46957dc159c81"} |


### 0.2 What was mended today, in the lead's order (each MEASURED before and after on a trial of all 126)

1. THE THUMB (`body.json`, `hand`): its three bones were 0.1155 m long together, longer than the forefinger
   (0.0979 m). Now 0.0393, 0.0318, 0.0271 m: 0.0982 m. Its root and its direction are as before (a try that moved
   the root put 2 hand points under the shirt cuff, so it was taken back). Every hand in every performance is drawn
   with this thumb.
2. THE OPEN HAND (`actions.json`, `grips`): `open` now bends the thumb [6, 8, 6] degrees. A new grip `open_wide`
   is used by `act_hands_out` and `act_hands_to_head`. Counts: `open` in 28 poses, 32 performances; `open_wide` in
   4 poses, 5 performances; one or the other in 37 of the 126 performances.
3. THE DART CATCH (`act_catch_hold`, used by G3.04 and `sal.answer.use.darts.hit.sal`): a new grip `dart`, the palm
   turned. The forearm's turn at the catch was 105.3 degrees and is 3 degrees.
4. ONE PART IN ANOTHER, IN DEPTH (new, `actions.py`, `_measure_touch`; `README.md`, "One part in another"). At every
   step of every performance: points of one hand inside the other hand, and points of the shirt inside the head.
   The build first tries the measure on 6 cases with a known answer (`touchTried` in the record) and stops if one
   fails. Before: 34 performances had a hand in a hand over 0.002 m; the shirt had 22 points in the head, deepest
   0.0083 m. Now: 0 and 0. How: the keys `apart` (each wrist outward, metres) and `lift` (the right wrist up) on a
   pose. 29 poses carry one. They are not passed on through `base`.
5. THE COLLAR (`body.json`, `shirt.collarBelowEyesM` 0.146 to 0.158): 0 shirt points in the head in every step.
   93 pairs of faces of the shirt and the head still cross with no point of either inside the other: at the back
   and sides of the neck, 0.12 to 0.167 m behind the chin's lowest point and 0.021 to 0.026 m under it. The head
   measured is the mesh `head` of `out/work/look/ict_facekit/sal-head.film.glb`, looking straight ahead, mouth
   shut; the cigar and the eyeballs are not in it. With `jawOpen` at 1: NOT MEASURED (UNKNOWN).
6. THE HANDS AT HIS MOUTH (idle 2 and the three sips): a hand was 0.0148, 0.0152 and 0.0192 m inside the head. Now
   0 in all 126. `puff_reach`, `glass_grab`, `glass_up` and `glass_tilt` hold the hand further from the face.
7. ANSWERS WITH A MOVE OF THEIR OWN: hands.pat (he looks, then waves it off with his right hand), temper.sal.2,
   hands.cutter, hands.grab.cards. Their step counts changed: pat 22 to 32, cutter 23 to 27, grab.cards 25 to 27,
   temper.sal.2 28 to 40. No other performance changed its length.
8. THE DEAL AND THE SHUFFLE (the lead, 11:12 AM MT): the hands stand apart in the poses below. Every `cardLeaves`,
   `handsMeetThePile` and `round` row is the same as before, step and seconds (36 rows compared: 0 differ). The
   rows carry no place (card, step, seconds, node, to, pose), so the table is of the poses:

   | Pose | Before | After |
   | --- | --- | --- |
   | `deck_pick` (deal 1 to 3, shuffle 1 and 3, deal-the-draw) | right hand on the deck in the left | right hand 0.052 m higher, over the deck, its own hold [-0.19, -0.36, 0.93] |
   | `deck_pick_low` (shuffle 2 only) | (was `deck_pick`) | wrists 0.044 m apart each |
   | `deck_hold` | as `deck_pick` | right wrist 0.052 m higher |
   | `deal_to_left`, `deal_to_self` | | lift 0.016; apart 0.032 |
   | `deal_lay_left`, `deal_lay_self` | | apart 0.088; apart 0.03 |
   | `deal_spin_left`, `deal_spin_player`, `deal_spin_self` | | lift 0.04; lift 0.04; apart 0.04 |
   | `deck_square` | | lift 0.072 |
   | `shuf_hold`, `shuf_lift`, `shuf_drop` | | lift 0.048, 0.02, 0.052 |
   | `riffle_set`, `riffle_up`, `riffle_push` | in the push the hands came together | apart 0.044, 0.04, 0.044: in the push the hands do NOT come closer than in the set |
   | `cut_lift`, `swap_pick` | | apart 0.016, 0.072 |

   The deck stays in the left hand (`sal_hold_L`) in all of them. Three beats carry a fourth number 0 (no step
   past the pose): `deck_square` in deal.2, `deal_spin_player` in deal.3 and deal-the-draw.3. The step counts are
   the same. Other older poses with a hand in a hand, moved the same way: `fold_lay` 0.014, `pot_pat` 0.036,
   `lean_back_belly` 0.06, `potpush_you_over`, `_set`, `_go` 0.052, `act_shield` 0.068, `peek_flat` and
   `peek_flat_lift` 0.088, and `table` (left hand at x 0.158).
9. THE CIGAR'S RETURN IN IDLE 2 (from the scene's owner, 11:39 AM MT): the beat that brings the hand back to the
   mouth carries a fourth number 0. MEASURED on the built glb (the node `sal_hold_R`, by the file's own numbers):
   the hand is on the pose at step 48 and moves 0.00 mm from step 48 to 49 (before: 21.33 mm, the scene owner's
   number). The record still names step 49 (`held`).
10. THE FOURTH NUMBER OF A BEAT (0: no step past the pose). The rows that use it: idle 2 (`puff_reach`, the return);
   deal.2 (`deck_square`); deal.3 and deal-the-draw.3 (`deal_spin_player`); G5.13, H1.15, use.clippers.newhair,
   use.tonic.grow and hands.hair (`table`, after `act_hands_out`). deal.2's `round` (steps 12 to 53, 41 steps,
   2.7333 s) and its length (73 steps) are as at 91fb20ae: MEASURED, compared row by row.

### 0.3 Read from the code, for the scene's owner (STATED unless marked)

- A BEAT is `[pose, steps of change, steps held]` or with a fourth number. `timeline()` in `actions.py` adds one
  step after the change that stands past the pose by `rules.overshootShare` of the way; the fourth number sets that
  share for the beat (0: the step stands on the pose).
- THE HELD THING. This file carries no card, no glass, no cigar and no money. The record says when the left hand
  has laid its cards down and taken them up: `cardsDown` and `cardsUp`, each row `{step, seconds, node
  'sal_hold_L', pose}`; 17 performances have a `cardsDown` (MEASURED on the record).
- THE CIGAR. It is the head file's mesh. This file holds no cigar; my stills draw the head file as it is, so in my
  pictures the cigar stays at his mouth and the pose `cigar_out` shows an empty hand. No code of mine moves it. The
  scene hangs the head's cigar on `sal_hold_R` between the take and the return (the lead, B209).
  THE RECORD HAS NO KEY that names the step the cigar leaves the mouth or the step it is back. What it has is `held`
  and `heldNames` (the first step of each held pose). Read from them, for the four performances that take it out:

  | Performance | His right hand is at the cigar (the fingers close) | The hand is away with it from | The hand is back at the mouth | The hand leaves again |
  | --- | --- | --- | --- | --- |
  | `sal.action.idle-at-the-table.2` | step 5 (`puff_reach`) | step 12 (`cigar_out`) | step 49 in the record (`puff_reach`); on the pose from step 48 | step 58 is `home` |
  | `sal.action.sip.1` | step 9 (`glass_grab`) | step 16 (`glass_up`) | step 37 (`glass_grab`) | step 44 is `table` |
  | `sal.action.sip.2` | step 9 (`glass_grab`) | step 14 (`glass_swirl_a`) | step 54 (`glass_grab`) | step 61 is `table` |
  | `sal.action.sip.3` | step 9 (`glass_grab`) | step 14 (`glass_up`) | step 24 (`glass_grab`) | step 30 is `table` |

  In every other performance no hand takes the cigar (STATED: no other row's beats name `puff_reach`, `cigar_out` or
  `glass_grab`). `cigarAtTheHoldNode` in the record moved today with `puff_reach`.
- NEW KEYS in each row of the record: `touch`, `wristBendDeg`, `forearmTurnDeg`, `handInHeadM`, `handInHeadPoints`,
  `handInHeadSteps`, `cardsDown`, `cardsUp`; at the top: `touchTried`, `handInHeadTried`.
- THE MATERIAL NAMES (the lead, B202, 11:43 AM MT: kept stable from now; a rename is named to the lead first). From
  `body.json`, `names`; `build_body.py`, `make_material`, line 878, writes the three numbers as they stand into the
  Principled `Base Color` with no change from screen values to linear light. So: yes, they are screen fractions in
  the linear field. The look's own materials are put on by these names in the browser.

  | Material | Meshes | The plain colour in the file |
  | --- | --- | --- |
  | `sal_clay_skin` | `sal_body` | 0.80, 0.52, 0.42 |
  | `sal_cloth_shirt` | `sal_shirt` | 0.86, 0.80, 0.64 |
  | `sal_cloth_tie` | `sal_tie` | 0.42, 0.14, 0.20 |
  | `sal_cloth_pinstripe` | `sal_waistcoat`, `sal_jacket`, `sal_trousers` | 0.34, 0.27, 0.33 |
  | `sal_button` | `sal_buttons` | 0.16, 0.12, 0.14 |
  | `sal_cloth_square` | `sal_pocket_square` | 0.90, 0.88, 0.84 |
  | `sal_leather_shoe` | `sal_shoes` | 0.03, 0.03, 0.035 |
  | `sal_metal_ring` | `sal_ring` | 0.83, 0.62, 0.22 |

  8 materials, 10 meshes, 0 textures.
- `src/scenes/sal/built/PLAYED.md`, section C, on `origin/agent/scene-sal`: 14 rows whose performance says
  something else. THE LIST TO BUILD (the lead, B209): none of the 14 has a performance of its own in this file.

  | Row of the game | Plays today | The nearest this file has |
  | --- | --- | --- |
  | ante #0, #1, #2 | `push-a-bet` 1, 2, 3 | `sal.action.call-the-ante` 1 to 3, but in them he calls FOR the ante (points at the felt; raps and opens a palm; his finger goes round the table). He pays nothing in them |
  | match the keys #0 | `push-a-bet.1` | none |
  | puff his cigar #2 | `idle-at-the-table.3` | the puff is `idle-at-the-table.1` (one performance); `sal.action.his-tell.1` is the faster puff. A second and a third puff: none |
  | square the deck #0 | `idle-at-the-table.1` | the pose `deck_square` inside deal.2 and shuffle.1 |
  | shoot his cuffs #0 | `idle-at-the-table.1` | none |
  | smooth his jacket #0 | `idle-at-the-table.1` | `sal.action.lean-back.3` (his right hand at his lapel) |
  | fix his hair #0, #1, #2 | `idle-at-the-table` 1, 2, 3 | none |
  | play with his chain #0 | `idle-at-the-table.1` | none. This file has no chain |
  | drum the rail #0 | `idle-at-the-table.1` | `idle-at-the-table.3` shifts his weight and drums his fingers |
  | eat a peanut #0 | `idle-at-the-table.1` | none |

- B148 (fresh reviewers see each different move at least once). On the files of this commit the 33 answers are 33
  different moves by `moveSha` (they were 21 at the third builder's hand-over). Strips 38 to 70 cover all 33, one
  move each, in the file's order (strip 38 is use.lighter.flame, strip 70 is temper.sal.3; `KEY.md` beside them
  names each). Strips 77 to 82 are the deal 1 to 3 and deal-the-draw 1 to 3; strips 83 to 101 are call 1 to 3, raise 1 to 3, fold 1 to 3, sip 1 to 3, look-at-the-player 1 to 3, C2.09, D1.58, G3.04, H1.15; strips 102 to 119 are push-a-bet 1 to 3, ask-for-cards 1 to 3, laugh 1 to 3, shuffle 1 to 3, call-the-ante 1 to 3, C6.02, D2.10, G5.13; strips 120 to 122 are idle 1 to 3. All of these are on the files of this commit. Made by:
  the trial command of section 3 with `--only=sal.answer --stills --strips --side --stripSize=448 --samples=12`
  into `out/work/d1`, then `python3 pipeline/blender/sal/answer_strips.py out/work/d1 out/work/d1/strips
  --first=38`. Strips 1 to 37 and 71 to 76 were drawn on older files (69725caa, 91fb20ae).

### 0.4 Open, with its measure

1. THE WRIST, THE SLEEVE AT THE DEAL, THE COLLAR BAND, THE COLOURS: the table of section 0.0.
2. THE REVIEWERS' POINTS 5 AND 8 (11:00 AM MT), none measured: the stepped corner at the sleeve's outer elbow; the
   black patches beside the neck; the ragged front edge of the jacket. All three are the body's. The upper sleeve
   in the trunk is B143's and stays. The dark patch round the ear is on the head file, which is not this folder's.
3. THE COLLAR WITH THE MOUTH OPEN (`jawOpen` at 1): not measured.
4. THE 93 CROSSING FACE PAIRS of the collar band and the neck of the head (0.2, point 5): no point is inside; not
   mended.
5. THE ROWS THE REVIEWER FOUND "IN PART": ball.head, quarters.hit, hairspray.spray, hands.head. The kit asks no
   more than the flinch (`kit/13-SHOP.md`, section 6: "The man flinches at once."), so the moves were left. The
   `what` of hands.slap now names the cheek the move is built for: his own LEFT.
6. THE HAND THAT CLOSES ON NOTHING (reviewers' point 10): the money, the glass and the cigar are the scene's.
7. WHICH ROWS SHARE A MOVE. The 33 answers have 33 different `moveSha` (two rows are one move when every step of
   the one is every step of the other); the 126 performances have 116. That is a count of step lists, not of
   pictures: two rows with different lists can still show much the same picture. 10 answers take the act of their
   line by the kit's words ("An act that both name is done once", `kit/13-SHOP.md`, section 6): lighter.flame
   (C9.03), darts.hit (G3.04), camera.shot (G3.14), clippers.sides (G5.07), tonic.grow (G5.13), hands.fist (H1.04),
   hands.drink (H1.10), hands.hair (H1.15), grab.cigar (H1.16), temper.sal.3 (H2.02).
8. FROM THE SCENE'S OWNER, still to come: a table of the seconds the game gives each paced action against the
   performance's seconds. No seconds were changed for it.
9. STRIPS NOT DRAWN AGAIN today after the thumb's mend: 47 of the 126 (79 were drawn again: strips 38 to 70 and 77 to 122). Not drawn: look-at-his-cards 1, 2, 3; pull-in-the-pot 1, 2, 3; lean-back 1, 2, 3; look-at-another-man 1, 2, 3; top-up-his-money 1; show-his-cards 1; swap-cards 1; check 1; his-tell 1; push-the-pot 1, 2, 3; A9.13; A11.07; B5.01; C6.20; C8.02; C8.04; C9.03; C11.01; C11.04; C11.05; D1.20; D2.34; D2.38; E2.01; E5.04; E8.06; G3.14; G4.08; G4.22; G5.04; G5.07; G5.15; H1.04; H1.10; H1.16; H2.02; H2.03. Their numbers are in `RESULTS.md`; their pictures on the action sheets of the full build (`out/work/sal/sheets/`) are of today's files, at sheet size.

## 1. What the third builder pushed (9:37 AM MT). TODAY: the numbers of the last build are in section 0.1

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

1. TODAY: the 33 answers were drawn move by move and sent to the lead's reviewers three times; 20 rows got a move of
   their own (16 in 91fb20ae, 4 today); the 33 rows now have 33 different `moveSha`; "THE SAME MOVE UNDER SEVERAL
   NAMES" below no longer holds (section 0.4, point 7). The rest of this point is the third builder's, as written.
   THE 33 `sal.answer.*` ROWS WERE MADE IN ONE PASS, AND NO REVIEWER HAS SEEN THEM. Built 9:21 AM MT, 36 minutes before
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
7. TODAY: there is a check of a hand against the head in depth (91fb20ae) and of a hand against the other hand and
   the shirt against the head (today): section 0.2, points 4 to 6. All 0. Still no check of a finger against a finger
   of the same hand, nor of a hand through what it holds (this file holds no thing). The third builder wrote:
   A HAND AGAINST THE HEAD in depth: still no check. The new measure is on the picture's plane from the player's eye; it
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
| TODAY: `bash pipeline/blender/sal/make_body.sh` | the full build | 6 min 59 s alone (the build of 91fb20ae); 14 min 13 s beside two to three other Blender runs (11:40 to 11:54 AM MT) |
| TODAY: the trial command (above) on all 126 with the new measures | the record and the POSE lines | 1 min 15 s alone; about 2 min 20 s beside another Blender |
| TODAY: the same with `--poses --spread` | for each pose with a hand in a hand, the smallest `apart` and `lift` that clear it (`grep "^SPREAD"`) | inside the trial's time |
| TODAY: the same with `--only=<part of an id> --stills --strips --side --stripSize=448 --samples=12` | the rows drawn from the player's eye and from his right side | 6 performances about 2 min; 33 about 8 min beside other work |
| TODAY: `python3 pipeline/blender/sal/answer_strips.py <out> <out>/strips [part of an id] --first=<number>` | one strip for each different move, with `KEY.md` and `CHECKS.md` | a few seconds |
| TODAY: the hand alone, before and after, in each grip (a work script in `out/work/hs/`, not committed) | one sheet | about 4 min |
| `npx tsc --noEmit` | printed nothing | about 2 s |
| `npx vitest run` | the whole suite, once, alone on the machine (TODAY, 11:57 AM to 12:04 PM MT, on ed027e27, nothing beside it but text edits) | 6 min 56 s. 128 files passed of 129, 1 FAILED; 1,434 tests passed, 3 skipped (1,437). The failed file: `tests/engine.headset.test.ts` (the engine's, not this folder's): `TimeoutError: page.waitForFunction: Timeout 120000ms exceeded` at line 181, so its 5 tests were not counted. Run alone right after (12:04 to 12:06 PM MT, 1 min 39 s): 1 file passed, 5 tests passed. Cause of the timeout in the whole run: UNKNOWN. The third builder's last whole run (750a09e5): 126 files passed of 126 |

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
- TODAY (the lead, 11:00 to 11:43 AM MT). Hand in hand, shirt in head, hand over the pocket square: measure at every
  step of all 126 and mend what is over 0.002 m. The hands may move apart in the deal's and the shuffle's poses if
  every `cardLeaves` and `handsMeetThePile` row keeps its step and its seconds and the deck stays in the hand that
  holds it. The thumb is mended once where the shape is made. The collar's front is lowered until no shirt point is in
  the head. The wrist: no number is ruled; the bend and the turn stay in the record. `cardsDown` and `cardsUp` as
  built. One flinch as the first beat of an answer: taken. A new measure is first tried on a case with a known answer.
  Where the kit asks no more than the flinch, the move is left. "Your own count over the 126 performances is the one
  that stands."
- B202 (the lead, 11:43 AM MT): the scene puts the look's materials on by this file's material names; the stripe is
  the world's; no material is changed for it; the names are kept stable and a rename is named to the lead first.
- From the engine's owner (10:44 AM MT): which side of Sal a thing comes from is not set: UNKNOWN, not built.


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

TODAY'S LIST, first:

0. Step 0 of the third builder's list below (merge, the head if `pipeline/blender/look/` changed, the full build),
   then read the Counts line and section 5's "One part in another, in depth" of `RESULTS.md`: every count 0,
   `touchTried` 6 of 6.
1. THE COLOURS (the lead, B209: step 1 of this hand-over). The fault: `build_body.py`, `make_material`, line 878,
   `bsdf.inputs['Base Color'].default_value = (*colour, 1)` writes `body.json`'s `names` colours, which are screen
   values, into a field that is read as linear light. So the file's colours draw lighter than `body.json` says.
   The change: turn each of the three numbers from a screen value to linear light before it is written
   (c <= 0.04045: c / 12.92; else ((c + 0.055) / 1.055) to the power 2.4), for all 8 materials. `body.json` keeps
   its screen values. Line 1063 (`standin_card`) uses the same function: check whether that card is in the built
   file before changing its colour.
   The test: read the built `sal-body.film.glb`, each material's `pbrMetallicRoughness.baseColorFactor`, and hold it
   against `body.json`'s colour turned to linear light, to 0.002, for all 8 names of section 0.3. `tests/` is not
   this folder: ask the lead where the test lives, and it needs the built file (`out/work/sal/` is git-ignored).
   Then one full build; the file's sha changes, no `moveSha` does. Tell the scene's owner: it still draws six of
   the eight from this file (shirt, tie, square, buttons, ring, shoes).
2. The reviewers' word on today's strips (38 to 82 and the ones after) and on the hand sheet. Mend what they name, one
   row at a time, whole.
3. The open list of section 0.4, in its order: the wrist's close pictures (five largest turns, five largest bends);
   the sleeve's elbow, the patches beside the neck and the jacket's front edge, each with a measure first; the collar
   with `jawOpen` at 1; the 93 crossing face pairs.
4. Draw again the performances not drawn after the thumb's mend (section 0.4, point 9).
5. When the scene's owner sends the table of seconds (section 0.4, point 8): answer it; change no seconds without the
   lead's word.
6. How a pose with a hand in a hand is cleared: run the trial with `--poses --spread`, read the `SPREAD` line, write
   `apart` or `lift` on the pose, run the trial again, read `touch` in the record. If the fault is on the way between
   two poses and not in a pose, give the beat a fourth number 0. Never add a beat to a deal performance: it moves
   `round` and the `cardLeaves` steps.
7. Idle 2, the take of the cigar: give the first `puff_reach` beat a fourth number 0 if the scene's owner asks the
   hand still at step 4 (section 0.0, last row); it needs a full build and a word to the scene's owner.
8. The 14 rows of the game with no performance of their own (section 0.3, the list to build): on the lead's word
   only, one row at a time, each through every check.

THE THIRD BUILDER'S LIST (its steps 1 and 5 are done; the others stand):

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

TODAY (sal_body_four). No paid service, no credential, nothing bought. No browser started. `references/approved/` was
not opened for writing; `git status --short references/approved` printed nothing before every commit. Merge only, no
rebase, no force; every merge with both `-m` lines. No number of the kit or the config was relaxed and no test
weakened. Only `pipeline/blender/sal/` was written, never `sal.json`. Processes closed: only my own, by their process
numbers (one full build of mine that held a wrong `actions.json`, and one draw). Broken: heartbeat 3 carried a time
(11:31) that I wrote without reading the clock; it went out at about 11:28. And for about two minutes `actions.json`
on disk (never committed) held a beat that changed deal.2's `round`; it was taken out before any commit.

The third builder wrote:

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
