# B698 (2) / B1005 (1) / B1027 (3): the rest hands against the piles and the table's top

Made Dec 5, 2026 (Mountain Time), by the men's builder (generated_men_builder).

- Branch `agent/rough-bodies`. Code commit: `3bb91ee1` (the rest pads). Before: `6a292a9a`.
- Every file here was made with the tree at a clean commit (`git status --short` printed nothing): the
  pictures' own records (`*_3x_rough_before.record.json`, `*_3x_rough_after.record.json`) name the full commit.
- The nights were read on two scratch merges that are NOT for joining (B989 (3)), exported with
  `git archive` to a folder outside the repo, so nothing uncommitted was in them:
  - before: `7a46fda3` = the join's `ad6669fb` + the holds' tool `064e6eb4` + `6a292a9a`
  - after: `3cb044d8` = the same + `3bb91ee1` (holds.measured.json regenerated with `npm run men:holds`)
- Every night's count here is "list read" (the sound's list of the scratch commit named, read before `startNight`).
- Derived pictures; none of them is approved. The V1 panel is a crop of a copy under /tmp.

## Rebuild

```
bash pipeline/blender/vince/make_body.sh quick out/work/vince && bash pipeline/blender/donnie/make_body.sh quick \
  && for w in vince donnie; do cp out/work/$w/$w-body.{film,rough}.glb public/assets/men/; done && npm run men:holds
```

The reads: `npx tsx pipeline/look/bench/men_pace/proofs/b698_rest/restpile.ts public/assets/men both both`;
`npx tsx pipeline/look/bench/men_pace/proofs/b698_rest/ownsteps.ts public/assets/men rough out.json` and
`python3 .../ownsteps_compare.py before.json after.json list`; in nights
`npx tsx pipeline/look/bench/men_pace/proofs/b843_wrist/wrist.ts <stem> rough 2 5 9` and
`python3 .../night_wrist_by_action.py before.tsv after.tsv`; the pads against the table as drawn
`npx tsx src/scenes/men/glassnight.tool.ts --reach --tier rough --seeds 2,5,9 --list 2` (the holds' builder's).

## What changed

| | before (6a292a9a) | after (3bb91ee1) |
|---|---|---|
| Vince home R.at | [-0.19, -0.33, 0.79], dir [0.18, -0.96, -0.16] | [-0.19, -0.225, 0.81], dir [0.18, -0.96, 0.0] |
| Vince home L.at | [0.14, -0.35, 0.86] | [0.14, -0.28, 0.86] |
| Donnie L.at of home and the 15 poses holding the fan there | home [0.195, -0.345, 0.835] | y + 0.046 |
| Donnie R.at of home, drum_up, drum_down, cards_peek, fold_toss, look_man | home [-0.215, -0.320, 0.785] | z + 0.035 |

Also Vince's shoot_cuffs and smooth_jacket (idle.2, idle.3), the clips re-timed on the same lengths (the
notes in both actions.json name each), and Vince's way in turning the shoulders' yaw of the look.

## MEASURED on the files (every step of the three idle clips, both tiers; `restpile_before.txt`, `restpile_after.txt`)

| hand | under the plain top, before | after: lowest over the top | pad inside a pile's flat footprint, before | after: nearest to a footprint |
|---|---|---|---|---|
| Vince R | 34.4 mm under | 3.9 mm over (rough), 2.3 (film) | 28.1 mm inside at rest (rough; 29.1 film), 31.4 in idle.2 | 29.4 mm outside at rest (29.6 film), 23.8 in idle.2 |
| Vince L | none under | 70.9 / 69.3 mm over | 27.9 mm inside (rough), 29.4 (film) | 19.7 mm outside (rough), 16.9 (film) |
| Donnie R | 27.7 mm under (28.0 film); 33.9 in idle.3 (34.0 film) | 10.4 mm over (8.3 in idle.3) | none inside | 50.4 mm outside at rest (48.0 film), 30.0 in idle.3 |
| Donnie L | none under | 34.9 mm over (18.4 in idle.2) | 27.5 mm inside at rest, 28.2 in idle.2 (rough); 29.1 (film) | 17.6 mm outside (rough), 17.1 (film) |

After: 0 vertex-steps under the top and 0 pad point-steps over 2 mm inside, both men, both hands, both tiers.

## MEASURED on the clips' own steps (the files, no night; `clips_own_steps_rough.txt`, `_film.txt`; both tiers the same)

Steps over 60 mm, before to after: Vince R 41 to 54, Vince L 11 to 10, Donnie R 62 to 52, Donnie L 8 to 21.

## MEASURED in nights: wrist steps over 60 mm (rough, seeds 2, 5, 9, list read; `night_wrist_*`)

The three nights end at the same ticks before and after: 71,164 / 97,528 / 144,770 (313,459 ticks a hand).

| hand | ticks with a wrist step over 60 mm, before (7a46fda3) | after (3cb044d8) | the bar "none added" |
|---|---|---|---|
| Vince R | 525 | 540 | NOT MET (+15) |
| Vince L | 110 | 131 | NOT MET (+21) |
| Donnie R | 1,670 | 1,070 | fewer (-600) |
| Donnie L | 37 | 142 | NOT MET (+105) |

