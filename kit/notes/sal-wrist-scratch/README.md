# Sal's wrist builder: scratch tools (the lead's B3599, B3626 (2))

Put here on Dec 8, 2026 so they do not live on one machine alone. NONE of these is a row. None is read by
`tsc` (its `include` is src, tools, tests) or by vitest (its unit list is `tests/**/*.test.ts` and
`pipeline/**/*.test.mjs`). No logs, no pictures, nothing of references/approved.

How a scratch test is used: copy `zz.<name>.test.ts` into `tests/`, run it alone
(`FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.<name>`),
and take it out of `tests/` again before any commit or proof. Some read a hook on `globalThis` that a `*_hook.py`
or `*.hook*.diff` here lays into `src/scenes/sal/built/man.ts` or `sip.ts`; the hook is reverted after the read
(`git checkout -- <file>`) and never committed. A scratch number is a scratch number: a proof handed to the
lead is drawn from a committed tree with nothing changed and nothing untracked in it (kit/addenda/015).

## The walk home of a cut sip (B3352 to B3626), on agent/sal-body-wholestep-on-inhand

- `zz.seeds8.test.ts`: the reading of tests/scene.sal.walkhome-cutters row 6 on any seeds, cut steps and cutters.
  Env: `SEEDS` (default 1 to 9 and 1987), `CUT_LO` / `CUT_HI` (the sip's cut steps), `ONLY` (cutters, from 0),
  `SIPS` (1, 2, 3), `NEAR=<mm>` (print every step that far beyond the cutter's own), `TRACE`. `ZZA`, `ZZP`,
  `ZZLO`/`ZZHI`, `ZZW`, `HELD`, `FORCE_AT`/`FORCE_TO` act only with the hooks of `guard.hook*.diff` laid.
  About 0.16 s a cut point; one test body, so it prints at its end.
- `sum.py`, `sum2.py`, `dist.py`: sum its `SEEDS8` lines (`python3 sum2.py <name> <log>`).
- `rank.py`, `rank2.py`, `rank3.py`: rank its `NEAR` lines by different steps (the table of NEAREST in
  tests/scene.sal.walkhome-seeds was made with `rank3.py`).
- `sweep2b.sh`, `sweep2c.sh`, `sweep3.sh`, `sweep4.sh`: the forced-share sweeps of the dropped forms and of the
  steps form (B3439, B3456, B3475).
- `guard.hook*.diff`: the trial forms of the push's grip weight by hook (flat 0.16 and 0.12, the share ramps
  over 0.2 and 0.1, the steps form). Only the steps form went in, as code: `mend_steps.py`, `mend_steps.diff`
  (commit 3b4851e5). `mend_share.py` is the dropped 0.1 form.
- `nearrow.py`: lays the row that holds the nearest steps by name (commit 6557eab4).
- `zz.nshare.test.ts`: on the nights of seeds 2, 1987, 3, the share the last guard takes on each drawn step
  (needs a `__zzN` hook that is in no file here any more; kept for its loop).
- `zz.ncount.test.ts` with `ncount_hook.py`: the exact count of drawn steps the steps form changes on those
  nights (each step drawn with the form off and on): 12, 20 and 16 steps, hand_L alone, 20.1 mm at most.

## The draw's cost (B3321, B3371)

- `zz.cost.test.ts`, `zz.cost2.test.ts`: sal.draw's ms a tick before and after the first won stack.
- `zz.cost3.test.ts` with `cost3_hook.py`: the whole night by the count of won stacks standing, the worst
  1,000 ticks in a row, and (PARTS=1) the draw's eight sections and the sip rig's and wrist guard's calls.
- `zz.wonscan.test.ts`: how many won stacks stand in his place over a night, engine alone.
- `zz.servecost.test.ts`: the serve's cost.

## The gate

- `b446.sh`: B446's three files one at a time (tests/table.dealjoin, tests/shop.economy-stress,
  tests/hands.playthrough), run on a local merge of my tip with the join's pushed top.
- `closure.py <rev> <test file> <files...>`: whether a test file's imports reach the named files at a commit
  (used to answer whether my commits can touch tests/men.pacestep and tests/men.siprelease).

## Older work on this line (kept as it was; read the file's head before use)

- Step A and step B of the draw on whole steps (B2905, B3224 to B3293): `stepA.onpace*.diff`,
  `won-mend.stepA.diff`, `stepB.py`, `stepB.scratch.diff`, `stepB2.scratch.diff` (step B stays a saved scratch,
  B3293), `stepmend.py`, `stepmend.diff`, `pace*.py`, `pace*.scratch.diff`, `money-mend.road2.diff`.
- The elbow rows: `elbow5.row*.diff`, `elbow-dbg.patch`, `zz.elbow*.test.ts`.
- Trials not taken: `man.spread*.patch` (B2804, the spread), `man.trial.patch`, `mend.b2798.patch`,
  `system.holdback.patch`, `parts.hook.diff`.
