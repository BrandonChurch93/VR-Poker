# B5906 (4): the one scratch build 675acb13 and each own file alone on it (sal2; written 11:15 AM MT, Dec 10, 2026)

Labels: MEASURED (I ran it; the command stands by it), STATED (another's word, or my read of a file with no run), UNKNOWN.

## Short result

- Disk: 1,763 MB before the chain, 1,736 MB after it (floor 1,200). MEASURED: df -m /.
- Build 675acb13351239a0b3fe3e478397f75696d4b1e6 (branch agent/sal2-keys-open-hand-trial, parent 45814ad0; src/scenes/sal/built/man.ts +7 -0 alone): NOT MET by name. Bars (M3) and (M7) NOT MET; (M1), (M2), (M4), (M5), (M6), (M8) MET.
- tests/scene.sal.keys-part.test.ts: 16 rows, 10 red, 6 green (45814ad0: 12 red, 4 green).
- The other 104 own files, each alone: 96 files green, 8 red; 491 rows: 460 passed, 19 failed, 12 expected fail.
- Of the 8 red files, each read alone on 45814ad0 too: 6 read the same rows with the same numbers; world.sal.bodymask reads the same row with the tree's sum of man.ts changed, as the file changed; scene.sal.body-wholestep reads 7 red of 27 on both with ONE ROW SWAPPED (below). That swap is the build's one new red.
- Nothing placed, named or offered. No bar, pin or limit moved, no row reworded, no test line added. No second build.

## The bars (kit/notes/sal2/PLAN.b5906.md, pushed in 1cada6cc before any line of the build) and what was read

Each run once. Tree on 675acb13, FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men. Chain: scratch/b5906.mrun.sh, then b5906.mrun2.sh and b5906.mrun3.sh (the chain stopped by me twice, 9:35 AM and 10:26 AM, to read a red file on 45814ad0 at once; a file cut by the stop was read again whole).

| bar | read | |
|---|---|---|
| (M1) npx tsc --noEmit | exit 0 | MET |
| (M2) (c) night 7, rough and film | 0 ticks over 30 mm; 8.0 mm at the touch, furthest, and at let go | MET |
| (M3) (c) night 3 | 1 tick, 30.7 mm; at the touch 31.9 mm (26.1 seen from above, 16.5 over); let go 8.0 mm | NOT MET, as forecast |
| (M4) probe, nights 7, 3, 11, 13, 12, 14, (f)/(g) rough (film) | 0/1 (0/1), 0/0, 0/0, 0/0, 0/2 (0/11), 0/0: as 45814ad0 | MET |
| (M5) the 4 green rows stay green; (h), (g) night 7, (i) night 7 not worse | green; (h) 98.1 / 106.4 mm, (g) and (i) unchanged | MET |
| (M6) the hold's and elbow's steps | hold's step 20.5/31.2/56.3/27.1/25.9/53.8 mm; hold's miss from the place asked 0.2/28.6/0.4/0.0/0.1/0.3 mm (was 33.5 to 40.4); elbow's step 106.4/98.1/413.9/175.5/125.4/446.4 mm; elbow under the felt 1/0/0/2/0/0 ticks | MET |
| (M7) each own file alone reads as on 45814ad0 | body-wholestep: one row swapped | NOT MET |
| (M8) tests/table.keysend.test.ts | 1 red (K2: 53,613 against 53,609), 2 green, as on 45814ad0 | MET |

Commands: `npx tsc --noEmit`; `npx vitest run tests/scene.sal.keys-part.test.ts`; `KM_MODE=abs KABSN=0 KM_SEEDS=7,3,11,13,12,14 KM_TIERS=rough,film bash kit/notes/sal2/scratch/b5906.away.sh`; `npx vitest run tests/table.keysend.test.ts`; `npx vitest run <file>` for each own file. Prints: prints/b5906/print.build2.keyspart.whole.txt, print.build2.six-nights.txt, print.build2.keysend.txt, own.build.txt, own.base.txt, runs.state2.txt.

Night 3's leftover in (c), by the age-by-age print of 45814ad0: the elbow stands still from age 25 and the hold stops short with the arm at its length. Whether the clip or the lean's most: UNKNOWN. The lean's change is not built (B5845 (2)).

## The one new red: tests/scene.sal.body-wholestep.test.ts (27 rows; 7 red, 20 green on both commits)

Six red rows are the same rows with the same numbers on both (the keys' part moving the holds and the elbow off whole steps, seed 3). One row each way (MEASURED: diff of prints/b5906/rows.build.scene.sal.body-wholestep.txt and rows.base.scene.sal.body-wholestep.txt):

- RED on 675acb13, green on 45814ad0: "night.first seed 3: ... inside the box of a stack he has won (another man's id), drawn standing in his stacks' place as the table draws it": 6 ticks; deepest 2.76 mm in stack.You.12 at tick 101194 (age 30); 2.67, 2.63, 2.67, 2.06 mm at ages 25, 26, 28, 29; 2.45 mm in stack.Vince.6 at age 32. Bar 2 mm.
- GREEN on 675acb13, red on 45814ad0: "... inside the box of a stack of his standing on the table (B1344 (3))": on 45814ad0 4 ticks, deepest 2.99 mm in stack.Sal.3 at tick 101191.

Cause, STATED by the read: with the open hand the hold comes down 29 mm lower from age 23 (the lift for the curled tips no longer holds it up), so the forearm, cuff and hand pass lower over the money he has won. Which part of the arm it is: UNKNOWN (the row prints the stack, not the part). No mend made.

## The other 7 red files (none the build's)

| file | red / rows | the red | on 45814ad0 |
|---|---|---|---|
| scene.sal.idle-sipcut | 4 / 6 | row 1 four times: hand_R 78.8, hand_L 102.9, hold R 76.8, hold L 104.5 mm | same rows, same numbers |
| scene.sal.lip-rim | 1 / 6 | film lower lip, edge-joined vertices part by 3.19 mm against 3.0 | same |
| scene.sal.rough-lid-dots-and-crease | 2 / 3 | rough R outer upper lid 1 dark dot px against 0; rough R rim p10 129.66 against 98 | same |
| world.sal.bodymask | 1 / 4 | the film Lab record row: man.ts's sum in the record is not the tree's | same row; the tree's sum differs as man.ts differs |
| scene.sal.b2701-iris-lower-arc.browser | 2 / 2 | film eyeR and eyeL notch 2 px against 1; rough eyeR 2 px | same |
| scene.sal.lid-rim.browser | 1 / 1 | blink half, eyeL: rough 189.5 against film 174.2 + 15 | same |
| scene.sal.lower-lip-step.browser | 1 / 1 | F1.03 f124 film steepest 8-column fall 12 px against 7.9 | same |

MEASURED: scratch/b5906.cmp.sh (the rows, the assertion lines and the printed numbers of both logs, compared whole). The same numbers stand in my older prints: idle-sipcut, lip-rim, rough-lid-dots in the unit print of c43575a4; b2701, lid-rim, lower-lip-step in the browser print of 47016648 (6:54 AM today). Whose these six are and why: not read here, UNKNOWN. On my list of reds by name before today: idle-sipcut row 1 and the film Lab record row; the other five are added as found.

## Each own file alone on 675acb13 (MEASURED; one line a file, as the chain wrote it)

keys-part: 10 failed, 6 passed (16), read apart.

```
tests/scene.sal.actions-props.test.ts exit 0 | Tests 5 passed (5) | 9:18:45 AM
tests/scene.sal.all-clips.test.ts exit 0 | Tests 3 passed (3) | 9:19:04 AM
tests/scene.sal.audio-and-perf.test.ts exit 0 | Tests 2 passed (2) | 9:19:19 AM
tests/scene.sal.b1000-cigar-return.test.ts exit 0 | Tests 1 passed (1) | 9:19:24 AM
tests/scene.sal.b1000-rest-hand.test.ts exit 0 | Tests 2 passed (2) | 9:19:29 AM
tests/scene.sal.b1197-cut-sip.test.ts exit 0 | Tests 2 passed (2) | 9:19:31 AM
tests/scene.sal.b1813-sip1-looks.test.ts exit 0 | Tests 6 passed (6) | 9:19:35 AM
tests/scene.sal.b2518-brow-fold-nostril.test.ts exit 0 | Tests 3 passed (3) | 9:19:37 AM
tests/scene.sal.b2763-eyeball-radial-guard.test.ts exit 0 | Tests 3 passed (3) | 9:19:38 AM
tests/scene.sal.b707-sip-look.test.ts exit 0 | Tests 16 passed (16) | 9:26:35 AM
tests/scene.sal.b720-hand-rule.test.ts exit 0 | Tests 5 passed (5) | 9:27:22 AM
tests/scene.sal.b798-holdsteps.test.ts exit 0 | Tests 4 passed (4) | 9:27:53 AM
tests/scene.sal.b931-gather.test.ts exit 0 | Tests 6 passed (6) | 9:28:33 AM
tests/scene.sal.befores-keep.test.ts exit 0 | Tests 2 passed (2) | 9:28:36 AM
tests/scene.sal.befores-knocks.test.ts exit 0 | Tests 1 passed (1) | 9:28:43 AM
tests/scene.sal.body-wholestep.test.ts exit 1 | Tests 7 failed | 20 passed (27) | 9:35:29 AM
tests/scene.sal.cigar-drawn.test.ts exit 0 | Tests 7 passed (7) | 9:43:23 AM
tests/scene.sal.collar-cap.test.ts exit 0 | Tests 4 passed (4) | 9:43:32 AM
tests/scene.sal.collar-yield-edges.test.ts exit 0 | Tests 2 passed (2) | 9:43:34 AM
tests/scene.sal.collar.test.ts exit 0 | Tests 3 passed (3) | 9:43:35 AM
tests/scene.sal.concurrency.test.ts exit 0 | Tests 2 passed (2) | 9:43:44 AM
tests/scene.sal.draw-cost.test.ts exit 0 | Tests 5 passed (5) | 9:48:14 AM
tests/scene.sal.ended-pace.test.ts exit 0 | Tests 5 passed (5) | 9:48:17 AM
tests/scene.sal.engine-integration.test.ts exit 0 | Tests 2 passed (2) | 9:50:07 AM
tests/scene.sal.fold1-one-track.test.ts exit 0 | Tests 1 passed (1) | 9:50:10 AM
tests/scene.sal.handsteps.test.ts exit 0 | Tests 10 passed (10) | 9:51:29 AM
tests/scene.sal.head-cost.test.ts exit 0 | Tests 16 passed (16) | 9:51:58 AM
tests/scene.sal.head-nod.test.ts exit 0 | Tests 6 passed (6) | 9:52:24 AM
tests/scene.sal.head-seat.test.ts exit 0 | Tests 2 passed (2) | 9:53:01 AM
tests/scene.sal.head-serve.test.ts exit 0 | Tests 2 passed (2) | 9:53:08 AM
tests/scene.sal.head-slice.test.ts exit 0 | Tests 25 passed (25) | 9:54:09 AM
tests/scene.sal.head-takeoff-calledoff.test.ts exit 0 | Tests 6 passed (6) | 9:54:15 AM
tests/scene.sal.head-takeoff.test.ts exit 0 | Tests 2 passed (2) | 9:54:22 AM
tests/scene.sal.headsteps.test.ts exit 0 | Tests 2 passed (2) | 9:54:30 AM
tests/scene.sal.headsum-once.test.ts exit 0 | Tests 4 passed (4) | 9:55:04 AM
tests/scene.sal.idle-sipcut.test.ts exit 1 | Tests 4 failed | 2 passed (6) | 9:56:09 AM
tests/scene.sal.idle-start.test.ts exit 0 | Tests 7 passed (7) | 9:59:23 AM
tests/scene.sal.jaw-open-parity.test.ts exit 0 | Tests 3 passed (3) | 9:59:25 AM
tests/scene.sal.joined.test.ts exit 0 | Tests 14 passed (14) | 9:59:47 AM
tests/scene.sal.k4-brow-and-skin.test.ts exit 0 | Tests 4 passed (4) | 9:59:49 AM
tests/scene.sal.laugh-line-at-start.test.ts exit 0 | Tests 3 passed (3) | 10:00:00 AM
tests/scene.sal.laugh-look.test.ts exit 0 | Tests 9 passed (9) | 10:01:16 AM
tests/scene.sal.laugh-stop-headstep.test.ts exit 0 | Tests 4 passed (4) | 10:01:29 AM
tests/scene.sal.lid-edge-and-glint.test.ts exit 0 | Tests 8 passed (8) | 10:01:32 AM
tests/scene.sal.lifecycle.test.ts exit 0 | Tests 4 passed (4) | 10:01:49 AM
tests/scene.sal.lip-rim.test.ts exit 1 | Tests 1 failed | 5 passed (6) | 10:01:50 AM
tests/scene.sal.lip-seam-parity.test.ts exit 0 | Tests 2 passed (2) | 10:01:52 AM
tests/scene.sal.loading.test.ts exit 0 | Tests 7 passed (7) | 10:01:54 AM
tests/scene.sal.money-top-landing.test.ts exit 0 | Tests 2 passed (2) | 10:01:55 AM
tests/scene.sal.mouth-drawn.test.ts exit 0 | Tests 4 passed (4) | 10:02:20 AM
tests/scene.sal.pbr-and-budget.test.ts exit 0 | Tests 4 passed (4) | 10:02:26 AM
tests/scene.sal.pitch30-clearance.test.ts exit 0 | Tests 2 passed (2) | 10:03:09 AM
tests/scene.sal.places.test.ts exit 0 | Tests 3 passed (3) | 10:03:12 AM
tests/scene.sal.plainchange.test.ts exit 0 | Tests 4 passed (4) | 10:03:17 AM
tests/scene.sal.played.test.ts exit 0 | Tests 7 passed (7) | 10:03:19 AM
tests/scene.sal.rough-albedo-card.test.ts exit 0 | Tests 1 passed (1) | 10:03:20 AM
tests/scene.sal.rough-cull.test.ts exit 0 | Tests 1 passed (1) | 10:03:21 AM
tests/scene.sal.rough-lid-dots-and-crease.test.ts exit 1 | Tests 2 failed | 1 passed (3) | 10:03:23 AM
tests/scene.sal.rough-shape-parity.test.ts exit 0 | Tests 2 passed (2) | 10:03:24 AM
tests/scene.sal.serve-step.test.ts exit 0 | Tests 2 passed (2) | 10:03:43 AM
tests/scene.sal.serve.test.ts exit 0 | Tests 10 passed (10) | 10:04:30 AM
tests/scene.sal.sip-glass.test.ts exit 0 | Tests 5 passed (5) | 10:04:50 AM
tests/scene.sal.slerp-alias.test.ts exit 0 | Tests 1 passed (1) | 10:04:52 AM
tests/scene.sal.slice-keys.test.ts exit 0 | Tests 1 passed (1) | 10:04:55 AM
tests/scene.sal.smoke-stress.test.ts exit 0 | Tests 4 passed (4) | 10:05:09 AM
tests/scene.sal.smoke-track.test.ts exit 0 | Tests 3 passed (3) | 10:05:14 AM
tests/scene.sal.smokecaption.test.ts exit 0 | Tests 8 passed (8) | 10:05:19 AM
tests/scene.sal.steptalk.test.ts exit 0 | Tests 6 passed | 3 expected fail (9) | 10:05:20 AM
tests/scene.sal.sync-fan.test.ts exit 0 | Tests 2 passed (2) | 10:05:37 AM
tests/scene.sal.takeoff-fingers.test.ts exit 0 | Tests 2 passed (2) | 10:05:44 AM
tests/scene.sal.takeoff-onehold.test.ts exit 0 | Tests 2 passed (2) | 10:05:56 AM
tests/scene.sal.takeoff-slide.test.ts exit 0 | Tests 2 passed (2) | 10:06:02 AM
tests/scene.sal.takeoff.test.ts exit 0 | Tests 3 passed (3) | 10:06:04 AM
tests/scene.sal.tier-switch.test.ts exit 0 | Tests 2 passed (2) | 10:06:13 AM
tests/scene.sal.transitions.test.ts exit 0 | Tests 5 passed (5) | 10:06:33 AM
tests/scene.sal.vr-and-resilience.test.ts exit 0 | Tests 3 passed (3) | 10:06:39 AM
tests/scene.sal.walkhome-cutters.test.ts exit 0 | Tests 34 passed (34) | 10:09:34 AM
tests/scene.sal.walkhome-seeds.test.ts exit 0 | Tests 11 passed (11) | 10:13:27 AM
tests/scene.sal.walkhome-table.test.ts exit 0 | Tests 1 passed (1) | 10:13:36 AM
tests/scene.sal.walkhome.test.ts exit 0 | Tests 4 passed (4) | 10:13:47 AM
tests/scene.sal.wrist.test.ts exit 0 | Tests 3 passed (3) | 10:13:53 AM
tests/scene.sal.wristjump.test.ts exit 0 | Tests 5 passed (5) | 10:14:20 AM
tests/world.sal.bodymask.test.ts exit 1 | Tests 1 failed | 3 passed (4) | 10:14:53 AM
tests/world.sal.bodymask.whole.test.ts exit 0 | Tests 2 passed (2) | 10:15:40 AM
tests/world.sal.browband.test.ts exit 0 | Tests 2 passed (2) | 10:15:42 AM
tests/world.sal.eyewhite.test.ts exit 0 | Tests 2 passed (2) | 10:15:43 AM
tests/world.sal.sockets.test.ts exit 0 | Tests 8 passed | 5 expected fail (13) | 10:17:15 AM
tests/scene.sal.b2611-brow-holes.browser.test.ts exit 0 | Tests 4 passed (4) | 10:21:24 AM
tests/scene.sal.b2617-laugh-eye-opening.browser.test.ts exit 0 | Tests 4 passed (4) | 10:23:18 AM
tests/scene.sal.b2701-iris-lower-arc.browser.test.ts exit 1 | Tests 2 failed (2) | 10:25:14 AM
tests/scene.sal.b2712-laugh-pupil-hidden.browser.test.ts exit 0 | Tests 2 passed (2) | 10:30:27 AM
tests/scene.sal.blink-slit.browser.test.ts exit 0 | Tests 1 passed (1) | 10:32:52 AM
tests/scene.sal.closed-lid-colour.browser.test.ts exit 0 | Tests 1 passed (1) | 10:34:49 AM
tests/scene.sal.closed-lid-spread.browser.test.ts exit 0 | Tests 1 passed (1) | 10:36:26 AM
tests/scene.sal.collar-fold-dark.browser.test.ts exit 0 | Tests 1 passed | 1 expected fail (2) | 10:38:05 AM
tests/scene.sal.collar.browser.test.ts exit 0 | Tests 8 passed | 1 expected fail (9) | 10:40:18 AM
tests/scene.sal.eye-glint.browser.test.ts exit 0 | Tests 6 passed | 2 expected fail (8) | 10:49:43 AM
tests/scene.sal.eyewhite-film.browser.test.ts exit 0 | Tests 1 passed (1) | 10:52:00 AM
tests/scene.sal.laugh-flap.browser.test.ts exit 0 | Tests 1 passed (1) | 10:54:06 AM
tests/scene.sal.lid-rim.browser.test.ts exit 1 | Tests 1 failed (1) | 10:57:05 AM
tests/scene.sal.lower-lip-step.browser.test.ts exit 1 | Tests 1 failed (1) | 10:59:42 AM
tests/scene.sal.rough-lid-wedge-block.browser.test.ts exit 0 | Tests 1 passed (1) | 11:01:15 AM
tests/scene.sal.under-eye-color.browser.test.ts exit 0 | Tests 2 passed (2) | 11:04:50 AM
tests/scene.sal.whole-blink.browser.test.ts exit 0 | Tests 1 passed (1) | 11:07:30 AM
```

## STATED by the first table's builder (mail, 10:56 AM), on 45814ad0, not on this build

83 of 86 table files passed, 3 rows red of 1,050: table.fansteps and table.loosesteps (red on bfa3d3fa itself, his) and table.keysend K2 (red on 8c675a58 with the same two numbers). I asked him nothing.

## Not read

No picture drawn of the build; how the open hand looks: UNKNOWN. Ages 31 to 84 of (h): UNKNOWN. The row shown twice (the null row) on my next sheet: still owed.
