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

This checkpoint certifies only typecheck and hand.draw. No result inferred from progress.