- `gen.py`, `row.work.ts`, `old.row.ts`: the making of tests/scene.sal.body-wholestep's rows.
- `zz.befores.test.ts` with `befores_hook.py` (the lead's B3649, Dec 8, 2026): two nights of one seed side by
  side, the cap of 16 on `befores` as it is and lifted, a rough Donnie drawn from each; what the cap lets go and
  what his draw costs by the list's length. env `SEED`, `LIFT`, `KEEP`, `SILENT=1`.
- Nights are made with the list read (`await readTheList()`) in `zz.befores`, `zz.cost3` and `zz.ncount` from
  Dec 8, 2026, 6:45 AM MT on; `zz.wonscan` and the earlier `zz.ncount` reads were silent nights, another night
  with other ticks (Reports 141, 145, 146). `zz.cost3` also takes `AT`, `SPOT`, `END`.
- `zz.cost4.test.ts` with `cost4_hook.py` and `cost4w_hook.py` (the lead's B3371, B3712, Dec 8, 2026): the
  counts inside one draw in the dearest 1,000 ticks: how often the mix is written, how many poses it makes and
  how many of them differ; inside the wrist guard, the readings of a hand, the body-tree updates, the swings.
  The hooks lay counters into man.ts and wrist.ts; revert both after the read.
- `zz.bones.test.ts` (the lead's B3712 (3), B3728): every object under Sal's root after every draw of a whole
  night (local place, turn, size, world matrix), a digest a draw, to `/tmp/zz/bones.<LABEL>.<TIER>.<seed>.txt`;
  two trees are compared with `cmp`. env `SEEDS`, `TIER`, `LABEL`, `VALS=<ticks>` (the whole numbers of those
  draws). `mend_wrist.py` is the edit that became aebab15f; `row.drawcostnight.ts` the first draft of
  tests/scene.sal.draw-cost-night.
- `cost5_hook.py` (with `cost4_hook.py` laid first, read by `zz.cost4`, `AT=<tick> END=<tick>`): the times
  and counts inside clearStandingGlass and clearRightStandingProps in sip.ts: each measure by what asks it and
  whether it finds him in, the solves, the tree updates, the stages. `mend_pen.py` is the edit that became
  cf5d986b. `cost6_hook.py` with `zz.left.test.ts`: whether the left's measure after the arm is put back
  before stage 2 returns the first measure's two numbers again (read: it does on every call of the three
  nights, 21,128 / 36,542 / 30,900 calls on seeds 2 / 1987 / 3, none differing). `mend_left1.py` and
  `mend_left2.py` are the edits that became d0896015 and 92cc00cd.
- `twice_hook.py` with `zz.twice.test.ts` (the lead's B3811 (3)): in mixPoses, every pose after its guards is
  compared with the first posing of the same name|step|as in the same draw, every object under Sal's root.
  Read on 48e18ea0, film, the whole nights: 31,432 / 53,992 / 44,512 second posings on seeds 2 / 1987 / 3,
  every one the first's number for number, 0 other. `trial_copyback.py` is the trial (local tmp/copyback
  e11070e1, never pushed); `mend_copyback.py` is the edit that became 50294ae1 (`DROP_STEP=1` lays the scratch
  that leaves the step out of the key, on which the self-checking row of tests/scene.sal.draw-cost was seen
  red: 1,068 of 32,608 copies not the pose made again).

## The night row (tests/scene.sal.draw-cost-night): no longer red by name

Pushed red by name on 054df1fe (film 3.110, rough 2.546 ms a tick over the worst 1,000 ticks of seed 2's
night, run alone; bars 2.0 and 1.6). After the five mends (aebab15f, cf5d986b, d0896015, 92cc00cd, 50294ae1)
it reads met by the lead's rule, under its bar alone and beside the Sal set (B3986, Dec 8, 2026, 12:30 PM MT).
The six reads, film / rough:

- the trial e11070e1, alone: 1.916 / 1.394; 1.802 / 1.470; 1.959 / 1.356.
- the trial e11070e1, beside the Sal set: 1.899 / 1.425.
- the mend 58209dd5, alone: 1.890 / 1.417.
- the mend 58209dd5, beside the Sal set: 1.880 / 1.445.

Film's smallest margin is 0.041 (1.959 against 2.0, the trial's third read alone), within a tenth of its bar;
rough's is 0.130. No bar, limit, pose or step of a search was changed: every object under Sal's root after
every draw of the three nights is the same number for number on film and on rough as before the first mend.
- The other `zz.*.test.ts`: one-off reads (the name says what: idle, idlesip, money, hold, knock, pairs, parts,
  reachbegin, starts, still, tick, unseen, vince, donnie, ...).
- `importers.txt`, `warp.fn.txt`: notes.

Not put here: whole trial copies of man.ts (four files, about 490 kB), which are states of dropped roads.

## The pull of the pot (B3926, B4029 (2), Dec 8, 2026): where its ms went, and the asking left out

- `zz.pot.test.ts` (zz.cost4 with `ACT=<action>`: the marks on the ticks of that action in the window `AT`;
  `PARTS=1` reads the hooks' timers; `ASKCHECK=1` switches posedcheck.ts's `askCheck` on and prints it;
  bare, it gives ms a draw by action in the window and the dearest 1,000 ticks in a row).
- `pot_hook.py` (sections of the draw and the rig's calls), `pot2_hook.py` (how each clear ends: no point
  in, by the elbow, by the lift), `pot3_hook.py` (measures by kind, points placed), `pot4_hook.py` (askings
  that repeat the asking before), `pot5_hook.py` after pot and pot2, `pot6_hook.py` after pot5 (inside a
  measure: placing against boxes, the height tries), `pot7_hook.py` after pot alone (the rule "the thing
  stands apart from the joined box of his arm": it fired on none of the 4.84 repeating askings a draw).
  Each lays timers or counts into man.ts and sip.ts; revert both after the read.
- `mend_height.py` (the height tried first: no saving by its own measure, withdrawn, Report 168) and
  `mend_heights.py` (the heights as a list of plain numbers: about 0.24 ms a draw, held, Report 173).
- `mend_watch.py` (`STAGE=row`, `STAGE=mend`): the edit that became d64aaedc and e766ee68. `potab.sh` and
  `potab_rough.sh`: the before and after reads turn about (film 6.550, 6.063 to 4.436, 4.362 ms a draw on the
  108 draws; rough 3.538, 3.531 to 2.615, 2.549).
- `zz.askticks.test.ts`: the ticks with askings made and left out (`SEED`, `FROM`, `END`); it chose tick 8,568
  of seed 2 for the px read. `px_still.mjs LABEL TICK [SEED] [WxH] [tiers]`: one still of night.first at a
  tick through tools/lib/page.mjs, to /tmp/zz/px/ (pictures are not kept here); before and after the mend
  0 px of 921,600 differ on rough and on film.

## The reach rows of Vince and Donnie (B4017, B4029 (1))

- `reach_count.py` (makes `tests/zz.vincereach` and `tests/zz.donniereach`, env `SEEDS`): the off-step ticks
  the old row looked at and the ticks the share changes on; `reach_bisect.sh` the two reads on the join's
  mover bcd866e9 and its parent. `reach_restate.py`: the edit that restates the six rows.

## The reach rows' guards, the heights list, and the wrist guard's tree (B4156, B4187, B4204, B4222, Dec 8, 2026)

- `reach_guards.sh`: the three scratch reads of B4156 (3): Donnie's seed 2 on bfc7b3cd (8 off-step of 402,
  first tick 23,001), and each guard of the restated rows seen failing ("expected 90 to be greater than 100";
  "expected 0 to be greater than 0").
- `heights.over-e766.diff` with `potab_heights.sh` and `potab_heights3.sh`: the heights as a list of plain
  numbers over e766ee68, timed turn about on the 108 draws of "pull in the pot" (film: before 4.281, 5.549,
  4.912 ms a draw; after 4.347, 4.182, 4.609). No saving shown; it stays out of the tree (B4187).
- `zz.pot.test.ts` now takes an `ACT` that ends in " (cut in)". The print of "shuffle (cut in)" in the
  window from tick 57,487 (film, seed 2, 76 draws, marks on): 4.039 ms a draw, wristGuard.apply 1.358 with
  the body's whole tree built 54.58 times a draw.
- `mend_wristtree.py` and `wristtree.trial.diff`: the edit that became caca693e (in the wrist guard, the
  forearm's own tree built in place of the body's whole tree). `potab_wristtree.sh`: before and after turn
  about. `row_wristtree.py`: the edit that wrote the row in tests/scene.sal.draw-cost.test.ts.
- `zz.bodytree.test.ts` (env `SEED`, `TIER`, `END`, `ACT`): counts how often the body's tree is built by
  itself in each draw of night.first, by wrapping updateMatrixWorld on the body and its parents; prints the
  count over the night, the most in one draw with its tick, the draws with more than 16 and the first such
  ticks. `bodytree_ab.sh` (seed 2, both trees) and `bodytree_seeds.sh` (seeds 2, 1987, 3, both trees).
- `bones_wt.sh`: zz.bones on seeds 2, 1987, 3 and both tiers for the mended tree, set against the digests of
  e766ee68: six of six byte for byte the same.
- `px_wt.sh`: px_still.mjs at tick 29,356 of seed 2 on both tiers, the mended tree and then the tree with
  wrist.ts of f2cd33c9; 0 px of 921,600 differ on rough and on film.
- `carry_wt.sh`: the carry of f2cd33c9, caca693e, d34c91db, 4bbe573d alone to agent/sal-wrist-lay (the
  approved check and tsc before each). `chain_wt.sh`: the night row alone, the scratch merge with the pushed
  upper, tsc, B446's three and the Sal set on the lay tip, one at a time. `notes_wt.sh`: this folder's own
  additions.

## The mix's tree trial (B4222 (4), B4319: not laid; Dec 8, 2026)

The trial took the two `root.updateMatrixWorld(true)` calls out of mixPoses (src/scenes/sal/built/man.ts,
lines 1666 and 1680 of 4bbe573d). By the lead's B4319 (1) it is not laid and its count row is not written;
if a later bar on Sal's draw cost stands red by less than this saving, it is named again.

- `mend_mixtree.py` and `mixtree.trial.keep.diff`: the two-line edit. `row_mixtree.py` and
  `row_mixtree.six.txt`: the count row that was written for it and seen failing on a local commit that is
  not pushed ("expected 483791 to be less than or equal to 479751", on a value).
- `zz.mantree.test.ts` with `mantree.sh`, `mantree_ab.sh`, `mantree_ticks.sh`: counts how often the whole
  man's tree is built from above in each draw of night.first. Film, seed 2: over the night 483,791 builds
  (6.754 a draw) before, 479,751 (6.697) after, 4,040 fewer. The 72 draws of "shuffle (cut in)" in the
  1,000 ticks from 57,484: 50.36 a draw before, 37.14 after. Most in one draw 235 at tick 9,668 on both.
  512 draws differ; the largest drop in one draw is 16 (for one, 60 to 44 at tick 16,101, "ante (cut in)").
- `potab_mixtree.sh`: bare timing turn about, film, seed 2. The 76 draws from tick 57,487: after 2.568,
  2.570, 2.564 ms a draw; before 2.720, 2.700, 3.622. All 645 draws of the act: after 1.360, 1.325, 1.331;
  before 1.358, 1.499, 1.577. The dearest 1,000 ticks: after 1.609, 1.513, 1.568 ms a tick; before 1.540,
  1.615, 1.743. No saving shown over the dearest 1,000 ticks.
- `bones_mx.sh`: zz.bones on seeds 2, 1987, 3 and both tiers with the edit: six of six byte for byte the
  same as 4bbe573d. `px_mx.sh`: px_still.mjs at tick 40,062; the "before" still failed in the page with
  "RangeError: Invalid string length" and no count of pixels was made (UNKNOWN, not 0).
- `b446_wt.sh`: B446's three night files, one at a time, on a scratch merge with the upper's tip.

## The talk on his body's last step (B2905 (C), B4343 to B4427), Dec 8, 2026

The mend is in the tree: `src/scenes/sal/built/steptalk.ts`, rows `tests/scene.sal.steptalk` (commits 0dd95600
the row, db5ca9a3 the mend, a28c4291 the plain import). What was used to find and to try it:

- `zz.talk.test.ts`: the talk around one tick of a night, and his left hold drawn with this tick's talk and
  with the tick before's (seed 1987, tick 110,119: Donnie's A6.23, ticks 110,070 to 110,118, leaves the list).
