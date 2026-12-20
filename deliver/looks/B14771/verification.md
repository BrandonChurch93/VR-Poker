# B14771 — two reserve grips paid together

December 20, 2026, Mountain Time. Product `agent/pot-flight-b14771`, commit `05e1634f7a0d81d3f42a8f6badfa99817d4a96e2`, tree `47bb4b589c0fb4505e953a352d3096783288d782`. The parent is `ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9`. The evidence branch is separate. This is a Node gameplay and drawing-geometry check, not a filmed, headset, pixel or quality review.

## What collided

Vince's raise was found by the ordered stamped IDs stack.Sal.12, stack.Vince.13, stack.Vince.12, stack.Donnie.11, stack.You.8, stack.You.11. In the measured capture the action began at 61012. The grips touched at 61028 and 61036. Both released at 61080 as two distinct columns with centre heights of 755, 749 and 743 mm each. The independent clearance calculation put all six centres at 801 mm on the third through fifth steps after release. Horizontal projection alone was not the problem: 108 pairs across ticks had positive volume overlap. Face-to-face contact at 6 mm is legal.

The higher landing in a pair can arrive before the lower one. The drawing now moves both grips together while separating them into layers ordered by the destination height, retaining the vertical order within each grip. It turns and spreads the pieces only after vertical separation, then brings the lower piece under its cover in time for the first touchdown. A final slide within the gap between heap spots ends on each piece's own tick. The fallback remains in place for incompatible or incomplete groups, short routes, rolls broken in hand and taller standing obstacles. No new world fields or changes to held poses, cash movement or clocks.

## Replay

Use Node 20.20.2, Vitest 4.1.12 and the lockfile. The sparse checkout excluded references. The approved tree was archived under out/ap before use; the copied manifest passed 15/15, configured keys 14/14. V1, T and H3–H5 were read as copies. VRPOKER_REFERENCE_COPY points to the verified copy, not to a protected path.

Run the same added tests on both trees, with only tests/pot-flight added to the original. For the separate script, run from the tree being measured and set PROOF to this proof directory. Each test or script registers all three givers with the shipped bodies, reads the sound list and starts night.first in capture mode with autoplay. The final command intentionally reproduces the partial-giver setup.

```sh
node_modules/.bin/vitest run tests/pot-flight --maxWorkers=1
node --import tsx "$PROOF/trace.mjs" rough 1987
node --import tsx "$PROOF/trace.mjs" film 1987
node --import tsx "$PROOF/trace.mjs" rough 3
node --import tsx "$PROOF/trace.mjs" rough 3 partial
```

Baseline, 195.24 s: 2 passed, 2 failed. Both tiers failed on Vince with 108 in-group pair-ticks, 130 uncleared stack-pair intervals and three endpoint contacts against roll.Vince.0 on the first tick alone. No held or outside stack intersections. Both Donnie tests passed with Sal's giver registered.

Final-code result, rough and film Vince: zero of all three counts per tier. The separate trace measured 10,380 stack intervals and 7,200 prop intervals per tier from release through the last landing, including already settled members. Uncertified prop intervals fell from six to zero. Sweeps use linear centre travel and interpolated rotations, with recursive separating bounds on flat stack boxes and flat/disc prop proxies. An uncleared interval is not necessarily a collision; this does not model the full meshes or independently simulate a between-tick physics state.

The 88 reads ended at 61100. In original ID order the pieces landed at 61096, 61100, 61098, 61093, 61098, 61097 on both trees. The largest step was 59.2284 mm including the held portion, first step alone at most 58 mm. Before/after SHA-256 values in both tiers (only the wrist matrix differs between the tiers):