By action (`night_wrist_by_action_rough.txt` has every row), the ones that rose:
- Vince R: look-at-his-cards.1's going-over 0 to 37 (longest 60.3 mm); ask-for-cards.1's going-over 0 to 28
  (67.6); pull-in-the-pot.1 0 to 23 (62.6); the sips 260 to 275 (their going-over 84.3 to 100.9 mm, the clip's
  own longest 128.7 unchanged); the idle's going-over 0 to 4 (70.8). The pushes fell: push-a-bet.1 20 to 0,
  call.1 27 to 0, call.3 26 to 0, raise.1/.2/.3 9 to 0.
- Vince L: fold.1 13 to 26 (60.9 to 65.4 mm); show-his-cards.1 0 to 8 (61.3).
- Donnie L: show-his-cards.3 0 to 34 (61.1 mm); show-his-cards.2 0 to 28 (61.1); ask-for-cards.2's going-over
  19 to 38 (68.8 to 79.3); pull-in-the-pot.1/.2/.3 4 to 23 (71.8); fold.1 and fold.2 5 to 10 (79.3).
- Donnie R fell: idle-at-the-table.2 906 to 472; the pushes 155 to 28; lean-back.2 44 to 0.

Film (the same three nights, the same end ticks; `night_wrist_*_film.txt`): the four hands' counts are the same
as rough's, 525 to 540, 110 to 131, 1,670 to 1,070, 37 to 142; of the rows by action one number differs
(call.3's going-over before, longest 64.8 mm against rough's 64.6).

The clips' own counts above are a second row beside this one and are the clips' own, not the bar's (B1051 (2)).

## The pads against the table as drawn (the holds' builder's tool of 064e6eb4, `--reach`, on 3cb044d8)

`npx tsx src/scenes/men/glassnight.tool.ts --reach --tier <tier> --seeds 2,5,9 --list 2`, rough and film, were
started 2:30 PM MT and had not ended when this record was first committed (seed 2's lines only). UNKNOWN until
they end; the lines come here as `holds_after_rough.txt` and `holds_after_film.txt` in a later commit.

## B1046 / B1051 (4): the carried glass's 149.0 mm (Vince) and 102.2 mm (Donnie) ticks

MEASURED (the holds' tool's lines "the fastest tick of a whole sip", and the wrist's rows of `night_wrist_*`):
they are the sips' own steps, the same before and after, and are not the three way-home steps of the push
clips that 63e70a55 left over 60 mm.

| man | the glass's fastest tick | the wrist in that step | clip and step | ticks of seed 2 where it is drawn |
|---|---|---|---|---|
| Vince | 149.0 mm | 128.7 mm | sip.1 step 21, sip.2 step 24 (the other steps over the bar 104.7 to 108.2) | 15296, 27076 |
| Donnie | 102.2 mm | 97.6 mm | sip.3 step 28, sip.1 step 26, sip.2 step 24 | 6444, 19304, 15436 |

## The three chains of tests/men.rowswhole.test.ts

UNKNOWN on the scratch merges when this record was first committed (the test was started on both exports at
2:41 PM MT). MEASURED so far: the nights of night.first end at the same ticks before and after (above), and on
agent/rough-bodies alone the test's seed 2 reads the same chain before and after 3bb91ee1.

## The men's 31 test files on 3bb91ee1 (agent/rough-bodies alone; `tests_31_at_3bb91ee1.lines.txt`)

29 files pass, 150 of 155 tests. The 4 that fail: men.lookstand's three pinned counts (20 against 19, 29
against 30, 37 against 36; the joiner counts those on his tip, B837) and men.rowswhole's seed 2 (`3908ea50de4f0f16`,
the value this branch alone read before this commit too: it does not hold the faces' cb7d7f69).

## The pairs (rough, from the seat at 3x, preset hand.before-draw, frame 33)

`vince_rest_3x_rough_before_after_v1.jpg`, `donnie_rest_3x_rough_before_after_v1.jpg`: before (6a292a9a) |
after (3bb91ee1) | a crop of V1 (a copy under /tmp; V1 is another camera and another light). JPEG quality 90; no
number here is read from their pixels.

SEEN, not measured:
- Vince: his right hand (the near one) lies into his stacks before and on the rail clear of them after. His
  left is raised in the air with no fan in both, and stands higher after. In V1 his right lies on the rail
  with the fingers curled over its edge and his left holds a fan of three cards up by his chest.
- Donnie: his right hand is behind the shop's bottle in both; before it is low by the glass, after it shows
  higher, at the bottle's shoulder. His left with the fan stands nearer his body after. In V1 his right lies
  on the rail with the fingers curled over its edge and his left holds three cards upright by his chest.
- What differs most from V1, worst first: (1) Vince's left holds no fan at this frame and hangs in the air;
  (2) both men's fans: five cards held low and tipped to the side here, three held upright by the chest in
  V1; (3) the fingers of the resting hand are straighter here than V1's curl over the rail's edge; (4)
  Donnie's right hand is hidden by the bottle from this seat, so its pads' place is read by the numbers only.

## What could not be done here

- The bar "no wrist step over 60 mm added, hand by hand, in nights" is NOT MET for Vince R, Vince L and
  Donnie L (the table above). The mend, by the pacing of the way in, goes in its own commit (B1051 (3)).
