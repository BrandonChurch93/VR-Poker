# Sal's body: hand-over

Written by SAL'S BODY BUILDER, Dec 2, 2026, 6:22 AM MT. Branch `agent/blender-sal`. Labels: MEASURED (I ran it and
read the number), STATED (a file or a person says so), UNKNOWN. Nothing here says a body or a pose is good or finished.
The numbers are in `RESULTS.md` (written by `results.py` from the records of the last build); this file says what is
next.

## 1. What is pushed

All in `pipeline/blender/sal/`, plus one line in `package.json` (`"sal:body"`). `sal.json` is the head builder's and
was never written.

| File | What |
| --- | --- |
| `body.json` | every number of the body and the clothes, with where each was read |
| `build_body.py` | meshes, skeleton, skin weights, stills, the glTF export |
| `actions.json` | every pose, grip and performance as text; the list of what is not built |
| `actions.py` | poses the puppet, runs the checks, writes the actions into the glb as step keys |
| `outline.py` | the build's silhouette against a copy of P1 |
| `eyes_v1.py` | his head's top, eye line and chin in the view room.v1, for the two seat numbers, beside V1 |
| `frame_v1.py` | how big he and the table stand in V1 and in the build from V1's camera |
| `make_sheets.py` | the sheets for the reviewers |
| `results.py` | writes `RESULTS.md` |
| `make_body.sh` | the one command |
| `README.md` | the names of every mesh, slot, bone and node, and which cloth each is |
| `RESULTS.md` | every measure of the last build |

Built (MEASURED): the body and nine pieces of clothing as ten meshes with eight slots; 51 bones; 40 animations (the 12
of `acting.frequentActions` with 3 performances each, the idle with 3, the deal with 1); two levels, film 29,476
triangles and rough 10,068. The built files are in `out/work/sal/` (git-ignored) and are not committed: the recipe is.

## 2. What is not pushed, not built, or does not pass

1. NO CLOTHING THROUGH: does not pass (MEASURED, film, `hipAboveSeatM` 0.023).
   - Shirt under jacket: 12 points left with no cover, deepest 0.0156 m, in `look-at-the-player.2`. Rest place of the
     worst point (-0.214, -0.099, 1.070): the front of the right shoulder.
   - Waistcoat under jacket: 20 points, 0.0078 m, in `laugh.3`, the same place.
   - Clay under shirt: 3 points, 0.0286 m, in `raise.1`: the wrist inside the cuff when the hand bends far.
   - Cause as read from the weights: the sleeve is set into the jacket and turns with the arm (shoulder 0.65, chest
     0.35, blending into the upper arm), over a shirt and waistcoat that turn with the chest (chest 0.78, shoulder
     0.22). Two tries did not close it (weights taken from the jacket's outside; inner layers pushed deeper near the
     shoulder: `trunk.bones.underSleeveDeeperM`, `underSleeveWithinM` in `body.json`).
2. AGAINST THE TABLE (a plain stand-in disc with a rail; the real table is the table owner's): buttons 0.0272 m inside
   (84 points, idle 2), waistcoat 0.0224 (64 points), jacket 0.0168 (26 points, sip 1), shirt 0.0061, clay 0.0028.
   These grew when the seat number went from 0.10 to 0.023: his belly now meets the rail.
3. THE DEAL stops 0.068 m short of the far card place, and has 1 of 3 performances (one round of four cards).
4. THE ASHTRAY is 0.348 m beyond the furthest reach of his right hand's hold point: he taps towards it, not into it.
5. NOT BUILT, 77 of 90 rows of `parts/PARTS.json` for Sal: shuffle, deal-the-draw, call-the-ante, push-the-pot,
   top-up-his-money, show-his-cards, swap-cards, check, his-tell, every `sal.act.*`, every `sal.answer.*`. The list
   with each row is in `RESULTS.md` section 5. No row's state can change before built files are committed (after the
   Look lock).
