# VR Poker — B14764 baseline

Clean commit b6690b03daf5dd725210b168870a3bc27e5b5b9b, tree 79bff5dd35bc919de52df65373e73cc6821c962e. Bundle SHA-256 ac00f0e8d39d6bc76bac14a666e881306c11daae98695c58c86a8663035ec56f. The verified copy of approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 covered all 15 files and all 14 configured keys.

The initial sparse checkout lacked the pipeline JSONs imported by the game. After adding the pipeline runtime folders, npm run build:play succeeded at the clean commit. The 128-file manifest site.sha256 hashes to ad4f8dfc1332649eb0c1476a9fa8b85c081bb60b0f9bc139af9bfea777467ce8; site.tsv lists relative names and bytes. The local strict hostcheck targeted that same package with --skip-build, not a second build. No deployment.

## Replay

Copy replay.mjs and inputs.json.gz to out/work/B14764/ in a clean game checkout after npm ci and npm run build:play. Run node out/work/B14764/replay.mjs before from the root with a fresh output name. Use the same input bytes for a later build. The SHA-256 of inputs.json.gz is 6396ede95761c6b910afe3cc6d27ac7d590c230a3678566ff5d5ec7edf81936a.

The series contains 1,601 full head and hand input samples at ticks 0 through 1600. There are no command presses or direct edits to items or balances. To regenerate separately, copy drop.ts to out/work/B14764/ and run node_modules/.bin/tsx out/work/B14764/drop.ts. This uses the scripted-hands path of tests/floor-cash-visible/visible.test.ts, including loading sound timing before starting the night. The unrendered engine trajectory is in drop.json.

This is a diagnostic replay, separate from the normal visitor. The owner label and handback ID do not establish a physical grip. World hand anchors are not rendered mesh contact points. Check the pictures for the gap as the stack rises.