- `zz.talkback.test.ts`: on every off-step tick of his, the face player's finds at his step's tick on the list
  as it stood on the step (kept by the scratch alone), on the list of the tick drawn, and on the list told
  again from the tick's world. Its last log (seeds 2 and 1987, read again for this note): finds that differ on
  the list of the tick drawn, the other men 232 and 365, Sal 352 and 604; told again, 5 and 2, 0 and 3. Seed 3
  as said in Report 190 and not read again here: 321 and 460; told again 0 and 0. The 10 ticks left are named
  in the head of steptalk.ts.
- `mend_steptalk.py`, `steptalk.trial.keep.diff`: the edit as it was laid uncommitted on a local branch for the
  trial, and its diff as it was mailed to Sal's second (his statements stand with it; read by him, not run).
  The script copies a steptalk.ts from /tmp/zz that is not kept here: the one in the tree is the same but for
  its head note.
- `steptalk.asitstands.ts.txt`: a steptalk.ts that hands the list on as it is, which is what man.ts did. Laid
  beside the red row for one run and taken out again: the row read "3 failed | 4 passed | 2 expected fail (9)",
  red on values ("expected '-' to be 'A6.23:110070-110118'", "tick 361: expected 'E1.03:360-533' to be '-'").
  Named .txt so that nothing takes it for a module.