6. UNKNOWN: "no hand passes through what it holds" (the cards, chips, glass and deck are the table's; the cigar is the
   head's). The layer checks do not see a hand entering the trunk, a sleeve against the trunk, or a finger against a
   finger.
7. THE SIZE IN THE FRAME: every thing that is in both V1 and the build stands larger in V1 (the man 1.24 to 1.44, the
   table 1.37 or more, his glass 1.6 to 1.8, a card 2.05; `RESULTS.md` section 4b). Nothing is scaled. The lead rules.
8. The stand-in cards are drawn in the body sheet's stills only, not in the action strips (the left hand shows empty
   there). No look materials: plain preview colours.
9. THE WHOLE TEST RUN HAD ONE FAILURE, from an old head file, not from the body: `tests/faces.head.test.ts`, "lids
   close fully in a blink ... no point of an eyeball shows from the front": `counts.right.shut` was 1, asked 0, on
   `out/work/look/ict_facekit/sal-head.rough.glb`, my 5:00 AM MT build of the head builder's script. Built again from
   the script of 041ea20 (6:12 AM MT) that one test file failed 2 of 4 (film and rough). Built again from the script
   as merged from `main` in 64eda6e (6:18 AM MT) the same file passes 8 of 8 (all MEASURED). The test is skipped when
   no head file is there. The whole suite was not run a second time.
10. THE HEAD MOVED UNDER THE RULING. B72 was ruled on the 5:00 AM head (0.023 gave seated eyes 1.286 m). With the head
   of 64eda6e the eyes sit 0.008 m higher over the neck: at the ruled 0.023 the seated eyes are 1.294 m, and the six
   numbers are now: 0.10 gives top 0.247, eyes 0.291, chin 0.363; 0.023 gives 0.282, 0.328, 0.399; V1 READ 0.262,
   0.338, 0.432. The eye line stands 0.010 of the frame from V1's (it was 0.006). 0.015 would give 1.286 m again.
   I kept the ruled 0.023; the lead rules.

## 3. Every command, with its minutes (MEASURED on this machine)

From the repo's root.

