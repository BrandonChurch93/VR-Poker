# B14856 · Independent Phase 7 candidate check

MEASURED: detached commit `48ea4a95ad19caf1baacacb18dd1ef4c7dc4767b` has tree `9361a51e565bfea0eae1d12b62a5473e8684f7e2`. Base `802f114e207b3ee382032ad9355de4de2dd112cf` has tree `b8b7c1f291d4efbf9c901b0ff5a01db9542f629b`. This branch carries evidence only. No product commit, private parent chain, bundle or test replacement is published.

## Reconstruction

Verified the B14816 bundle (SHA-256 bce202dac76fc8e163c6508960ba0a23cf2512b56889a0e6b84714ef9cad1e44) and Git prerequisites. Its d5fe7e2f6 tree was 3af59edb00bb6b89ee82fc558a1339cdb6ed2c63. Checked each subsequent first parent and automatic merge tree against B14826 receipt.log lines 2–10 at 9a3e8f1eb, B14845 d77369045.commit and 0126c8078.commit at 854d7fa51, B14847 join.commit at 545207265 and B14848 join.commit at 256bfcbf3 (second parent 3945ac780). All exact. See identity.log for the complete object IDs and raw path delta.

Externally archived the base approved tree with no original in the checkout. All 15 manifest checks and all 14 configured names passed. The candidate carries the identical approved subtree. Used the external VRPOKER_REFERENCE_COPY, shipped assets, npm ci --ignore-scripts --no-audit --no-fund, and an isolated detached checkout for each side. check.sh enforces clean status, target tree, disk and 2× wall cutoff; typecheck.log is a preflight refusal on an untracked cache link, before any test ran. The link was moved outside, then the stock command ran once (typecheck-clean.log).

## Delta

The full candidate adds 16 files under tests (15 suites and one helper); no pre-existing test changes. delta.log lists each count and SHA-256. No B14769 commit is among the added ancestors; no other source paths, tools, limits, configurations, audio or shipped models differ. No claim that every historical failure has been fixed.

| Modified path | Scope |
|---|---|
| src/hands/sources/mouse.ts | Empty approach to high purchase, ranking support and latch |
| src/scenes/table/beer.ts | Position of fresh upright beer at case extraction |
| src/scenes/table/onmove.ts | Separation of reserve layers in flight and at landing |
| src/shop/hears.ts | Dice flight ownership, pour episodes and held beer attribution |
| src/shop/system.ts | Supply engine configuration to the pour reader |
| src/shop/touch.ts | Require empty-finger clearance before rearming a tap |

The **calculated, not separately tested** product-only tree is `1869c4c14749b39ebb8e7443efb709c20b04dd07`. Constructed via git mktree --missing with the candidate src entry and every other top-level entry from the base. Verified no diff outside src from the base, no diff outside tests from B14848, and git diff --check clean. product.log records that projection, including the base tests subtree, raw patch digest and six-file stat. No product-only commit was made.

## Desktop

MEASURED on the local, unmodified build:play package: build exit 0, stock typecheck exit 0 and all six default determinism checks passed. The 128-file local player index matched B14848 byte-for-byte. The browser opened the local player with seed 1987, clicked Sit down, and sent browser key presses. Mode live, rough scene, autoplay false. Starting at tick 44 the stock vrPoker.step(1) clock advanced between decisions, as opposed to waiting for software WebGL in real time. No game-state writes, reset, preset override, move injection or capture replay. This is not a claim about real-time speed, a headset, or playing through physical card gestures.

| Input tick | Key | Observation |
|---|---|---|
| 3569 | A | Ante, $200 to $190, pot $30 to $40 |
| 4444 | Space | Check before draw |
| 5096 | D | Keep all five |
| 6335 | A | Call two stacks, $190 to $170 |
| 6987 | S | Show. Vince wins the $120 pot |
| 8775 | A | Next ante paid at 8776, $170 to $160, pot $30 to $40; deal pending by 8836 |

seat1.ndjson records the decision sequence; each key is on the observation after the key. seat2.ndjson includes the following ante event. seat-ante.jpg shows the first seat and seat-second.jpg the next hand (the second browser screenshot timed out, so this is a crop of the same visible browser via desktop screenshot). No public server or deployment.

## Original tests on both checkouts

Each checkout returned 16 passes and three failures across the same three complete input files. QA5, HANDBACK and AssertionError lines extracted in order have identical SHA-256 on both sides (corroboration.log). The held-lines negative control was isolated by title, not the other 12 tests. Its first launch on each checkout lacked the tracked pipeline/sound/lib/decode-ms.json file (see *-held.log). Only that sparse path was added; both *-held-decode.log runs reached the unchanged assertion.

| File under tests | Parent and B14848, identical failed comparison |
|---|---|
| cash-takeback/withdrawal.test.ts:135 | Air second press: house_card rather than ranking_card |
| men.handback.test.ts:132 | Returned stack.You.12 in 76 ticks rather than 180 |
| hands.qa5-whiskey.test.ts:245 | glass.You and bought.1 clink at 2022 not 2018 |
| livesound.heldlines.test.ts:169 | Older two wants: zero later lines held, expected positive |

The supplied four failures are present on the base. No new blocking difference was found in the measured scope. This is not a full green suite. No reserve-payment, pot-flight, wager, owed or price replays and no historical house-card retries.

## Corroborated checks

Separate local input sweep: 50/50 across eight files (rank-arm, rank-interrupt, dice-hearing, dice-recheck, shop-release-intent, pour-episodes and empty-approach). candidate-extra.log.gz contains the complete unabridged verbose log.

Read and verified the independent B14848 records at faeedfa2950f71b99516090244d2f5235a9f35e4, deliver/looks/B14848. The raw join body hashes to our exact private HEAD. Its seven JSON reports show 30/30 passed, including both room shader tiers and a developed print. Its 14-check strict host result passed on the already-built package (cleanBuild false denotes --skip-build, stamp changes empty). These are corroborated, not a second shader run here.
