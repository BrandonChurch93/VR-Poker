# B14784 · Shop recovery and hand continuation

Independent Phase 6 check of the unmodified gameplay commit `e3d4a7570ba19a99133d120d137a8199e99e67ba`, tree `25377e799c875c945910363373b8f444bb4f95b2`. The evidence branch starts from public `802f114e207b3ee382032ad9355de4de2dd112cf`, not the tested branch. No product, test, fixture, or timing edits.

## Provenance

- Bundle SHA-256 `9262d37ba180a187959b026483ca74f97bea3c624ecf38057f505a3d9830f65d`; Git verified both prerequisites. Fetched only the proof ref and checked it out detached.
- Archived the approved subtree from the public base into an external copy. All 15 manifest entries passed there, including the contact sheet; all 14 configured key filenames exist. Used the absolute copy path for VRPOKER_REFERENCE_COPY.
- Clean sparse checkout, Node 20.20.2, npm ci --no-audit --no-fund, Vitest 4.1.12. Logs outside the checkout. Run each file separately with `./node_modules/.bin/vitest run tests/shop.<suite>.test.ts --maxWorkers=1 --reporter=verbose`, at most two processes at once.
- Initial collection attempts (joined-comeback twice, section7-joined once) stopped before running tests because the sparse checkout lacked tracked audio/FORMAT.json. Included that file from the same commit and verified the worktree stayed clean. These are setup failures, not assertion results.

## Engine checks

shop.comeback passed 4/4 (3.28 s). It exercises five protected kinds at the return deadline, an unreachable keys case waiting for the home spot to leave view, timed effects, and a disturbance loop. The last test uses separate game and shop engines, a supplied wallet, direct actions and invented displacement IDs. It advances the recovery clock explicitly and only requires two or more distinct disturbance stages. It cannot establish paid, physical, or next-deal coverage.