| Command | What | Time |
| --- | --- | --- |
| `bash pipeline/blender/install.sh` | Blender with no window, once | not timed again here |
| `bash pipeline/blender/sal/make_body.sh` (or `npm run sal:body`) | everything from text: head if missing, copies of the pictures, standing and seated stills, both levels, action strips, the other seat number's stills, outline, V1 measures, sheets, the film file a second time for the sha256, `RESULTS.md` | 3 min 35 s, 3 min 39 s, 3 min 44 s, 3 min 40 s (four runs; the first from an empty `out/work/sal`) |
| `bash pipeline/blender/sal/make_body.sh quick` | the two files and the checks, no pictures | about 35 s (12 s film, 10 s rough, 12 s the second film build) |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/sal/build_body.py -- config/showcase.json pipeline/blender/sal/body.json out/work/sal --pose=seated --level=film --export --actions=pipeline/blender/sal/actions.json` | one build with the checks, no pictures | about 12 s |
| the same with `--stills` | with five stills | about 40 s |
| the same with `--stills --strips --samples=12` | with the 68 pose pictures | about 2 min 30 s |
| the same with `--pose=standing --level=film --stills` | the standing stills for the P1 comparison | 15 to 20 s |
| the same with `--hipAboveSeat=0.1` | a trial seat number: stills only, under their own name, no file | about 40 s |
| `python3 pipeline/blender/sal/outline.py out/work/sal`, `eyes_v1.py`, `frame_v1.py`, `make_sheets.py out/work/sal body|actions`, `results.py` | measures, sheets, the record | a few seconds each |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/look/build_head.py -- config/showcase.json Sal ict_facekit out/work/look/ict_facekit --export` | the head (the head builder's script; the body reads the file) | 8 s |
| `npx tsc --noEmit` | printed nothing | about 20 s |
| `npx vitest run` | the whole suite, once, alone on the machine, at 6:06 AM MT: 88 files, 87 passed, 1 failed; 1,107 tests, 1,104 passed, 1 failed, 2 skipped (MEASURED). The failure is not in the body: see section 2, point 9 | 4 min 55 s |

## 4. Rulings that hold

- B72 (the lead, Dec 2, 2026, 5:59 AM MT): `hipAboveSeatM` 0.023 (ruled with seated eyes 1.286 m; see section 2,
  point 10, for what the newer head does to it). The six numbers stay in
  `eyes_v1.json` and `RESULTS.md` section 4.
- The cards stay 0.0605 by 0.087 m until the table of section 4b is ruled on.
- The standing height (0.83 x 1.8 = 1.494 m) and the seat (0.45 m) are not moved. Both numbers are now read from the
  config (`seat.vinceStandingM`, `seat.seatHeightM`, on `main` since 81120be); `body.json` keeps copies that are used
  only if a config lacks the keys.
- `sal.json` and the head's record are read at build time; their numbers are never copied into `body.json`.
- The ashtray is the table's. The cigar is the head's child.

## 5. For the face player and the browser

- The face player owns the neck and the head (`kit/14-FACES.md`, section 6). The bones it must drive are named `neck`
  and `head`. No action carries a key on either (MEASURED: 0 channels), so in the strips the head leans with the
  chest. The head hangs from the node `sal_head_mount`, a child of the bone `head`. The eyes are the head's.
- Things in his hands hang from the nodes `sal_hold_L` and `sal_hold_R`. For "takes the cigar out" (idle 2 and the
  three sips) the browser must move the cigar from the head to `sal_hold_R` for those steps and back.
- Materials go on by slot name; the list is in `README.md`.

## 6. Exact next steps for a fresh owner, in order

0. `make_body.sh` builds the head only when its file is missing. After any change to the head builder's script,
   delete `out/work/look/ict_facekit/` (or run the head builder's `rebuild_all.sh --only=ict_facekit`) before
   `make_body.sh`, or the body is measured against an old head. This happened twice today (section 2, points 9 and 10).
1. Wait for the lead's ruling on section 4b (the size in the frame) before changing any size. If the camera is ruled
   to be the cause, nothing changes here. If his scale is, the numbers are in `body.json`; the standing height stays
   tied to the config.
2. Close the three layer faults. Smallest first try: give the shirt and the waistcoat, within `underSleeveWithinM` of
   the armhole, the same weights as the jacket point over them (copy the jacket's weights by nearest outside point for
   that ring only, `trunk_w` in `build_body.py`); or cut the shirt and waistcoat away under the sleeve cap, where no
   view can see them. For the wrist: end the clay 0.03 m further up inside the cuff and weight that ring to the
   forearm. Pass when `through` in `record.seated.film.json` is 0 points for every pair, and measure 1 is not under
   -0.001 m.
3. The belly against the rail at 0.023: move the home lean back, or set the chair further from the table (the chair
   is not the body's: ask). Pass when the table stand-in numbers are under 0.002 m.
4. The deal: lean further or turn the trunk in the reaching pose (`actions.json`, poses of `sal.action.deal.1`) until
   `reachShortM` is 0; then two more performances.
5. The ashtray: ask the table's owner to move `PLACES.ashtray` 0.35 m towards Sal, or keep "taps towards it".
6. A like-for-like hand measure for section 4b: draw the home pose's right hand flat on the rail and measure cuff to
   fingertip on the still, as V1 was read.
7. Draw the stand-in cards in the action strips too (`--strips` in `build_body.py`), so reviewers see the fan. On the
   action sheets the first two step labels overlap on rows with long names (SEEN): shorten or move the label in
   `make_sheets.py`.
8. The 77 rows not built, in the order of `RESULTS.md` section 5: first the rest of Sal's deal (shuffle,
   deal-the-draw), then the money actions, then `sal.act.*`.
9. After the Look lock: commit the built files, then ask the lead to change the states in `parts/PARTS.json`.

## 7. Rules I kept

No paid service, no credential, nothing bought. No file I did not make is used, other than the repo's own and the
head builder's output. `references/approved/` was only read: copies are in `out/work/sal/ref/`.
`git status --short references/approved` printed nothing before every commit. Merge only, no rebase, no force.