- `chain_ts.sh`: with the edit laid uncommitted, zz.bones on seeds 2, 1987, 3 and both tiers, then zz.pot bare
  turn about (film, seed 2). As said in Report 192 and not read again here: one tick of 122,309 differs in the
  bones (seed 1987, tick 110,119), none on seeds 2 and 3.
- `carry_talk.sh`: the carry of the three commits alone to agent/sal-wrist-lay, the approved check and tsc
  before each (B4109).

MEASURED on db5ca9a3, a clean committed tree, one command at a time: the whole Sal set 61 files, 309 passed,
7 expected fail, 732.71 s; tests/men.salholdstands 3 passed, 302.70 s (a finished log was read beside the
next run); tests/men.salglassbetween 3 passed, 378.69 s. On the unpushed scratch merge b277038c (db5ca9a3 onto
the upper's e2d1b74e, the two import lines of ./serve and ./takeoff in man.ts as the upper has them): tsc 0,
tests/table.dealjoin 5 passed 81.04 s, tests/shop.economy-stress 12 passed 93.73 s, tests/hands.playthrough
6 passed 70.97 s. NOT COVERED: the shoulders' yaw one statement above stepFaceAt (cardOnWay) asks the tick's
world of the step's tick too (Sal's second's note); UNKNOWN whether a row misses by it.

## The shoulders' yaw of his step, the cardOnWay statement (Sal's second's note 2; the lead's B4470), Dec 8, 2026

A print only; no code. One statement above `stepFaceAt` in man.ts, while a card of his is on its way and his
body is between two steps, his shoulders are held at the yaw of his step's tick, and that yaw is asked of the
world and the seat of the tick drawn (`shouldersYawAt(faceWorld, "Sal", faceTick - gone, c, seat, numbers)`).

- `yaw_hook.py`: lays a hook in man.ts that hands that statement's inputs to `globalThis.__zzYaw` on every
  draw (reverted after the read, never committed).
- `zz.yawstep.test.ts`: on every off-step tick of his in night.first, that yaw against the same asked of the
  world as it stood on his step (a copy kept by the scratch on each step tick), with the tick's seat and with
  the step's seat. Env `SEEDS`, `TO`.

MEASURED on 96160a97 with the hook laid, rough tier, seeds 2, 1987, 3 (71,632, 122,309 and 102,170 ticks
drawn; 53,724, 91,732 and 76,628 off-step ticks, 3 on each with no step kept and so not read; taken to be the night's first ticks, not checked):
- the statement acts on 875, 1,338 and 1,432 off-step ticks (a card of his on its way on 911, 1,410, 1,495);
- the yaw it asks differs from the yaw asked of the step's world on 0 of them, on each seed, with the tick's
  seat and with the step's seat; and on 0 of all the off-step ticks, whether the statement acts or not;
- the yaw is not 0 on 16,890, 28,387 and 23,070 off-step ticks (323, 504 and 524 where the statement acts),
  13.895 deg at most, and it does not change from one off-step tick to the next of the same step on any.
THE CONTROL (seed 2 alone, a second run), so that the 0 is not a blind 0: his own row of the tick's world
differs from the step's on 859 off-step ticks; the seat on 0; the yaw asked of the world and seat of the
step BEFORE his last differs from the yaw asked now on 3,354 of 53,718, 5.9491 deg at most.
NOT read: the film tier; other seeds; a night that is not night.first; play (the statement stands off).

LATER PRINTS OF THE SAME (the lead's B4498 (2)), MEASURED with `chain_yaw.sh` (the hook laid, one at a time;
`zz.yawstep.test.ts` now takes `TIER` and `PRESET` and prints its control in every run):
- film, night.first, seed 2: 0 of the 875 ticks the statement acts on, 0 of 53,724 off-step ticks; the control:
  his row differs on 859, the seat on 0, the step before's world on 3,354 of 53,718 (5.9491 deg at most).
- rough, night.later, seed 1987 (118,937 ticks drawn, 89,203 off-step, the statement acts on 1,372): 0 and 0;
  the control: his row differs on 1,512, the seat on 0, the step before's world on 6,480 of 89,197 (4.7927 deg).
- rough, night.first, the control on seeds 1987 and 3: his row differs on 1,484 and 1,255, the seat on 0 and
  0, the step before's world on 5,775 of 91,726 (5.9491 deg) and 5,445 of 76,622 (4.7927 deg); the yaw 0 and 0.
The head of steptalk.ts (3cad4a32; carried to the lay as a3f48cc8 by `carry_cmt.sh`) was written before these
and still names the film tier and a night that is not night.first as UNKNOWN. UNKNOWN still: other seeds, film
on seeds 1987 and 3, night.later on film, play.

## His right elbow against his right hold on the money's off-step ticks (the lead's B4524 (3)), Dec 8, 2026

A print only. `mk_elbowhold.py` makes `tests/zz.elbowhold.test.ts`, a copy of tests/scene.sal.body-wholestep
with one more print (take it out of `tests/` again). MEASURED on 3cad4a32 (384.71 s; the copy reads 24 passed,
3 expected fail, as the file does): on the money's off-step ticks his elbow moves over 0.01 mm on (134, 893
and 529 on seeds 2, 1987, 3) his hold stands (0.01 mm) on 0, 0 and 0; his hold moves and the elbow moves
further than the hold on 0, 0 and 0; the elbow no further than the hold on 134, 893 and 529. All are told the
money's by the top's change and the clear at once. The elbow's largest 0.89 mm ("call"), 2.47 mm ("call") and 1.31 mm ("pull in the pot").
No mend was named of it; what the three NOT MET rows of the elbow ask is the lead's to rule.

## The sip begun out of an idle of 1 step after "fold": his left wrist by parts (B of the NOT MET list), Dec 8, 2026

A print only. `stage_hook.py` lays five calls of `globalThis.__zzStage` in man.ts (after the mix, after the
half's shed, at the end of the action's part, after the face and the body, after the standing glass's guard);
`zz.sipstart.test.ts` (into `tests/`, out again) draws the start as tests/scene.sal.idle-start row 2 does and
prints hand_L's move a step as it stands after each part, and the guard's own vector. Env `CASES`, `LAST`,
`OFF=1` (the B2798 term off). On a local branch never pushed; man.ts restored after.
MEASURED on 376a45f5 ("fold" variant 1 and variant 2 read the same to 0.1 mm; base sal.action.fold.2@11 and
fold.3@11, the idle's share 0.022, the sip's share 0.800 on its step 6, 0.910 on its step 7):
- the sip's own on its step 7: 25.2 mm; the mix alone 61.9 mm; with the half's shed 62.7; at the end of the
  action's part 62.7; after the face and the body 63.1; after the standing glass's guard 85.5, as drawn.
- the guard moved his wrist (x, y, z) -8.4, 17.5, -20.9 mm on step 6 and 11.0, 2.0, -7.8 mm on step 7: its
  vector changed by 28.1 mm, of it 20.2 mm along the wrist's own way; on step 8 it moved it 0.0.
- with the B2798 term off the same change falls a step sooner: 78.3 mm in step 6 (65.1 over the sip's own),
  68.5 mm in step 7.
- "fold" variant 0, the idle 1 step: the guard moves nothing on any step; 52.4 mm at most. "fold" variant 1,
  the idle 2 steps: 78.7 mm in step 7, 53.5 over the sip's own.
No mend was named of it.

## The elbow's row (the lead's B4541), Dec 8, 2026

`row_elbowhold.py` is the change of tests/scene.sal.body-wholestep as a script (committed as 50dca62a; carried to
the lay as 75733b65 by `carry_elbow.sh`). `red_elbowalone.py` is the scratch change of man.ts the row was SEEN
RED by, never committed: his right upper arm turned 0.01 rad about the line from his shoulder to his right hold
on every tick a stack or his roll is on a way. MEASURED with it, seed 2's rows alone (`-t "night.first seed 2:"`,
89.09 s): 1 failed, 8 passed; the row fell on a value, 801 ticks with his hold standing and 134 further than it.
MEASURED on the clean 50dca62a, the whole Sal set: 61 files, 312 passed, 4 expected fail, 716.55 s (7 marks
before, 4 after). `b446_elbow.sh`: tsc and B446's three files on the lay's tip merged onto the upper's (tsc 0;
5, 12 and 6 passed in 81.61, 90.09 and 68.74 s).

## The sip out of a young idle: the turn inside the guard, and two trials (B), Dec 8, 2026

`guard_hook.py` lays a call of `globalThis.__zzGuard` in sip.ts's clearStandingGlass where it returns true;
`zz.sipstart.test.ts` with `CALLS=1` prints every call. MEASURED ("fold" variant 1, the idle 1 step, the calls
at the draw's end): the grip's weight in the push 0.000, 0.337 and 0.838 on the sip's steps 5, 6 and 7 (the share
0.658, 0.800, 0.910; his hold 48.7 mm short of the glass's middle along x, then 10.6 and 70.5 mm past it; the
ramp `u` 0.000, 0.421, 0.921); the push's direction -0.58, 0.58, -0.58, then -0.29, 0.61, -0.73, then 0.81, 0.15,
-0.57. One call before the mix's end reads the same on every step: his hold 79.9 mm short along x, 33.2 mm in
the glass, moved 43.0 mm straight up (STATED: the fold's last pose kept out of the glass before it is mixed).
- `trial_sipcarry.py` (with `CARRY=1`): the guard's work of the steps before kept for this sip too. Step 7
  stays 85.5 mm; step 8 of the 2-step idle rises from 47.9 to 65.8 mm. NOT taken.
- `trial_ramp.py` (with `RAMP=0.18`, `0.24`, `0.36`): the ramp wider about the same middle, for every call with a
  share between 0 and 1 not just cut. Step 7 of the 1-step idle: 82.5, 80.5 and 78.2 mm (85.5 at 120 mm).
- `mend_sipturn.py`: the mend named to the lead (Report 201; his word B4555): 240 mm, for a sip begun out of an
  idle and mixed with nothing cut only, handed to the guard as one more argument. MEASURED as a scratch, not
  committed, tests/scene.sal.idle-start alone (175.57 s): 0 of 2,200 starts over the bar; 1 failed, 6 passed,
  the failure being row 2's mark ("Expect test to fail"); the nights' line the same to the letter as on db5ca9a3.

## The sip's turn committed (B4555), Dec 8, 2026

`row_sipleft.py` is the change of tests/scene.sal.idle-start (row 2's mark out, the two names out of
NOT_MET_SIP_LEFT, the list kept empty and the row beside it kept; the lead's B4604). MEASURED with it alone on the
tree of 343c71a5 (`-t "row 2, his left wrist"`, 20.48 s): 2 failed, 5 skipped, on a value ("expected 2 to be +0",
both starts 85.5 mm in the sip's step 7). `mend_sipturn.py` now lays the comment in man.ts too. Committed as
32858b4e (first as e9217446 with a sentence that was not so, amended unpushed: between db5ca9a3 and the tree the
red was read on, steptalk.ts differs in comment lines). `proof_sipturn.sh`: the whole Sal set, then the men's two
files, from the clean commit. MEASURED: 61 files, 313 passed, 3 expected fail, 720.56 s; idle-start "0 of 2200
starts"; men.salholdstands 3 passed, 300.08 s; men.salglassbetween 3 passed, 371.11 s. Carried to the lay as
3fe58d32 by `carry_two.sh`; `b446_sipturn.sh` on its merge onto the upper's a9697fba: tsc 0; 5, 12 and 6 passed
in 83.88, 92.27 and 70.51 s.

## His right elbow 7.43 mm at tick 81,919 of seed 3 on the join's line (the lead's B4620), Dec 8, 2026

`run_link.sh <link>` draws tests/scene.sal.body-wholestep `-t "night.first seed 3"` on a detached checkout of a
link; `halve.sh` halves over the first-parent links between 86510875 and 7c35cf9c (24 links, newest first, one a
line in /tmp/zz/links.txt: `git log --format=%h --first-parent 86510875..7c35cf9c`); `read_link.sh` reads a log.
MEASURED: 7c35cf9c red on a value (138.11 s); link 13 (9d52b59b) green; link 7 (b0f2ddb8) green; link 4
(bfc8dcea, the join's merge of the sound's 2c8605bd) red, the same line; link 5 (4dde9326) green. The link moves
no file of Sal's: public/audio/manifest.json and src/sound.

`elbowtick_hook.py` (a reading tool: a print in man.ts by part, and tests/zz.elbowtick.test.ts made from the test
with a print of the night's own reading; window by env LO, HI) and `run_elbowtick.sh <link> <LO> <HI>`. MEASURED
on ticks 81,915 to 81,922: on 4dde9326 he is in "laugh" since 81,864 speaking F1.03, nothing on a way; on bfc8dcea
in "pull in the pot" since 81,876 with ten or eleven stacks on a way. On bfc8dcea at 81,919 stack.Vince.4 (path
81,888 to 81,918) is now standing; the clear's six mixed numbers are those of 81,917 and 81,918 (0.5714 0.2552 0
0 0 0; whole 1 0.5 0 0 0 0); the mix's guard: "false (deepest 1.05 mm against 2.40)" on 81,917 and 81,918, "true
(deepest 3.95 mm against 2.40); taken 0.2422 of the way" on 81,919; after the clear his elbow 7.43 mm, his hold
0.00 mm.

`mend_guardway.py` is the mend (committed as da39f984; man.ts alone): the guard asks of the standing things and of
each thing on a way whose share by step is 1. `run_guardway.sh <link> <seed>`: the mend as a scratch on a link.
MEASURED on bfc8dcea, seed 3's nine rows (140.10 s): 8 passed, 1 expected fail; the elbow over 5 mm on 0 of 1,557
(was 1), over 0.01 mm on 526 (was 527), the largest 1.31 mm. On the lay's 48e751aa merged onto unread-2's
597ff2d5 (local), the file whole: 27 passed, 411.25 s; hold standing 0 and further than his hold 0 on seeds 2,
1987 and 3. `proof_guardway.sh` from the clean da39f984: 61 files, 313 passed, 3 expected fail, 725.38 s;
men.salholdstands 3 passed, 306.21 s; men.salglassbetween 3 passed, 375.99 s. `b446_guardway.sh` on the merge
onto the upper's e46260a8: tsc 0; 5, 12 and 6 passed in 85.70, 93.17 and 69.88 s.
A merge of the long branch itself (not the lay) onto 597ff2d5 conflicts in man.ts's import lines; nothing was run
on it.

## The fold's left arm in his standing glass (the lead's B4694, B4731, B4757), Dec 8 and 9, 2026

The row is fc77bcca (tests/scene.sal.transitions: sal.action.fold.2 and sal.action.fold.3, steps 0 to 11, both
tiers, the hand's mesh 10 mm from the glass's wall and the forearm's skin no deeper than 0.1 mm); red on a value,
"expected [ …(22) ] to deeply equal []". No mend of it is committed; what follows is scratch.

`deep_hook.py` (sip.ts: a switch that turns the standing glass's guard off, and the deepest point of his left arm's
skin handed out) with `guard_hook.py`; `zz.foldlast.test.ts` (the fold's steps 8 to 11 drawn alone, guard on and
off); `zz.foldstrip.test.ts` and `compose_strip.py` (stills from the seat and the sheet of them; the sheet is
c0322332 on sheets/sal-wrist, not here).

`mend_foldlift.py` lays the scratch in man.ts alone (STAGE=trial with switches for the search, STAGE=mend as it
would be committed; FIRST the table's first step; LIFTS metres): his left arm's three turns of the two clips from a
table made once at seating, each step's wrist lifted straight up. `zz.folddbg.test.ts` is a debug of the first
table: his left arm's three bones on steps 7 to 11 with the table off, with a table of zeros, and posed again. `zz.foldlift.test.ts` (B4731): the least
lift by the row's bars. MEASURED: steps 8 to 11, rough 60.13 / 35.25 / 39.88 / 41.81 mm, film 62.31 / 46.25 /
42.25 / 45.31 mm; the table 62.5 / 46.5 / 42.5 / 45.5.

`zz.foldrise.test.ts` (B4757 (1) and (2)): the table begun on step 5. MEASURED with the table baked (FINAL=1),
steps 5 to 11: 19.0 / 31.5 / 41.5 / 63.0 / 46.5 / 48.0 / 50.5 mm. The row's numbers: 0 missed on both tiers. The
guard's calls that moved his arm on steps 0 to 11: variant 0: 0; variants 1 and 2: 1 each on step 8, both tiers
(1.5 mm in, moved 3.0 mm); added room found for step 10 (5.5 mm) and step 11 (5.0 mm), not for step 8 within 6 mm.
His wrist's step, drawn against the file's, variants 1 and 2: step 5 15.7 / 0.3; step 6 15.5 / 0.3; step 7 15.2 /
0.4; step 8 150.1 / 134.2; step 9 100.6 / 110.6; step 10 42.0 / 42.3; step 11 16.6 / 16.0 mm (over 15 mm longer on
steps 5, 6 and 8, by 0.4, 0.2 and 0.9). The wrist above the file's on steps 5, 6, 7: 12.4 / 25.0 / 37.6 mm; 3.3 /
6.8 / 10.3 px from the seat. The table's making at the join: 2.021 ms rough, 1.670 ms film (one reading each).
The glass: the three folds as the clips have them clear by the row's two bars with glass.Sal 57 mm from its place,
by x 44.9 mm and z 35.2 mm.

`zz.foldright.test.ts`: his right arm, the table on and off. The first whole Sal set on the scratch failed
tests/scene.sal.plainchange row 7 twice (his right wrist 115.5 mm on the idle's step 0 after fold variants 1 and
2): in a mix's base pose the wrists' guard ran after the table had laid his left arm. With the guard called before
the lay: 3.0 mm, and his right arm's lines on and off the same. `set_rise.sh`: the whole Sal set on fc77bcca plus
the scratch (STAGE=mend), not a proof (the tree is dirty). MEASURED: 61 files, 314 passed, 3 expected fail, 726.97
s; scene.sal.body-wholestep 27 passed. With `stage_hook.py` and `zz.sipstart.test.ts` (CALLS=1
CASES=fold:1:1,fold:2:1 LAST=9): the sip's steps 6 and 7 out of a young idle 72.3 and 79.0 mm (today 67.7 and
80.5); no call on the sip's base pose.

`gen_strip3.py` makes `zz.foldstrip3.test.ts` from zz.foldstrip (three ways by env PLAN: today, least, rise; steps
4 to 11); `strip3_film.sh` draws film in six runs of four stills (the tool's own limit is 10 minutes);
`compose_strip3.py` makes the sheet (0a74d544 on sheets/sal-wrist, not here).

`why_hook.py` (man.ts: the name of the part a guard's call follows, and the mix read at its half) with
`zz.foldwhy.test.ts` (B4791): what the guard reads on steps 8 and 12 with the table of zz.foldrise. MEASURED: the
clip alone with that table on step 8: his wrist (203.5, 887.6, -470.9) mm, hand 12.6 mm from the wall on rough,
10.7 mm on film. `run_e71.sh`: the seed 3 rows of scene.sal.body-wholestep on the join's e71f625f, a detached
checkout.

`gen_rise4.py` makes `zz.foldrise4.test.ts` (B4791, the third way: the rise begun on step 4). MEASURED with the
table baked (FINAL=1), steps 4 to 11: 22.0 / 33.0 / 40.5 / 47.5 / 63.0 / 46.5 / 48.0 / 50.5 mm. The row's numbers
on the clip alone: 0 missed on both tiers. The guard's calls on steps 0 to 11: variant 0: 0; variants 1 and 2: 1
each, both tiers. The most any step 4 to 12 is longer than the file's: 13.5 mm at step 4. Even rises tried, mm a
step as drawn, steps 4 and 8 over the file's: 10.0: 12.5 / 14.7; 10.5: 13.1 / 13.8; 11.0: 13.7 / 12.9; 11.5: 14.4
/ 12.1; 12.0: 15.0 / 11.3. The table's making at the join: 2.372 ms rough, 1.727 ms film (one reading each). The
sip's steps 6 and 7 out of a young idle (zz.sipstart as above): 72.3 and 79.0 mm (today 67.7 and 80.5).

`mend_foldmove.py` (after mend_foldlift.py: a move in the felt's plane for each step of the table, a two-bone solve
about his shoulder), `grow_hook.py` (sip.ts: the guard's cylinder wider by a switch) and `gen_move.py`, which makes
`zz.foldmove.test.ts` (B4807, the fourth way; ALL=1 tries every move, FINAL=1 reads the baked table). MEASURED on
step 8, away from the axis by (-0.574, -0.819): the guard's calls as it is / with its cylinder 1 mm wider: 0 to 2
mm: 1 / 1; 3 and 4 mm: 0 / 1; 5 to 12 mm: 0 / 0. With 5 mm baked (x -2.9, z -4.1 mm): calls on steps 0 to 11: 0
on the three variants, both tiers; the most any step 4 to 12 is longer than the file's: 14.8 mm at step 8; the
row's numbers on the clip alone: 0 missed; on the pose as drawn: rough step 8 hand 7.0 mm (today 4.2), film step 8
1.0 mm (today 4.9) and step 9 6.4 mm (today 2.4). The table's making: 2.330 ms rough, 1.915 ms film. The sip's
steps 6 and 7: 72.3 and 79.0 mm. With step 8's lift at 67.0 mm in place of 63.0 (one reading): film's step 8 hand
4.9 mm, rough's 10.9 mm, 0 calls, and step 8 16.7 mm longer than the file's.

`gen_strip4.py` makes `zz.foldstrip4.test.ts` (steps 6 to 13 from the seat, today and the fourth way);
`strip4_all.sh` draws rough in one run and film in four runs of four stills; `compose_strip4.py` makes the sheet
(55692e76 on sheets/sal-wrist, not here).

`layers_hook.py` (man.ts: switches that leave out the look on his body, the shoulders' turn and the breath) and
`gen_layers.py`, which makes `zz.foldlayers.test.ts` (B4822 (3)): step 8 of variants 1 and 2, both tiers, the
fourth way baked. MEASURED, rough / film, the hand from the wall: the clip alone 14.7 / 10.7 mm; after the mix
with the idle before (the fold's share 0.978) 12.2 / 6.3; after the breath's rise on his chest (-5.24 mm) 7.0 /
1.0, as drawn. The look, the shoulders' turn (0.00 degrees), the half's shed, the hold's correction and the
standing glass's guard move the hand 0.0 mm. The two tiers' bones are 0.00 mm apart; the nearest drawn point is
92.0 mm over the felt on rough and 86.0 mm on film. `glass_glb.py` reads the drawn glass out of the two
table_props files: 85.0 mm tall and 78.0 mm across x on both; across z 76.8 mm rough, 78.0 mm film.

`run_w60.sh` and `zz.vincewrist.test.ts` with `run_vw.sh` (B4857 (3), ONE trace, no code, read on a detached
checkout of the holds' builder's e965d5e7; nothing of his changed): what makes the longest step of Vince's left
wrist in a night, by tick. `run_w60.sh` runs tests/men.wrists60 there (6 passed, 418.37 s): Vince L's longest
step 58.6 mm on seed 2 (tick 43388), 59.2 mm on seed 1987 (tick 29904), 59.3 mm on seed 3 (tick 81324), rough.
`zz.vincewrist.test.ts` is copied into tests/ for a run and removed after it; `run_vw.sh` runs it once a night
(SEED, LO, HI). MEASURED: each of the three is a going-over from idle-at-the-table.1 step 0 into
show-his-cards.1 (the clip's share 0.200, 0.400, 0.600, 0.770, 0.910, the clip alone from step 5). The clip
alone goes 47.8 mm on its steps 1 and 2 and 56.4 mm on 3 and 4. With this tick's turn of the look's shoulders
and the breath's change taken off by sum, the 12 laid-out steps read 57.7 to 58.2 mm (the lay-out's aim is
58.0 mm, WRIST_AIM_M). The look's turn of the shoulders on the same tick adds 1.2 mm for +0.58 degrees (seeds
1987 and 3), 0.7 mm for -0.83 degrees (seed 2); the breath 0.0 to 0.1 mm. Reach none. The holds' builder's
58.8 mm is STATED by him as read on 539bb1d7 with both joins smooth (seed 2, tick 43384); in steps on e965d5e7
that tick reads 58.4 mm. The film tier is UNKNOWN.
