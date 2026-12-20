# VR Poker · B14781 · combined gameplay check

Independent verification, December 20, 2026 (Mountain Time). Detached clean B14780 e3d4a7570ba19a99133d120d137a8199e99e67ba, tree 25377e799c875c945910363373b8f444bb4f95b2. Evidence worktree based on 802f114e207b3ee382032ad9355de4de2dd112cf only. No product or fixture edits, retiming, new pins, deployment or headset claim.

## Provenance

Bundle SHA-256 9262d37ba180a187959b026483ca74f97bea3c624ecf38057f505a3d9830f65d verified; git bundle verify confirmed ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9 and 802f114e207b3ee382032ad9355de4de2dd112cf prerequisites. Fetched refs/heads/lead/b14780-proof locally. Only the following three paths changed from the prior gameplay control. SHA-256:

```
c456a7b3833b917b7071af41fde4546a836a91e4b123730996a57187fb0c13d3  src/scenes/table/onmove.ts
c8ce282f36e307afb9e8ca24e2c15a862bb105369c20847b03aaf42635102c79  tests/pot-flight/geometry.ts
e90042a39fbb765a2f7da3b53b7c49182016ab9c574f5c06a29d0ebebb2dfc74  tests/pot-flight/payment.test.ts
```

Node v20.20.2, npm 10.8.2. Same machine and npm ci dependencies as B14775. Sparse checkout includes runtime and tests, excludes tools/lib/gate-runs. External VRPOKER_REFERENCE_COPY from B14775 (git archive) reverified by sha256sum -c MANIFEST.sha256 and prepareReferences() on combined tree: all 14 configured pictures plus contact sheet. Clean status and 17 GiB free checked before each job. Output logs outside checkout. Times below are wall times, not simulation time.

## Typecheck and replay

- 14:20:14: npm run typecheck exited 1 in 21.955s. See typecheck.log. Sparse checkout omitted the tracked dependency kit/notes/third_reader/backed22.ts. Included it by git sparse-checkout add. 14:20:48: same command passed, exit 0 in 18.848s (typecheck2.log).
- 14:21:10: npm run determinism -- --preset hand.draw --seed 1 passed all 6 checks, exit 0 in 99.126s. Two fresh loads matched over 720 ticks, 16,542,511 characters. State grouping and all rough 640×360 frame tests passed. See determinism.log and stock determinism.json (default agent field, clean commit e3d4a7570). This is the hand.draw control, not a whole-hand, whole-night or hardware-headset render.

## Other commands started

In Bash from the same clean checkout with TZ=America/Boise, NO_COLOR=1 and VRPOKER_REFERENCE_COPY set. First three commands started 14:20:14, the fourth 14:22:56. Separate single-worker Vitest jobs. Shell timeouts are external wall guards only.

```sh
timeout 40m ./node_modules/.bin/tsx tests/night-deck-strict/proof.ts
timeout 40m bash -ec 'for m in capture autopilot; do date -Is; ./node_modules/.bin/tsx tools/lib/gate-night.ts --mode "$m" --seeds 1987,1988,1989 --timed list --out "../out/81/$m.json"; done'
shopt -s nullglob
timeout 32m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/pot-flight/payment.test.ts tests/paid-stamps tests/table.{money*,pot*,bought-pot,paid*,allin-refunds,change-call,changelands,debit-tick,owed-reserve,startmoney,stacks*,slideback,far-wager,exit-refund,awardride,award-early-pickup,heldaward,heldpush,pilesapart}.test.ts tests/cash-takeback tests/floor-cash-visible tests/replay-order
timeout 28m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/men.reserve-payment.test.ts tests/table.{reserve-price,reserve-wager,rollroutes,topuppay,topupante,refund-column,quarter-flight,dealclear,fanclear,glassplace,freeplace,handsteps,price-grip}.test.ts tests/bowl-clearance tests/stray-stack-deadline
```

## Whole-night comparison

Strict passed 6/6 at 14:26:07 (353.324 s, exit 0); stock gate passed 6/6 at 14:26:30 (376.668 s, exit 0). Both used 772 manifest items, 635/657 voice lengths and 597 word timings retained. All three machine outputs matched B14775 commit 0ea641874f894e6053f29f2c68b5143467de44ec byte for byte with cmp, not just by outcome. Run node compare.mjs here to repeat the same pairwise checks as B14775. SHA-256:

```
520131aee6befe42477b3c3b2f7b3af58268cf3df28665c9ff7aecfa8adae163  strict.jsonl
0e1779373a54c3f6d6333e3d6eb40ec06b40456ac9013a072678f79af2ef0ab4  capture.json
46ee238285bfaf23ccacb0b47e6f7c8713138526a27860bd9fae352e57be7acc  autopilot.json
```

