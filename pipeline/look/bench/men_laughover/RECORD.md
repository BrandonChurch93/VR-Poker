# The laugh laid over an action: record (Dec 6, 2026, Mountain Time)

The lead's B1581 (2), (3); B1651 (3); B1676 (2). Branch `agent/rough-bodies`.
Every line below is MEASURED unless it says STATED or UNKNOWN. Rough tier. No picture here.

## Commits

| commit | what |
| --- | --- |
| 7681c493 | `src/scenes/men/laughs.ts` (the rule), `src/scenes/men/laughover.ts`, `tests/men.laughover.test.ts` (test first), two mends in `src/scenes/sal/puppet/system.ts` |
| 99d5b04b | the hunks in `src/scenes/sal/built/man.ts` and `src/scenes/donnie/built/man.ts` alone |
| 5cfb6e43 | the line that wrote "laugh over" into `order` dropped in both (Sal's scene's builder's reading, 11:00 AM) |

## Read on a commit's own tree (a path-limited copy of `src` and `tests`)

| tree | file | reading | log |
| --- | --- | --- | --- |
| 7681c493 | tests/men.laughover | 9 failed of 9 | logs/laughover.9_failed.7681c493.txt |
| 5cfb6e43 | tsc --noEmit | 0 | |
| 5cfb6e43 | tests/men.laughover | 9 of 9 | logs/joined_laughover.5cfb6e43.txt |
| 5cfb6e43 | tests/scene.sal.joined | 14 of 14; 14,400 frames in the order action, faceAt, applyFace, applyBody, shoulders, breath | same |
| 5cfb6e43 | tests/scene.sal.b707-sip-look (silent lengths) | 4 of 4 in 131 s; Sal's head's largest turn in one puppet step 0.2966 / 0.2482 / 0.2966 rad on seeds 1987 / 2 / 3, bar 0.30 | logs/b707.5cfb6e43.txt |

The first hunk (never committed) read 0.3897 rad on seed 1987 at tick 51744 (0.0144 there with nothing laid):
logs/sal_head.seed1987.first_hunk.txt. Under D2.38 Sal's laugh plays the line's own act `sal.act.D2.38.1`;
the game cut it for idle and the puppet's laugh clip was laid in its place at size 1. Mend: the clip laid goes
on from the laugh he was in (`laidOverOf` gives the drawer that start; the clip is held on its last step past
its end). The unit rows for it (D2.38 Sal, D2.78 Donnie, the laugh cut part way) read 0.2461 rad before the
mend and 0.0888 rad after for Sal: under the bar both times, so that row did NOT fail first; the failing
reading is b707's.

## Read on scratch merges with the join's a06ad906 (local, never pushed)

Conflicts settled the same way each time: `tests/men.headturn.test.ts` the join's side,
`tests/men.lookstand.test.ts` and `src/scenes/men/holds.measured.json` this branch's, then `npm run -s men:holds`.

a06ad906 + 99d5b04b, the men's files, `tests/scene.sal.*`, `tests/join.fans`, `tests/table.carryfan`,
`tests/ui.portraits` (78 files; 10:54 to 11:09 AM): 367 passed, 5 failed, 5 skipped.
logs/merge.a06ad906_99d5b04b.78_files.txt. The five:

1. tests/scene.sal.b798-holdsteps, hand.whole seed 2 (list read): `tick 6688 sip#0 R=64.0mm`, bar 60.
   The same reading on a06ad906 + fa242e42 (logs/merge.a06ad906_fa242e42.b707_b798.txt), so it is not of the
   three commits above. The sip is the same on both trees (sal.action.sip.1, begun tick 6680). On a06ad906
   alone his look is the glass, the shoulders' yaw 0.00 degrees, the step 55.7 mm; on the merge his look is
   Donnie since 6640 and the shoulders' yaw reads 0.00, 1.11, 3.19, 4.55, 5.02 degrees on the sip's first five
   steps (logs/b798.seed2.*.txt). With the laugh laid over and with the action alone the step is the same
   64.0 mm. The looks of that night differ between the two trees from its first tick
   (logs/looks.seed2.hand_whole.*.txt).
2. tests/scene.sal.b707-sip-look (the join's file, 14 rows), seed 3: 26 cut-sip samples, the floor 27.
   The same on a06ad906 + fa242e42.
3. tests/men.lookstand, seed 2: 39, the pin 38; big equals bigOld (39). STATED: moved by 7681c493's two
   puppet mends, by exclusion (the 10:14 run on a06ad906 + 30538ea4 passed this row).
4. tests/men.headturn: five pins differ (seed 2 Donnie 0.2425, seed 1987 Vince 0.2253, Donnie 0.2246,
   seed 3 Vince 0.2400, Donnie 0.2443 rad); the bar 0.30 holds.
5. tests/ui.portraits: the sal-head row (the join's json).

a06ad906 + 5cfb6e43 (11:14 to 11:17 AM): tsc 0; hands.playthrough 6 of 6 (83 s), table.dealjoin 5 of 5
(111 s), shop.economy-stress 12 of 12 (130 s), scene.sal.joined 14 of 14, men.laughover 9 of 9,
scene.men.holds 14 of 14. logs/merge.a06ad906_5cfb6e43.six_files.txt. STATED: the 78 files were not read
again on this merge; it differs from the one above by the dropped line in the two man.ts.

After `npm run -s men:holds` on the merge, sha256: holds.measured.json 43f076b6...affa1, lips.measured.json
b997c3e8...ce069, vince/built/glass.json ab938573...b31fd, donnie/built/glass.json 769923a8...c851f996:
the same four as the holds' builder's.

## The sip's guard (B1581 (6)): built, NOT committed

logs/merge.a06ad906_scratch5e735f9e.with_guard_first_hunk.txt is the same merge with the guard in and the
first hunk (10:33 to 10:50 AM). Against the run without the guard: the chained sha256 of world.game and
world.talk on seeds 2, 3, 1987, the lookstand counts and Vince's and Donnie's headturn numbers are the same
(17 of 18 compared lines; the 18th is Sal's seed 3 head, the first hunk's). Two rows of the guard's own test
fail there: the eyes at rest stand 1.9 mm (Vince) and 11.5 mm (Donnie) from the numbers read on this branch.
UNKNOWN: how many sips the guard keeps in those nights.

## Not done, and open

- Vince's drawer lays nothing (no row of B1581 (2) is his).
- STATED: a line cut part way under a laid laugh leaves the slice in one tick, so the overlay is taken off in
  one puppet step. Not counted.
- The sheet of B1581 (7) is not made.

## Tools (scratch, tsx; a tree's path is the first argument)

tools/salhead.ts (Sal's head's turn per puppet step over a night, with and without the laid laugh),
tools/salholds.ts (Sal's holds' steps in hand.whole, the look and the shoulders' yaw beside), tools/looks.ts
(every new look and action of the three in hand.whole).