| Trace segment | Original and revised unless specified |
| --- | --- |
| Nonempty game happenings through the last landing | 2ac521e1be114b73f2264eef562d838787ac79f315e5f0806c10b704011d4f9f |
| Complete game state and all physical stacks and rolls in window | 4aa0f988139b24bf511c5f44a17499397f4199ffc4589623c939f41f433b1963 |
| Visible IDs after away/man and hidden filtering | e4de1816892e409d9308847d5e503efa62cd8b9cfae56d82bcc9f22f43550447 |
| Drawing records through release | 735b3cd56f5c847e78343548bbafc1d650feba9b099ca23ee5459bac79cb9afc |
| hand_R world matrix, rough | a6bfc6a52c26cfd795f93af940631c6182ad5aa1fd3a23d8ad692f6627cc03c6 |
| hand_R world matrix, film | 2aae7fbd1f5e795fb2f49205f1626f86e6cafd7a05e5ea6fe652e916161514b0 |
| Landing positions and rotations | dde6385e2655816b6bd85400a0319c01ba4996f84079c66fe27e9dc0c691e924 |
| Flight only, original | f89ac1efb9f2e381a60e2baed037cd8e8a0f967eacba27e47b879c220639305b |
| Flight only, revised | cd90ac937b5dff26f1a02810094050d71dc240bddf303aa9f24ba1722c2014b0 |

## Original-commit reproduction record

Detached ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9, product unchanged. The extra tests are byte-identical to those committed on 05e1634f7, not a modified version of the historical reserve-payment test. An early setup failed before discovery because a local copy included line numbers. The corrected files matched SHA-256 on disk on both trees: geometry.ts c8ce282f36e307afb9e8ca24e2c15a862bb105369c20847b03aaf42635102c79, payment.test.ts e90042a39fbb765a2f7da3b53b7c49182016ab9c574f5c06a29d0ebebb2dfc74. trace.mjs SHA-256 e5f6f2f0576f3e0c99a4f07aa5b50d8c31c732fbf30c52fca149b4db35c222ad.

Vitest original run, 2:13:44 PM MT, durations in ms, selected output:

```text
× Vince reserve raise, rough 36841
✓ Donnie reserve ante, rough 59018
× Vince reserve raise, film 35401
✓ Donnie reserve ante, film 57964
Test Files  1 failed (1)
Tests  2 failed | 2 passed (4)
Duration  195.24s
tests/pot-flight/payment.test.ts:120:53
```

The failed assertion asked for empty held, prop, inside, outside and swept lists. The first three positive-intersection rows on each tier were stack.You.8 / stack.Donnie.11, stack.You.11 / stack.You.8, and stack.You.11 / stack.Vince.13 on 61081. The three props were stack.Donnie.11, stack.You.8 and stack.You.11 against roll.Vince.0 on that tick. The last uncleared interval was stack.You.8 / stack.Vince.13 ending at 61100. First step maxima in the standalone trace: original 0.05800000000000003 m, revised 0.05799999899999999 m. The largest held-or-released step on each revision was 0.05922837157984339 m. These rows and the digest table above are transcribed summaries, not stored frames.

| Product | Tier | Held | Inside | Outside | Props | Uncleared stack intervals | Uncleared prop intervals |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| ee3ba0e0a | rough | 0 | 108 | 0 | 3 | 130 | 6 |
| ee3ba0e0a | film | 0 | 108 | 0 | 3 | 130 | 6 |
| 05e1634f7 | rough | 0 | 0 | 0 | 0 | 0 | 0 |
| 05e1634f7 | film | 0 | 0 | 0 | 0 | 0 | 0 |

## Product commit and joined checks

On 05e1634f7, npm run typecheck passed. Vitest at 2:17:01 PM MT with the same command and unmodified new files: 4/4 passed in 238.25 s. Vince rough 46,741 ms; Donnie rough 75,817 ms; Vince film 38,589 ms; Donnie film 67,972 ms. Donnie max step was 58.2627 mm rough and 58.2547 mm film on both revisions. No landing tick was rescheduled, and the release tracker read exactly two touch groups for Vince and one for Donnie.

