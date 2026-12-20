# B14869 · single-parent verification

Independent detached sparse checkout. No changes to the lead branch, product, fixtures, clocks, thresholds or configuration. External archive of the approved reference subtree from 802f114e2 was checked against the manifest and prepareReferences before preparation. No approved originals checked out.

- Exact fetched commit: 2e4a0c8cf539cc4177abd76f31b5770db9599a67
- Only parent: 802f114e207b3ee382032ad9355de4de2dd112cf
- Tree: da2de69cdf2eb560c7e28160082d4b583b0f6519
- src: b9d1942220e0c52b4f73c750959b73efbf734d9c
- tests: e74e4bf22b572a264858463aa1b4444554cc80ad

git diff --exit-code from private 80e8edded8b3ae80a6eaef1cef437c3bfdd13a62 was empty. git diff --check against the single parent passed. identity.log ends with SHA-256 of git diff --binary --full-index HEAD^ HEAD, matching the independent B14862 delta.

check.sh requires B14869_OUT (external logs), VRPOKER_REFERENCE_COPY (external approved copies), EXPECTED_TREE (above). It checks the exact clean commit, free bytes and termination against 2× each estimate. One Vitest worker. Estimates in seconds: install 120, both shader tiers 540 (rough 240, film 300; unmodified internal timing), player build 180, strict host 180, determinism 120, typecheck 60, changed files 720.

included.log lists every changed *.test.ts file apart from the parked tests/pot-flight/payment.test.ts and tests/pot-flight/single-grip.test.ts. Their geometry.ts helper is not a test file. No rerun or clearance of reserve, pot-flight, wager, price or owed faults. The frozen darts fixture from a different checkout was not overlaid.