| Both modes | Hands | End tick | Happenings | Player dollars | Lines | Reason |
|---|---:|---:|---:|---:|---:|---|
| 1987 | 23 | 121132 | 1729 | 840 | 645 | left |
| 1988 | 16 | 94328 | 1336 | 660 | 507 | left |
| 1989 | 17 | 102720 | 1449 | 240 | 549 | left |

Strict: 636,366 decks from tick zero inclusive, 33,091,032 individual legal unique card observations. Stock: 636,360 post-step decks. No deck, stuck or line-repeat faults. Event counts and end fields compared, not full event traces.

## Focused payment and stamp proof

Independent focused run 14:26:33–14:29:51, exit 0 in 197.980s (focus.log). All seven tests passed. Both tiers: Vince's six-stack raise released at tick 61080 and landed over 61093–61100; longest step 59.2284 mm. Donnie's ante released at 81692, landed at 81711, longest step 58.2627 mm rough / 58.2547 mm film. No held, prop, collision, bounds or sweep faults; reverse-order reads and ledger equality passed. Sal's ante, call and raise stamp cases passed.

The broader run started with long award tests, so the following independent batches also ran inside its time window. No stock cases changed.

```sh
timeout 24m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/pot-flight/payment.test.ts tests/paid-stamps
timeout 21m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/table.money*.test.ts tests/table.{startmoney,paid*,allin-refunds,change-call,changelands,debit-tick,owed-reserve,far-wager,exit-refund,heldaward,heldpush,pilesapart}.test.ts tests/cash-takeback tests/floor-cash-visible tests/replay-order
timeout 21m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/table.{pot*,bought-pot,slideback}.test.ts
```

## Stock checks: failures retained

**Not all green.** The 14:29:55 pot and obstacle run passed 74/74 in eight files, exit 0 in 486.225 s (pot.log). This includes potstep, pot-glass, potfree, potheap, potpushed, potsplit, bought-pot and slideback. The separate reserve suite reported five failures in the unchanged tests/men.reserve-payment.test.ts:

- Donnie, both rough and film: expected two stacks at tick 62317; found zero.
- Vince, seed 93: expected one landed stack for the 78636 case; found zero.
- Vince, seed 1987, both rough and film: expected six stacks at tick 61189 with mvSince 61188; found zero. The event-located payment proof for these IDs observed mvSince 61012. These tests use different setups; the latter does not prove the former or explain all failures.

No expectations were moved or disabled. Raw interim stock logs include these messages. Additional ledger-only subset started 14:38:09 within the original cash window because the earlier batch was still exercising lengthy award and hand scenarios:

```sh
timeout 13m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/table.{startmoney,moneydrop,paid*,allin-refunds,change-call,changelands,debit-tick,owed-reserve,far-wager,heldpush,pilesapart}.test.ts tests/cash-takeback tests/floor-cash-visible tests/replay-order
```

## Closeout at 14:52:14 MT

The short direct controls below started at 14:44:41 while the long suites were on other cases. No pins, fixtures or code were altered.

```sh
timeout 7m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/table.{startmoney,moneydrop,paid*,allin-refunds,change-call,debit-tick,owed-reserve,heldpush}.test.ts tests/cash-takeback tests/floor-cash-visible tests/replay-order
```

| Raw log | Exit | Seconds | Passed | Failed | Status |
|---|---:|---:|---:|---:|---|
| focus.log | 0 | 197.980 | 7 | 0 | 4 new pot-flight + 3 existing paid stamps |
| pot.log | 0 | 486.225 | 74 | 0 | 8 stock files |
| reserve.log | 1 | 1296.234 | 164 | 5 | 15 stock files passed, reserve-payment failed |
| direct.log | 1 | 304.684 | 43 | 2 | 11 stock files passed, 2 failed |
| cash.log | 124 | 1920.121 | 148 | 0 observed | 32-minute cap, incomplete |
| money.log | 124 | 1260.106 | 53 | 0 observed | 21-minute cap, incomplete |
| ledger.log | 124 | 780.081 | 5 | 0 observed | 13-minute cap, incomplete |

All three partial runs stopped within table.pilesapart.test.ts. Batches overlap: do not sum them. No credit for any unfinished suite. The two other original failures:

- tests/table.debit-tick.test.ts:99:20 expected house lighter debit at tick 10572; observed 10688, one stack, 10 dollars. Later assertions were not reached.
- tests/cash-takeback/withdrawal.test.ts:135:24, live second press: air. Seed 96 ante, stack.You.14, immediate second press followed by 120 ticks. Expected ranking_card; grip recorded house_card. Subsequent assertions were not reached.

No private checkout edits. Clean status after guards. No retests of failed assertions.