Product Git blobs: onmove.ts 70697175410d6d0af56314d30adb74910a14117d, geometry.ts 5be7618408143fadede7a19ec0314bff362ffb66, payment.test.ts b86f55886cec890d5079654def4fab594f5cbb0a. The detached scratch join was B14769 73cac81a8 plus this code, tree 7ce06b6dc82b8358c0012bbf06f1433835087b2b. B14767 802f114e2 plus this code produces a different tree, 25377e799c875c945910363373b8f444bb4f95b2 (merge-tree calculation only). The three payment blobs match. The differences are in handback.ts, stack-lift.ts, tests/handback-lift/contact.test.ts and tests/lift-path/oblique.test.ts. No private parent was pushed.

## Separate Donnie observation

In the two-giver setup, stack.Vince.14 was touched by Donnie at 81664 and released at 81692. Sal's next ante, stack.Vince.29, had a world path from 81695 and action stamp 81696. Without Sal's giver, that stack crossed Donnie's at 81709–81711, including Donnie's landing, leaving three positive-volume pair-ticks and three uncleared intervals. This partial setup remains unresolved. With Sal's actual hand registered, .29 still stood at approximately (-261, 809, -283) mm during Donnie's landing. The two bodies did not cross then. No production exception for this fixture. Historical reserve tests and their timing pins remain untouched.

## Unmodified controls and remaining red cases

On 05e1634f7 the final review ran 93 distinct Vitest cases in 14 files: **87 passed and 6 failed**, counting the four new cases once. No claim of a full-suite pass. The 25 tests in the separate scratch join are not added to that count.

Final controls on 05e1634f7, 72/72 passed in 218.59 s:

```sh
node_modules/.bin/vitest run --maxWorkers=1 tests/table.awardride.test.ts tests/table.heldaward.test.ts tests/table.paid-call.test.ts tests/table.drawto.test.ts tests/hands.reader-pickup.test.ts tests/table.moneydrop.test.ts tests/game.night.test.ts tests/core.test.ts tests/table.paidnow.test.ts tests/landing-input tests/table.startmoney.test.ts
```

The award control reported 20 Vince raise stacks, all 20 with a hand's steps and none alone. No step over 60 mm (largest 59.2 mm), no touch or ride bone further than 60 mm (largest 46.5 and 49.2 mm), no hold further than 30 mm (largest 12.5 mm). Counts by file in command order: 1, 16, 2, 1, 5, 3, 23, 9, 1, 6 and 5. The 23 night tests include the same-seed byte comparison. During development an earlier 12-file run with table.handsteps and held-stack-return instead of hands.reader-pickup passed 91/92 in 407.13 s: the retained night fixture was omitted from the sparse checkout (ENOENT out/night/nights.json). Restoring the four committed files under out/night resolved that setup problem, without editing or regenerating any fixture. That development run is excluded from the final total.

Unmodified historical controls on 05e1634f7, 11/17 passed and 6 failed in 222.96 s:

```sh
node_modules/.bin/vitest run --maxWorkers=1 tests/men.reserve-payment.test.ts tests/cash-takeback/withdrawal.test.ts
```

| File and line | Observed, not repinned |
| --- | --- |
| men.reserve-payment:137 | Donnie at 62317, both tiers: 0 stacks instead of 2 |
| men.reserve-payment:221 | Vince action 78636: 0 landed instead of 1 |
| men.reserve-payment:277 | Vince 61189, both tiers: 0 stacks instead of 6 |
| cash-takeback/withdrawal:135 | live second press in air: house_card instead of ranking_card |

These match the earlier B14754 baseline record; the two test files still have Git blobs f5afc9f666ae278e9e41bcded9db0ada07e802ac and f37aaabe419517825088085bfeb694ce4b6b5c67. This comparison does not prove the cause of those failures. The current physical checks do not replace those assertions.

Private B14769 plus 05e1634f7 in the detached worktree, 25/25 passed in 285.12 s:

```sh
node_modules/.bin/vitest run tests/pot-flight tests/floor-cash-visible tests/return-lift tests/lift-path tests/handback-lift --maxWorkers=1
```

The five files passed 4, 5, 13, 1 and 2 cases respectively. The joined release and landing stamps matched the product test. These are measured fixtures and bounded paths, not a proof of clearance for every possible hand, action cut, moved prop or seed.
