# B14754 — independent joined return verification

December 20, 2026, Mountain Time. This branch starts at public ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9 and contains evidence only. All candidate checks used a separate clean sparse worktree at b97633f7cc0f7a36bbd3d3faf1212b8134a8ce0a, tree a9fd21dc52c97a92d38c8965bd18067d3263a182.

**Result: 293 passed, 6 failed across 299 distinct tests in 38 files.** The six failures reproduce on the public base. The focused floor lift and shader checks pass. Separate physical probes below found post-release overlaps on both revisions. This is not an all-green result or a whole-suite, quality, headset or production assessment.

## Inputs

- Bundle SHA-256 62fa8b89e261457a2049e1ce4558855b92112c47a80de9566f0d1067f1f51c5d. Git bundle verification succeeded against 829d2e05386e10d86e8c17aabca164c74467c51c and a951fb86ba51bd598e413539e071c51be9aacb1d.
- External archive copy under out/refsCopy, tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. Strict SHA-256 manifest 15/15; configured distinct basenames 14/14. Consulted V1, T, H3–H5 on copies. VRPOKER_REFERENCE_COPY pointed outside the test worktree.
- Node 20.20.2, npm ci --ignore-scripts --no-audit --no-fund from the root (123 packages), Vitest 4.1.12. No test, script, pin or product edits. At least 5 GiB free before each run.
- npm run typecheck passed. First sparse setup omitted seven required JSON files (TS2307); included original body, Sal, Vince presets, FORMAT and PARTS JSON and reran without changing source.

## Original shader run

`./node_modules/.bin/vitest run tests/room.shaders.test.ts --maxWorkers=1`, without other files in its run, passed 2/2 in 305.62 s. Chrome for Testing 159.0.8154.6, software WebGL2. Unchanged test SHA-256 8d3a497fcef639116215e996905de6ac1c41d6b06126a00e573ada15528fea3a.

| Tier | Compiled / linked | Wall RGB | Shader / console shader / GL errors | Active print slots |
| --- | --- | --- | --- | --- |
| Rough | 142 / 71 | 117,84,60 | 0 / 0 / 0 | 6 |
| Film | 216 / 108 | 116,83,59 | 0 / 0 / 0 | 6 |

Both reported print_1, made.1, picture true, share 1, drawn 1. This covers the tested room and photo paths, not every view.

## Focused run

`./node_modules/.bin/vitest run --maxWorkers=1 tests/floor-cash-visible tests/return-lift tests/shop-under-live` passed 38/38 in four files, 24.25 s. Counts: visible 5, lift 13, schedule 10, reach 10. A preceding unsupported --silent invocation stopped at argument parsing before running tests.

The two table tiers checked the original stack ID and one drawn instance at each of ticks 1509–1601, matching its physical centre within 1 micrometre. The fixture checks unchanged pending action, step, pot and player value. The last held pose is world tick 1557 (path step 1556); 1558 is airborne. A simultaneous unstamped top-up at the same coordinate was not drawn at release. These are instance checks, not pixel visibility or headset checks. Shop scheduling used fake audio, not a listening test.

## Payment, input and unchanged comparison

Here and below, Vitest means `./node_modules/.bin/vitest run --maxWorkers=1`. The 11-file run added these selectors: `tests/table.paidnow.test.ts tests/table.topupways.test.ts tests/table.topup-then-paid.test.ts tests/table.paid-call.test.ts tests/men.keyfloor tests/cash-takeback tests/landing-input`. Result: 57/58 in 336.56 s. Keyfloor 35/35 across five files, landing-input 6/6, the four paid/top-up files 6/6, withdrawal 10/11.

The two failing files below are identical Git blobs across candidate and public base. Reran reserve-payment by itself on both clean commits, and withdrawal alone on the clean base. All six failures match on both commits. They remain failures; neither their cause nor a fix is established.

| File and line | Check | Expected | Observed on both |
| --- | --- | --- | --- |
| cash-takeback/withdrawal.test.ts:135 | live second press: air | ranking_card | house_card |
| men.reserve-payment.test.ts:137 | Donnie 62317, rough and film | 2 stacks | 0 |
| men.reserve-payment.test.ts:221 | Vince 78636 | 1 landed | 0 |
| men.reserve-payment.test.ts:277 | Vince rail 61189, rough and film | 6 stacks | 0 |

Withdrawal blob f37aaabe419517825088085bfeb694ce4b6b5c67, 10/11 both. Reserve-payment blob f5afc9f666ae278e9e41bcded9db0ada07e802ac, 1/6 both. The air test stops at grip identity, before its later balance assertion.

Broad batch: 285 passed and those same six failed in 33 files (31 passing), 1021.67 s. Only the six additional tests in four paid/top-up files and the two shader tests were added to its counts above; repeated tests and probes are not added. Exact command:

```sh
./node_modules/.bin/vitest run --maxWorkers=1 tests/floor-cash-visible tests/return-lift tests/shop-under-live tests/men.keyfloor tests/table.landing tests/table.refused tests/cash-takeback tests/held-stack-return tests/stray-stack-deadline tests/landing-input tests/night-end-cash tests/paid-stamps tests/men.reserve-payment tests/table.topuppay tests/table.money tests/table.stackband tests/table.startmoney tests/table.rollbreak tests/table.potfree tests/hands.covered-stack tests/hands.clear-stack-lay tests/hands.last-stack
```

## Do the missing reserve moves occur elsewhere?

Yes for the exact six-stack raise. The other controls identify only seat, timing and count, so the alternatives below are candidates rather than unique historical matches. No control was repinned.

