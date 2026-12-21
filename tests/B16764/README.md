# B16764 — Rocket release and collision wakeups

Both +60 checks pass on lead/join-b16754 c8fb65b5cbd8d41a52350034afdc02fa7865448e (tree 983b64dcc22d7e2b5a65860b61fa6acdfd94b4bc). The [joint run](final64.log) records each exact test name, elapsed time, command and input hashes. Rocket 5/5, contacts 3/3, sparse TypeScript exit 0. No product, config or test edits.

## Observations

- At launch tick 1344, bought.1 goes away with zero velocities, no holder or grip, gripBlend 0, and stays unheld for 384/384 steps. lastHeld = bought.1; letGoAt = stageSince = 1344; stage = 0. thing, thingInHand and thingFrom are null; twoStage, wrapped and levelHeld are false.
- At tick 1345 only more.stageSince and more.letGoAt differ (1344 vs 1345). At +60 those times persist and the only additional difference is more.seen.solids: 192.9578567228496 vs 220.69080862192175. Both exactly match the port sums. Donnie ducks only on launch (G4.18, headY 0.5181802115319318 vs 1.2647661741027683).
- With matched surroundings, only more.stageSince and more.letGoAt differ at +60 (1344 vs 1345). Both solids values match the same geometry. No raw dice sum printed by the rocket tests.
- Sal's rising head and an offsetting die leave the old combined key unchanged at 246.29900555008888. Neither mode skips; both yield the same whole hand state and 190.3 mm gap. Separate movement, waking, settling, absent vs zero and JSON restoration checks pass. This does not establish immunity to collisions within one key.

## Starts — 2026-12-21 America/Boise

1. 09:55:39 sparse setup and prior evidence review, estimate/cap 180/360 s, projected 1 GiB. Detached tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 verified.
2. 09:56:20–09:56:29 [incomplete collection](guard64.log), 75/150 s, projected 0.5 GiB. Contacts 3/3, no rocket cases collected: sparse checkout omitted audio/FORMAT.json. TypeScript reported the same missing import. Both exit 1.
3. 09:56:43–09:57:04 authorized final start, 90/180 s, projected 0.5 GiB. Included the tracked JSON (blob 32db6a0b515180eb46200ead3eaf40f857f2bd29), verified inputs, sparse tsc and both files together, single worker, no retries. Vitest 09:56:48, 15.39 s. Detached checks 15/15 before and after. Free space exceeded 5 GiB plus growth throughout.

Logs strip ANSI colors. Raw SHA256: guard64.log 585ec53423a0655e7aa3acdc7c1699d0c307633580667275ac6b8bdb9493840a; final64.log 9aa815f926d87d625985f72628abd6306f8cc16aede9e970182016c1a0404aec.

## Prior evidence, not rerun

- [B16646](https://github.com/BrandonChurch93/VR-Poker/blob/6d4ad0697bf43354da3abab9660c9e9aba0c85b4/tests/B16646/combined.log) on 2e602d67086cfc51983c3cb6ac78d2d198446e10 saw 299.0180641294543 and 326.75101602852635 instead. Rocket test blob 28d40913e6254852cb8fe37ed391943dfe96fea0 unchanged.
- [B16691](https://github.com/BrandonChurch93/VR-Poker/blob/c8fb65b5cbd8d41a52350034afdc02fa7865448e/tests/B16691/README.md) split keys in d713e6f0d656126d9af0ca8d1ff4db6628a6260b. Contacts blob 8c4c770c46e872cad2f7b321b46b7ecdd23fde5f unchanged.
- [B16748](https://github.com/BrandonChurch93/VR-Poker/blob/566a9a641f80a65a1c06351e2391e8a01c0cf03e/tests/B16748/guard.log) already showed rocket passing on 3621e09e0629250c6bf2147fc239e8b9a985725f. [B16756](https://github.com/BrandonChurch93/VR-Poker/blob/dbc1fc9eff7ec077c28e4cec45e304042f53f995/tests/B16756/join.log) reported TypeScript status 0 on this join.
