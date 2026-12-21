# B15299 · Wait for a real view

Base 4c5c05c8b1826f096d7e87c891a751f6b481bfe8. Test c7c6142e78be1231b85276636518192ab2b5e8b2 (blob 690403c18290a2d8ac17477196f9a53ef5abdaff both runs). Clean feature head c6ac62359714de3edad43c8ea5dc8df87c20ac53. Do not integrate the evidence commit.

Kit 13 §7 requires a gap and a clear view. A stock lighter is replaceable (§5 and config.shop.alwaysComeBack), not a permanent return. The existing test for a previously gripped, closed, unclaimed stock lighter is unchanged. Darts protect only the exact piece, not its two siblings. No timer, clock, physics or order change. Passing no head to stepBroken withholds sight only; settling, emptying a broken vessel and ordinary owner return work still run. A handover marker is not compared with the current tick: a fade copies that marker even as the tick advances.

## What ran

Fresh regression, not a rerun of the desktop dart route, Vince confiscation or watch. Joined engine night.later, scripted purchase and autoplay hand, one real $20 debit and settlement. Stock bottle drop starts at a fixture pose, then the actual solver breaks it on tick 130. Floor placement and grip stamps for the stock lighter and served darts are fixtures. The viewer uses readHeadsetFrame → headsetSource → sessionInputs → hands and table systems. Fade sample reproduces the API's desktopEyesInput forwarding, not a rendered fade. Mouse pendingPickup is a supplied input, not a physical screen trajectory, simultaneous two-hand mouse claim or Quest result.

| Input tick | Before | After |
|---|---|---|
| 5960 missing viewer | shards disappear | remain drawn by the vessel predicate |
| 5961–62 repaired / missed callback serial | already away | still shards |
| 5963–64 desktop break / frozen replay | stock lighter disappears on break | lighter and shards stay |
| 5965 observed toward | both already away | both stay |
| 5966 observed away | both already away | both cleared |
| 5967 pending left and right | both paid darts disappear | both stay |
| 5968 left canceled | both already away | only left cleared |
| 5969 right canceled | both away | right cleared too |

The untaken third dart stays throughout. The test asserts stage none on entry to every listed tick. The interrupted immediate return to XR with an invalid viewer is a separate producer concern, not tested here.

## Execution

Task estimate 8 min, cap 16; 16 GiB free. Vitest 4.1.12 starts 1 and 2, identical commands, estimate 50 s each / cap 100. Red exit 1 (12.34 s; one case, 11 assertion failures), green exit 0 (12.96 s). Native TypeScript 7.0.2 focused start 1 estimate 30 s / cap 60: exit 0, empty output. No stock suites. Sparse checkout, no local vite.config.ts.

```sh
timeout 100s node_modules/.bin/vitest run tests/B15299/cleanup.test.ts --maxWorkers=1 --testTimeout=60000
timeout 60s node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client src/scenes/table/acts.ts src/scenes/table/index.ts tests/B15299/cleanup.test.ts
```
