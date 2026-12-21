# Live rake: cadence and decode

Pinned 457cd2e72cf32e5102dbb8ace374dcd413c9cbea. One isolated live path; no offline integration. Setup copied Git blobs by OID into out and verified all 15 detached items. Minimal sparse checkout, identical package-lock and shared installed dependencies, no install.

1. setup.log: 300 s estimate / 600 s timeout, 1.4 s elapsed.
2. [Original test and raw red](https://github.com/BrandonChurch93/VR-Poker/tree/11c92177c5c16ae480ae09bb8a3c4ad7e79bb80d/tests/B16397): 480 / 960 s, 7.7 s elapsed. The panner at source.start was 82.2 mm off on a pull decoded 12 ticks late, 25.2 mm off on a push decoded 15 ticks late. Unmodified player dropped +16 as required. Worst sampled errors including the last stationary tail were 435 mm push, 458 mm pull.
3. candidate.log: 840 / 1680 s, 7.7 s elapsed. The scoped TypeScript API bootstrap failed before any type analysis: ts.sys was undefined on the installed typescript 7.0.2 package. Types unverified; no fourth run. Vitest ran and passed. The test command for both reads was node_modules/.bin/vitest run tests/B16397/cadence.test.ts --project unit with VRPOKER_REFERENCE_COPY pointing at the detached folder.

## What this establishes

This is the real engine, payout via showsSystem, stampMen, stepPaths, registered Sal rough giver, actual sound system from makeSystems, actual player and instrumented FakeAudio graph. The event, action and interrupted edges are controlled fixtures, not a played hand. The decode gate uses fake files of shipped durations, not PCM. No headset, rendered scene or offline mixer claim.

Announcement 199, send 200, action 203. Pull plays at 227 and push at 247, with step T visible as T+1. The live reader sees every published tick, even when several engine steps occur before one sync. It copies only one cohort at a time and stores the last valid centroid of moving, visible stacks. No fallback to a different stamp. A cue without binding stays at the table; interrupted or completed motion freezes the last good sample. At clip age 180 ticks the observer retires. Delayed voices retain the already placed panner for the rest of their own lifetime and disconnect through normal player expiry.

Nine starts, each with one pre-start reading and 17 sync readings; one further sequence deliberately missed the decode deadline. Maximum error against the independently accumulated expected coordinates was under 2.24e-16 m. Cases include +12 and +15 decode waits, +16 skip, split, one-step detachment and stamp substitution between draws, cut, a later detachment after motion, and the same push on a fresh engine/log. Replay here is a fresh live run, not a stock offline mix. Tests check original row bytes, offset, count, disconnected graph, copied identities and a reversed read.

Neither tools/mix.mjs nor captured logs are changed. The stock offline mixer has no rake branch in sourceTrackOf, and raw things alone are not a substitute for the registered drawing steps.