Separate in-memory Node/tsx state trace on the candidate: register seatMen("rough"), readTheList(), startNight with night.first, mode capture, autoplay true. Step one tick at a time to game.over. For the named seat, group each stamped stack by mvSince and mvKind for ante, bet, call and raise; read mvNth, mvOf, ID, mvFirst and stepsOnMove. No calls to drawAt or changes to the world. This checks occurrences, not finger contact, layer clearance or trajectories at the new times.

- Seed 1987, Vince: 54 groups to tick 121132. At the old read tick 61189 Vince was idle. The raise was stamped at mvFirst 61009, mvSince 61012 rather than 61188. In nth order: stack.Sal.12, stack.Vince.13, stack.Vince.12, stack.Donnie.11, stack.You.8, stack.You.11, exactly the expected six. First observed step touch/release 61036/61080. An earlier six-stack raise at 38984 involved different IDs.
- Seed 3, Donnie: 63 groups to tick 101237. At 62317 he was fixing his hair. Sixteen consecutive groups match all sixteen counts at a uniform offset of -168 ticks. Starts: 62148, 63904, 65532, 67292, 68056, 69076, 70876, 72508, 73132, 74740, 76768, 77544, 78972, 81636, 82868, 83600. Counts: 2,1,1,2,2,1,2,2,2,1,2,1,2,1,1,1. First call: stack.You.14 and stack.You.13, observed touch/release 62172/62196. Contact windows do not all shift by the start offset.
- Seed 93, Vince: 44 groups to tick 112223. At 78637 he was idle. Nearby same-count alternatives in pin order: 77948 ante 1, 91056 ante 1, 99972 ante 1, 102440 call 1, 104556 call 2, 105812 ante 1, 109188 call 1, 110680 call 2. The first used stack.Donnie.5. This is not a uniform offset and other one-stack actions also occur; matching amounts alone cannot prove identity.

## Physical contact at the observed actions

Separate external Node/tsx probe, not a changed test or substitute pass. Loaded original fingertip mesh, rectangle, overlap and swept-clearance helpers and used drawAt, drawnOnMove, stepsOnMove and actual touch/release stamps. The first probe setup stopped before measurement because the local TypeScript package did not expose transpile; the external loader used installed esbuild for the geometry helpers. Final probe SHA-256 280baaf9fdfb679487cb8e65c2fc441611eef54040b6b23367ac2ce8047316a6. Tested both tiers on candidate and rough on untouched ee3ba0e0a. The base rough results matched candidate rough, including the overlap findings. Seed 93 was not assigned a replacement action or a physical verdict.

| Seat, seed, tier | Held stack-ticks | Top gap reads | Landed | Max wrist step mm | Max stack step mm | Max pad distance mm |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Vince 1987 rough | 294 | 98 | 6/6 | 58.570 | 59.228 | 24.156 |
| Vince 1987 film | 294 | 98 | 6/6 | 57.783 | 59.228 | 26.635 |
| Donnie 3 rough | 652 | 436 | 24/24 | 59.105 | 58.299 | 12.221 |
| Donnie 3 film | 652 | 436 | 24/24 | 59.110 | 58.291 | 12.299 |

Both tiers stayed inside 60 mm step and 30 mm hold/pad bounds; maximum absolute top-gap error below 0.00023 mm relative to 0.5 mm. No within-group pair overlapped while held. This does not clear post-release travel:

- Vince 61012: sorted by mvNth, the first three touch at 61028 (step 3) and the next three at 61036 (step 5), all release at 61080. The earlier list-order observation above was from the second group. Both bottom stacks met felt height. **108 overlapping pair-ticks after release per tier** within the six, counted separately as in the original test. This is not a count of unique collisions.
- Donnie 81636: the one-stack ante, stack.Vince.14, released at 81692. **Three outside overlap ticks and three uncleared sweep intervals**, against stack.Vince.29 at 81709–81711, per tier. No within-group post-release overlap or reversal. Across all sixteen actions, 19 nonstack contacts on release per tier (glass/roll) and one after release: stack.You.13 against glass.Donnie at 62197. These observations do not establish a cause or a fix.

## Independent path probes

With one table drawer per tier, loaded the shipped table GLBs in Node and revisited the first pickup from cloned states in this order: L, L, L+1, L-1, L, end, L+1, L, end, L-1, L. Also read the fresh grab at both L+1 visits. Each tier produced 13/13 single rows matching the physical centre within 1 micrometre, with exact repeated matrices, and hid a simultaneous top-up for all 7/7 reads through launch. These are repeated state seeks, not a browser timeline or hand tracking test.

Node with --import tsx, in memory, seed 1987. Started one loose player pile stack at height 0.003, exit 0, pickup 100, horizontal coordinates (1.667, 0.97), (-1.177657, 1.218568), (0.717031, -1.350301). Launch L was 140, 150, 140 respectively. From cloned pickup snapshots, direct stepPaths to L, L+1, L-1, L, end, L+1, L-1, L, end matched the complete stack after sequential stepping in 27/27 comparisons. The release flag was true at L only. A grab was denied through L and accepted after L. Each pre-grab balance was one stack and zero pot. An initial ad hoc assertion used dollars instead of stacks; corrected the probe's units, not the product or repository tests.

At each of L-1, L and L+1, tested payment, direct placement and forced dark terminal settlement independently: 27/27 left no stackLiftEnd. **Cleanup caveat:** six prelaunch placements (direct or terminal) retained stackLiftTicks and wait coordinates with path false. On the first start, forced placement at L-1 and a fresh grab retained the inert fields until payment. The same probe on unchanged ee3ba0e0a lacked those fields. Both kept stack.0, moved table to hand to air and shifted one stack from player to pot, with identical positions after payment through L+1. The replacement path cleared the fields. No demonstrated visible or accounting fault; this does not establish how often forced settlement coincides with a lift in normal play.
