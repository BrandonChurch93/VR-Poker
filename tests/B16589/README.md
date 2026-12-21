# B16589 — loose firecracker limit

Parent 3b257458e3fafa1b0c8d85255aaf470ec4b51d70. Combined status **nonzero**. The focused regression and five stock files passed, as did full TypeScript checking. One stock suite failed while loading its instrumentation, before its four checks ran. Three starts, no retries.

## Measurement

The shop-system fixture creates two real $20 ledger orders and supplies served hand poses, settled grips, a head pose and resting table/floor states. It exercises both trigger readers, order lookup, creation and table spawning via stepBought. It supplies the throw release and landing rows in the separate flight case. This is not a full physics run or an audible playback test.

- Baseline: at tick 1225, after turning away, all 20 made singles remained live. None were away. The rule in kit/13-SHOP.md:41 and config.shop.maxLooseOfAKind requires nine remaining. Three failures in eight: removal of 11, subsequent removal after looking back then away, and removal of the oldest resting single while another is airborne.
- Candidate: same tick, made.1 through made.11 away, made.12 through made.20 live, no crackers sound. Reversed list order did not affect oldest-first order. Checks cover the nine-item limit, visible, held, airborne, awake, on-path and newly contacted singles. A real landing reader consumed the simulated throw once, not as part of retirement.
- The original red test is retained byte-for-byte in red.test.ts.txt. Its last flight assertion about the source was never reached: the earlier cleanup assertion failed first. The original expected a raw thing UID in a published sound event. The revised test checks that exact UID in the internal hook and separately verifies the public kind and exact point, as required by the existing placement mapping. It also adds a fresh-contact case. See assertions.diff. No baseline failure assertion, stock file or limit was changed.

## Implementation scope

Only src/shop/engine.ts changed in production. It counts live, detached singles independently of their parent orders, using madeToRetire on the player's current view. After both grips, physics and throw handling, the same ID must qualify on two consecutive ticks. A fresh release or contact, motion, pickup or renewed visibility cancels removal. The table's takeAway runs first; only a confirmed away entity loses its live membership. No detonation, history edit, new sound, random draw, change to string stock, or change to quarter handling.

## Attempts

1. Setup, estimate 60 s / hard 120 s, +512 MiB: 3.719 s, exit 0. Fresh ignored copies by original blob ID, all 16 identities and 15 manifest entries verified. New sparse worktree, existing dependencies, no install. Initial free 16243982336 bytes.
2. Baseline, 120/240 s, +512 MiB: 5.918 s, exit 1, free 15793213440 bytes.
3. Combined, 240/480 s, +1 GiB: 173.480 s, exit 1. Free 15715082240 bytes before Vitest and 15715078144 before TypeScript.

    node_modules/.bin/vitest run --project unit tests/B16589/singles.test.ts --maxWorkers=1 --retry=0 --no-color
    node_modules/.bin/vitest run --project unit tests/B16589/singles.test.ts tests/shop.finite-string.test.ts tests/shop.crackers.test.ts tests/loose-cracker/flight.test.ts tests/hands.mouse-single.test.ts tests/shop.quarters-cap.test.ts tests/shop.syncworld-alloc.test.ts --maxWorkers=1 --retry=0 --no-color
    npm run typecheck

Combined: Vitest exit 1; 57 passed, 4 skipped, 6 of 7 files passed. Focused 9, finite-string 6, crackers 6, flight 3, mouse-single 1, quarters-cap 32. Typecheck exit 0.

Stock tests/shop.syncworld-alloc.test.ts:234 calls loadCounted during beforeAll. Its import map at lines 55–85 omits ../core/pat-contact and rejects it at line 98. The original parent already imports that module at src/shop/engine.ts:5. No import changed. No baseline execution of this suite was performed. The quiet-tick allocation, old snapshot immutability, 56 changes, and key mutation checks were not reached.

## SHA-256

    98c9231e281325f59a45d3d43968bc7bdd0da3c904f1f42b8293b6f122fb5d91  setup.log
    fb7ab46893f37af2fb66b527ffb419b383ee5953c59ac1f8b1289ee324044efc  red.log
    041ea908b6e03f2637ace0906a2e10396158e825c44e91b8dff49289cb3eb40a  red.test.ts.txt
    f280d5d78623c772b4eff74792da19d469111db9bfa5e320549d0eb1094ad8f4  combined.log
    44dea5a2262ad8f5cf587f2869a4b18ee2396d6d0b2f2ce234e6feafd6e67c00  assertions.diff
    7318220c74d8b8e566417af1ef36f3ea63d7bc43d57ad982b2ac268012728f60  singles.test.ts
    60fa428a1d80f459e40531843f62e791496e2513a6bb977431048900bdacae40  src/shop/engine.ts
